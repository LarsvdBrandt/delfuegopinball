"use server";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authClient, loginEmail, requireOwner, requireStaff } from "@/lib/auth";
import { getPlay, getTournament, type Tournament } from "@/lib/data";
import { db, must } from "@/lib/db";
import { activeEntries, clubPoints, nextRound, standings } from "@/lib/engine";
import { attempt, type Result, UserError } from "@/lib/errors";
import { fromLocalInput } from "@/lib/format";
import { type IfpaPlayer, searchIfpa, syncIfpa, testIfpa } from "@/lib/ifpa";
import { fetchMatchplay, parseMatchplayId, syncMatchplay, testMatchplay } from "@/lib/matchplay";
import { limit, readSecret, type SecretName, saveSecret } from "@/lib/secrets";
import { int, multiline, optionalInt, playerName, str, uuid } from "@/lib/validate";

/** Elke beheeractie loopt hierdoor: eerst inlogcontrole, daarna alle pagina's verversen. */
const staff = (work: () => Promise<string | void>): Promise<Result> =>
  attempt(async () => {
    await requireStaff();
    const message = await work();
    revalidatePath("/", "layout");
    return message;
  });

const owner = (work: (me: string) => Promise<string | void>): Promise<Result> =>
  attempt(async () => {
    const me = await requireOwner();
    const message = await work(me.user_id);
    revalidatePath("/", "layout");
    return message;
  });

async function load(id: string): Promise<Tournament> {
  const t = await getTournament({ id: uuid(id) });
  if (!t) throw new UserError("Dit toernooi bestaat niet meer.");
  return t;
}

// ---------- Toernooien ----------

function readTournament(form: FormData) {
  const format = String(form.get("format"));
  if (!["matchplay", "strikes", "highscore"].includes(format)) throw new UserError("Kies een spelvorm.");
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
  };
}

const slugify = (name: string) =>
  name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "toernooi";

async function insertTournament(values: ReturnType<typeof readTournament> & { visible?: boolean; matchplay_id?: number | null }) {
  const me = await requireStaff();
  for (let i = 0; ; i++) {
    const { data, error } = await db().from("tournaments").insert({
      ...values,
      slug: slugify(values.name) + (i ? `-${randomBytes(2).toString("hex")}` : ""),
      score_key: randomBytes(12).toString("base64url"),
      created_by: me.user_id,
    }).select("id").single();
    if (data) return data.id;
    if (i > 4 || !error?.message.includes("tournaments_slug_key")) throw new Error(error?.message);
  }
}

export async function createTournament(_: Result | null, form: FormData): Promise<Result> {
  return staff(async () => {
    const id = await insertTournament(readTournament(form));
    revalidatePath("/", "layout");
    redirect(`/beheer/toernooi/${id}`);
  });
}

export async function updateTournament(_: Result | null, form: FormData): Promise<Result> {
  return staff(async () => {
    const t = await load(String(form.get("id")));
    const values = readTournament(form);
    if (t.status !== "gepland" && (values.format !== t.format || values.group_size !== t.group_size || values.strikes !== t.strikes))
      throw new UserError("De spelvorm kan niet meer veranderen nu het toernooi loopt.");
    must(await db().from("tournaments").update(values).eq("id", t.id).select("id"));
    return "Opgeslagen.";
  });
}

export async function createPractice(): Promise<Result> {
  return staff(async () => {
    const id = await insertTournament({
      name: "Oefentoernooi", description: "Alleen zichtbaar voor de organisatie. Probeer gerust alles uit.",
      starts_at: new Date().toISOString(), format: "matchplay", group_size: 4, rounds_planned: 3, strikes: 3,
      max_players: null, machine_ids: [], visible: false,
    });
    for (let i = 1; i <= 8; i++)
      must(await db().rpc("signup", { p_tournament: id, p_name: `Oefenspeler ${i}`, p_ifpa: null as never, p_by_staff: true }));
    redirect(`/beheer/toernooi/${id}`);
  });
}

export async function deleteTournament(id: string): Promise<Result> {
  return staff(async () => {
    const t = await load(id);
    const { data: entries } = await db().from("entries").select("player_id").eq("tournament_id", t.id);
    must(await db().from("tournaments").delete().eq("id", t.id).select("id"));
    // Spelers zonder IFPA-nummer die nergens anders meededen, ruimen we mee op.
    for (const { player_id } of entries ?? []) {
      const { count } = await db().from("entries").select("id", { count: "exact", head: true }).eq("player_id", player_id);
      if (count === 0) await db().from("players").delete().eq("id", player_id).is("ifpa_id", null);
    }
    redirect("/beheer");
  });
}

export async function setFlag(id: string, flag: "signup_open" | "visible" | "ifpa_submitted", value: boolean): Promise<Result> {
  return staff(async () => {
    if (!["signup_open", "visible", "ifpa_submitted"].includes(flag)) throw new UserError("Onbekende instelling.");
    must(await db().from("tournaments").update({ [flag]: Boolean(value) } as { visible: boolean }).eq("id", uuid(id)).select("id"));
  });
}

// ---------- Spelers ----------

export async function addEntry(id: string, name: string, ifpa: string): Promise<Result> {
  return staff(async () => {
    const [row] = must(await db().rpc("signup", {
      p_tournament: uuid(id), p_name: playerName(name),
      p_ifpa: optionalInt(ifpa, "het IFPA-nummer", 1, 9_999_999) as number, p_by_staff: true,
    }));
    if (row.already) return `${name} stond al op de lijst.`;
    return row.entry_status === "wachtlijst" ? `${name} staat op de wachtlijst.` : `${name} doet mee.`;
  });
}

export async function changeEntry(entryId: string, action: "verwijder" | "stop" | "doet-mee"): Promise<Result> {
  return staff(async () => {
    const { data: entry } = await db().from("entries").select("id, tournament_id, tournaments(status)").eq("id", uuid(entryId)).maybeSingle();
    if (!entry) throw new UserError("Deze speler staat niet meer op de lijst.");
    if (entry.tournaments?.status === "afgelopen") throw new UserError("Dit toernooi is al afgelopen.");
    if (action === "verwijder") {
      const { count: played } = await db().from("match_players").select("match_id", { count: "exact", head: true }).eq("entry_id", entry.id);
      if (played) throw new UserError("Deze speler heeft al gespeeld. Kies 'Stopt ermee'.");
      must(await db().from("entries").delete().eq("id", entry.id).select("id"));
    } else if (action === "stop") {
      const { data: last } = await db().from("matches").select("round").eq("tournament_id", entry.tournament_id)
        .order("round", { ascending: false }).limit(1).maybeSingle();
      must(await db().from("entries").update({ status: "gestopt", dropped_round: last?.round ?? 0 }).eq("id", entry.id).select("id"));
    } else {
      must(await db().from("entries").update({ status: "aangemeld", dropped_round: null }).eq("id", entry.id).select("id"));
    }
  });
}

export async function setPlayerIfpa(playerId: string, ifpa: string): Promise<Result> {
  return staff(async () => {
    const value = optionalInt(ifpa, "het IFPA-nummer", 1, 9_999_999);
    const { error } = await db().from("players")
      .update({ ifpa_id: value, ifpa_rank: null, ifpa_points: null, ifpa_synced_at: null }).eq("id", uuid(playerId));
    if (error?.code === "23505") throw new UserError("Dit IFPA-nummer hoort al bij een andere speler.");
    if (error) throw new Error(error.message);
    return "IFPA-nummer opgeslagen.";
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

async function drawRound(t: Tournament) {
  const play = await getPlay(t);
  if (t.format === "highscore") throw new UserError("Een highscore-toernooi heeft geen rondes.");
  const round = Math.max(0, ...play.matches.map((m) => m.round)) + 1;
  const matches = nextRound(play.config, play.entries, play.matches);
  if (!matches.length) throw new UserError("Er zijn minstens 2 spelers nodig.");
  must(await db().rpc("create_round", { p_tournament: t.id, p_round: round, p_matches: matches }).select());
}

export async function startNextRound(id: string): Promise<Result> {
  return staff(async () => {
    const t = await load(id);
    if (t.format !== "highscore") return drawRound(t);
    const play = await getPlay(t);
    if (activeEntries(play.config, play.entries, []).length < 2) throw new UserError("Er zijn minstens 2 spelers nodig.");
    if (!play.config.machineIds.length) throw new UserError("Voeg eerst een kast toe, anders is er niets om op te scoren.");
    must(await db().from("tournaments").update({ status: "bezig", signup_open: false }).eq("id", t.id).eq("status", "gepland").select("id"));
  });
}

export async function redrawRound(id: string): Promise<Result> {
  return staff(async () => {
    const t = await load(id);
    const { matches } = await getPlay(t);
    const round = Math.max(0, ...matches.map((m) => m.round));
    const last = matches.filter((m) => m.round === round);
    if (!last.length || t.status !== "bezig") throw new UserError("Er is geen ronde om opnieuw te loten.");
    if (last.some((m) => m.done && m.players.length > 1)) throw new UserError("Er is al een uitslag ingevuld. Wis die eerst.");
    must(await db().from("matches").delete().eq("tournament_id", t.id).eq("round", round).select("id"));
    await drawRound(t);
    return "Opnieuw geloot.";
  });
}

export async function saveMatch(matchId: string, order: string[]): Promise<Result> {
  return staff(async () => {
    must(await db().rpc("save_match", { p_match: uuid(matchId), p_order: order.map(uuid), p_only_open: false }).select());
  });
}

export async function setMatchMachine(matchId: string, machineId: string): Promise<Result> {
  return staff(async () => {
    must(await db().from("matches").update({ machine_id: machineId ? uuid(machineId) : null }).eq("id", uuid(matchId)).select("id"));
  });
}

export async function addScore(id: string, input: { entry: string; machine: string; score: string }): Promise<Result> {
  return staff(async () => {
    const t = await load(id);
    if (t.status !== "bezig") throw new UserError("Start eerst het toernooi.");
    const { data: entry } = await db().from("entries").select("id").eq("id", uuid(input.entry)).eq("tournament_id", t.id).maybeSingle();
    if (!entry) throw new UserError("Kies een speler.");
    must(await db().from("scores").insert({
      tournament_id: t.id, entry_id: entry.id, machine_id: uuid(input.machine), score: int(input.score, "de score", 1, 99_999_999_999),
    }).select("id"));
    return "Score opgeslagen.";
  });
}

export async function deleteScore(scoreId: string): Promise<Result> {
  return staff(async () => {
    must(await db().from("scores").delete().eq("id", uuid(scoreId)).select("id"));
  });
}

export async function finishTournament(id: string): Promise<Result> {
  return staff(async () => {
    const t = await load(id);
    const play = await getPlay(t);
    if (play.matches.some((m) => !m.done)) throw new UserError("Vul eerst alle potjes van deze ronde in.");
    const table = standings(play.config, play.entries, play.matches, play.scores);
    must(await db().rpc("finish_tournament", { p_tournament: t.id, p_result: clubPoints(table) }).select());
    return "Toernooi afgerond. De eindstand staat online.";
  });
}

export async function reopenTournament(id: string): Promise<Result> {
  return staff(async () => {
    const t = await load(id);
    must(await db().from("entries").update({ final_position: null, club_points: null }).eq("tournament_id", t.id).select("id"));
    must(await db().from("tournaments").update({ status: "bezig", finished_at: null }).eq("id", t.id).select("id"));
  });
}

// ---------- Match Play en IFPA ----------

export async function linkMatchplay(id: string, link: string): Promise<Result> {
  return staff(async () => {
    const mp = link.trim() ? parseMatchplayId(link) : null;
    if (link.trim() && !mp) throw new UserError("Plak de link van je toernooi op app.matchplay.events.");
    must(await db().from("tournaments").update({ matchplay_id: mp, matchplay_snapshot: null, matchplay_synced_at: null }).eq("id", uuid(id)).select("id"));
    if (!mp) return "Koppeling verwijderd.";
    if (!(await readSecret("matchplay"))) return "Gekoppeld. Vul bij Instellingen een Match Play-token in om de stand te laten meelopen.";
    const snapshot = await syncMatchplay(id, mp, 0);
    return `Gekoppeld aan ${snapshot?.name || `Match Play ${mp}`}.`;
  });
}

export async function importMatchplay(link: string): Promise<Result> {
  return staff(async () => {
    const mp = parseMatchplayId(link);
    if (!mp) throw new UserError("Plak de link van je toernooi op app.matchplay.events.");
    const found = await fetchMatchplay(mp);
    const starts = found.startsAt ? new Date(found.startsAt) : new Date();
    const id = await insertTournament({
      name: (found.name || `Match Play ${mp}`).padEnd(3, ".").slice(0, 80), description: "",
      starts_at: (Number.isNaN(starts.getTime()) ? new Date() : starts).toISOString(),
      format: "matchplay", group_size: 4, rounds_planned: 5, strikes: 3, max_players: null, machine_ids: [], matchplay_id: mp,
    });
    must(await db().from("tournaments").update({ matchplay_snapshot: found, matchplay_synced_at: new Date().toISOString(), signup_open: false }).eq("id", id).select("id"));
    revalidatePath("/", "layout");
    redirect(`/beheer/toernooi/${id}`);
  });
}

export async function setIfpaTournament(id: string, value: string): Promise<Result> {
  return staff(async () => {
    const nr = value.trim() ? int(value.match(/(\d+)\/?$/)?.[1] ?? value, "het IFPA-toernooinummer", 1, 9_999_999) : null;
    must(await db().from("tournaments").update({ ifpa_tournament_id: nr, ...(nr ? { ifpa_submitted: true } : {}) }).eq("id", uuid(id)).select("id"));
    return nr ? "IFPA-link opgeslagen." : "IFPA-link verwijderd.";
  });
}

export async function saveApiKey(name: SecretName, value: string): Promise<Result> {
  return owner(async () => {
    if (name !== "ifpa" && name !== "matchplay") throw new UserError("Onbekende koppeling.");
    const key = value.trim();
    if (!key) {
      await db().from("secrets").delete().eq("key", name);
      return "Sleutel verwijderd.";
    }
    if (!/^[\x21-\x7e]{8,2000}$/.test(key)) throw new UserError("Dit lijkt geen geldige sleutel. Kopieer hem opnieuw.");
    if (name === "ifpa") {
      await testIfpa(key);
      await saveSecret(name, key);
      return "De IFPA-koppeling werkt.";
    }
    const who = await testMatchplay(key);
    await saveSecret(name, key);
    return `De koppeling werkt. Verbonden met ${who} op Match Play.`;
  });
}

export async function syncNow(): Promise<Result> {
  return staff(async () => syncIfpa());
}

// ---------- Kasten, foto's, club ----------

export async function addMachine(input: { name: string; manufacturer?: string; year?: number | null; opdbId?: string }): Promise<Result> {
  return staff(async () => {
    const name = str(input.name, "de naam van de kast", 1, 80);
    must(await db().from("machines").insert({
      name, manufacturer: input.manufacturer ? str(input.manufacturer, "de fabrikant", 1, 60) : null,
      year: optionalInt(input.year ?? null, "het jaar", 1930, 2100), opdb_id: input.opdbId?.slice(0, 40) ?? null,
    }).select("id"));
    return `${name} staat erbij.`;
  });
}

export async function changeMachine(id: string, action: "aan" | "uit" | "verwijder"): Promise<Result> {
  return staff(async () => {
    if (action !== "verwijder") {
      must(await db().from("machines").update({ active: action === "aan" }).eq("id", uuid(id)).select("id"));
      return;
    }
    const { count } = await db().from("scores").select("id", { count: "exact", head: true }).eq("machine_id", uuid(id));
    const { count: used } = await db().from("matches").select("id", { count: "exact", head: true }).eq("machine_id", id);
    if (count || used) throw new UserError("Op deze kast is al gespeeld. Zet hem uit in plaats van hem te verwijderen.");
    must(await db().from("machines").delete().eq("id", id).select("id"));
  });
}

export async function uploadPhoto(form: FormData): Promise<Result> {
  return staff(async () => {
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
  return staff(async () => {
    if (input !== "verwijder") {
      must(await db().from("photos").update({ alt: multiline(input.alt, 140) }).eq("id", uuid(id)).select("id"));
      return;
    }
    const [row] = must(await db().from("photos").delete().eq("id", uuid(id)).select("path"));
    if (row) await db().storage.from("fotos").remove([row.path]);
  });
}

export async function saveClub(_: Result | null, form: FormData): Promise<Result> {
  return owner(async () => {
    const link = (key: string, host: string) => {
      const v = String(form.get(key) ?? "").trim();
      if (v && !new RegExp(`^https://(www\\.)?${host}/[^\\s"<>]+$`).test(v)) throw new UserError(`Plak de volledige link van je ${key}-pagina.`);
      return v;
    };
    const email = multiline(form.get("email"), 120);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new UserError("Dit e-mailadres klopt niet.");
    must(await db().from("settings").upsert({
      key: "club", updated_at: new Date().toISOString(),
      value: {
        adres: multiline(form.get("adres"), 120), wijk: multiline(form.get("wijk"), 80),
        openingstijden: multiline(form.get("openingstijden"), 600), email, telefoon: multiline(form.get("telefoon"), 30),
        instagram: link("instagram", "instagram\\.com"), facebook: link("facebook", "facebook\\.com"),
      },
    }).select("key"));
    return "Opgeslagen.";
  });
}

export async function deleteGameScore(id: string): Promise<Result> {
  return staff(async () => {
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
  return owner(async () => {
    const username = String(form.get("username") ?? "").trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,24}$/.test(username)) throw new UserError("Gebruik voor de gebruikersnaam 3 tot 24 kleine letters of cijfers.");
    const display_name = str(form.get("display_name"), "een naam", 2, 40);
    const { data, error } = await db().auth.admin.createUser({
      email: loginEmail(username), password: password(form.get("password")), email_confirm: true,
    });
    if (error?.message.includes("already")) throw new UserError("Deze gebruikersnaam bestaat al.");
    if (error || !data.user) throw new Error(error?.message);
    must(await db().from("staff").insert({ user_id: data.user.id, username, display_name, role: "host" }).select("user_id"));
    return `${display_name} kan nu inloggen als ${username}.`;
  });
}

export async function removeStaff(userId: string): Promise<Result> {
  return owner(async (me) => {
    if (uuid(userId) === me) throw new UserError("Je kunt je eigen account niet verwijderen.");
    const { data: target } = await db().from("staff").select("role").eq("user_id", userId).maybeSingle();
    if (!target || target.role === "eigenaar") throw new UserError("Dit account kan niet worden verwijderd.");
    const { error } = await db().auth.admin.deleteUser(userId);
    if (error) throw new Error(error.message);
  });
}
