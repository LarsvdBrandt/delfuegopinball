import "server-only";
import { cache } from "react";
import { db, every, must } from "./db";
import { type Config, type Entry, type Format, isSolo, type Match, type Options, readOptions, type Score } from "./engine";
import { type MatchplaySnapshot, saveResults, syncMatchplay } from "./matchplay";
import type { Tables } from "./database.types";
import type { Known } from "./pick";

export type Tournament = Omit<Tables<"tournaments">, "matchplay_snapshot" | "format" | "options"> & {
  format: Format;
  options: Options;
  matchplay_snapshot: MatchplaySnapshot | null;
};
export type Catalog = Tables<"catalog">;
export type Machine = Tables<"machines">;
export type MachineView = Machine & { info: Catalog | null };
export type Photo = Tables<"photos">;
/** Clubgegevens zonder de contactpersoon; die is alleen voor de eigenaar. */
export type Club = Omit<Tables<"clubs">, "contact_name" | "contact_email">;

const CLUB = "id, slug, name, city, country, address, area, hours, email, phone, website, instagram, facebook, status, created_at" as const;
const asTournament = (row: Tables<"tournaments">) => ({ ...row, options: readOptions(row.options) }) as unknown as Tournament;

export const HOME = "del-fuego";
export const getClub = cache(async (slug: string = HOME): Promise<Club | null> => {
  const { data, error } = await db().from("clubs").select(CLUB).eq("slug", slug).eq("status", "actief").maybeSingle();
  if (error) throw new Error(error.message);
  return data;
});
export const homeClub = async () => (await getClub())!;
export const listClubs = cache(async (): Promise<Club[]> => must(await db().from("clubs").select(CLUB).eq("status", "actief").order("created_at")));

/** Alles behalve de stand van Match Play, die kan groot zijn. */
const CARD = "club_id, created_at, created_by, description, ends_at, fee, finished_at, format, group_size, id, ifpa_submitted, ifpa_tournament_id, machine_ids, matchplay_id, matchplay_synced_at, max_players, name, options, rounds_planned, score_key, signup_open, slug, starts_at, status, strikes, visible" as const;
export type TournamentCard = Omit<Tournament, "matchplay_snapshot"> & { players: number; club: { name: string; slug: string; city: string } };

export async function listTournaments({ all = false, club }: { all?: boolean; club?: string } = {}): Promise<TournamentCard[]> {
  let query = db().from("tournaments").select(`${CARD}, entries(count), clubs!inner(name, slug, city, status)`)
    .in("entries.status", ["aangemeld", "gestopt"]).order("starts_at", { ascending: false }).limit(300);
  if (!all) query = query.eq("visible", true).eq("clubs.status", "actief");
  if (club) query = query.eq("club_id", club);
  return must(await query).map(({ entries, clubs, ...row }) => ({
    ...asTournament(row as unknown as Tables<"tournaments">),
    players: (entries as unknown as { count: number }[])[0]?.count ?? 0,
    club: { name: clubs.name, slug: clubs.slug, city: clubs.city },
  }));
}

export async function getTournament(by: { slug: string } | { id: string } | { score_key: string }): Promise<Tournament | null> {
  const [column, value] = Object.entries(by)[0] as ["slug" | "id" | "score_key", string];
  if (column === "id" && !/^[0-9a-f-]{36}$/.test(value)) return null;
  const { data, error } = await db().from("tournaments").select("*").eq(column, value).maybeSingle();
  if (error) throw new Error(error.message);
  return data && asTournament(data);
}

export type EntryRow = Entry & {
  playerId: string; slug: string | null; ifpaId: number | null; here: boolean; paid: boolean; finalPosition: number | null; clubPoints: number | null;
  claim: { ifpa: number | null; mp: number | null } | null;
};
export type Play = { config: Config; entries: EntryRow[]; matches: Match[]; scores: (Score & { id: string })[]; machines: MachineView[] };

/** Alles wat nodig is om een toernooi te tonen of verder te laten lopen. */
export async function getPlay(t: Tournament): Promise<Play> {
  const [entries, matches, scores, machines] = await Promise.all([
    db().from("entries").select("*, players(slug, ifpa_id, hidden)").eq("tournament_id", t.id).order("created_at"),
    every((from, to) => db().from("matches").select("*, match_players(entry_id, seat, place)").eq("tournament_id", t.id).order("round").order("position").range(from, to)),
    isSolo(t.format) ? every((from, to) => db().from("scores").select("*").eq("tournament_id", t.id).order("created_at", { ascending: false }).order("id").range(from, to)) : [],
    listMachines(t.club_id),
  ]);
  // Een kast die uitvalt en in het beheer uit gaat, wordt niet meer geloot.
  const chosen = t.machine_ids.filter((id) => machines.some((m) => m.id === id && (m.active || t.status === "afgelopen")));
  return {
    config: {
      format: t.format, groupSize: t.group_size as 2 | 4, strikes: t.strikes, options: t.options,
      machineIds: chosen.length ? chosen : machines.filter((m) => m.active).map((m) => m.id),
    },
    entries: must(entries).map((e) => ({
      id: e.id, name: e.name, status: e.status as Entry["status"], droppedRound: e.dropped_round, joined: e.created_at, playerId: e.player_id,
      slug: e.players?.hidden ? null : (e.players?.slug ?? null), ifpaId: e.players?.ifpa_id ?? null, here: e.here, paid: e.paid,
      finalPosition: e.final_position, clubPoints: e.club_points,
      claim: e.claim_ifpa || e.claim_mp ? { ifpa: e.claim_ifpa, mp: e.claim_mp } : null,
    })),
    matches: matches.map((m) => ({
      id: m.id, round: m.round, phase: m.phase as Match["phase"], position: m.position, machineId: m.machine_id, done: m.done, finished: m.finished_at,
      players: m.match_players.map((p) => ({ entryId: p.entry_id, seat: p.seat, place: p.place })).sort((a, b) => a.seat - b.seat),
    })),
    // Een kast die de host tijdens het toernooi uitvinkt, telt voor niemand meer mee.
    scores: scores.filter((s) => !t.machine_ids.length || t.machine_ids.includes(s.machine_id)).map((s) => ({ id: s.id, entryId: s.entry_id, machineId: s.machine_id, score: s.score })),
    machines,
  };
}

/** Verandert zodra er iets aan het toernooi verandert. */
export async function getStamp(id: string): Promise<string | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const { data, error } = await db().rpc("stamp", { p_tournament: id });
  if (error) throw new Error(error.message);
  return data;
}

const recent = new Map<string, { key: string; play: Promise<Play> }>();

/** Een toernooi met zijn stempel. De stempel komt eerst: verandert er daarna iets, dan ververst de pagina zichzelf nog een keer. */
export async function openTournament(by: { slug: string } | { id: string } | { score_key: string }): Promise<{ t: Tournament | null; stamp: string }> {
  const { data, error } = await db().rpc("stamp_for", { p_key: Object.values(by)[0] });
  if (error) throw new Error(error.message);
  return { t: data ? await getTournament(by) : null, stamp: data ?? "" };
}

/** Als getPlay, maar voor pagina's: is er niets veranderd, dan delen alle bezoekers wat al is opgehaald. */
export async function showPlay(t: Tournament, stamp: string): Promise<Play> {
  const key = JSON.stringify([stamp, t.status, t.format, t.group_size, t.strikes, t.options, t.machine_ids]);
  const old = recent.get(t.id);
  if (old?.key === key) return old.play;
  const play = getPlay(t).then(async (p) => {
    // Veranderde er iets tijdens het ophalen, dan hoort dit niet bij deze stempel.
    if ((await getStamp(t.id)) !== stamp && recent.get(t.id)?.key === key) recent.delete(t.id);
    for (const list of [p.entries, p.matches, p.scores, p.machines, p.config.machineIds]) Object.freeze(list);
    return p;
  });
  play.catch(() => { if (recent.get(t.id)?.key === key) recent.delete(t.id); });
  recent.delete(t.id);
  recent.set(t.id, { key, play });
  if (recent.size > 30) recent.delete(recent.keys().next().value!);
  return play;
}

/** Stand van een gekoppeld Match Play-toernooi, zo vers als hun API toestaat. */
export async function matchplayStandings(t: Tournament): Promise<MatchplaySnapshot | null> {
  if (!t.matchplay_id) return null;
  try {
    if (t.matchplay_snapshot?.status === "completed") {
      if (t.status !== "afgelopen") await saveResults(t.id, t.matchplay_snapshot); // de link is pas achteraf geplakt
      return t.matchplay_snapshot;
    }
    const started = t.matchplay_snapshot?.status === "started" || t.status === "bezig";
    const fresh = await syncMatchplay(t.id, t.matchplay_id, started ? 20 : 900);
    if (fresh?.status === "completed" && t.status !== "afgelopen") await saveResults(t.id, fresh);
    return fresh ?? t.matchplay_snapshot;
  } catch {
    return t.matchplay_snapshot; // geen token of Match Play is onbereikbaar: toon wat we hebben
  }
}

// ---------- Kasten ----------

export async function withInfo(machines: Machine[]): Promise<MachineView[]> {
  const ids = [...new Set(machines.map((m) => m.opdb_id).filter((x) => x !== null))];
  const info = ids.length ? must(await db().from("catalog").select("*").in("opdb_id", ids)) : [];
  const map = new Map(info.map((c) => [c.opdb_id, c]));
  return machines.map((m) => ({ ...m, info: (m.opdb_id && map.get(m.opdb_id)) || null }));
}

export async function listMachines(club: string): Promise<MachineView[]> {
  return withInfo(must(await db().from("machines").select("*").eq("club_id", club).order("name")));
}

export const getMachine = cache(async (slug: string): Promise<(MachineView & { club: { name: string; slug: string } }) | null> => {
  const { data, error } = await db().from("machines").select("*, clubs!inner(name, slug, status)").eq("slug", slug).eq("clubs.status", "actief").maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const { clubs, ...machine } = data;
  return { ...(await withInfo([machine]))[0], club: { name: clubs.name, slug: clubs.slug } };
});

export const getCatalog = cache(async (id: string): Promise<Catalog | null> => {
  const { data } = await db().from("catalog").select("*").eq("opdb_id", id).maybeSingle();
  return data;
});

export async function searchCatalog(q: string, limit = 24): Promise<Catalog[]> {
  return q.trim() ? must(await db().rpc("search_catalog", { p_q: q.slice(0, 60), p_limit: limit })) : [];
}

export const popularCatalog = async (limit = 24): Promise<Catalog[]> => must(await db().rpc("popular_catalog", { p_limit: limit }));

/** Alle kasten uit een tijdperk, 60 per pagina. */
export async function catalogDecade(decade: number, page: number, size = 60): Promise<{ rows: Catalog[]; total: number }> {
  const { data, count, error } = await db().from("catalog").select("*", { count: "exact" }).gte("year", decade).lt("year", decade + 10)
    .order("year").order("name").order("opdb_id").range((page - 1) * size, page * size - 1);
  if (error && error.code !== "PGRST103") throw new Error(error.message); // voorbij de laatste pagina
  return { rows: data ?? [], total: count ?? 0 };
}

export async function tipsFor(opdbId: string, limit = 5) {
  const parts = opdbId.split("-");
  const ids = parts.map((_, i) => parts.slice(0, i + 1).join("-"));
  return must(await db().from("tips").select("id, text, votes").in("opdb_id", ids).order("votes", { ascending: false }).limit(limit));
}

export type Best = { machineId: string; playerId: string | null; slug: string | null; name: string; score: number; at: string; source: string };

/** Beste scores op echte kasten: van een kast, van een speler, of de nummer 1 van elke kast. */
export async function bestScores(by: { machine: string } | { player: string } | { machines: string[] }): Promise<Best[]> {
  if ("machines" in by && !by.machines.length) return [];
  const rows = await every((from, to) => {
    const query = db().from("best_scores").select("*").order("score", { ascending: false }).order("at").order("machine_id").order("name").range(from, to);
    return "machine" in by ? query.eq("machine_id", by.machine) : "player" in by ? query.eq("player_id", by.player) : query.in("machine_id", by.machines);
  });
  const ids = [...new Set(rows.map((r) => r.player_id).filter((x) => x !== null))];
  const players = ids.length ? must(await db().from("players").select("id, slug, hidden").in("id", ids)) : [];
  const slugs = new Map(players.filter((p) => !p.hidden).map((p) => [p.id, p.slug]));
  return rows.map((r) => ({
    machineId: r.machine_id!, playerId: r.player_id, slug: (r.player_id && slugs.get(r.player_id)) || null,
    name: r.name!, score: r.score!, at: r.at!, source: r.source!,
  }));
}

// ---------- Foto's en online scores ----------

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

// ---------- Spelers en ranglijsten ----------

export type ClubRow = {
  id: string; slug: string | null; name: string; points: number; events: number; wins: number; ifpaId: number | null; ifpaRank: number | null;
};
export async function clubRanking(year: number, club?: string): Promise<ClubRow[]> {
  const rows = await every((from, to) => {
    let query = db().from("entries")
    .select("club_points, final_position, players(id, slug, name, hidden, ifpa_id, ifpa_rank), tournaments!inner(starts_at, status, visible, club_id)")
    .eq("tournaments.status", "afgelopen").eq("tournaments.visible", true)
    .gte("tournaments.starts_at", `${year}-01-01`).lt("tournaments.starts_at", `${year + 1}-01-01`)
    .not("club_points", "is", null).order("id").range(from, to);
    if (club) query = query.eq("tournaments.club_id", club);
    return query;
  });
  const table = new Map<string, ClubRow>();
  for (const r of rows) {
    const p = r.players;
    if (!p || p.hidden) continue;
    const row = table.get(p.id) ?? { id: p.id, slug: p.slug, name: p.name, points: 0, events: 0, wins: 0, ifpaId: p.ifpa_id, ifpaRank: p.ifpa_rank };
    row.points += r.club_points ?? 0;
    row.events += 1;
    if (r.final_position === 1) row.wins += 1;
    table.set(p.id, row);
  }
  return [...table.values()].sort((a, b) => b.points - a.points || b.wins - a.wins || a.name.localeCompare(b.name));
}

export const getPlayer = cache(async (slug: string) => {
  const { data } = await db().from("players").select("*").eq("slug", slug).eq("hidden", false).maybeSingle();
  return data;
});

export async function playerResults(id: string) {
  const rows = must(await db().from("entries")
    .select("final_position, club_points, tournaments!inner(name, slug, starts_at, status, visible, entries(count))")
    .eq("player_id", id).eq("tournaments.status", "afgelopen").eq("tournaments.visible", true).not("final_position", "is", null).limit(500));
  return rows.map((r) => ({
    position: r.final_position!, points: r.club_points ?? 0, name: r.tournaments.name, slug: r.tournaments.slug, date: r.tournaments.starts_at,
    players: (r.tournaments.entries as unknown as { count: number }[])[0]?.count ?? 0,
  })).sort((a, b) => b.date.localeCompare(a.date));
}

export type WorldRow = Tables<"world_a">; // de view world wijst naar world_a of world_b

export async function worldPage(page: number, size = 50): Promise<{ rows: WorldRow[]; total: number; at: string | null }> {
  const from = (page - 1) * size;
  const [res, feed] = await Promise.all([
    db().from("world").select("*").order("rank").order("key").range(from, from + size - 1),
    db().from("feeds").select("count, ok_at").eq("key", "wereld").maybeSingle(),
  ]);
  return { rows: must(res) as WorldRow[], total: feed.data?.count ?? 0, at: feed.data?.ok_at ?? null };
}

export async function searchWorld(q: string, limit = 8): Promise<WorldRow[]> {
  return q.trim().length > 2 ? must(await db().rpc("search_world", { p_q: q.slice(0, 60), p_limit: limit })) as WorldRow[] : [];
}

/** Alle spelers die we kennen, met hun clubplek en wereldplek. Wie het vaakst meedoet staat bovenaan. */
export async function knownPlayers(club: string, { q = "", limit = 300 } = {}): Promise<{ rows: Known[]; total: number }> {
  let query = db().from("players").select("id, name, slug, ifpa_id, mp_id, entries(count)", { count: "exact" }).eq("hidden", false).order("name").limit(limit);
  if (q) query = query.ilike("name", `%${q.replace(/[%_\\]/g, "")}%`);
  const [res, ranking] = await Promise.all([query, clubRanking(new Date().getFullYear(), club)]);
  const players = must(res), world = await worldRanks(players);
  const place = new Map(ranking.map((r) => [r.id, 1 + ranking.filter((o) => o.points > r.points).length]));
  const rows = players.map((p): Known => {
    const w = world.get(p.id);
    return { id: p.id, name: p.name, slug: p.slug, mp: p.mp_id, ifpa: p.ifpa_id, events: (p.entries as unknown as { count: number }[])[0]?.count ?? 0, club: place.get(p.id) ?? null, world: w ? { name: w.name, rank: w.rank, mp: w.mp_id, ifpa: w.ifpa_id } : null };
  });
  return { rows: rows.sort((a, b) => b.events - a.events || a.name.localeCompare(b.name)), total: res.count ?? 0 };
}

/** Wereldplek van onze eigen spelers, op speler-id. */
export async function worldRanks(players: { id: string; mp_id: number | null; ifpa_id: number | null }[]): Promise<Map<string, WorldRow>> {
  const mp = players.flatMap((p) => p.mp_id ?? []), ifpa = players.flatMap((p) => p.ifpa_id ?? []);
  const [a, b] = await Promise.all([
    mp.length ? db().from("world").select("*").in("mp_id", mp.slice(0, 500)) : { data: [], error: null },
    ifpa.length ? db().from("world").select("*").in("ifpa_id", ifpa.slice(0, 500)) : { data: [], error: null },
  ]);
  const byMp = new Map((must(a) as WorldRow[]).map((w) => [w.mp_id, w])), byIfpa = new Map((must(b) as WorldRow[]).map((w) => [w.ifpa_id, w]));
  return new Map(players.flatMap((p) => {
    const w = (p.mp_id && byMp.get(p.mp_id)) || (p.ifpa_id && byIfpa.get(p.ifpa_id));
    return w ? [[p.id, w] as const] : [];
  }));
}
