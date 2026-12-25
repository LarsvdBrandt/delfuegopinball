import "server-only";
import { gunzipSync, gzipSync } from "node:zlib";
import { db, every, must } from "./db";

// De gratis database maakt zelf geen reservekopie. Alles van onszelf gaat daarom elke dag in een bestand.
// Wat we van buiten halen zit er niet in, en wachtwoorden en sleutels ook niet. Terugzetten: scripts/terugzetten.mjs

const BUCKET = "reserve", KEEP = 14;
/** Volgorde waarin je ze kunt terugzetten, met de kolommen die een rij uniek maken. */
export const TABLES = {
  clubs: "id", machines: "id", players: "id", tournaments: "id", entries: "id", matches: "id", match_players: "match_id,entry_id",
  scores: "id", records: "id", faults: "id", photos: "id", game_sessions: "id", game_scores: "id",
} as const;

export type Backup = { gemaakt: string; tabellen: Record<string, unknown[]> };

export async function makeBackup(): Promise<Backup> {
  const tabellen: Record<string, unknown[]> = {};
  for (const [table, key] of Object.entries(TABLES)) {
    tabellen[table] = await every((from, to) => {
      let q = db().from(table as "clubs").select("*");
      if (table === "game_sessions") q = q.not("used_at" as "id", "is", null); // alleen die bij een topscore horen
      for (const column of key.split(",")) q = q.order(column as "id");
      return q.range(from, to);
    });
  }
  return { gemaakt: new Date().toISOString(), tabellen };
}

/** Bewaart de stand van vandaag en gooit kopieen van meer dan twee weken oud weg. */
export async function nightlyBackup() {
  const copy = await makeBackup(), files = db().storage.from(BUCKET);
  const { error } = await files.upload(`${copy.gemaakt.slice(0, 10)}.json.gz`, gzipSync(JSON.stringify(copy)), { contentType: "application/gzip", upsert: true });
  if (error) throw new Error(error.message);
  const old = (await listBackups()).slice(KEEP);
  if (old.length) must(await files.remove(old.map((day) => `${day}.json.gz`)));
  return { count: Object.values(copy.tabellen).reduce((n, rows) => n + rows.length, 0) };
}

/** De dagen waarvan er een kopie is, nieuwste eerst. */
export async function listBackups(): Promise<string[]> {
  const files = must(await db().storage.from(BUCKET).list("", { limit: 100, sortBy: { column: "name", order: "desc" } }));
  return files.flatMap((f) => /^(\d{4}-\d\d-\d\d)\.json\.gz$/.exec(f.name)?.[1] ?? []);
}

export async function readBackup(day: string): Promise<string | null> {
  const { data } = await db().storage.from(BUCKET).download(`${day}.json.gz`);
  return data && gunzipSync(Buffer.from(await data.arrayBuffer())).toString();
}
