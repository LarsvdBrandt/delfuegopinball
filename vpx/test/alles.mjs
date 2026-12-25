// Speelt alle situaties na in Visual Pinball (zonder venster en geluid) en zegt per onderdeel goed of fout.
// VPX_APP=<pad naar VPinballX> node vpx/test/alles.mjs --uit map [--tegelijk 6] [--zaden 3] [--hoogstens 15] [--alleen ZOLDER]
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const o = { tegelijk: "6", zaden: "3", hoogstens: "15" }; for (let i = 2; i < process.argv.length; i += 2) o[process.argv[i].slice(2)] = process.argv[i + 1];
const hier = dirname(fileURLToPath(import.meta.url)), uit = resolve(o.uit ?? "alles");
mkdirSync(uit, { recursive: true });
const NAAM = ["", "KEUKEN", "ZOLDER", "WERKPLAATS", "KELDER", "SPEELHAL"];
// naam, opties voor de proefbank, wat er in de zaden samen minstens één keer in het logboek moet staan
const meester = (voor, tijd = 150) => ({ tijd, c1: "robot", c2: 1, c3: 0, c6: voor });
let proeven = [
  ["regen, losse ballen", { tijd: 300, c1: "regen", c3: 1 }, [/^REGEN \d{2,} ballen, 0 vast/]],
  ["regen, vijf ballen", { tijd: 300, c1: "regen", c3: 5 }, [/^REGEN \d{3,} ballen, 0 vast/]],
  ...[1, 2, 3, 4, 5].map((b) => [`brand ${NAAM[b]} gewonnen`, meester(`brand${b}`), [RegExp(`BRAND ${NAAM[b]} start`), RegExp(`BRAND ${NAAM[b]} geblust`)]]),
  ...[1, 2, 3, 4, 5].map((b) => [`brand ${NAAM[b]} verloren`, meester(`verlies${b}`), [RegExp(`BRAND ${NAAM[b]} start`), RegExp(`BRAND ${NAAM[b]} verloren`)]]),
  ["multiball Blussen", meester("brand1", 240), [/MULTI Blussen start/, /MULTI Blussen klaar/]],
  ["Kelder, drie sloten, Uitslaande brand", meester("slot", 240), [/MULTI Uitslaande brand start/, /MULTI Uitslaande brand klaar/]],
  ["Inferno gewonnen", meester("finale", 120), [/MULTI Inferno start/, /DEL FUEGO GERED/]],
  ["Inferno te laat", meester("finaleweg", 200), [/MULTI Inferno start/, /Inferno te laat/]],
  ["tilt", meester("tilt", 60), [/TILT/i]],
  ["vier spelers", { tijd: 300, c1: "robot", c2: 1, c3: 1, c6: "vier" }, [/speler 2/, /speler 3/, /speler 4/]],
  ["naam invoeren", meester("naam", 200), [/RECORD|NAAM/]],
];
if (o.alleen) proeven = proeven.filter(([n]) => n.includes(o.alleen));
const draai = (naam, opties, zaad) => new Promise((klaar) => {
  let t = ""; const map = join(uit, `${naam.replace(/\W+/g, "-")}-${zaad}`);
  const args = Object.entries({ uit: map, c4: 40 + zaad, ...(o.app ? { app: o.app } : {}), ...opties }).flatMap(([k, v]) => [`--${k}`, String(v)]);
  const k = spawn("node", [join(hier, "draai.mjs"), ...args]); k.stdout.on("data", (d) => (t += d)); k.stderr.on("data", (d) => (t += `!! ${d}`));
  k.on("exit", () => { writeFileSync(`${map}.txt`, t); klaar(t.split("\n")); });
});
// De robot speelt echt, dus een brand of slot lukt niet in elke pot: wat ontbreekt krijgt nieuwe zaden, tot --hoogstens.
const log = {}, mist = ([n, , eisen]) => eisen.filter((e) => !log[n]?.some((r) => r.some((x) => e.test(x)))).map(String);
for (let van = 1; van <= +o.hoogstens; van += +o.zaden) {
  const werk = proeven.filter((p) => mist(p).length).flatMap(([n, op]) => Array.from({ length: +o.zaden }, (_, i) => ({ n, op, z: van + i })));
  await Promise.all(Array.from({ length: +o.tegelijk }, async () => { for (let w; (w = werk.shift()); ) (log[w.n] ??= []).push(await draai(w.n, w.op, w.z)); }));
}
let fout = 0;
for (const p of proeven) {
  const [n] = p, mis = mist(p);
  const kapot = log[n].flat().filter((r) => /^!!|VAST|ZOEK/.test(r));
  const ok = !mis.length && !kapot.length; if (!ok) fout++;
  console.log(ok ? "GOED" : "FOUT", n, `(${log[n].length} runs)`, mis.length ? `ontbreekt ${mis.join(" ")}` : "", kapot.length ? `${kapot.length} meldingen, bijv. ${kapot[0].slice(0, 160)}` : "");
}
console.log(fout ? `${fout} onderdelen fout` : "alles goed"); process.exit(fout ? 1 : 0);
