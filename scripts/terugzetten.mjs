// Zet terug wat er uit de database verdwenen is. Wat er nog staat blijft zoals het is.
// node --env-file=.env.local scripts/terugzetten.mjs <bestand> [--toernooi=<adres op de site>] [--echt]
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const args = process.argv.slice(2), file = args.find((a) => !a.startsWith("--")), sure = args.includes("--echt");
const slug = args.find((a) => a.startsWith("--toernooi="))?.split("=")[1];
if (!file) throw new Error("Geef het bestand op.");
const { gemaakt, tabellen: t } = JSON.parse(readFileSync(file, "utf8"));
const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
console.log(`Kopie van ${gemaakt}${sure ? "" : " (alleen kijken, met --echt zet je terug)"}`);

if (slug) { // alleen dit toernooi, met de spelers en kasten die erbij horen
  const one = t.tournaments.find((x) => x.slug === slug);
  if (!one) throw new Error(`Toernooi ${slug} staat niet in deze kopie.`);
  const of = (rows) => rows.filter((r) => r.tournament_id === one.id);
  const entries = of(t.entries), matches = of(t.matches), scores = of(t.scores);
  const players = new Set(entries.map((e) => e.player_id)), rounds = new Set(matches.map((m) => m.id));
  const machines = new Set([...one.machine_ids, ...matches.map((m) => m.machine_id), ...scores.map((s) => s.machine_id)]);
  for (const table of Object.keys(t)) if (!["clubs", "machines", "players", "tournaments", "entries", "matches", "match_players", "scores"].includes(table)) delete t[table];
  Object.assign(t, {
    clubs: t.clubs.filter((c) => c.id === one.club_id), machines: t.machines.filter((m) => machines.has(m.id)), players: t.players.filter((p) => players.has(p.id)),
    tournaments: [one], entries, matches, match_players: t.match_players.filter((p) => rounds.has(p.match_id)), scores,
  });
}

const { data: staff } = await db.from("staff").select("user_id");
const hosts = new Set((staff ?? []).map((s) => s.user_id));
let clashes = 0;
for (const [table, rows] of Object.entries(t)) {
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
  if (table === "tournaments") for (const x of missing) if (!hosts.has(x.created_by)) x.created_by = null; // die host is er niet meer
  let back = 0;
  if (sure) for (let i = 0; i < missing.length; i += 500) {
    const batch = missing.slice(i, i + 500);
    if (!(await db.from(table).insert(batch)).error) { back += batch.length; continue; }
    for (const row of batch) { // een rij botst met iets dat er nu staat: die slaan we over, de rest gaat door
      const { error } = await db.from(table).insert(row);
      if (!error) { back++; continue; }
      clashes++;
      console.log(`  overgeslagen in ${table}: ${row.name ?? key.map((k) => row[k]).join()} (${error.message})`);
    }
  }
  console.log(`${table.padEnd(14)} ${String(rows.length).padStart(6)} in de kopie, ${sure ? `${back} teruggezet` : `${missing.length} ontbreken`}`);
}
if (clashes) console.log(`${clashes} overgeslagen omdat er al iets anders op die plek staat.`);
