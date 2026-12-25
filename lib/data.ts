import "server-only";
import { cache } from "react";
import { db, must } from "./db";
import type { Config, Entry, Format, Match, Score } from "./engine";
import { type MatchplaySnapshot, syncMatchplay } from "./matchplay";
import type { Tables } from "./database.types";

export type Tournament = Omit<Tables<"tournaments">, "matchplay_snapshot" | "format"> & {
  format: Format;
  matchplay_snapshot: MatchplaySnapshot | null;
};
export type Machine = Tables<"machines">;
export type Photo = Tables<"photos">;
export type Club = {
  adres: string; wijk: string; openingstijden: string; email: string; telefoon: string; instagram: string; facebook: string;
};

const asTournament = (row: Tables<"tournaments">) => row as unknown as Tournament;

export const getClub = cache(async (): Promise<Club> => {
  const { data } = await db().from("settings").select("value").eq("key", "club").maybeSingle();
  const empty: Club = { adres: "", wijk: "", openingstijden: "", email: "", telefoon: "", instagram: "", facebook: "" };
  return { ...empty, ...(data?.value as Partial<Club> | undefined) };
});

export type TournamentCard = Tournament & { players: number };

export async function listTournaments(all = false): Promise<TournamentCard[]> {
  let query = db().from("tournaments").select("*, entries(count)").eq("entries.status", "aangemeld")
    .order("starts_at", { ascending: false }).limit(200);
  if (!all) query = query.eq("visible", true);
  return must(await query).map(({ entries, ...row }) => ({
    ...asTournament(row as Tables<"tournaments">),
    players: (entries as unknown as { count: number }[])[0]?.count ?? 0,
  }));
}

export async function getTournament(by: { slug: string } | { id: string } | { score_key: string }): Promise<Tournament | null> {
  const [column, value] = Object.entries(by)[0] as ["slug" | "id" | "score_key", string];
  if (column === "id" && !/^[0-9a-f-]{36}$/.test(value)) return null;
  const { data, error } = await db().from("tournaments").select("*").eq(column, value).maybeSingle();
  if (error) throw new Error(error.message);
  return data && asTournament(data);
}

export type EntryRow = Entry & { playerId: string; ifpaId: number | null; finalPosition: number | null };
export type Play = { config: Config; entries: EntryRow[]; matches: Match[]; scores: (Score & { id: string })[]; machines: Machine[] };

/** Alles wat nodig is om een toernooi te tonen of verder te laten lopen. */
export async function getPlay(t: Tournament): Promise<Play> {
  const [entries, matches, scores, machines] = await Promise.all([
    db().from("entries").select("*, players(ifpa_id)").eq("tournament_id", t.id).order("created_at"),
    db().from("matches").select("*, match_players(entry_id, seat, place)").eq("tournament_id", t.id).order("round").order("position"),
    db().from("scores").select("*").eq("tournament_id", t.id).order("created_at", { ascending: false }),
    db().from("machines").select("*").order("name"),
  ]);
  const allMachines = must(machines);
  const chosen = t.machine_ids.filter((id) => allMachines.some((m) => m.id === id));
  return {
    config: {
      format: t.format,
      groupSize: t.group_size as 2 | 4,
      strikes: t.strikes,
      machineIds: chosen.length ? chosen : allMachines.filter((m) => m.active).map((m) => m.id),
    },
    entries: must(entries).map((e) => ({
      id: e.id, name: e.name, status: e.status as Entry["status"], droppedRound: e.dropped_round,
      playerId: e.player_id, ifpaId: e.players?.ifpa_id ?? null, finalPosition: e.final_position,
    })),
    matches: must(matches).map((m) => ({
      id: m.id, round: m.round, position: m.position, machineId: m.machine_id, done: m.done,
      players: m.match_players.map((p) => ({ entryId: p.entry_id, seat: p.seat, place: p.place })).sort((a, b) => a.seat - b.seat),
    })),
    scores: must(scores).map((s) => ({ id: s.id, entryId: s.entry_id, machineId: s.machine_id, score: s.score })),
    machines: allMachines,
  };
}

/** Stand van een gekoppeld Match Play-toernooi, zo vers als hun API toestaat. */
export async function matchplayStandings(t: Tournament): Promise<MatchplaySnapshot | null> {
  if (!t.matchplay_id) return null;
  if (t.matchplay_snapshot?.status === "completed") return t.matchplay_snapshot;
  try {
    return (await syncMatchplay(t.id, t.matchplay_id, t.status === "bezig" ? 20 : 900)) ?? t.matchplay_snapshot;
  } catch {
    return t.matchplay_snapshot; // geen token of Match Play is onbereikbaar: toon wat we hebben
  }
}

export async function listMachines(): Promise<Machine[]> {
  return must(await db().from("machines").select("*").order("name"));
}

export type PhotoView = Photo & { url: string };
export async function listPhotos(): Promise<PhotoView[]> {
  const rows = must(await db().from("photos").select("*").order("sort").order("created_at"));
  return rows.map((p) => ({ ...p, url: db().storage.from("fotos").getPublicUrl(p.path).data.publicUrl }));
}

export type HighScore = { id: string; name: string; score: number; created_at: string; kast: string };
/** Hoogste scores van een online kast, of van allemaal door elkaar. */
export async function topScores(n = 10, kast?: string): Promise<HighScore[]> {
  let query = db().from("game_scores").select("id, name, score, created_at, kast").order("score", { ascending: false }).limit(n);
  if (kast) query = query.eq("kast", kast);
  return must(await query);
}

export type ClubRow = {
  id: string; name: string; points: number; events: number; wins: number; ifpaId: number | null; ifpaRank: number | null;
};
export async function clubRanking(year: number): Promise<ClubRow[]> {
  const rows = must(await db().from("entries")
    .select("club_points, final_position, players(id, name, ifpa_id, ifpa_rank), tournaments!inner(starts_at, status, visible)")
    .eq("tournaments.status", "afgelopen").eq("tournaments.visible", true)
    .gte("tournaments.starts_at", `${year}-01-01`).lt("tournaments.starts_at", `${year + 1}-01-01`)
    .not("club_points", "is", null).limit(5000));
  const table = new Map<string, ClubRow>();
  for (const r of rows) {
    if (!r.players) continue;
    const p = r.players;
    const row = table.get(p.id) ?? { id: p.id, name: p.name, points: 0, events: 0, wins: 0, ifpaId: p.ifpa_id, ifpaRank: p.ifpa_rank };
    row.points += r.club_points ?? 0;
    row.events += 1;
    if (r.final_position === 1) row.wins += 1;
    table.set(p.id, row);
  }
  return [...table.values()].sort((a, b) => b.points - a.points || b.wins - a.wins || a.name.localeCompare(b.name));
}
