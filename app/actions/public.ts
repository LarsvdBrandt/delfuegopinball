"use server";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { ga } from "@/lib/actietaal";
import { vindEcht } from "@/components/game/echt/lijst";
import { findTable } from "@/components/game/tables/catalog";
import { getTournament } from "@/lib/data";
import { db, must } from "@/lib/db";
import { type Format, isSolo } from "@/lib/engine";
import { attempt, type Result, UserError } from "@/lib/errors";
import { FAULTS } from "@/lib/format";
import { refill } from "@/lib/frenzy";
import { readMe, rememberEntry, writeMe } from "@/lib/me";
import { readSubscription, watchWaitlist } from "@/lib/push";
import { limit } from "@/lib/secrets";
import { int, multiline, optionalInt, playerName, str, uuid } from "@/lib/validate";

/** Ververst een pagina in beide talen. */
const fresh = (path: string) => { for (const taal of ["nl", "en"]) revalidatePath(`/${taal}${path}`); };

/**
 * Zichzelf aanmelden. De database laat dat alleen toe bij een toernooi dat op de site staat. Heeft de host de link of QR-code al gedeeld,
 * dan mag het ook, en kijken we hier of de inschrijving open is. Een nummer van de wereldlijst blijft dan net zo goed een vraag aan de host.
 */
async function enroll(id: string, name: string, ifpa: number | null, mp: number | null) {
  const go = async (p_ifpa: number | null, p_mp: number | null, p_by_staff: boolean) =>
    must(await db().rpc("enroll", { p_tournament: id, p_name: name, p_ifpa: p_ifpa as number, p_mp: p_mp as number, p_by_staff }))[0];
  const t = await getTournament({ id });
  if (!t || t.visible) return go(ifpa, mp, false);
  if (t.status !== "gepland" || !t.signup_open) throw new Error("INSCHRIJVING_DICHT");
  if (!ifpa && !mp) return go(null, null, true);
  const [byIfpa, byMp, namesake] = await Promise.all([
    ifpa ? db().from("players").select("id").eq("ifpa_id", ifpa).maybeSingle() : { data: null },
    mp ? db().from("players").select("id").eq("mp_id", mp).maybeSingle() : { data: null },
    db().from("players").select("id").ilike("name", name.replace(/[%_\\]/g, "\\$&")).limit(1),
  ]);
  if (byIfpa.data || byMp.data) return go(byIfpa.data ? ifpa : null, byIfpa.data ? null : mp, true); // we kennen dit nummer al
  if (!namesake.data?.length) return go(ifpa, mp, true); // een nieuwe speler, met zijn nummers
  const row = await go(null, null, true);
  if (!row.already) await db().from("entries").update({ claim_ifpa: ifpa, claim_mp: mp }).eq("id", row.entry_id);
  return row;
}

export async function signup(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => {
    if (form.get("website")) return "Je bent aangemeld."; // honeypot: alleen bots vullen dit in
    const tournament = uuid(form.get("tournament"));
    const name = playerName(form.get("name"));
    const ifpa = optionalInt(form.get("ifpa"), "je IFPA-nummer", 1, 9_999_999);
    const mp = optionalInt(form.get("mp"), "je Match Play-nummer", 1, 99_999_999);
    await limit("aanmelden", 100, 600);
    const row = await enroll(tournament, name, ifpa, mp);
    if (row.already) return ["{name} staat al op de lijst. Ben jij dat? Dan doe je mee. Iemand anders? Zet je achternaam erbij.", { name }];
    await rememberEntry(row.entry_id, { name, ifpa, mp });
    revalidatePath("/", "layout");
    return row.entry_status === "wachtlijst" ? "Je staat op de wachtlijst." : "Je doet mee!";
  });
}

/** De aanmelding hoort bij deze telefoon. */
async function mine(entryId: string) {
  const me = await readMe();
  if (!me.entries.includes(uuid(entryId))) throw new UserError("Dit is niet jouw aanmelding.");
  const { data: entry } = await db().from("entries").select("id, name, status, tournaments!inner(*)").eq("id", entryId).maybeSingle();
  if (!entry) throw new UserError("Je staat niet meer op de lijst.");
  return entry;
}

export async function withdraw(entryId: string): Promise<Result> {
  return attempt(async () => {
    const entry = await mine(entryId);
    const tell = await watchWaitlist(entry.tournaments.id);
    must(await db().rpc("withdraw", { p_entry: entry.id }).select());
    after(tell);
    await writeMe({ entries: (await readMe()).entries.filter((e) => e !== entry.id) });
    revalidatePath("/", "layout");
  });
}

/** Seintje aan: deze telefoon hoort bij deze aanmelding, tot het toernooi klaar is. */
export async function savePush(entryId: string, subscription: unknown): Promise<Result> {
  return attempt(async () => {
    const entry = await mine(entryId);
    const sub = readSubscription(subscription);
    await limit("seintje", 200, 600);
    if (entry.tournaments.status === "afgelopen") throw new UserError("Dit toernooi is al afgelopen.");
    must(await db().from("push_subs").upsert({ entry_id: entry.id, ...sub }).select("entry_id"));
  });
}

export async function dropPush(entryId: string, endpoint: string): Promise<Result> {
  return attempt(async () => {
    const entry = await mine(entryId);
    const { error } = await db().from("push_subs").delete().eq("entry_id", entry.id).eq("endpoint", String(endpoint));
    if (error) throw new Error(error.message);
  });
}

/** Je eigen potje invullen vanaf je eigen telefoon, zonder QR-code. */
export async function saveMyMatch(entryId: string, matchId: string, order: string[]): Promise<Result> {
  return attempt(async () => {
    await limit("scoor", 1000, 600);
    const entry = await mine(entryId);
    const { data: seat } = await db().from("match_players").select("match_id").eq("match_id", uuid(matchId)).eq("entry_id", entry.id).maybeSingle();
    if (!seat || !Array.isArray(order) || !order.length) throw new UserError("Dit is niet jouw potje.");
    must(await db().rpc("save_match", { p_match: matchId, p_order: order.map(uuid), p_only_open: true }).select());
    if (entry.tournaments.format === "frenzy") after(await refill(entry.tournaments.id));
    fresh(`/toernooien/${entry.tournaments.slug}`);
  });
}

export async function addMyScore(entryId: string, input: { entry: string; machine: string; score: string }): Promise<Result> {
  return attempt(async () => {
    await limit("scoor", 1000, 600);
    const entry = await mine(entryId);
    if (entry.tournaments.status !== "bezig") throw new UserError("Dit toernooi is niet bezig.");
    await insertScore(entry.tournaments, { ...input, entry: entry.id });
    fresh(`/toernooien/${entry.tournaments.slug}`);
    return "Opgeslagen.";
  });
}

async function byKey(key: string) {
  await limit("scoor", 1000, 600);
  const t = typeof key === "string" && key.length >= 10 ? await getTournament({ score_key: key }) : null;
  if (!t) throw new UserError("Deze scorelink werkt niet meer. Scan de QR-code opnieuw.");
  if (t.status !== "bezig") throw new UserError("Dit toernooi is niet bezig.");
  return t;
}

/** Spelers vullen zelf een uitslag in via de QR-code. Alleen potjes die nog open staan. */
export async function saveMatchByKey(key: string, matchId: string, order: string[]): Promise<Result> {
  return attempt(async () => {
    const t = await byKey(key);
    const { data: match } = await db().from("matches").select("tournament_id").eq("id", uuid(matchId)).maybeSingle();
    if (match?.tournament_id !== t.id || !Array.isArray(order) || !order.length) throw new UserError("Dit potje hoort niet bij dit toernooi.");
    must(await db().rpc("save_match", { p_match: matchId, p_order: order.map(uuid), p_only_open: true }).select());
    if (t.format === "frenzy") after(await refill(t.id));
    fresh(`/toernooien/${t.slug}`);
  });
}

export async function addScoreByKey(key: string, input: { entry: string; machine: string; score: string }): Promise<Result> {
  return attempt(async () => {
    const t = await byKey(key);
    await insertScore(t, input);
    fresh(`/toernooien/${t.slug}`);
    return "Opgeslagen.";
  });
}

/** Wie de QR-code in de zaal scant en zijn naam kiest, ziet voortaan zijn eigen potje bovenaan. */
export async function claimEntry(key: string, entryId: string): Promise<Result> {
  return attempt(async () => {
    const t = await byKey(key);
    const { data: entry } = await db().from("entries").select("id, name").eq("id", uuid(entryId)).eq("tournament_id", t.id).maybeSingle();
    if (!entry) throw new UserError("Kies je naam.");
    await rememberEntry(entry.id, { name: entry.name });
    await ga(`/toernooien/${t.slug}`);
  });
}

async function insertScore(t: { id: string; format: string; club_id: string; machine_ids: string[] }, input: { entry: string; machine: string; score: string }) {
  if (!isSolo(t.format as Format)) throw new UserError("Dit toernooi werkt niet met losse scores.");
  const score = t.format === "pingolf" ? int(input.score, "slagen", 1, 20) : int(input.score, "de score", 1, 999_999_999_999);
  const [{ data: entry }, { data: machine }, { count: finale }] = await Promise.all([
    db().from("entries").select("id").eq("id", uuid(input.entry)).eq("tournament_id", t.id).eq("status", "aangemeld").maybeSingle(),
    db().from("machines").select("id").eq("id", uuid(input.machine)).eq("club_id", t.club_id).eq("active", true).maybeSingle(),
    db().from("matches").select("id", { count: "exact", head: true }).eq("tournament_id", t.id),
  ]);
  if (!entry) throw new UserError("Kies een speler.");
  if (!machine || (t.machine_ids.length && !t.machine_ids.includes(machine.id))) throw new UserError("Deze kast hoort niet bij dit toernooi.");
  if (finale) throw new UserError("De finale is begonnen, de voorronde is dicht.");
  must(await db().from("scores").insert({ tournament_id: t.id, entry_id: entry.id, machine_id: machine.id, score }).select("id"));
}

/** Score op een echte kast insturen, buiten een toernooi om. Een host keurt hem goed. */
export async function sendRecord(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => {
    if (form.get("website")) return "Verstuurd.";
    const name = playerName(form.get("name"));
    const score = int(form.get("score"), "de score", 1, 999_999_999_999);
    const { data: machine } = await db().from("machines").select("id, clubs!inner(status)").eq("id", uuid(form.get("machine"))).eq("clubs.status", "actief").maybeSingle();
    if (!machine) throw new UserError("Deze kast staat er niet meer.");
    await limit("record", 60, 3600);
    const file = form.get("photo");
    let photo: string | null = null;
    if (file instanceof File && file.size) {
      if (file.type !== "image/jpeg" || file.size > 4_000_000) throw new UserError("Deze foto werkt niet. Kies een andere.");
      photo = `${randomBytes(16).toString("hex")}.jpg`;
      const { error } = await db().storage.from("scores").upload(photo, file, { contentType: "image/jpeg" });
      if (error) throw new Error(error.message);
    }
    must(await db().from("records").insert({ machine_id: machine.id, name, score, photo }).select("id"));
    await writeMe({ name });
    revalidatePath("/[lang]/beheer", "layout");
    return "Verstuurd. Een host kijkt ernaar.";
  });
}

/** Een storing op een echte kast. De host ziet hem meteen bij Kasten. */
export async function reportFault(machineId: string, kind: string, note: string): Promise<Result> {
  return attempt(async () => {
    if (!Object.hasOwn(FAULTS, kind)) throw new UserError("Kies wat er stuk is.");
    const { data: machine } = await db().from("machines").select("id, clubs!inner(status)").eq("id", uuid(machineId)).eq("clubs.status", "actief").maybeSingle();
    if (!machine) throw new UserError("Deze kast staat er niet meer.");
    await limit("storing", 30, 600);
    const text = multiline(note, 200);
    const { data: open } = await db().from("faults").select("id").eq("machine_id", machine.id).eq("kind", kind).eq("note", text).is("solved_at", null).limit(1);
    if (!open?.length) must(await db().from("faults").insert({ machine_id: machine.id, kind, note: text }).select("id"));
    revalidatePath("/[lang]/beheer", "layout");
    return "Bedankt, een host kijkt ernaar.";
  });
}

export async function registerClub(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => {
    if (form.get("website")) return "Verstuurd.";
    const name = str(form.get("name"), "de naam van de club", 2, 60);
    const city = str(form.get("city"), "de plaats", 2, 60);
    const country = String(form.get("country") ?? "NL").toUpperCase();
    if (!/^[A-Z]{2}$/.test(country)) throw new UserError("Kies een land.");
    const contact_name = str(form.get("contact_name"), "je naam", 2, 40);
    const contact_email = str(form.get("contact_email"), "je e-mailadres", 5, 120);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact_email)) throw new UserError("Dit e-mailadres klopt niet.");
    await limit("club", 3, 86400);
    const slug = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "club";
    const row = { name, city, country, contact_name, contact_email };
    const first = await db().from("clubs").insert({ ...row, slug });
    if (first.error?.code === "23505") must(await db().from("clubs").insert({ ...row, slug: `${slug}-${randomBytes(2).toString("hex")}` }).select("id"));
    else if (first.error) throw new Error(first.error.message);
    revalidatePath("/[lang]/beheer", "layout");
    return "Verstuurd! Je hoort van ons per mail.";
  });
}

export async function startGame(kast: string): Promise<string | null> {
  try {
    const table = findTable(kast);
    if (!table) return null;
    await limit("spel", 200, 600);
    return must(await db().from("game_sessions").insert({ kast: table.slug }).select("id").single()).id;
  } catch {
    return null; // spelen kan altijd, alleen de ranglijst doet dan niet mee
  }
}

export async function submitGameScore(session: string, rawName: string, rawScore: number): Promise<Result> {
  return attempt(async () => {
    const name = str(rawName, "je naam", 2, 14).toUpperCase();
    if (!/^[\p{L}\d .'-]+$/u.test(name)) throw new UserError("Gebruik alleen letters en cijfers.");
    const score = int(rawScore, "score", 1, 99_999_999_999);
    await limit("highscore", 60, 600);
    const now = new Date();
    const [game] = must(await db().from("game_sessions").update({ used_at: now.toISOString() })
      .eq("id", uuid(session)).is("used_at", null).select("started_at, kast"));
    const seconds = game ? (now.getTime() - new Date(game.started_at).getTime()) / 1000 : 0;
    const table = findTable(game?.kast); // de kast komt uit de sessie, niet van de speler
    if (!table || seconds < 5 || seconds > 4 * 3600 || score > seconds * table.max) throw new UserError("Deze score kunnen we niet opslaan.");
    must(await db().from("game_scores").insert({ session_id: session, kast: table.slug, name, score }).select("id"));
    fresh("");
    fresh("/spelen");
    const echt = vindEcht(table.slug);
    if (echt) fresh(`/register/${echt.id}`);
    return "Je staat op de lijst!";
  });
}
