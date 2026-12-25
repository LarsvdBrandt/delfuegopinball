// Laat de robot hele potten spelen en telt wat er gebeurt.
// node vpx/test/robot.mjs --uit map [--n 6 (tegelijk)] [--potten 3] [--fout 2, 0 = meester] [--mis 0.04] [--voor brand1..5|verlies1..5|slot|finale|finaleweg] [--tijd 300]
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const o = { n: "6", potten: "9", fout: "2", tijd: "300" }; for (let i = 2; i < process.argv.length; i += 2) o[process.argv[i].slice(2)] = process.argv[i + 1];
const hier = dirname(fileURLToPath(import.meta.url)), uit = resolve(o.uit ?? o.lees); mkdirSync(uit, { recursive: true });
if (!o.lees) await Promise.all(Array.from({ length: +o.n }, (_, i) => new Promise((klaar) => {
  let t = ""; const k = spawn("node", [join(hier, "draai.mjs"), "--uit", join(uit, `r${i}`), "--tijd", o.tijd, "--c1", "robot", "--c2", o.potten, "--c3", o.fout, "--c4", String(+(o.zaad ?? 100) + i * 7), ...(o.voor ? ["--c5", o.mis ?? "0.04", "--c6", o.voor] : []), ...(o.mis && !o.voor ? ["--c5", o.mis] : []), ...(o.app ? ["--app", o.app] : [])]);
  k.stdout.on("data", (d) => (t += d)); k.on("exit", () => { writeFileSync(join(uit, `robot${i}.txt`), t); klaar(); });
})));
const lijst = readdirSync(uit).filter((b) => /^robot\d+\.txt$/.test(b)).map((b) => readFileSync(join(uit, b), "utf8").split("\n"));
const scores = [], tel = {}, fout = [], ballen = [], duur = [];
for (const r of lijst) {
  let begin = null, spel = null;
  for (const x of r) {
    if (x.startsWith("!!")) fout.push(x);
    const m = x.match(/^([\d.]+) (.*)$/); if (!m) continue; const [, t, w] = m;
    if (w.startsWith("BAL ")) { if (begin !== null) ballen.push(+t - begin); begin = +t; }
    if (/^SPEL /.test(w)) { spel = +t; begin = null; }
    if (w.startsWith("EIND")) { scores.push(+w.split(" ").at(-1).replaceAll(".", "")); if (begin !== null) ballen.push(+t - begin); begin = null; duur.push(+t - spel); }
    const k = w.replace(/^WEG midden.*/, "WEG midden").replace(/^ZOEK.*/, "ZOEK (bal stil)").replace(/ speler \d.*/, "").replace(/^(BAL|SPEL) \d+.*/, "$1"); if (!/^(B2S|Flex|EIND|MIK|HOEK)/.test(k)) tel[k] = (tel[k] ?? 0) + 1;
  }
}
scores.sort((a, b) => a - b); const M = (n) => (n / 1e6).toFixed(1), q = (p) => scores[Math.min(scores.length - 1, Math.floor(scores.length * p))] ?? 0, gem = (l) => l.reduce((s, x) => s + x, 0) / (l.length || 1);
console.log(`${scores.length} potten. Miljoen: laagste ${M(q(0))}, 25% ${M(q(0.25))}, midden ${M(q(0.5))}, 75% ${M(q(0.75))}, 95% ${M(q(0.95))}, hoogste ${M(q(1))}. Pot ${gem(duur).toFixed(0)} s, bal ${gem(ballen).toFixed(0)} s.`);
console.log("tussen 5 en 40 miljoen:", scores.filter((s) => s >= 5e6 && s <= 40e6).length, " boven 200:", scores.filter((s) => s > 200e6).length);
for (const [k, n] of Object.entries(tel).sort()) console.log(`  ${String(n).padStart(4)}  ${k}`);
console.log(`scriptfouten: ${fout.length}`, fout.slice(0, 3).join("\n"));
