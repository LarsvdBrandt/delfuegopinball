// Bouwt de flipperkast "Del Fuego - Blus het vuur" uit bron: node vpx/bouw.mjs [beeld] [geluid] [tafel] [achterglas] [pakket]
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { vpxtool } from "./bron/gereedschap.mjs";
import { maakTafel } from "./bron/tafel.mjs";

const hier = dirname(fileURLToPath(import.meta.url));
const werk = join(hier, ".bouw");
const p = { beeld: join(werk, "beeld"), geluid: join(werk, "geluid"), tafel: join(werk, "tafel"), klaar: join(werk, "klaar") };
Object.values(p).forEach((m) => mkdirSync(m, { recursive: true }));
export const NAAM = "Del Fuego - Blus het vuur (Del Fuego Pinball 2026)";
const wens = process.argv.slice(2), doe = (stap) => !wens.length || wens.includes(stap);
const klok = async (naam, werkje) => { const t = Date.now(); const r = await werkje(); console.log(`${naam}: ${((Date.now() - t) / 1000).toFixed(1)} s`, r ?? ""); };

if (doe("beeld")) await klok("beeld", async () => (await import("./bron/beeld.mjs")).maakBeeld(p.beeld, join(hier, "..")));
if (doe("geluid")) await klok("geluid", async () => (await import("./bron/geluid.mjs")).maakGeluid(p.geluid));
if (doe("tafel")) await klok("tafel", async () => {
  const map = join(hier, "bron", "script");
  const { schermScript } = await import("./bron/beeld/scherm.mjs");
  const script = [...readdirSync(map).filter((b) => b.endsWith(".vbs")).sort().map((b) => readFileSync(join(map, b), "utf8").trimEnd()), await schermScript()].join("\n\n");
  const r = maakTafel({ uit: p.tafel, script, beelden: p.beeld, geluiden: p.geluid });
  execFileSync(await vpxtool(join(hier, ".gereedschap")), ["assemble", "-f", p.tafel, join(p.klaar, `${NAAM}.vpx`)], { stdio: ["ignore", "ignore", "inherit"] });
  return r;
});
if (doe("achterglas")) await klok("achterglas", async () => (await import("./bron/achterglas.mjs")).maakAchterglas({ repo: join(hier, ".."), uit: p.klaar, naam: NAAM }));
if (doe("pakket")) await klok("pakket", async () => (await import("./bron/pakket.mjs")).maakPakket({ klaar: p.klaar, naam: NAAM, uit: join(hier, "../public/download"), repo: join(hier, "..") }));
