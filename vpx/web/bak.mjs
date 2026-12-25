// Rekent het vaste beeld van de kasten uit met echte lichtstralen, en zet het in public/spel:
//   node vpx/web/bak.mjs [kast ...]     (een paar minuten per kast, daarna stil.mjs voor het stilstaande plaatje)
// Klaarzetten: zie gereedschap.mjs. Voor blus moeten de platen er zijn (node vpx/bouw.mjs beeld), en voor het lettertype een keer `npx next dev`.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { browser, esbuild, KIST, oidn, REPO, sharp } from "./gereedschap.mjs";

const HIER = `${REPO}vpx/web/`, WERK = `${REPO}vpx/.bouw/web/`, B = 1080, LAGEN = { basis: 200, lampen: 120, vuur: 100 };
/** Hoe fel elke laag in het bestand komt. */
const KRACHT = { blus: { basis: 1.7, lampen: 1, vuur: 1 }, vuurtoren: { basis: 1.6, lampen: 0.55, vuur: 1 }, smederij: { basis: 1.6, lampen: 0.55, vuur: 1 }, vuurvreter: { basis: 1.6, lampen: 0.55, vuur: 1 } };
const wens = process.argv.slice(2), KASTEN = wens.length ? wens : Object.keys(KRACHT);
mkdirSync(WERK, { recursive: true });
if (KASTEN.includes("blus") && !existsSync(`${REPO}vpx/.bouw/beeld/speelveld.webp`)) throw new Error("Draai eerst: node vpx/bouw.mjs beeld");

// ---------- Beeld uitrekenen, in een browser zonder venster ----------

await esbuild.build({
  entryPoints: [`${HIER}pagina.js`], bundle: true, format: "iife", outfile: `${WERK}bundel.js`, nodePaths: [`${KIST}web/node_modules`], alias: { "@": REPO.slice(0, -1), three: `${KIST}web/node_modules/three` }, loader: { ".webp": "dataurl" }, logLevel: "warning",
  plugins: [{ name: "zonder-vuurfilm", setup(b) { b.onLoad({ filter: /vuurfilm\.mjs$/ }, () => ({ contents: "export const VUURBEELDEN = 12;", loader: "js" })); } }],
});
/** Open Sans, zoals next/font hem klaarzet: het bestand met de gewone letters, recht en schuin. */
const letters = () => {
  const map = ["dev/static", "static"].map((m) => `${REPO}.next/${m}/`).find((m) => existsSync(`${m}media`));
  const css = map ? readdirSync(map, { recursive: true }).filter((f) => f.endsWith(".css")).map((f) => readFileSync(map + f, "utf8")).join("\n") : "";
  const uit = {};
  for (const [blok] of css.matchAll(/@font-face\s*{[^}]*}/g)) if (/Open Sans/.test(blok) && /U\+(0+-0*FF|\?\?)/i.test(blok)) uit[/italic/.test(blok) ? "schuin" : "recht"] = `${map}media/${/([\w.-]+\.woff2)/.exec(blok)[1]}`;
  if (!uit.recht || !uit.schuin) throw new Error("Lettertype niet gevonden: draai een keer npx next dev en open de site");
  return uit;
};
const LETTER = letters();
const server = createServer((q, r) => {
  const u = new URL(q.url, "http://x"), stuur = (pad) => { if (existsSync(pad)) return r.end(readFileSync(pad)); console.log("ontbreekt:", u.pathname); r.statusCode = 404; r.end(); };
  if (u.pathname.startsWith("/klaar/")) {
    const d = [];
    q.on("data", (c) => d.push(c));
    q.on("end", () => { writeFileSync(`${WERK}${u.pathname.slice(7)}.f32`, Buffer.concat(d)); r.end("ok"); });
  } else if (u.pathname === "/bundel.js") stuur(`${WERK}bundel.js`);
  else if (u.pathname === "/logo.webp") stuur(`${REPO}public/brand/logo-klein.webp`);
  else if (u.pathname.startsWith("/letter/")) stuur(LETTER[u.pathname.slice(8).replace(".woff2", "")]);
  else if (u.pathname.startsWith("/beeld/")) stuur(`${REPO}vpx/.bouw${u.pathname.replace("/beeld/blus/", "/beeld/")}`);
  else { r.setHeader("content-type", "text/html"); r.end('<!doctype html><body style="margin:0;background:#000"><script src="/bundel.js"></script>'); }
}).listen(0);

const br = await browser(), p = await br.newPage(), maat = {};
p.on("pageerror", (e) => console.log("FOUT", e.message.slice(0, 600)));
await p.goto(`http://localhost:${server.address().port}/`);
for (const slug of KASTEN) for (const laag of ["hulp", ...Object.keys(LAGEN), "hoogte"]) {
  const r = await p.evaluate((o) => window.render(o), { slug, laag, b: B, monsters: LAGEN[laag] });
  if (r.png) await sharp(Buffer.from(r.png.split(",")[1], "base64")).toFile(`${WERK}${slug}-${laag}.png`);
  maat[slug] = r.h;
  console.log(slug, laag, "klaar");
}
await br.close();
server.close();

// ---------- Ruis weghalen en inpakken ----------

const lees = (n) => new Float32Array(readFileSync(`${WERK}${n}.f32`).buffer.slice(0));
const glad = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
for (const slug of KASTEN) {
  const h = maat[slug], uit = `${REPO}public/spel/${slug}/`, rij = B * 3, schoon = {};
  const om = (f) => { const r = new Float32Array(f.length); for (let y = 0; y < h; y++) r.set(f.subarray((h - 1 - y) * rij, (h - y) * rij), y * rij); return r; };
  const pfm = (n, f) => writeFileSync(`${WERK}${n}.pfm`, Buffer.concat([Buffer.from(`PF\n${B} ${h}\n-1.0\n`), Buffer.from(om(f.map((x) => (Number.isFinite(x) ? x : 0))).buffer)]));
  mkdirSync(uit, { recursive: true });
  pfm("kleur", lees(`${slug}-kleur`));
  pfm("richting", lees(`${slug}-richting`));
  for (const laag of Object.keys(LAGEN)) {
    pfm("ruis", lees(`${slug}-${laag}`));
    execFileSync(oidn(), ["--hdr", `${WERK}ruis.pfm`, "--alb", `${WERK}kleur.pfm`, "--nrm", `${WERK}richting.pfm`, "-o", `${WERK}schoon.pfm`, "-q", "high"], { stdio: "ignore" });
    const d = readFileSync(`${WERK}schoon.pfm`);
    let k = 0, n = 0;
    while (n < 3) if (d[k++] === 10) n++;
    schoon[laag] = om(new Float32Array(d.buffer.slice(d.byteOffset + k, d.byteOffset + d.length)));
  }
  const lamp = schoon.lampen;
  for (const [laag, kracht] of Object.entries(KRACHT[slug])) {
    const f = schoon[laag], o = Buffer.alloc(f.length), basis = laag === "basis";
    for (let i = 0; i < f.length; i++) {
      // Een lampje dat uit is hoort donker te zijn: het gewone licht wordt daar iets minder.
      const j = i - (i % 3), uitstand = basis ? 1 - 0.5 * glad(0.12, 0.5, Math.max(lamp[j], lamp[j + 1], lamp[j + 2])) : 1, x = Math.max(0, f[i] * kracht * uitstand - (basis ? 0 : 0.0015));
      o[i] = Math.round(255 * (x / (1 + x)) ** (1 / 2.2)); // shaders.ts draait dit weer om
    }
    const s = sharp(o, { raw: { width: B, height: h, channels: 3 } });
    if (laag === "vuur") s.resize(B / 2);
    await s.webp({ quality: basis ? 84 : 80, effort: 6, smartSubsample: true }).toFile(`${uit}${laag}.webp`);
  }
  await sharp(`${WERK}${slug}-hoogte.png`).webp({ lossless: true, effort: 6 }).toFile(`${uit}hoogte.webp`);
  console.log(slug, [...Object.keys(LAGEN), "hoogte"].map((l) => `${l} ${(statSync(`${uit}${l}.webp`).size / 1024).toFixed(0)} KB`).join(", "));
}
