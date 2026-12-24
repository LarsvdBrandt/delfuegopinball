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
  if (!res.ok) throw new UserError(`De IFPA geeft nu een fout (${res.status}). Probeer het later opnieuw.`);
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

export type NearbyEvent = { id: number; name: string; place: string; date: string };

/** Dagelijkse sync: wereldranglijst van onze spelers en toernooien in de buurt. */
export async function syncIfpa(): Promise<string> {
  const players = must(await db().from("players").select("id, ifpa_id").not("ifpa_id", "is", null)
    .order("ifpa_synced_at", { ascending: true, nullsFirst: true }).limit(50));
  let updated = 0;
  if (players.length) {
    type Stats = { current_rank?: number | string; current_points?: number | string };
    type Row = { player_id: number | string; player_stats?: { system?: { open?: Stats } } };
    const data = await get<{ player?: Row[] }>("player", { players: players.map((p) => p.ifpa_id).join(",") });
    for (const row of data.player ?? []) {
      const stats = row.player_stats?.system?.open;
      const mine = players.find((p) => p.ifpa_id === Number(row.player_id));
      if (!mine) continue;
      must(await db().from("players").update({
        ifpa_rank: Number(stats?.current_rank) || null,
        ifpa_points: Number(stats?.current_points) || null,
        ifpa_synced_at: new Date().toISOString(),
      }).eq("id", mine.id).select("id"));
      updated++;
    }
  }

  const day = (offset: number) => new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10);
  const found = await get<{ tournaments?: Record<string, string | number | boolean>[] }>("tournament/search", {
    ...WEERT, radius: "100", distance_unit: "k", start_date: day(0), end_date: day(120), total: "12",
  });
  const items: NearbyEvent[] = (found.tournaments ?? []).filter((t) => !t.private_flag).map((t) => ({
    id: Number(t.tournament_id),
    name: String(t.tournament_name ?? ""),
    place: [t.location_name, t.city].filter(Boolean).join(", "),
    date: String(t.event_start_date ?? "").slice(0, 10),
  }));
  must(await db().from("settings").upsert({ key: "ifpa_nearby", value: items, updated_at: new Date().toISOString() }).select("key"));
  return `${updated} spelers bijgewerkt, ${items.length} toernooien in de buurt gevonden.`;
}
