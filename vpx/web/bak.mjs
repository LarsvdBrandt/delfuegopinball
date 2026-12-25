// Rekent het vaste beeld van de kasten uit met echte lichtstralen, en zet het in public/spel:
//   node vpx/web/bak.mjs [kast ...]           (een paar minuten per kast, daarna stil.mjs voor het stilstaande plaatje)
//   node vpx/web/bak.mjs --proef <kast ...>   (snel en klein, alleen om te kijken: vpx/.bouw/web/proef-<kast>.png)
// Klaarzetten: zie gereedschap.mjs. Voor blus moeten de platen er zijn (node vpx/bouw.mjs beeld), en voor het lettertype een keer `npx next dev`.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { browser, esbuild, KIST, oidn, REPO, sharp } from "./gereedschap.mjs";

const HIER = `${REPO}vpx/web/`, WERK = `${REPO}vpx/.bouw/web/`, PROEF = process.argv.includes("--proef"), B = PROEF ? 760 : 1080, LAGEN = PROEF ? { basis: 36, lampen: 24 } : { basis: 200, lampen: 120, vuur: 100 };
/** Hoe fel elke laag in het bestand komt. */
const KRACHT = { blus: { basis: 1.7, lampen: 1, vuur: 1 }, vuurtoren: { basis: 1.6, lampen: 0.55, vuur: 1 }, smederij: { basis: 1.6, lampen: 0.55, vuur: 1 }, vuurvreter: { basis: 1.6, lampen: 0.55, vuur: 1 } };
const GEWOON = { basis: 1.6, lampen: 0.55, vuur: 1 }; // de echte kasten
const wens = process.argv.slice(2).filter((x) => !x.startsWith("--")), KASTEN = wens.length ? wens : Object.keys(KRACHT);
mkdirSync(WERK, { recursive: true });
if (KASTEN.includes("blus") && !existsSync(`${REPO}vpx/.bouw/beeld/speelveld.webp`)) throw new Error("Draai eerst: node vpx/bouw.mjs beeld");

// ---------- Beeld uitrekenen, in een browser zonder venster ----------

await esbuild.build({
  entryPoints: [`${HIER}pagina.js`], bundle: true, format: "iife", outfile: `${WERK}bundel-${process.pid}.js`, nodePaths: [`${KIST}web/node_modules`], alias: { "@": REPO.slice(0, -1), three: `${KIST}web/node_modules/three` }, loader: { ".webp": "dataurl" }, logLevel: "warning",
  plugins: [{ name: "echte-kasten", setup(b) {
    b.onResolve({ filter: /^echte-kasten$/ }, () => ({ path: "echte-kasten", namespace: "kasten" }));
    b.onLoad({ filter: /.*/, namespace: "kasten" }, () => { const e = KASTEN.filter((k) => !KRACHT[k]); return { resolveDir: REPO, loader: "js", contents: `${e.map((k, i) => `import { kast as t${i} } from "./components/game/echt/${k}/tafel"; import { kunst as k${i} } from "./components/game/echt/${k}/kunst"; import { speelgoed as s${i} } from "./vpx/web/echt/${k}.mjs";`).join("\n")}\nexport const KASTEN = { ${e.map((k, i) => `${JSON.stringify(k)}: { kast: t${i}, kunst: k${i}, speelgoed: s${i} }`).join(", ")} };` }; });
  } }, { name: "zonder-vuurfilm", setup(b) { b.onLoad({ filter: /vuurfilm\.mjs$/ }, () => ({ contents: "export const VUURBEELDEN = 12;", loader: "js" })); } }],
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
  } else if (u.pathname === "/bundel.js") stuur(`${WERK}bundel-${process.pid}.js`);
  else if (u.pathname === "/logo.webp") stuur(`${REPO}public/brand/logo-klein.webp`);
  else if (u.pathname.startsWith("/letter/")) stuur(LETTER[u.pathname.slice(8).replace(".woff2", "")]);
  else if (u.pathname.startsWith("/beeld/")) stuur(`${REPO}vpx/.bouw${u.pathname.replace("/beeld/blus/", "/beeld/")}`);
  else { r.setHeader("content-type", "text/html"); r.end('<!doctype html><body style="margin:0;background:#000"><script src="/bundel.js"></script>'); }
}).listen(0);

// Een tegelijk: de videokaart is ook van de gebruiker van deze computer
const SLOT = `${WERK}bezig`;
for (let i = 0; ; i++) {
  try { mkdirSync(SLOT); writeFileSync(`${SLOT}/pid`, String(process.pid)); break; } catch {
    let leeft = true;
    try { process.kill(+readFileSync(`${SLOT}/pid`, "utf8"), 0); } catch { leeft = i < 3; }
    if (!leeft) rmSync(SLOT, { recursive: true, force: true });
    else await new Promise((r) => setTimeout(r, 1000));
  }
}
process.on("exit", () => { rmSync(SLOT, { recursive: true, force: true }); rmSync(`${WERK}bundel-${process.pid}.js`, { force: true }); });

const br = await browser(), p = await br.newPage(), maat = {};
p.on("pageerror", (e) => console.log("FOUT", e.message.slice(0, 600)));
await p.goto(`http://localhost:${server.address().port}/`);
for (const slug of KASTEN) for (const laag of ["hulp", ...Object.keys(LAGEN), ...(PROEF ? [] : ["hoogte"])]) {
  // De echte kasten hebben minder losse lichtjes, daar is de ruisfilter eerder tevreden
  const r = await p.evaluate((o) => window.render(o), { slug, laag, b: B, monsters: PROEF || KRACHT[slug] ? LAGEN[laag] : { basis: 110, lampen: 70, vuur: 50 }[laag] });
  if (r.leeg) rmSync(`${WERK}${slug}-${laag}.f32`, { force: true });
  if (r.png) await sharp(Buffer.from(r.png.split(",")[1], "base64")).toFile(`${WERK}${slug}-${laag}.png`);
  maat[slug] = r.h;
  console.log(slug, laag, "klaar");
}
await br.close();
server.close();

// ---------- Ruis weghalen en inpakken ----------

const lees = (n) => new Float32Array(readFileSync(`${WERK}${n}.f32`).buffer.slice(0));
const glad = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const opruimen = (slug) => { if (!KRACHT[slug]) for (const f of readdirSync(WERK)) if (f.startsWith(`${slug}-`) && /\.(f32|pfm)$/.test(f)) rmSync(WERK + f); };
for (const slug of KASTEN) {
  const h = maat[slug], uit = `${REPO}public/spel/${slug}/`, rij = B * 3, schoon = {};
  const om = (f) => { const r = new Float32Array(f.length); for (let y = 0; y < h; y++) r.set(f.subarray((h - 1 - y) * rij, (h - y) * rij), y * rij); return r; };
  const pfm = (n, f) => writeFileSync(`${WERK}${n}.pfm`, Buffer.concat([Buffer.from(`PF\n${B} ${h}\n-1.0\n`), Buffer.from(om(f.map((x) => (Number.isFinite(x) ? x : 0))).buffer)]));
  if (!PROEF) mkdirSync(uit, { recursive: true });
  pfm(`${slug}-kleur`, lees(`${slug}-kleur`));
  pfm(`${slug}-richting`, lees(`${slug}-richting`));
  for (const laag of Object.keys(LAGEN)) {
    if (!existsSync(`${WERK}${slug}-${laag}.f32`)) { schoon[laag] = null; continue; } // geen vuur op deze kast
    pfm(`${slug}-ruis`, lees(`${slug}-${laag}`));
    execFileSync(oidn(), ["--hdr", `${WERK}${slug}-ruis.pfm`, "--alb", `${WERK}${slug}-kleur.pfm`, "--nrm", `${WERK}${slug}-richting.pfm`, "-o", `${WERK}${slug}-schoon.pfm`, "-q", "high"], { stdio: "ignore" });
    const d = readFileSync(`${WERK}${slug}-schoon.pfm`);
    let k = 0, n = 0;
    while (n < 3) if (d[k++] === 10) n++;
    schoon[laag] = om(new Float32Array(d.buffer.slice(d.byteOffset + k, d.byteOffset + d.length)));
  }
  const lamp = schoon.lampen, krachten = KRACHT[slug] ?? GEWOON;
  if (PROEF) {
    const o = Buffer.from(schoon.basis.map((x, i) => { const v = Math.max(0, x * krachten.basis + lamp[i] * krachten.lampen * 1.7); return Math.round(255 * (v / (1 + v)) ** (1 / 2.2)); }));
    await sharp(o, { raw: { width: B, height: h, channels: 3 } }).png().toFile(`${WERK}proef-${slug}.png`);
    opruimen(slug);
    continue;
  }
  for (const [laag, kracht] of Object.entries(krachten)) {
    if (!schoon[laag]) { await sharp({ create: { width: 9, height: 13, channels: 3, background: "#000" } }).webp().toFile(`${uit}${laag}.webp`); continue; }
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
  opruimen(slug);
}
