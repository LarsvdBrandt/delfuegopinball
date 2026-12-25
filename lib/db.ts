import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

let client: SupabaseClient<Database> | undefined;

/** Databaseclient met volledige rechten. Alleen op de server; controleer rechten altijd eerst met requireStaff(). */
export function db() {
  client ??= createClient<Database>(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

/** Haalt alles op, ook voorbij de 1000 rijen die de database per keer geeft. Zorg voor een vaste volgorde. */
export async function every<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const next = must(await page(rows.length, rows.length + 999));
    rows.push(...next);
    if (next.length < 1000) return rows;
  }
}

/** Geeft de data terug of gooit de databasefout door. */
export function must<T>(res: { data: T; error: { message: string } | null }): NonNullable<T> {
  if (res.error) throw new Error(res.error.message);
  return res.data as NonNullable<T>;
}
