import "server-only";
import { generateVAPIDKeys, sendNotification } from "web-push";
import { getPlay, type Tournament } from "./data";
import type { MatchView } from "@/components/MatchCard";
import { db, must } from "./db";
import { EN } from "./en";
import { UserError } from "./errors";
import { notatie } from "./format";
import { readSecret, saveSecret } from "./secrets";
import { type T, type Taal, vertaler } from "./taal";
import { inFrenzy, lastRound, matchViews, roundTitle } from "./view";

// Meldingen gaan rechtstreeks naar de dienst van de browser (Google, Mozilla, Apple of Microsoft). Gratis en zonder account.

type Keys = { publicKey: string; privateKey: string };
let known: Keys | undefined;

/** Het sleutelpaar van deze site. Wordt een keer gemaakt en versleuteld bewaard. */
async function keys(): Promise<Keys> {
  if (known) return known;
  const saved = await readSecret("push");
  if (saved) return (known = JSON.parse(saved) as Keys);
  const fresh = generateVAPIDKeys();
  if (!(await saveSecret("push", JSON.stringify(fresh), true))) throw new Error("het sleutelpaar is net door een ander gemaakt"); // de volgende keer lezen we die
  return (known = fresh);
}
/** Leeg als het even niet lukt; dan staat er geen knop en werkt de rest gewoon. */
export const pushKey = async () => (await keys().catch(() => null))?.publicKey ?? "";

// Alleen de echte meldingendiensten, zodat niemand onze server naar een ander adres kan laten bellen.
const SERVICES = /^https:\/\/(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)\//;

export function readSubscription(input: unknown) {
  const { endpoint, keys: k } = (input ?? {}) as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
  const ok = (v: unknown, size: number) => typeof v === "string" && /^[\w-]+=*$/.test(v) && Buffer.from(v, "base64url").length === size;
  if (typeof endpoint !== "string" || endpoint.length > 1000 || !SERVICES.test(endpoint) || !ok(k?.p256dh, 65) || !ok(k?.auth, 16))
    throw new UserError("Deze browser kan geen seintje krijgen.");
  return { endpoint, p256dh: k!.p256dh as string, auth: k!.auth as string };
}

type Text = { title: string; body: string };
/** Een seintje gaat in twee talen mee; sw.js kiest de taal waarin iemand hem aanzette. */
export type Note = { nl: Text; en: Text; tag: string; url: string };

/** Stuurt elke aanmelding zijn eigen bericht. Een mislukt bericht houdt niets op, een vervallen telefoon ruimen we op. */
export async function notify(notes: Map<string, Note>) {
  if (!notes.size) return;
  const subs = must(await db().from("push_subs").select("*").in("entry_id", [...notes.keys()]));
  if (!subs.length) return;
  const vapidDetails = { subject: `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "delfuegopinball.vercel.app"}`, ...(await keys()) };
  await Promise.all(subs.map(async (s) => {
    try {
      await sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(notes.get(s.entry_id)), { vapidDetails, TTL: 1800, urgency: "high", timeout: 8000 });
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) await db().from("push_subs").delete().eq("endpoint", s.endpoint);
      else console.error("seintje mislukt", status ?? (e as Error).message);
    }
  }));
}

const words: Record<Taal, T> = { nl: vertaler(null), en: vertaler(EN) };
const note = (x: Tournament, write: (t: T, taal: Taal) => Text): Note => ({ tag: `toernooi-${x.id}`, url: `/toernooien/${x.slug}`, nl: write(words.nl, "nl"), en: write(words.en, "en") });
const and = { nl: new Intl.ListFormat("nl"), en: new Intl.ListFormat("en") };

/** De ronde is geloot: iedereen hoort op welke kast en tegen wie. Met `only` alleen de potjes die erbij horen. */
export async function announceRound(t: Tournament, only?: (m: MatchView) => boolean) {
  const play = await getPlay(t), round = lastRound(play.matches);
  if (!round) return;
  const free = inFrenzy(play);
  const notes = new Map<string, Note>();
  const finale = play.matches.some((m) => m.phase === "finale");
  if (!only) for (const m of matchViews(play, round)) if (m.players.length === 1)
    notes.set(m.players[0].id, note(t, (w) => ({ title: w(finale ? "Vrije ronde, je bent door" : "Vrije ronde"), body: w("{ronde}. Je speelt de volgende ronde weer.", { ronde: roundTitle(play.matches, round, w) }) })));
  for (const m of matchViews(play, round)) if (!m.done && m.players.length > 1 && (!only || only(m))) for (const p of m.players) {
    notes.set(p.id, note(t, (w, taal) => {
      const wie = and[taal].format(m.players.filter((o) => o.id !== p.id).map((o) => o.name));
      return { title: m.machine ? w("Speel op {kast}", { kast: m.machine }) : w("Je moet spelen"), body: free ? w("Tegen {wie}", { wie }) : w("{ronde}, tegen {wie}", { ronde: roundTitle(play.matches, round, w), wie }) };
    }));
  }
  await notify(notes);
}

export async function announceStart(t: Tournament) {
  const ids = must(await db().from("entries").select("id").eq("tournament_id", t.id).eq("status", "aangemeld"));
  await notify(new Map(ids.map((e) => [e.id, note(t, (w) => ({ title: w("We zijn begonnen"), body: w("Vul je scores van {toernooi} in op je telefoon", { toernooi: t.name }) }))])));
}

/** De eindstand, en daarna vergeten we de telefoons. */
export async function announceResult(t: Tournament) {
  const rows = must(await db().from("entries").select("id, final_position").eq("tournament_id", t.id).not("final_position", "is", null));
  await notify(new Map(rows.map((e) => [e.id, note(t, (w, taal) => ({
    title: e.final_position === 1 ? w("Je hebt gewonnen!") : w("Je bent {plek} geworden", { plek: notatie(taal).rank(e.final_position!) }), body: w("{toernooi}, {n} spelers", { toernooi: t.name, n: rows.length }),
  }))])));
  if (rows.length) await db().from("push_subs").delete().in("entry_id", rows.map((e) => e.id));
}

/** Kijkt wie er op de wachtlijst staat. De functie die je terugkrijgt, stuurt een seintje aan wie er daarna in mag. */
export async function watchWaitlist(tournamentId: string) {
  const waiting = must(await db().from("entries").select("id").eq("tournament_id", tournamentId).eq("status", "wachtlijst")).map((e) => e.id);
  return async () => {
    if (!waiting.length) return;
    const moved = must(await db().from("entries").select("id, tournaments!inner(*)").in("id", waiting).eq("status", "aangemeld"));
    await notify(new Map(moved.map((e) => [e.id, note(e.tournaments as unknown as Tournament, (w) => ({ title: w("Je doet mee!"), body: w("Er kwam een plek vrij bij {toernooi}", { toernooi: e.tournaments.name }) }))])));
  };
}
