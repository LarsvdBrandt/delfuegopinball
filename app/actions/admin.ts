"use server";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { actieTaal, ga } from "@/lib/actietaal";
import { authClient, loginEmail, own, requireManager, requireOwner, requireStaff, type Staff } from "@/lib/auth";
import { getCatalog, getPlay, getTournament, type MachineView, searchCatalog, type Tournament, withInfo } from "@/lib/data";
import { db, must } from "@/lib/db";
import {
  activeEntries, clubPoints, finaleCut, finaleDone, finalists, isSolo, type NewMatch, nextFinale, nextRound, readOptions, standings,
} from "@/lib/engine";
import { attempt, type Melding, type Result, UserError } from "@/lib/errors";
import { FEEDS, runFeed } from "@/lib/feeds";
import { FORMATS, fromLocalInput, weekLater } from "@/lib/format";
import { frenzyOpen, refill } from "@/lib/frenzy";
import { inFrenzy } from "@/lib/view";
import { type IfpaPlayer, searchIfpa, testIfpa } from "@/lib/ifpa";
import { fetchMatchplay, parseMatchplayId, saveResults, syncMatchplay, testMatchplay } from "@/lib/matchplay";
import { cleanList } from "@/lib/pick";
import { testPinballmap } from "@/lib/pinballmap";
import { announceResult, announceRound, announceStart, watchWaitlist } from "@/lib/push";
import { limit, readSecret, type SecretName, saveSecret } from "@/lib/secrets";
import { int, multiline, optionalInt, playerName, str, uuid } from "@/lib/validate";
import type { Json } from "@/lib/database.types";

/** Elke beheeractie loopt hierdoor: eerst controleren wie het is, daarna alle pagina's verversen. */
const as = (who: () => Promise<Staff>) => (work: (me: Staff) => Promise<Melding>): Promise<Result> =>
  attempt(async () => {
    const me = await who();
    const message = await work(me);
    revalidatePath("/", "layout");
    return message;
  });
const staff = as(requireStaff);
const manager = as(requireManager);
const owner = as(requireOwner);

async function load(id: string, me: Staff): Promise<Tournament> {
  const t = await getTournament({ id: uuid(id) });
  if (!t) throw new UserError("Dit toernooi bestaat niet meer.");
  own(me, t.club_id);
  return t;
}

// ---------- Toernooien ----------

function readTournament(form: FormData) {
  const format = String(form.get("format"));
  if (!Object.hasOwn(FORMATS, format)) throw new UserError("Kies een spelvorm.");
  const starts = fromLocalInput(String(form.get("starts") ?? ""));
  if (!starts) throw new UserError("Kies een datum en tijd.");
  return {
    name: str(form.get("name"), "de naam van het toernooi", 3, 80),
    description: multiline(form.get("description"), 1500),
    starts_at: starts,
    format,
    group_size: form.get("group_size") === "2" ? 2 : 4,
    rounds_planned: int(form.get("rounds_planned") ?? 5, "rondes", 1, 30),
    strikes: int(form.get("strikes") ?? 3, "strikes", 1, 12),
    max_players: optionalInt(form.get("max_players"), "het maximum aantal spelers", 2, 200),
    machine_ids: form.getAll("machine_ids").map(uuid),
    fee: multiline(form.get("fee"), 40),
    options: readOptions({
      ...Object.fromEntries(["points", "strikeRule", "scoring", "best", "pairing", "finalists", "finalForm", "minutes"].map((k) => [k, form.get(k)])),
      targets: Object.fromEntries([...form].filter(([k]) => k.startsWith("doel:")).map(([k, v]) => [k.slice(5), String(v).replace(/\D/g, "")])),
    }) as unknown as NonNullable<Json>,
  };
}

const slugify = (name: string) =>
  name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "toernooi";

type NewTournament = Omit<ReturnType<typeof readTournament>, "fee" | "options"> & { fee?: string; options?: NonNullable<Json>; visible?: boolean; matchplay_id?: number | null };

async function insertTournament(me: Staff, values: NewTournament) {
  // Alleen kasten van de eigen club.
  const mine = new Set(must(await db().from("machines").select("id").eq("club_id", me.club_id)).map((m) => m.id));
  for (let i = 0; ; i++) {
    const { data, error } = await db().from("tournaments").insert({
      ...values, options: values.options ?? {},
      machine_ids: values.machine_ids.filter((id) => mine.has(id)),
      slug: slugify(values.name) + (i ? `-${randomBytes(2).toString("hex")}` : ""),
      score_key: randomBytes(12).toString("base64url"),
      created_by: me.user_id, club_id: me.club_id,
    }).select("id").single();
    if (data) return data.id;
    if (i > 4 || !error?.message.includes("tournaments_slug_key")) throw new Error(error?.message);
  }
}

export async function createTournament(_: Result | null, form: FormData): Promise<Result> {
  return staff(async (me) => {
    const id = await insertTournament(me, readTournament(form));
    revalidatePath("/", "layout");
    await ga(`/beheer/toernooi/${id}`);
  });
}

export async function updateTournament(_: Result | null, form: FormData): Promise<Result> {
  return staff(async (me) => {
    const t = await load(String(form.get("id")), me);
    const values = readTournament(form);
    // Tijdens het spelen blijven spelvorm en telling staan. Uitgeschakelde velden sturen niets mee.
    const fixed = t.status === "gepland" ? {} : { format: t.format, group_size: t.group_size, strikes: t.strikes, options: t.options as unknown as NonNullable<Json> };
    if (t.status === "bezig" && isSolo(t.format) && !values.machine_ids.length) throw new UserError("Kies minstens een kast.");
    const tell = await watchWaitlist(t.id);
    must(await db().from("tournaments").update({ ...values, ...fixed }).eq("id", t.id).select("id"));
    const moved = must(await db().rpc("fill_up", { p_tournament: t.id }));
    after(tell);
    after(await refill(t.id)); // er kan een kast bij zijn
    return moved.length ? ["Opgeslagen. Van de wachtlijst: {namen}.", { namen: moved.join(", ") }] : "Opgeslagen.";
  });
}

/** Zelfde toernooi, een week later, zonder spelers. */
export async function repeatTournament(id: string): Promise<Result> {
  return staff(async (me) => {
    const t = await load(id, me);
    const copy = await insertTournament(me, {
      name: t.name, description: t.description, starts_at: weekLater(t.starts_at), format: t.format, group_size: t.group_size === 2 ? 2 : 4,
      rounds_planned: t.rounds_planned, strikes: t.strikes, max_players: t.max_players, machine_ids: t.machine_ids, fee: t.fee,
      options: t.options as unknown as NonNullable<Json>, visible: false,
    });
    revalidatePath("/", "layout");
    await ga(`/beheer/toernooi/${copy}`);
  });
}

export async function createPractice(): Promise<Result> {
  return staff(async (me) => {
    const id = await insertTournament(me, {
      name: "Oefentoernooi", description: "",
      starts_at: new Date().toISOString(), format: "matchplay", group_size: 4, rounds_planned: 3, strikes: 3,
      max_players: null, machine_ids: [], visible: false,
    });
    for (let i = 1; i <= 8; i++)
      must(await db().rpc("enroll", { p_tournament: id, p_name: `Oefenspeler ${i}`, p_ifpa: null as never, p_mp: null as never, p_by_staff: true }));
    await ga(`/beheer/toernooi/${id}`);
  });
}

/** Spelers zonder nummer die nergens meer voorkomen, ruimen we op. */
async function tidyPlayers(ids: string[]) {
  await Promise.all(ids.map(async (id) => {
    const [a, b] = await Promise.all([
      db().from("entries").select("id", { count: "exact", head: true }).eq("player_id", id),
      db().from("records").select("id", { count: "exact", head: true }).eq("player_id", id),
    ]);
    if (a.count === 0 && b.count === 0) await db().from("players").delete().eq("id", id).is("ifpa_id", null).is("mp_id", null);
  }));
}

export async function deleteTournament(id: string): Promise<Result> {
  return staff(async (me) => {
    const t = await load(id, me);
    const { data: entries } = await db().from("entries").select("player_id").eq("tournament_id", t.id);
    must(await db().from("tournaments").delete().eq("id", t.id).select("id"));
    await tidyPlayers((entries ?? []).map((e) => e.player_id));
    await ga("/beheer");
  });
}

export async function setFlag(id: string, flag: "signup_open" | "visible" | "ifpa_submitted", value: boolean): Promise<Result> {
  return staff(async (me) => {
    if (!["signup_open", "visible", "ifpa_submitted"].includes(flag)) throw new UserError("Onbekende instelling.");
    const t = await load(id, me);
    must(await db().from("tournaments").update({ [flag]: Boolean(value) } as { visible: boolean }).eq("id", t.id).select("id"));
  });
}

// ---------- Spelers ----------

export async function addEntry(id: string, input: { name: string; ifpa: number | null; mp: number | null; player?: string }): Promise<Result> {
  return staff(async (me) => {
    const t = await load(id, me);
    const { data: known } = input.player ? await db().from("players").select("id, name, entries(id, tournament_id)").eq("id", uuid(input.player)).eq("hidden", false).eq("entries.tournament_id", t.id).maybeSingle() : { data: null };
    if (input.player && !known) throw new UserError("Deze speler bestaat niet meer.");
    if (known?.entries.length) return ["{naam} stond al op de lijst.", { naam: known.name }];
    const name = known?.name ?? playerName(input.name);
    const [row] = must(await db().rpc("enroll", {
      p_tournament: t.id, p_name: name, p_ifpa: optionalInt(input.ifpa, "het IFPA-nummer", 1, 9_999_999) as number,
      p_mp: optionalInt(input.mp, "het Match Play-nummer", 1, 99_999_999) as number, p_by_staff: true,
    }));
    if (row.already && known) throw new UserError("Er doet al een andere {naam} mee. Geef een van de twee eerst een andere naam.", { naam: name });
    if (row.already) return ["{naam} stond al op de lijst.", { naam: name }];
    // Bij naamgenoten kan de database de verkeerde kiezen. De host heeft er een aangewezen, dus die is het.
    if (known) must(await db().from("entries").update({ player_id: known.id }).eq("id", row.entry_id).select("id"));
    if (row.entry_status === "wachtlijst") return ["{naam} staat op de wachtlijst.", { naam: name }];
    after(await refill(t.id));
    return [t.status === "bezig" && t.format === "afval" ? "{naam} doet mee. Loot de ronde opnieuw." : "{naam} doet mee.", { naam: name }];
  });
}

export async function changeEntry(entryId: string, action: "verwijder" | "stop" | "doet-mee"): Promise<Result> {
  return staff(async (me) => {
    const { data: entry } = await db().from("entries").select("id, tournament_id, player_id, tournaments!inner(status, club_id, format)").eq("id", uuid(entryId)).maybeSingle();
    if (!entry) throw new UserError("Deze speler staat niet meer op de lijst.");
    own(me, entry.tournaments.club_id);
    if (entry.tournaments.status === "afgelopen") throw new UserError("Dit toernooi is al afgelopen.");
    if (action === "verwijder") {
      const [a, b] = await Promise.all([
        db().from("match_players").select("match_id", { count: "exact", head: true }).eq("entry_id", entry.id),
        db().from("scores").select("id", { count: "exact", head: true }).eq("entry_id", entry.id),
      ]);
      if (a.count || b.count) throw new UserError("Deze speler heeft al gespeeld. Kies 'Stopt ermee'.");
      if (entry.tournaments.status === "gepland") {
        const tell = await watchWaitlist(entry.tournament_id);
        const promoted = must(await db().rpc("withdraw", { p_entry: entry.id }).select()) as unknown as string | null;
        await tidyPlayers([entry.player_id]);
        after(tell);
        return promoted ? ["{naam} schuift door van de wachtlijst.", { naam: promoted }] : undefined;
      }
      must(await db().from("entries").delete().eq("id", entry.id).select("id"));
      await tidyPlayers([entry.player_id]);
    } else if (action === "stop") {
      const { data: last } = await db().from("matches").select("round").eq("tournament_id", entry.tournament_id)
        .order("round", { ascending: false }).limit(1).maybeSingle();
      must(await db().from("entries").update({ status: "gestopt", dropped_round: last?.round ?? 0 }).eq("id", entry.id).select("id"));
      if (entry.tournaments.format === "frenzy") {
        // Het lopende potje vervalt, de tegenstander gaat terug in de rij
        const mine = must(await db().from("match_players").select("match_id, matches!inner(done, phase)").eq("entry_id", entry.id).eq("matches.done", false).eq("matches.phase", "voorronde"));
        if (mine.length) must(await db().from("matches").delete().in("id", mine.map((m) => m.match_id)).select("id"));
        after(await refill(entry.tournament_id));
      }
    } else {
      must(await db().from("entries").update({ status: "aangemeld", dropped_round: null }).eq("id", entry.id).select("id"));
      after(await refill(entry.tournament_id));
    }
  });
}

/** Afvinken bij de deur: is er, of heeft betaald. */
export async function tickEntry(entryId: string, what: "here" | "paid", value: boolean): Promise<Result> {
  return staff(async (me) => {
    if (what !== "here" && what !== "paid") throw new UserError("Onbekende instelling.");
    const { data: entry } = await db().from("entries").select("id, tournaments!inner(club_id)").eq("id", uuid(entryId)).maybeSingle();
    if (!entry) throw new UserError("Deze speler staat niet meer op de lijst.");
    own(me, entry.tournaments.club_id);
    must(await db().from("entries").update({ [what]: Boolean(value) } as { here: boolean }).eq("id", entry.id).select("id"));
  });
}

export async function setPlayerIfpa(entryId: string, ifpa: string): Promise<Result> {
  return staff(async (me) => {
    const { data: entry } = await db().from("entries").select("player_id, players(ifpa_id), tournaments!inner(club_id)").eq("id", uuid(entryId)).maybeSingle();
    if (!entry) throw new UserError("Deze speler staat niet meer op de lijst.");
    own(me, entry.tournaments.club_id);
    const value = optionalInt(ifpa, "het IFPA-nummer", 1, 9_999_999);
    // Spelers zijn van alle clubs samen. Een nummer dat een andere club gebruikt, past alleen de eigenaar aan.
    if (me.role !== "eigenaar" && entry.players?.ifpa_id && entry.players.ifpa_id !== value) {
      const { count } = await db().from("entries").select("id, tournaments!inner(club_id)", { count: "exact", head: true }).eq("player_id", entry.player_id).neq("tournaments.club_id", me.club_id);
      if (count) throw new UserError("Deze speler speelt ook bij een andere club. Vraag de beheerder van de site.");
    }
    const { error } = await db().from("players")
      .update({ ifpa_id: value, ifpa_rank: null, ifpa_points: null, ifpa_synced_at: null }).eq("id", entry.player_id);
    if (error?.code === "23505") throw new UserError("Dit IFPA-nummer hoort al bij een andere speler.");
    if (error) throw new Error(error.message);
    return "IFPA-nummer opgeslagen.";
  });
}

/** Koppelt een speler aan zijn plek op de wereldranglijst. Zonder plek gaat de koppeling eraf. */
export async function linkPlayer(id: string, to: { ifpa: number | null; mp: number | null } | null): Promise<Result> {
  return staff(async (me) => {
    const player = uuid(id);
    if (me.role !== "eigenaar") { // spelers zijn van alle clubs samen
      const [{ data: here }, { data: away }] = await Promise.all([
        db().from("entries").select("id, tournaments!inner(club_id)").eq("player_id", player).eq("tournaments.club_id", me.club_id).limit(1),
        db().from("entries").select("id, tournaments!inner(club_id)").eq("player_id", player).neq("tournaments.club_id", me.club_id).limit(1),
      ]);
      if (!here?.length || away?.length) throw new UserError("Deze speler speelt ook bij een andere club. Vraag de beheerder van de site.");
    }
    const ifpa_id = optionalInt(to?.ifpa ?? null, "het IFPA-nummer", 1, 9_999_999), mp_id = optionalInt(to?.mp ?? null, "het Match Play-nummer", 1, 99_999_999);
    if (to && !ifpa_id && !mp_id) throw new UserError("Niemand gevonden.");
    const { error } = await db().from("players").update({ ifpa_id, mp_id, ifpa_rank: null, ifpa_points: null, ifpa_synced_at: null }).eq("id", player);
    if (error?.code === "23505") {
      const { data: other } = await db().from("players").select("name").or([mp_id && `mp_id.eq.${mp_id}`, ifpa_id && `ifpa_id.eq.${ifpa_id}`].filter(Boolean).join()).neq("id", player).limit(1);
      throw new UserError("Deze plek hoort al bij {naam}. Is het dezelfde persoon? Voeg ze dan samen bij Spelers.", { naam: other?.[0]?.name ?? "?" });
    }
    if (error) throw new Error(error.message);
    if (to) await db().from("entries").update({ claim_ifpa: null, claim_mp: null }).eq("player_id", player);
    return to ? "Gekoppeld." : "Koppeling verwijderd.";
  });
}

/** Iemand meldde zich aan met een nummer van de wereldlijst en de naam van een bekende speler. De host zegt of dat klopt. */
export async function judgeClaim(entryId: string, answer: "zelfde" | "nieuw" | "nee"): Promise<Result> {
  return staff(async (me) => {
    const { data: entry } = await db().from("entries").select("id, name, player_id, claim_ifpa, claim_mp, tournaments!inner(club_id)").eq("id", uuid(entryId)).maybeSingle();
    if (!entry) throw new UserError("Deze speler staat niet meer op de lijst.");
    own(me, entry.tournaments.club_id);
    if (answer === "nieuw") {
      const { data: fresh, error } = await db().from("players").insert({ name: entry.name, ifpa_id: entry.claim_ifpa, mp_id: entry.claim_mp }).select("id").single();
      if (error?.code === "23505") throw new UserError("Dit nummer hoort al bij een andere speler.");
      if (error) throw new Error(error.message);
      must(await db().from("entries").update({ player_id: fresh.id, claim_ifpa: null, claim_mp: null }).eq("id", entry.id).select("id"));
      return;
    }
    if (answer === "zelfde") for (const [column, value] of [["ifpa_id", entry.claim_ifpa], ["mp_id", entry.claim_mp]] as const) if (value) {
      const { error } = await db().from("players").update({ [column]: value } as { ifpa_id: number }).eq("id", entry.player_id).is(column, null);
      if (error?.code === "23505") throw new UserError("Dit nummer hoort al bij een andere speler.");
      if (error) throw new Error(error.message);
    }
    must(await db().from("entries").update({ claim_ifpa: null, claim_mp: null }).eq("player_id", entry.player_id).select("id"));
  });
}

export async function findIfpa(name: string): Promise<{ players: IfpaPlayer[]; error?: string }> {
  await requireStaff();
  let players: IfpaPlayer[] = [];
  const res = await attempt(async () => {
    players = await searchIfpa(str(name, "een naam", 2, 40));
  });
  return res.ok ? { players } : { players, error: res.error };
}

// ---------- Spelen ----------

const lastRound = (matches: { round: number }[]) => Math.max(0, ...matches.map((m) => m.round));

async function saveRound(t: Tournament, round: number, phase: "voorronde" | "finale", matches: NewMatch[]) {
  if (!matches.length) throw new UserError("Er zijn minstens 2 spelers nodig.");
  must(await db().rpc("add_round", { p_tournament: t.id, p_round: round, p_phase: phase, p_matches: matches as unknown as Json }).select());
  after(() => announceRound(t));
}

async function drawRound(t: Tournament) {
  const play = await getPlay(t);
  const round = lastRound(play.matches) + 1;
  const inFinale = t.format === "afval" || play.matches.some((m) => m.phase === "finale");
  if (!inFinale) return saveRound(t, round, "voorronde", nextRound(play.config, play.entries, play.matches));
  if (finaleDone(play.matches)) throw new UserError("De finale is gespeeld. Rond het toernooi af.");
  // Een afvalschema begint met een loting; daarna staat de volgorde vast door de gespeelde potjes.
  const everyone = { ...play.config, options: { ...play.config.options, finalists: 0 as const } };
  const drawn = play.matches.length ? finalists(everyone, play.entries, play.matches, play.scores)
    : activeEntries(play.config, play.entries, []).map((e) => ({ id: e.id, r: Math.random() })).sort((a, b) => a.r - b.r).map((x) => x.id);
  await saveRound(t, round, "finale", nextFinale(play.config, drawn, play.matches));
}

/** Wie niet is afgevinkt gaat eruit, wie op de wachtlijst staat en er is mag meedoen. */
async function keepPresent(t: Tournament) {
  const entries = must(await db().from("entries").select("id, player_id, here").eq("tournament_id", t.id));
  const here = entries.filter((e) => e.here), gone = entries.filter((e) => !e.here);
  if (here.length < 2) throw new UserError("Vink eerst minstens 2 spelers af.");
  must(await db().from("entries").update({ status: "aangemeld" }).in("id", here.map((e) => e.id)).select("id"));
  if (gone.length) must(await db().from("entries").delete().in("id", gone.map((e) => e.id)).select("id"));
  await tidyPlayers(gone.map((e) => e.player_id));
}

export async function startNextRound(id: string, onlyPresent = false): Promise<Result> {
  return staff(async (me) => {
    const t = await load(id, me);
    if (onlyPresent && t.status === "gepland") await keepPresent(t);
    if (t.format === "frenzy") {
      const tell = await refill(t.id, t.status === "gepland");
      if (t.status === "bezig" && (await getPlay(t)).matches.some((m) => m.phase === "finale")) return drawRound(t);
      return after(tell);
    }
    if (!isSolo(t.format)) return drawRound(t);
    const play = await getPlay(t);
    if (play.matches.length) return drawRound(t); // de finale is al bezig
    if (activeEntries(play.config, play.entries, []).length < 2) throw new UserError("Er zijn minstens 2 spelers nodig.");
    if (!play.config.machineIds.length) throw new UserError("Kies eerst minstens een kast.");
    // De kasten liggen vanaf nu vast, zodat een kast die er later bijkomt de stand niet verandert.
    must(await db().from("tournaments").update({ status: "bezig", signup_open: false, machine_ids: play.config.machineIds }).eq("id", t.id).eq("status", "gepland").select("id"));
    after(() => announceStart(t));
  });
}

/** Staan er spelers gelijk om de laatste plek, dan wijst de host aan wie er doorgaat. */
export async function startFinale(id: string, chosen: string[] = []): Promise<Result> {
  return staff(async (me) => {
    const t = await load(id, me);
    const play = await getPlay(t);
    if (t.status !== "bezig" || !t.options.finalists) throw new UserError("Dit toernooi heeft geen finale.");
    if (frenzyOpen(t)) throw new UserError("De speeltijd loopt nog.");
    if (play.matches.some((m) => m.phase === "finale")) throw new UserError("De finale is al begonnen.");
    if (play.matches.some((m) => !m.done)) throw new UserError("Vul eerst alle potjes van deze ronde in.");
    const { sure, tied, places } = finaleCut(play.config, play.entries, play.matches, play.scores);
    const extra = tied.map((s) => s.entryId).filter((e) => chosen.includes(e));
    if (extra.length !== places) throw new UserError(places === 1 ? "Kies wie er doorgaat: nog 1 plek." : "Kies wie er doorgaat: nog {n} plekken.", { n: places });
    const seeds = [...sure, ...extra];
    await saveRound(t, lastRound(play.matches) + 1, "finale", nextFinale(play.config, seeds, play.matches));
  });
}

export async function redrawRound(id: string): Promise<Result> {
  return staff(async (me) => {
    const t = await load(id, me);
    const { matches } = await getPlay(t);
    const round = lastRound(matches);
    const last = matches.filter((m) => m.round === round);
    if (!last.length || t.status !== "bezig") throw new UserError("Er is geen ronde om opnieuw te loten.");
    if (t.format === "frenzy") throw new UserError("Bij Flip Frenzy wordt per potje geloot.");
    if (last[0].phase === "finale" && t.format !== "afval") throw new UserError("De finale volgt de stand en wordt niet geloot.");
    if (t.format === "afval" && round > 1) throw new UserError("Alleen de eerste ronde wordt geloot.");
    if (last.some((m) => m.done && m.players.length > 1)) throw new UserError("Er is al een uitslag ingevuld. Wis die eerst.");
    must(await db().from("matches").delete().eq("tournament_id", t.id).eq("round", round).select("id"));
    await drawRound(t);
    return "Opnieuw geloot.";
  });
}

/** De ronde die net begon terugdraaien, om een uitslag uit de vorige te verbeteren. */
export async function undoRound(id: string): Promise<Result> {
  return staff(async (me) => {
    const t = await load(id, me);
    must(await db().rpc("undo_round", { p_tournament: t.id }));
    return "Teruggedraaid.";
  });
}

/** Een kast die uitvalt telt voor niemand meer mee, ook niet voor wie hem al speelde. */
export async function dropFromTournament(id: string, machineId: string): Promise<Result> {
  return staff(async (me) => {
    const t = await load(id, me);
    if (t.status !== "bezig" || !isSolo(t.format)) throw new UserError("Dit kan alleen tijdens het toernooi.");
    const rest = t.machine_ids.filter((m) => m !== uuid(machineId));
    if (!rest.length) throw new UserError("Dit is de laatste kast.");
    must(await db().from("tournaments").update({ machine_ids: rest }).eq("id", t.id).select("id"));
  });
}

async function matchOf(me: Staff, matchId: string) {
  const { data } = await db().from("matches").select("id, tournaments!inner(*)").eq("id", uuid(matchId)).maybeSingle();
  if (!data) throw new UserError("Dit potje bestaat niet meer. Ververs de pagina.");
  own(me, data.tournaments.club_id);
  return { id: data.id, club: data.tournaments.club_id, tournament: data.tournaments as unknown as Tournament };
}

export async function saveMatch(matchId: string, order: string[]): Promise<Result> {
  return staff(async (me) => {
    const { id, tournament } = await matchOf(me, matchId);
    // Een gewist potje zou beide spelers dubbel laten spelen: ze zijn al aan het volgende begonnen.
    if (!order.length && tournament.format === "frenzy" && !(await getPlay(tournament)).matches.some((m) => m.phase === "finale")) throw new UserError("Tik de winnaar aan.");
    must(await db().rpc("save_match", { p_match: id, p_order: order.map(uuid), p_only_open: false }).select());
    after(await refill(tournament.id));
  });
}

/** Flip Frenzy: een potje dat niet doorgaat. Beide spelers staan daarna weer in de rij. */
export async function dropMatch(matchId: string): Promise<Result> {
  return staff(async (me) => {
    const { id, tournament } = await matchOf(me, matchId);
    if (tournament.format !== "frenzy") throw new UserError("Dit kan alleen bij Flip Frenzy.");
    const [gone] = must(await db().from("matches").delete().eq("id", id).eq("done", false).eq("phase", "voorronde").select("machine_id, match_players(entry_id)"));
    // Niet meteen weer dezelfde twee, en liever een andere kast
    after(await refill(tournament.id, false, gone && { players: gone.match_players.map((p) => p.entry_id), machine: gone.machine_id }));
  });
}

/** Flip Frenzy: langer of korter doorspelen. Met 0 minuten stopt het loten nu; lopende potjes maak je af. */
export async function moveEnd(id: string, minutes: number): Promise<Result> {
  return staff(async (me) => {
    const t = await load(id, me);
    if (t.format !== "frenzy" || t.status !== "bezig") throw new UserError("Dit toernooi is niet bezig.");
    const from = Math.max(Date.now(), new Date(t.ends_at ?? 0).getTime());
    const ends = minutes === 0 ? Date.now() : from + int(minutes, "minuten", 1, 240) * 60e3;
    must(await db().from("tournaments").update({ ends_at: new Date(ends).toISOString() }).eq("id", t.id).select("id"));
    after(await refill(t.id));
  });
}

export async function setMatchMachine(matchId: string, machineId: string): Promise<Result> {
  return staff(async (me) => {
    const match = await matchOf(me, matchId);
    if (machineId) {
      const { data } = await db().from("machines").select("club_id").eq("id", uuid(machineId)).maybeSingle();
      if (data?.club_id !== match.club) throw new UserError("Deze kast staat niet bij deze club.");
    }
    must(await db().from("matches").update({ machine_id: machineId || null }).eq("id", match.id).select("id"));
    after(() => announceRound(match.tournament, (m) => m.id === match.id)); // ze moeten naar een andere kast
    after(await refill(match.tournament.id)); // de oude kast is weer vrij
  });
}

export async function addScore(id: string, input: { entry: string; machine: string; score: string }): Promise<Result> {
  return staff(async (me) => {
    const t = await load(id, me);
    if (t.status !== "bezig" || !isSolo(t.format)) throw new UserError("Start eerst het toernooi.");
    const { data: entry } = await db().from("entries").select("id").eq("id", uuid(input.entry)).eq("tournament_id", t.id).maybeSingle();
    if (!entry) throw new UserError("Kies een speler.");
    const { data: machine } = await db().from("machines").select("id").eq("id", uuid(input.machine)).eq("club_id", t.club_id).maybeSingle();
    if (!machine || (t.machine_ids.length && !t.machine_ids.includes(machine.id))) throw new UserError("Kies een kast van dit toernooi.");
    const score = t.format === "pingolf" ? int(input.score, "slagen", 1, 20) : int(input.score, "de score", 1, 999_999_999_999);
    must(await db().from("scores").insert({ tournament_id: t.id, entry_id: entry.id, machine_id: machine.id, score }).select("id"));
    return "Opgeslagen.";
  });
}

export async function deleteScore(scoreId: string): Promise<Result> {
  return staff(async (me) => {
    const { data } = await db().from("scores").select("id, tournaments!inner(club_id)").eq("id", uuid(scoreId)).maybeSingle();
    if (!data) return;
    own(me, data.tournaments.club_id);
    must(await db().from("scores").delete().eq("id", data.id).select("id"));
  });
}

export async function finishTournament(id: string): Promise<Result> {
  return staff(async (me) => {
    const t = await load(id, me);
    const play = await getPlay(t);
    if (play.matches.some((m) => !m.done)) throw new UserError("Vul eerst alle potjes van deze ronde in.");
    if (inFrenzy(play) && frenzyOpen(t)) throw new UserError("De speeltijd loopt nog.");
    if (play.matches.some((m) => m.phase === "finale") && !finaleDone(play.matches)) throw new UserError("Speel eerst de finale uit.");
    const table = standings(play.config, play.entries, play.matches, play.scores);
    must(await db().rpc("finish_tournament", { p_tournament: t.id, p_result: clubPoints(table) }).select());
    after(() => announceResult(t));
    return "De eindstand staat online.";
  });
}

export async function reopenTournament(id: string): Promise<Result> {
  return staff(async (me) => {
    const t = await load(id, me);
    const play = await getPlay(t);
    if (t.matchplay_id && !play.matches.length && !play.scores.length) throw new UserError("Deze uitslag komt van Match Play. Pas hem daar aan.");
    must(await db().from("entries").update({ final_position: null, club_points: null }).eq("tournament_id", t.id).select("id"));
    must(await db().from("tournaments").update({ status: "bezig", finished_at: null }).eq("id", t.id).select("id"));
  });
}

// ---------- Match Play en IFPA ----------

export async function linkMatchplay(id: string, link: string): Promise<Result> {
  return staff(async (me) => {
    const t = await load(id, me);
    const mp = link.trim() ? parseMatchplayId(link) : null;
    if (link.trim() && !mp) throw new UserError("Plak de link van je toernooi op app.matchplay.events.");
    must(await db().from("tournaments").update({ matchplay_id: mp, matchplay_snapshot: null, matchplay_synced_at: null }).eq("id", t.id).select("id"));
    if (!mp) return "Koppeling verwijderd.";
    if (!(await readSecret("matchplay"))) return "Gekoppeld. De stand loopt mee zodra er een Match Play-token is ingevuld.";
    const snapshot = await syncMatchplay(t.id, mp, 0);
    return ["Gekoppeld aan {naam}.", { naam: snapshot?.name || `Match Play ${mp}` }];
  });
}

export async function importMatchplay(link: string): Promise<Result> {
  return staff(async (me) => {
    const mp = parseMatchplayId(link);
    if (!mp) throw new UserError("Plak de link van je toernooi op app.matchplay.events.");
    const { data: known } = await db().from("tournaments").select("id").eq("matchplay_id", mp).eq("club_id", me.club_id).maybeSingle();
    if (known) await ga(`/beheer/toernooi/${known.id}`);
    const found = await fetchMatchplay(mp);
    const starts = found.startsAt ? new Date(found.startsAt) : new Date();
    const id = await insertTournament(me, {
      name: (found.name || `Match Play ${mp}`).padEnd(3, ".").slice(0, 80), description: "",
      starts_at: (Number.isNaN(starts.getTime()) ? new Date() : starts).toISOString(),
      format: "matchplay", group_size: 4, rounds_planned: 5, strikes: 3, max_players: null, machine_ids: [], matchplay_id: mp,
    });
    must(await db().from("tournaments").update({ matchplay_snapshot: found as unknown as Json, matchplay_synced_at: new Date().toISOString(), signup_open: false }).eq("id", id).select("id"));
    if (found.status === "completed") await saveResults(id, found);
    revalidatePath("/", "layout");
    await ga(`/beheer/toernooi/${id}`);
  });
}

export async function setIfpaTournament(id: string, value: string): Promise<Result> {
  return staff(async (me) => {
    const t = await load(id, me);
    const nr = value.trim() ? int(value.match(/(\d+)\/?$/)?.[1] ?? value, "het IFPA-toernooinummer", 1, 9_999_999) : null;
    must(await db().from("tournaments").update({ ifpa_tournament_id: nr, ...(nr ? { ifpa_submitted: true } : {}) }).eq("id", t.id).select("id"));
    return nr ? "IFPA-link opgeslagen." : "IFPA-link verwijderd.";
  });
}

const API: Record<SecretName, { name: string; test: (key: string) => Promise<unknown> }> = {
  matchplay: { name: "Match Play", test: testMatchplay },
  ifpa: { name: "IFPA", test: testIfpa },
  pinballmap: { name: "Pinball Map", test: testPinballmap },
};

export async function saveApiKey(name: SecretName, value: string): Promise<Result> {
  return owner(async () => {
    if (!Object.hasOwn(API, name)) throw new UserError("Onbekende koppeling.");
    const key = value.trim();
    if (!key) {
      await db().from("secrets").delete().eq("key", name);
      return "Sleutel verwijderd.";
    }
    if (!/^[\x21-\x7e]{8,2000}$/.test(key)) throw new UserError("Dit lijkt geen geldige sleutel. Kopieer hem opnieuw.");
    await API[name].test(key);
    await saveSecret(name, key);
    // Meteen vullen, dan hoef je niet tot morgen te wachten.
    const results = [];
    for (const feed of FEEDS.filter((f) => f.needs === name)) results.push(await runFeed(feed));
    return [results.every((r) => r.ok) ? "{naam} werkt. Alles is opgehaald." : "{naam} werkt, maar niet alles kwam binnen.", { naam: API[name].name }];
  });
}

export async function refreshFeed(key: string): Promise<Result> {
  return owner(async () => {
    const feed = FEEDS.find((f) => f.key === key);
    if (!feed) throw new UserError("Onbekende bron.");
    const res = await runFeed(feed, true);
    if (!res.ok) throw new UserError("Niet gelukt: {label}", { label: res.error ?? "" }); // {label} wordt zelf ook vertaald
    return ["{n} opgehaald.", { n: res.count.toLocaleString((await actieTaal()) === "en" ? "en-GB" : "nl-NL") }];
  });
}

// ---------- Kasten ----------

export type Picked = { ok: true; machine: MachineView } | { ok: false; error: string };

type MachineInput = { opdbId: string } | { name: string };

async function placeMachine(input: MachineInput, club_id: string): Promise<MachineView> {
  if (!("opdbId" in input)) {
    const name = str(input.name, "de naam van de kast", 2, 80);
    return { ...must(await db().from("machines").insert({ name, club_id }).select("*").single()), info: null };
  }
  const found = await getCatalog(String(input.opdbId).slice(0, 40));
  if (!found) throw new UserError("Deze kast staat niet in het register.");
  const { data: known } = await db().from("machines").select("id").eq("club_id", club_id).eq("opdb_id", found.opdb_id).order("active", { ascending: false }).limit(1).maybeSingle();
  const row = known
    ? must(await db().from("machines").update({ active: true }).eq("id", known.id).select("*").single())
    : must(await db().from("machines").insert({
      name: found.name.slice(0, 80), manufacturer: found.maker?.slice(0, 60) ?? null, year: found.year && found.year >= 1930 ? found.year : null, opdb_id: found.opdb_id, club_id,
    }).select("*").single());
  return { ...row, info: found };
}

export type ListMatch = { line: string; here: boolean; options: { id: string; name: string; maker: string | null; year: number | null; image: string | null }[] };

/** Zoekt voor elke regel van een geplakte lijst de kast in het register. */
export async function matchList(text: string): Promise<ListMatch[]> {
  const me = await requireStaff();
  const lines = [...new Set(cleanList(String(text).slice(0, 20_000)))].slice(0, 200);
  const known = new Set(must(await db().from("machines").select("opdb_id").eq("club_id", me.club_id)).map((m) => m.opdb_id));
  const out: ListMatch[] = new Array(lines.length);
  const queue = lines.map((line, i) => ({ line, i }));
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      let rows = await searchCatalog(job.line, 8);
      if (!rows.length && /[([]/.test(job.line)) rows = await searchCatalog(job.line.replace(/[([].*$/, ""), 8);
      out[job.i] = { line: job.line, here: known.has(rows[0]?.opdb_id ?? "-"), options: rows.map((c) => ({ id: c.opdb_id, name: c.name, maker: c.maker, year: c.year, image: c.image })) };
    }
  }));
  return out;
}

export async function placeList(list: MachineInput[]): Promise<Result> {
  return staff(async (me) => {
    if (!Array.isArray(list) || !list.length) throw new UserError("Kies minstens 1 kast.");
    for (const input of list.slice(0, 200)) await placeMachine(input, me.club_id);
    return list.length === 1 ? "1 kast staat in de zaal." : ["{n} kasten staan in de zaal.", { n: list.length }];
  });
}

export async function solveFault(id: string): Promise<Result> {
  return staff(async (me) => {
    const { data: f } = await db().from("faults").select("id, machines!inner(club_id)").eq("id", uuid(id)).maybeSingle();
    if (!f) throw new UserError("Deze melding is al weg.");
    own(me, f.machines.club_id);
    must(await db().from("faults").update({ solved_at: new Date().toISOString() }).eq("id", f.id).select("id"));
  });
}

/** Zet een kast uit het register in de zaal, of een eigen kast met alleen een naam. Staat hij er al, dan krijg je die terug. */
export async function pickMachine(input: MachineInput, forClub?: string): Promise<Picked> {
  let machine: MachineView | undefined;
  const res = await staff(async (me) => {
    const club_id = forClub ? uuid(forClub) : me.club_id;
    own(me, club_id);
    machine = await placeMachine(input, club_id);
  });
  return machine ? { ok: true, machine } : { ok: false, error: res.ok ? "Er ging iets mis." : res.error };
}

export async function changeMachine(id: string, action: "aan" | "uit" | "verwijder" | "dubbel"): Promise<Result> {
  return staff(async (me) => {
    const { data: m } = await db().from("machines").select("*").eq("id", uuid(id)).maybeSingle();
    if (!m) throw new UserError("Deze kast staat er niet meer.");
    own(me, m.club_id);
    if (action === "aan" || action === "uit") {
      must(await db().from("machines").update({ active: action === "aan" }).eq("id", m.id).select("id"));
      const running = must(await db().from("tournaments").select("id").eq("club_id", m.club_id).eq("format", "frenzy").eq("status", "bezig"));
      for (const t of running) after(await refill(t.id)); // een kast die terugkomt kan meteen meedoen
      return;
    }
    if (action === "dubbel") {
      must(await db().from("machines").insert({ name: `${m.name.slice(0, 76)} 2`, manufacturer: m.manufacturer, year: m.year, opdb_id: m.opdb_id, club_id: m.club_id }).select("id"));
      return "Tweede exemplaar staat erbij.";
    }
    const counts = await Promise.all([
      db().from("scores").select("id", { count: "exact", head: true }).eq("machine_id", m.id),
      db().from("matches").select("id", { count: "exact", head: true }).eq("machine_id", m.id),
      db().from("records").select("id", { count: "exact", head: true }).eq("machine_id", m.id).eq("status", "goed"),
    ]);
    if (counts.some((c) => c.count)) throw new UserError("Op deze kast is al gespeeld. Zet hem uit in plaats van hem te verwijderen.");
    must(await db().from("machines").delete().eq("id", m.id).select("id"));
  });
}

export async function renameMachine(id: string, name: string): Promise<Result> {
  return staff(async (me) => {
    const { data: m } = await db().from("machines").select("club_id").eq("id", uuid(id)).maybeSingle();
    own(me, m?.club_id);
    must(await db().from("machines").update({ name: str(name, "de naam van de kast", 2, 80) }).eq("id", id).select("id"));
  });
}

export async function judgeRecord(id: string, good: boolean): Promise<Result> {
  return staff(async (me) => {
    const { data: r } = await db().from("records").select("id, photo, player_id, machines!inner(club_id)").eq("id", uuid(id)).maybeSingle();
    if (!r) throw new UserError("Deze score is al verwerkt.");
    own(me, r.machines.club_id);
    if (good) must(await db().rpc("approve_record", { p_record: r.id }).select());
    else {
      must(await db().from("records").delete().eq("id", r.id).select("id"));
      if (r.player_id) await tidyPlayers([r.player_id]);
    }
    // De bewijsfoto is na de keuring niet meer nodig.
    if (r.photo) {
      await db().storage.from("scores").remove([r.photo]);
      if (good) await db().from("records").update({ photo: null }).eq("id", r.id);
    }
  });
}

// ---------- Spelers (eigenaar) ----------

/** Een speler toevoegen zonder toernooi. */
export async function createPlayer(who: { name: string; ifpa: number | null; mp: number | null }): Promise<Result> {
  return owner(async () => {
    const name = playerName(who.name);
    must(await db().rpc("player_for", {
      p_name: name, p_ifpa: optionalInt(who.ifpa, "het IFPA-nummer", 1, 9_999_999) as number, p_mp: optionalInt(who.mp, "het Match Play-nummer", 1, 99_999_999) as number, p_trust: true,
    }));
    return ["{naam} staat erbij.", { naam: name }];
  });
}

export async function renamePlayer(id: string, name: string): Promise<Result> {
  return owner(async () => {
    must(await db().rpc("rename_player", { p_player: uuid(id), p_name: playerName(name) }).select());
    return "Opgeslagen.";
  });
}

/** Nummers op de wereldlijst en bij de IFPA verbeteren. Leeg haalt de koppeling weg. */
export async function setPlayerNumbers(id: string, ifpa: string, mp: string): Promise<Result> {
  return owner(async () => {
    const ifpa_id = optionalInt(ifpa, "het IFPA-nummer", 1, 9_999_999), mp_id = optionalInt(mp, "het Match Play-nummer", 1, 99_999_999);
    const { error } = await db().from("players").update({ ifpa_id, mp_id, ifpa_rank: null, ifpa_points: null, ifpa_synced_at: null }).eq("id", uuid(id));
    if (error?.code === "23505") throw new UserError("Dit nummer hoort al bij een andere speler.");
    if (error) throw new Error(error.message);
    return "Opgeslagen.";
  });
}

export async function mergePlayers(from: string, to: string): Promise<Result> {
  return owner(async () => {
    must(await db().rpc("merge_players", { p_from: uuid(from), p_to: uuid(to) }).select());
    return "Samengevoegd.";
  });
}

export async function forgetPlayer(id: string): Promise<Result> {
  return owner(async () => {
    must(await db().rpc("forget_player", { p_player: uuid(id) }).select());
    return "De naam is overal weggehaald.";
  });
}

// ---------- Foto's en club ----------

export async function uploadPhoto(form: FormData): Promise<Result> {
  return owner(async () => {
    const file = form.get("file");
    if (!(file instanceof File) || !["image/webp", "image/jpeg"].includes(file.type) || file.size > 4_000_000)
      throw new UserError("Deze foto kan niet worden geplaatst. Kies een andere foto.");
    const path = `${randomBytes(12).toString("hex")}.${file.type === "image/webp" ? "webp" : "jpg"}`;
    const { error } = await db().storage.from("fotos").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
    if (error) throw new Error(error.message);
    must(await db().from("photos").insert({
      path, alt: multiline(form.get("alt"), 140),
      width: int(form.get("width"), "breedte", 1, 10000), height: int(form.get("height"), "hoogte", 1, 10000),
    }).select("id"));
  });
}

export async function changePhoto(id: string, input: { alt: string } | "verwijder"): Promise<Result> {
  return owner(async () => {
    if (input !== "verwijder") {
      must(await db().from("photos").update({ alt: multiline(input.alt, 140) }).eq("id", uuid(id)).select("id"));
      return;
    }
    const [row] = must(await db().from("photos").delete().eq("id", uuid(id)).select("path"));
    if (row) await db().storage.from("fotos").remove([row.path]);
  });
}

export async function saveClub(_: Result | null, form: FormData): Promise<Result> {
  return manager(async (me) => {
    const link = (key: string, host: string) => {
      const v = String(form.get(key) ?? "").trim().slice(0, 200);
      if (v && !new RegExp(`^https://(www\\.)?${host}(/[^\\s"<>]*)?$`).test(v)) throw new UserError("Plak de volledige link, die begint met https://.");
      return v;
    };
    const email = multiline(form.get("email"), 120);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new UserError("Dit e-mailadres klopt niet.");
    must(await db().from("clubs").update({
      name: str(form.get("name"), "de naam van de club", 2, 60), city: multiline(form.get("city"), 60),
      address: multiline(form.get("address"), 120), area: multiline(form.get("area"), 80), hours: multiline(form.get("hours"), 600),
      email, phone: multiline(form.get("phone"), 30), website: link("website", "[a-z0-9.-]+\\.[a-z]{2,}"),
      instagram: link("instagram", "instagram\\.com"), facebook: link("facebook", "facebook\\.com"),
    }).eq("id", me.club_id).select("id"));
    return "Opgeslagen.";
  });
}

/** Keurt een aangemelde club goed en maakt meteen de eerste login. Het wachtwoord zie je een keer. */
export async function approveClub(id: string): Promise<Result> {
  return owner(async () => {
    const club = must(await db().from("clubs").select("*").eq("id", uuid(id)).single());
    if (club.status === "actief") throw new UserError("Deze club doet al mee.");
    const username = club.slug.replace(/[^a-z0-9]/g, "").slice(0, 18).padEnd(3, "1") + randomBytes(1).toString("hex");
    const secret = randomBytes(9).toString("base64url");
    const { data, error } = await db().auth.admin.createUser({ email: loginEmail(username), password: secret, email_confirm: true });
    if (error || !data.user) throw new Error(error?.message);
    must(await db().from("staff").insert({ user_id: data.user.id, username, display_name: (club.contact_name || club.name).slice(0, 40), role: "beheerder", club_id: club.id }).select("user_id"));
    must(await db().from("clubs").update({ status: "actief" }).eq("id", club.id).select("id"));
    return `${username} / ${secret}`;
  });
}

export async function rejectClub(id: string): Promise<Result> {
  return owner(async () => {
    must(await db().from("clubs").delete().eq("id", uuid(id)).eq("status", "aangevraagd").select("id"));
  });
}

export async function deleteGameScore(id: string): Promise<Result> {
  return owner(async () => {
    must(await db().from("game_scores").delete().eq("id", uuid(id)).select("id"));
  });
}

// ---------- Accounts ----------

const password = (value: unknown) => {
  const p = String(value ?? "");
  if (p.length < 10) throw new UserError("Kies een wachtwoord van minimaal 10 tekens.");
  if (p.length > 72) throw new UserError("Kies een wachtwoord van maximaal 72 tekens.");
  return p;
};

export async function changePassword(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => {
    const me = await requireStaff();
    await limit("wachtwoord", 8, 600, me.user_id);
    const next = password(form.get("next"));
    const supabase = await authClient();
    const { error: wrong } = await supabase.auth.signInWithPassword({ email: loginEmail(me.username), password: String(form.get("current") ?? "") });
    if (wrong) throw new UserError("Je huidige wachtwoord klopt niet.");
    const { error } = await db().auth.admin.updateUserById(me.user_id, { password: next });
    if (error) throw new UserError("Dit wachtwoord kan niet worden gebruikt. Kies een ander.");
    await supabase.auth.signInWithPassword({ email: loginEmail(me.username), password: next });
    return "Je nieuwe wachtwoord is ingesteld.";
  });
}

export async function addStaff(_: Result | null, form: FormData): Promise<Result> {
  return manager(async (me) => {
    const username = String(form.get("username") ?? "").trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,24}$/.test(username)) throw new UserError("Gebruik voor de gebruikersnaam 3 tot 24 kleine letters of cijfers.");
    const display_name = str(form.get("display_name"), "een naam", 2, 40);
    const { data, error } = await db().auth.admin.createUser({
      email: loginEmail(username), password: password(form.get("password")), email_confirm: true,
    });
    if (error?.message.includes("already")) throw new UserError("Deze gebruikersnaam bestaat al.");
    if (error || !data.user) throw new Error(error?.message);
    must(await db().from("staff").insert({ user_id: data.user.id, username, display_name, role: "host", club_id: me.club_id }).select("user_id"));
    return ["{naam} kan nu inloggen als {gebruiker}.", { naam: display_name, gebruiker: username }];
  });
}

async function staffMember(me: Staff, userId: string) {
  const { data } = await db().from("staff").select("role, club_id, username").eq("user_id", uuid(userId)).maybeSingle();
  if (!data || data.role === "eigenaar") throw new UserError("Dit account kan niet worden aangepast.");
  own(me, data.club_id);
  if (data.role === "beheerder" && me.role !== "eigenaar") throw new UserError("Alleen de eigenaar van de site kan een beheerder aanpassen.");
  return data;
}

/** Nieuw wachtwoord voor een host die het zijne kwijt is. */
export async function resetPassword(userId: string): Promise<Result> {
  return manager(async (me) => {
    const { username } = await staffMember(me, userId);
    const secret = randomBytes(9).toString("base64url");
    const { error } = await db().auth.admin.updateUserById(userId, { password: secret });
    if (error) throw new Error(error.message);
    return `${username} / ${secret}`;
  });
}

export async function removeStaff(userId: string): Promise<Result> {
  return manager(async (me) => {
    if (uuid(userId) === me.user_id) throw new UserError("Je kunt je eigen account niet verwijderen.");
    await staffMember(me, userId);
    const { error } = await db().auth.admin.deleteUser(userId);
    if (error) throw new Error(error.message);
  });
}
