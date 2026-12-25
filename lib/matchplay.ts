import "server-only";
import { randomBytes } from "node:crypto";
import { db, must } from "./db";
import { UserError } from "./errors";
import { readSecret } from "./secrets";

// Match Play heeft een API waarmee je alleen kunt lezen: https://docs.matchplay.events/api
// De vorm van de antwoorden staat niet in de documentatie, dus we lezen ze voorzichtig uit.

export type MatchplaySnapshot = {
  name: string;
  status: string;
  startsAt: string | null;
  standings: { position: number; name: string; points: number | null; ifpa?: number | null; mp?: number | null }[];
};

export const matchplayUrl = (id: number) => `https://app.matchplay.events/tournaments/${id}`;

/** Haalt het nummer uit een geplakte link of een los nummer. */
export function parseMatchplayId(input: string): number | null {
  const m = input.trim().match(/^(\d{1,9})$/) ?? input.match(/matchplay\.events\/(?:live\/)?(?:tournaments\/)?(\d{1,9})/);
  return m ? Number(m[1]) : null;
}

async function get(path: string, token: string): Promise<unknown> {
  const res = await fetch(`https://api.matchplay.events/api/${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (res.status === 401 || res.status === 403) throw new UserError("Match Play weigert de API-token. Maak een nieuwe aan.");
  if (res.status === 404) throw new UserError("Dit toernooi is niet gevonden op Match Play.");
  if (!res.ok) throw new UserError("Match Play geeft nu een fout ({status}). Probeer het later opnieuw.", { status: res.status });
  return res.json();
}

type Obj = Record<string, unknown>;
const obj = (x: unknown): Obj => (x && typeof x === "object" ? (x as Obj) : {});
const list = (x: unknown): Obj[] => (Array.isArray(x) ? x : Array.isArray(obj(x).data) ? (obj(x).data as unknown[]) : []).map(obj);
const text = (x: unknown) => (typeof x === "string" ? x : "");
const num = (x: unknown) => (x === null || x === undefined || x === "" || Number.isNaN(Number(x)) ? null : Number(x));

export function parseSnapshot(tournament: unknown, table: unknown): MatchplaySnapshot {
  const t = "data" in obj(tournament) ? obj(obj(tournament).data) : obj(tournament);
  const players = new Map(list(t.players).map((p) => [num(p.playerId ?? p.id), p]));
  return {
    name: text(t.name),
    status: text(t.status),
    startsAt: text(t.startUtc) || null,
    standings: list(table)
      .map((s, i) => {
        const p = players.get(num(s.playerId)) ?? obj(s.player);
        return {
          position: num(s.position) ?? i + 1,
          name: text(s.name) || text(p.name) || `Speler ${num(s.playerId) ?? "?"}`,
          points: num(s.points),
          ...(num(p.ifpaId) ? { ifpa: num(p.ifpaId) } : {}),
          ...(num(p.claimedBy) ? { mp: num(p.claimedBy) } : {}),
        };
      })
      .sort((a, b) => a.position - b.position),
  };
}

export async function fetchMatchplay(id: number): Promise<MatchplaySnapshot> {
  const token = await readSecret("matchplay");
  if (!token) throw new UserError("Vul eerst een Match Play-token in bij Instellingen.");
  const [tournament, table] = await Promise.all([
    get(`tournaments/${id}?includePlayers=1`, token),
    get(`tournaments/${id}/standings`, token),
  ]);
  return parseSnapshot(tournament, table);
}

async function me(token: string): Promise<{ id: number | null; name: string }> {
  const profile = obj(await get("users/profile", token));
  const user = "user" in profile ? obj(profile.user) : "data" in profile ? obj(profile.data) : profile;
  return { id: num(user.userId ?? user.id), name: text(user.name) || "je account" };
}

export const testMatchplay = async (token: string) => (await me(token)).name;

/**
 * Haalt de toernooien op die ons eigen Match Play-account heeft gemaakt en zet ze op de site.
 * Van afgelopen toernooien komt de uitslag ook in de ranglijst en bij de spelers.
 */
export async function importOwnMatchplay() {
  const token = await readSecret("matchplay");
  if (!token) throw new UserError("Vul eerst een Match Play-token in bij Instellingen.");
  const { id: owner } = await me(token);
  if (!owner) throw new UserError("Match Play gaf geen accountnummer terug.");
  const found = list(await get(`tournaments?owner=${owner}&limit=100`, token)).map((t) => ({
    id: num(t.tournamentId ?? t.id), name: text(t.name), status: text(t.status), starts: text(t.startUtc),
  })).filter((t) => t.id && t.name);
  const known = must(await db().from("tournaments").select("id, matchplay_id, status").not("matchplay_id", "is", null));
  let fetched = 0;
  for (const t of found) {
    let row = known.find((k) => k.matchplay_id === t.id);
    if (!row) {
      const starts = new Date(t.starts || Date.now());
      const slug = `${t.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "matchplay"}-${t.id}`;
      row = must(await db().from("tournaments").insert({
        slug, name: t.name.padEnd(3, ".").slice(0, 80), starts_at: (Number.isNaN(starts.getTime()) ? new Date() : starts).toISOString(),
        format: "matchplay", matchplay_id: t.id, signup_open: false, score_key: randomBytes(12).toString("base64url"),
      }).select("id, matchplay_id, status").single());
    }
    // Een afgelopen toernooi verandert niet meer, dus dat halen we precies een keer op. Rustig aan: 10 per dag.
    if (row && t.status === "completed" && row.status !== "afgelopen" && fetched < 10) {
      fetched++;
      await saveResults(row.id, await fetchMatchplay(t.id!));
    }
  }
  return { count: found.length };
}

/** Zet de eindstand van Match Play om naar deelnemers, zodat hij meetelt voor profielen en de clubranglijst. */
export async function saveResults(id: string, snapshot: MatchplaySnapshot) {
  const now = new Date().toISOString();
  const [matches, scores] = await Promise.all((["matches", "scores"] as const).map((x) => db().from(x).select("id", { count: "exact", head: true }).eq("tournament_id", id)));
  if (matches.count || scores.count) return; // hier op de site gespeeld, dan telt onze eigen uitslag
  const rows = snapshot.standings.filter((s) => s.name.trim().length >= 2);
  const known = new Set(must(await db().from("entries").select("player_id").eq("tournament_id", id)).map((e) => e.player_id));
  for (const s of rows) {
    const name = s.name.trim().slice(0, 40);
    const player = must(await db().rpc("player_for", { p_name: name, p_ifpa: (s.ifpa ?? null) as number, p_mp: (s.mp ?? null) as number }));
    const result = { final_position: s.position, club_points: 1 + rows.filter((o) => o.position > s.position).length };
    // Wie zich hier had aangemeld, houdt de naam van zijn aanmelding.
    must(known.has(player)
      ? await db().from("entries").update({ ...result, status: "aangemeld" }).eq("tournament_id", id).eq("player_id", player).select("id")
      : await db().from("entries").upsert({ tournament_id: id, player_id: player, name, ...result }, { onConflict: "tournament_id,player_id" }).select("id"));
  }
  must(await db().from("tournaments").update({ matchplay_snapshot: snapshot, matchplay_synced_at: now, status: "afgelopen", finished_at: now })
    .eq("id", id).select("id"));
}

/**
 * Ververst een gekoppeld toernooi. Match Play staat bij lopende toernooien één verzoek per 15 seconden toe,
 * daarom claimt precies één bezoeker de beurt en krijgen de anderen de opgeslagen stand.
 */
export async function syncMatchplay(id: string, matchplayId: number, maxAgeSeconds: number): Promise<MatchplaySnapshot | null> {
  const now = new Date();
  const before = new Date(now.getTime() - Math.max(16, maxAgeSeconds) * 1000).toISOString();
  const claimed = must(await db().from("tournaments")
    .update({ matchplay_synced_at: now.toISOString() })
    .eq("id", id)
    .or(`matchplay_synced_at.is.null,matchplay_synced_at.lt."${before}"`)
    .select("id"));
  if (!claimed.length) return null;
  const snapshot = await fetchMatchplay(matchplayId);
  must(await db().from("tournaments").update({ matchplay_snapshot: snapshot }).eq("id", id).select("id"));
  return snapshot;
}
