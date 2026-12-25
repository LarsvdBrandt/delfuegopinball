import "server-only";
import { db } from "./db";

/** De opgeslagen inhoud van een bron, of null als die er nog niet is. */
export async function feedValue<T>(key: string): Promise<{ value: T; at: string } | null> {
  const { data } = await db().from("feeds").select("value, ok_at").eq("key", key).maybeSingle();
  return data?.ok_at && data.value ? { value: data.value as T, at: data.ok_at } : null;
}
export const feedValueRaw = async <T>(key: string) => (await feedValue<T>(key))?.value ?? null;
