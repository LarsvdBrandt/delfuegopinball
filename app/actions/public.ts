"use server";
import { revalidatePath } from "next/cache";
import { findTable } from "@/components/game/tables/catalog";
import { getTournament } from "@/lib/data";
import { db, must } from "@/lib/db";
import { attempt, type Result, UserError } from "@/lib/errors";
import { limit } from "@/lib/secrets";
import { int, optionalInt, playerName, str, uuid } from "@/lib/validate";

export async function signup(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => {
    if (form.get("website")) return "Je bent aangemeld."; // honeypot: alleen bots vullen dit in
    const tournament = uuid(form.get("tournament"));
    const name = playerName(form.get("name"));
    const ifpa = optionalInt(form.get("ifpa"), "je IFPA-nummer", 1, 9_999_999);
    await limit("aanmelden", 12, 600);
    const [row] = must(await db().rpc("signup", { p_tournament: tournament, p_name: name, p_ifpa: ifpa as number, p_by_staff: false }));
    revalidatePath("/", "layout");
    if (row.already) return `${name} staat al op de lijst.`;
    return row.entry_status === "wachtlijst"
      ? "Het toernooi zit vol. Je staat op de wachtlijst."
      : "Je doet mee! Tot dan.";
  });
}

async function byKey(key: string) {
  await limit("scoor", 240, 600);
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
    revalidatePath(`/toernooien/${t.slug}`);
  });
}

export async function addScoreByKey(key: string, input: { entry: string; machine: string; score: string }): Promise<Result> {
  return attempt(async () => {
    const t = await byKey(key);
    if (t.format !== "highscore") throw new UserError("Dit toernooi werkt niet met losse scores.");
    await insertScore(t.id, input);
    revalidatePath(`/toernooien/${t.slug}`);
    return "Score opgeslagen.";
  });
}

async function insertScore(tournament: string, input: { entry: string; machine: string; score: string }) {
  const score = int(input.score, "de score", 1, 99_999_999_999);
  const { data: entry } = await db().from("entries").select("id")
    .eq("id", uuid(input.entry)).eq("tournament_id", tournament).eq("status", "aangemeld").maybeSingle();
  if (!entry) throw new UserError("Kies een speler.");
  must(await db().from("scores").insert({ tournament_id: tournament, entry_id: entry.id, machine_id: uuid(input.machine), score }).select("id"));
}

export async function startGame(kast: string): Promise<string | null> {
  try {
    const table = findTable(kast);
    if (!table) return null;
    await limit("spel", 60, 600);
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
    await limit("highscore", 20, 600);
    const now = new Date();
    const [game] = must(await db().from("game_sessions").update({ used_at: now.toISOString() })
      .eq("id", uuid(session)).is("used_at", null).select("started_at, kast"));
    const seconds = game ? (now.getTime() - new Date(game.started_at).getTime()) / 1000 : 0;
    const table = findTable(game?.kast); // de kast komt uit de sessie, niet van de speler
    if (!table || seconds < 5 || seconds > 4 * 3600 || score > seconds * table.max) throw new UserError("Deze score kunnen we niet opslaan.");
    must(await db().from("game_scores").insert({ session_id: session, kast: table.slug, name, score }).select("id"));
    revalidatePath("/");
    revalidatePath("/spelen");
    return "Je staat op de lijst!";
  });
}
