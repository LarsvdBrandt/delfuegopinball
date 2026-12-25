// Zet terug wat er uit de database verdwenen is. Wat er nog staat blijft zoals het is.
// node --env-file=.env.local scripts/terugzetten.mjs del-fuego-2026-12-25.json [--echt]
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const [file, sure] = process.argv.slice(2);
if (!file) throw new Error("Geef het bestand op.");
const { gemaakt, tabellen } = JSON.parse(readFileSync(file, "utf8"));
const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
console.log(`Kopie van ${gemaakt}${sure === "--echt" ? "" : " (alleen kijken, met --echt zet je terug)"}`);

const { data: staff } = await db.from("staff").select("user_id");
const hosts = new Set((staff ?? []).map((s) => s.user_id));
for (const [table, rows] of Object.entries(tabellen)) {
  const key = table === "match_players" ? ["match_id", "entry_id"] : ["id"];
  const have = new Set();
  for (let from = 0; ; from += 1000) {
    let q = db.from(table).select(key.join());
    for (const k of key) q = q.order(k);
    const { data, error } = await q.range(from, from + 999);
    if (error) throw new Error(`${table}: ${error.message}`);
    for (const r of data) have.add(key.map((k) => r[k]).join());
    if (data.length < 1000) break;
  }
  const missing = rows.filter((r) => !have.has(key.map((k) => r[k]).join()));
  if (table === "tournaments") for (const t of missing) if (!hosts.has(t.created_by)) t.created_by = null; // die host is er niet meer
  if (sure === "--echt") for (let i = 0; i < missing.length; i += 500) {
    const { error } = await db.from(table).insert(missing.slice(i, i + 500));
    if (error) throw new Error(`${table}: ${error.message}`);
  }
  console.log(`${table.padEnd(14)} ${String(rows.length).padStart(6)} in de kopie, ${missing.length} ${sure === "--echt" ? "teruggezet" : "ontbreken"}`);
}
