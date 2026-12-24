import "server-only";
import { db, must } from "./db";
import { UserError } from "./errors";
import { readSecret } from "./secrets";

// Match Play heeft een API waarmee je alleen kunt lezen: https://docs.matchplay.events/api
// De vorm van de antwoorden staat niet in de documentatie, dus we lezen ze voorzichtig uit.

export type MatchplaySnapshot = {
  name: string;
  status: string;
  startsAt: string | null;
  standings: { position: number; name: string; points: number | null }[];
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
  if (!res.ok) throw new UserError(`Match Play geeft nu een fout (${res.status}). Probeer het later opnieuw.`);
  return res.json();
}

type Obj = Record<string, unknown>;
const obj = (x: unknown): Obj => (x && typeof x === "object" ? (x as Obj) : {});
const list = (x: unknown): Obj[] => (Array.isArray(x) ? x : Array.isArray(obj(x).data) ? (obj(x).data as unknown[]) : []).map(obj);
const text = (x: unknown) => (typeof x === "string" ? x : "");
const num = (x: unknown) => (x === null || x === undefined || x === "" || Number.isNaN(Number(x)) ? null : Number(x));

export function parseSnapshot(tournament: unknown, table: unknown): MatchplaySnapshot {
  const t = "data" in obj(tournament) ? obj(obj(tournament).data) : obj(tournament);
  const names = new Map(list(t.players).map((p) => [num(p.playerId ?? p.id), text(p.name)]));
  return {
    name: text(t.name),
    status: text(t.status),
    startsAt: text(t.startUtc) || null,
    standings: list(table)
      .map((s, i) => ({
        position: num(s.position) ?? i + 1,
        name: text(s.name) || text(obj(s.player).name) || names.get(num(s.playerId)) || `Speler ${num(s.playerId) ?? "?"}`,
        points: num(s.points),
      }))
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

export async function testMatchplay(token: string): Promise<string> {
  const profile = obj(await get("users/profile", token));
  const user = "user" in profile ? obj(profile.user) : "data" in profile ? obj(profile.data) : profile;
  return text(user.name) || "je account";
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
