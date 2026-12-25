// Draait de kast in Visual Pinball zonder venster en zonder geluid, en maakt er foto's van.
// node vpx/test/draai.mjs --app <pad naar VPinballX> --tijd 30 --c1 proef --beeld desktop|cabinet --uit map [--breed 1920 --hoog 1080] [--achter]
import { spawn } from "node:child_process";
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const o = { tijd: "5", beeld: "desktop", breed: "1600", hoog: "1000", uit: ".", max: "120", fps: "0" };
for (let i = 2; i < process.argv.length; i += 2) o[process.argv[i].slice(2)] = process.argv[i + 1];
const hier = dirname(fileURLToPath(import.meta.url));
const app = o.app ?? process.env.VPX_APP;
if (!app) throw new Error("Geef het programma mee met --app of VPX_APP.");
const uit = resolve(o.uit);
for (const b of ["foto.webp", "voorkeur/vpinball.log"]) rmSync(join(uit, b), { force: true });
mkdirSync(join(uit, "voorkeur"), { recursive: true });
const tafel = o.tafel ? resolve(o.tafel) : join(hier, "..", ".bouw", "klaar", readdirSync(join(hier, "..", ".bouw", "klaar")).find((b) => b.endsWith(".vpx")));
copyFileSync(tafel, join(uit, "tafel.vpx"));
if (o.b2s) copyFileSync(resolve(o.b2s), join(uit, "tafel.directb2s"));
const ini = join(uit, "voorkeur", "VPinballX.ini");
writeFileSync(ini, `[Player]\nMusicVolume = 0\nSoundVolume = 0\nPlaySound = 0\nPlayMusic = 0\n${o.ini ? o.ini.replaceAll("|", "\n") : ""}\n`);
// --cam "kijkpunt,openingshoek,x,y,z,verschuiving": andere camera voor detailfoto's
if (o.cam) { const c = o.cam.split(",").map(Number), k = o.beeld === "cabinet" ? "Cab" : "DT"; writeFileSync(join(uit, "tafel.ini"), "[TableOverride]\n" + ["Mode", "LookAt", "FOV", "PlayerX", "PlayerY", "PlayerZ", "VOfs"].map((n, i) => `View${k}${n} = ${i ? c[i - 1] : 1}`).join("\n") + "\n"); } else rmSync(join(uit, "tafel.ini"), { force: true });
const beelden = [{ id: "playfield", width: +o.breed, height: +o.hoog, file: "foto.webp" }];
if (o.b2s) beelden.push({ id: "backglass", width: 1280, height: 1024, file: "achter.webp" });
if (o.score) beelden.push({ id: "scoreview", width: 1024, height: 256, file: "score.webp" });
const spec = { version: 1, table: "tafel.vpx", mode: +o.fps ? "video" : "still", startupWaitSeconds: +o.tijd, playfieldViewMode: o.beeld, hide: true, progressEvents: true, displays: beelden };
if (+o.fps) { spec.video = { fps: +o.fps, maxFrames: +(o.n ?? 60), trimToLoop: false, output: "qoi-sequence" }; beelden.forEach((b) => { delete b.file; b.sequencePrefix = `rij_${b.id}_`; }); }
writeFileSync(join(uit, "opname.json"), JSON.stringify(spec));
const args = ["-PrefPath", join(uit, "voorkeur"), "-CaptureAttract", join(uit, "opname.json")];
for (const k of ["c1", "c2", "c3", "c4", "c5", "c6"]) if (o[k] !== undefined) args.push(`-${k}`, o[k]);
const t0 = Date.now();
const kind = spawn(app, args, { stdio: "ignore" });
const wekker = setTimeout(() => { console.log("TE LANG, gestopt"); kind.kill("SIGKILL"); }, +o.max * 1000);
kind.on("exit", (code) => {
  clearTimeout(wekker);
  const log = existsSync(join(uit, "voorkeur", "vpinball.log")) ? readFileSync(join(uit, "voorkeur", "vpinball.log"), "utf8") : "";
  const regels = log.split(/\r?\n/);
  for (const r of regels) {
    const p = r.match(/Script\.Print '(.*)'$/);
    if (p) console.log(p[1]);
    else if (/ ERROR | FATAL |Script Error|error.*line|Line: /i.test(r) && !/Audio|dof/i.test(r)) console.log("!!", r.slice(24, 420));
  }
  console.log(`-- klaar, code ${code}, ${((Date.now() - t0) / 1000).toFixed(1)} s, foto ${existsSync(join(uit, "foto.webp"))}`);
});
