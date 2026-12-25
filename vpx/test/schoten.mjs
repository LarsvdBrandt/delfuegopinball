// Telt per flipper welke schoten er lukken en vanaf welke plek op de flipper.
// node vpx/test/schoten.mjs --uit map [--n 4] [--soort flipper|recht]  (of --lees map om bestaande uitvoer te tellen)
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const o = { n: "4", soort: "flipper" }; for (let i = 2; i < process.argv.length; i += 2) o[process.argv[i].slice(2)] = process.argv[i + 1];
const hier = dirname(fileURLToPath(import.meta.url)), uit = resolve(o.uit ?? o.lees);
mkdirSync(uit, { recursive: true });
if (!o.lees) await Promise.all(Array.from({ length: +o.n }, (_, i) => new Promise((klaar) => {
  let t = ""; const k = spawn("node", [join(hier, "draai.mjs"), "--uit", join(uit, `r${i}`), "--tijd", "300", "--c1", "schoten", "--c2", o.soort, "--c4", String(50 + i * 3), ...(o.app ? ["--app", o.app] : [])]);
  k.stdout.on("data", (d) => (t += d)); k.on("exit", () => { writeFileSync(join(uit, `${o.soort}${i}.txt`), t); klaar(); });
})));
const regels = readdirSync(uit).filter((b) => b.startsWith(o.soort) && b.endsWith(".txt")).flatMap((b) => readFileSync(join(uit, b), "utf8").split("\n")).filter((r) => r.startsWith("S "));
const SCHOT = { orbL: "Ladder", SLANG: "Slang", HAARD: "Haard", HYDRANT: "Hydrant", orbR: "Sirene", KELDER: "Kelder", valD: "valD", valE: "valE", valL: "valL", doelF: "F", doelU: "U", doelE: "E", doelG: "G", doelO: "O" };
const eerste = (spoor) => { for (const s of spoor) { const k = s.replace(/-1$/, ""); if (/^(slIn|hyIn|sp$)/.test(s)) continue; if (s === "orbL1" || s === "orbR1") return "anders"; if (SCHOT[k]) return SCHOT[k]; if (/^(b\d|sling|in\d|uit)/.test(s)) return spoor.some((q) => q.startsWith("slIn")) ? "Slang mislukt" : spoor.some((q) => q.startsWith("hyIn")) ? "Hydrant mislukt" : "anders"; } return spoor.some((q) => q.startsWith("slIn")) ? "Slang mislukt" : spoor.some((q) => q.startsWith("hyIn")) ? "Hydrant mislukt" : "niets"; };
if (o.soort === "recht") {
  const tel = {};
  for (const r of regels) { const m = r.match(/^S (\w+) v(\d+) a(\S+) >(.*) t\d+/); if (!m) continue; (tel[m[1]] ??= {})[m[2]] ??= []; tel[m[1]][m[2]].push(eerste(m[4].trim().split(" "))); }
  for (const [n, v] of Object.entries(tel)) console.log(n.padEnd(9), Object.entries(v).map(([k, l]) => `v${k}: ${[...new Set(l)].map((x) => `${x} ${l.filter((q) => q === x).length}`).join(", ")}`).join(" | "));
} else for (const k of ["L", "R"]) {
  const d = {}; let n = 0;
  for (const r of regels) { const m = r.match(/^S ([LR]) d(\d+) v(\d+) uit(\d+) h(-?\d+) >(.*) t\d+/); if (!m || m[1] !== k) continue; n++; (d[eerste(m[6].trim().split(" "))] ??= []).push(+m[2]); }
  console.log(`flipper ${k}, ${n} schoten`);
  for (const [s, l] of Object.entries(d).sort((a, b) => b[1].length - a[1].length)) { l.sort((a, b) => a - b); console.log("  ", s.padEnd(16), String(l.length).padStart(4), ` plek ${l[0]}-${l.at(-1)}, midden ${l[l.length >> 1]}`); }
}
const fout = regels.filter((r) => /KWIJT|t6[5-9]\d\d/.test(r)); console.log(`${regels.length} ballen, blijven hangen of te lang: ${fout.length}`); fout.slice(0, 8).forEach((r) => console.log("  ", r));
