import "server-only";
import { db, must } from "./db";
import { UserError } from "./errors";
import { readSecret } from "./secrets";

// IFPA API v2.1, alleen lezen: https://api.ifpapinball.com/docs
const WEERT = { latitude: "51.2517", longitude: "5.7067" };

async function get<T>(path: string, params: Record<string, string>, key?: string): Promise<T> {
  const apiKey = key ?? (await readSecret("ifpa"));
  if (!apiKey) throw new UserError("Vul eerst een IFPA-sleutel in bij Instellingen.");
  const res = await fetch(`https://api.ifpapinball.com/${path}?${new URLSearchParams(params)}`, {
    headers: { "X-API-Key": apiKey, Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (res.status === 401 || res.status === 403) throw new UserError("De IFPA weigert deze sleutel.");
  if (!res.ok) throw new UserError("De IFPA geeft nu een fout ({status}). Probeer het later opnieuw.", { status: res.status });
  return res.json() as Promise<T>;
}

export type IfpaPlayer = { id: number; name: string; city: string; country: string; rank: number | null };

export async function searchIfpa(name: string): Promise<IfpaPlayer[]> {
  const data = await get<{ results?: Record<string, string | number | null>[] }>("player/search", { name, total: "8" });
  return (data.results ?? []).slice(0, 8).map((p) => ({
    id: Number(p.player_id),
    name: `${p.first_name ?? ""} ${p.last_name ?? ""}`.trim(),
    city: String(p.city ?? ""),
    country: String(p.country_code ?? ""),
    rank: Number(p.wppr_rank) || null,
  }));
}

export async function testIfpa(key: string) {
  await get("rankings/country", { country: "NL", count: "1" }, key);
}

/** Wereldranglijst van onze eigen spelers. */
export async function ifpaPlayers() {
  const players = must(await db().from("players").select("id, ifpa_id").not("ifpa_id", "is", null)
    .order("ifpa_synced_at", { ascending: true, nullsFirst: true }).limit(200));
  let count = 0;
  for (let i = 0; i < players.length; i += 50) {
    const part = players.slice(i, i + 50);
    type Stats = { current_rank?: number | string; current_points?: number | string };
    type Row = { player_id: number | string; country_code?: string; player_stats?: { system?: { open?: Stats } } };
    const data = await get<{ player?: Row[] }>("player", { players: part.map((p) => p.ifpa_id).join(",") });
    for (const row of data.player ?? []) {
      const stats = row.player_stats?.system?.open;
      const mine = part.find((p) => p.ifpa_id === Number(row.player_id));
      if (!mine) continue;
      must(await db().from("players").update({
        ifpa_rank: Number(stats?.current_rank) || null,
        ifpa_points: Number(stats?.current_points) || null,
        country: /^[A-Z]{2}$/.test(row.country_code ?? "") ? row.country_code : null,
        ifpa_synced_at: new Date().toISOString(),
      }).eq("id", mine.id).select("id"));
      count++;
    }
  }
  return { count };
}

export type RankRow = { id: number; name: string; city: string; country: string; rank: number; points: number };
type Raw = Record<string, string | number | boolean | null | undefined>;

export function parseRanking(rows: Raw[], own = false): RankRow[] {
  return rows.map((r, i) => ({
    id: Number(r.player_id), name: String(r.name ?? "").trim(), city: String(r.city ?? ""), country: String(r.country_code ?? ""),
    rank: Number(own ? r.current_wppr_rank ?? r.current_rank : r.current_rank) || i + 1, points: Number(r.wppr_points) || 0,
  })).filter((r) => r.id && r.name);
}

export async function ifpaWorld() {
  const data = await get<{ rankings?: Raw[] }>("rankings/wppr", { start_pos: "1", count: "250" });
  const value = parseRanking(data.rankings ?? []);
  if (!value.length) throw new UserError("De IFPA gaf een lege wereldranglijst.");
  return { count: value.length, value };
}

export async function ifpaCountry() {
  const data = await get<{ rankings?: Raw[] }>("rankings/country", { start_pos: "1", count: "250", country: "NL" });
  const value = parseRanking(data.rankings ?? [], true);
  if (!value.length) throw new UserError("De IFPA gaf een lege lijst voor Nederland.");
  return { count: value.length, value };
}

export type AgendaItem = { id: number; name: string; place: string; country: string; date: string; near: boolean; url: string };

export function parseAgenda(rows: Raw[], near: boolean): AgendaItem[] {
  return rows.filter((t) => !t.private_flag && t.tournament_id).map((t) => ({
    id: Number(t.tournament_id),
    name: String(t.tournament_name ?? "").trim(),
    place: [t.location_name, t.city].filter(Boolean).join(", "),
    country: String(t.country_code ?? ""),
    date: String(t.event_start_date ?? "").slice(0, 10),
    near,
    url: typeof t.website === "string" && /^https?:\/\//.test(t.website) ? t.website : `https://www.ifpapinball.com/tournaments/view.php?t=${Number(t.tournament_id)}`,
  })).filter((t) => t.name && /^\d{4}-\d\d-\d\d$/.test(t.date));
}

/** Komende toernooien in de buurt van Weert, in Nederland en de grote wereldwijd. */
export async function ifpaAgenda() {
  const day = (offset: number) => new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10);
  const find = async (extra: Record<string, string>, near: boolean, days: number) => parseAgenda(
    (await get<{ tournaments?: Raw[] }>("tournament/search", { start_date: day(0), end_date: day(days), sort_mode: "START_DATE", sort_order: "ASC", ...extra })).tournaments ?? [], near);
  const lists = [
    await find({ ...WEERT, radius: "150", distance_unit: "k", total: "80" }, true, 180),
    await find({ country: "NL", total: "80" }, false, 180),
    await find({ promo_code: "MAJOR", total: "40" }, false, 365),
  ];
  const seen = new Set<number>();
  const value = lists.flat().filter((t) => !seen.has(t.id) && seen.add(t.id)).sort((a, b) => a.date.localeCompare(b.date));
  return { count: value.length, value };
}
