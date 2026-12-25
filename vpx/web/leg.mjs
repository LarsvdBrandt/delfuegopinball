// Legt onze indeling op een foto van het echte speelveld, om te zien of alles op zijn plek zit:
//   node vpx/web/leg.mjs <kast> <foto> "fx,fy=x,y" "fx,fy=x,y" ...    (minstens vier punten: plek op de foto = plek op ons veld)
//   node vpx/web/leg.mjs <kast>                                        (nog eens, met dezelfde foto en punten)
// Handige punten op ons veld: linkerwand x 22, rechterwand naast de afschietbaan x 586, achterwand y 25, en de assen van de flippers 192,975 en 376,975.
// Maakt vpx/.bouw/web/leg-<kast>-foto.png (de foto rechtgetrokken, met onze maten erop) en leg-<kast>.png (daarnaast onze indeling eroverheen).
// De foto is alleen om te meten. Hij hoort niet in de repo.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { esbuild, KIST, REPO, sharp } from "./gereedschap.mjs";

const WERK = `${REPO}vpx/.bouw/web/`, [slug, foto, ...punten] = process.argv.slice(2), vast = `${WERK}leg-${slug}.json`;
mkdirSync(WERK, { recursive: true });
const { bron, paren } = foto ? { bron: foto, paren: punten.map((p) => p.split("=").map((q) => q.split(",").map(Number))) } : JSON.parse(readFileSync(vast, "utf8"));
if (paren.length < 4 || paren.flat(2).some(Number.isNaN)) throw new Error("Geef minstens vier punten, zoals 120,80=22,25");

// Van ons veld naar de foto, met de kleinste fout over alle punten.
const K = 1000, rijen = paren.flatMap(([[x, y], [u, v]]) => { const [a, b, p, q] = [u / K, v / K, x / K, y / K]; return [[a, b, 1, 0, 0, 0, -a * p, -b * p, p], [0, 0, 0, a, b, 1, -a * q, -b * q, q]]; });
const A = Array.from({ length: 8 }, (_, i) => Array.from({ length: 9 }, (_, j) => rijen.reduce((s, r) => s + r[i] * r[j], 0)));
for (let i = 0; i < 8; i++) {
  let p = i; for (let r = i; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
  [A[i], A[p]] = [A[p], A[i]];
  for (let r = 0; r < 8; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c < 9; c++) A[r][c] -= f * A[i][c]; }
}
const h = A.map((r, i) => r[8] / r[i]);
const opFoto = (u, v) => { const a = u / K, b = v / K, w = h[6] * a + h[7] * b + 1; return [((h[0] * a + h[1] * b + h[2]) / w) * K, ((h[3] * a + h[4] * b + h[5]) / w) * K]; };
writeFileSync(vast, JSON.stringify({ bron, paren }));
for (const [[x, y], [u, v]] of paren) { const [a, b] = opFoto(u, v); console.log(`${u},${v}: ${Math.hypot(a - x, b - y).toFixed(1)} beeldpunten naast de foto`); }

const S = 1.5, B = 600 * S, H = 1100 * S, { data, info } = await sharp(bron).rotate().removeAlpha().raw().toBuffer({ resolveWithObject: true }), recht = Buffer.alloc(B * H * 3, 24);
for (let j = 0; j < H; j++) for (let i = 0; i < B; i++) {
  const [x, y] = opFoto(i / S, j / S), x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  if (x0 < 0 || y0 < 0 || x0 >= info.width - 1 || y0 >= info.height - 1) continue;
  for (let c = 0; c < 3; c++) { const g = (q, r) => data[((y0 + r) * info.width + x0 + q) * 3 + c]; recht[(j * B + i) * 3 + c] = (g(0, 0) * (1 - fx) + g(1, 0) * fx) * (1 - fy) + (g(0, 1) * (1 - fx) + g(1, 1) * fx) * fy; }
}
const plaat = await sharp(recht, { raw: { width: B, height: H, channels: 3 } }).png().toBuffer();
const svg = (t) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${B}" height="${H}" viewBox="0 0 600 1100" font-family="Arial">${t}</svg>`);
let net = "";
for (let i = 0; i <= 1100; i += 50) { const dik = i % 100 ? 0.35 : 0.8; if (i <= 600) net += `<line x1="${i}" y1="0" x2="${i}" y2="1100" stroke="#fff" stroke-width="${dik}" opacity=".6"/>`; net += `<line x1="0" y1="${i}" x2="600" y2="${i}" stroke="#fff" stroke-width="${dik}" opacity=".6"/>`; if (!(i % 100)) net += `<g fill="#fff" stroke="#000" stroke-width="2.5" paint-order="stroke" font-size="12" font-weight="700">${i <= 600 ? `<text x="${i + 2}" y="12">${i}</text>` : ""}<text x="1" y="${i - 2}">${i || ""}</text></g>`; }
const links = await sharp(plaat).composite([{ input: svg(net) }]).png().toBuffer();
await sharp(links).toFile(`${WERK}leg-${slug}-foto.png`);

if (existsSync(`${REPO}components/game/echt/${slug}/tafel.ts`)) {
  const uit = `${WERK}leg-${slug}-${process.pid}.mjs`;
  await esbuild.build({ stdin: { contents: `export { kast } from "./${slug}/tafel";`, resolveDir: `${REPO}components/game/echt/`, loader: "ts" }, bundle: true, format: "esm", outfile: uit, nodePaths: [`${KIST}web/node_modules`], alias: { "@": REPO.slice(0, -1) }, logLevel: "error" });
  const l = (await import(pathToFileURL(uit).href).finally(() => rmSync(uit))).kast.indeling, KL = { target: "#ff3b3b", rubber: "#ffffff", sling: "#ffb000", gate: "#20e080" };
  let t = `<rect width="600" height="1100" fill="#000" opacity=".25"/>`;
  for (const r of l.ramps) t += `<polyline points="${r.path.map((p) => `${p[0]},${p[1]}`).join(" ")}" fill="none" stroke="#4db8ff" stroke-width="${r.half}" opacity=".5" stroke-linejoin="round" stroke-linecap="round"/>`;
  t += l.walls.map((w) => `<line x1="${w.ax}" y1="${w.ay}" x2="${w.bx}" y2="${w.by}" stroke="${KL[w.kind] ?? "#ffe600"}" stroke-width="${Math.max(4, w.r * 2)}" stroke-linecap="round" opacity=".9"/>`).join("");
  t += l.bumpers.map((b) => `<circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="none" stroke="#ff7be5" stroke-width="5"/>`).join("") + l.holes.map((g) => `<circle cx="${g.x}" cy="${g.y}" r="${g.r}" fill="#000" stroke="#fff" stroke-width="3"/>`).join("");
  t += l.spinners.map((s) => `<line x1="${s.ax}" y1="${s.ay}" x2="${s.bx}" y2="${s.by}" stroke="#f0f" stroke-width="5"/>`).join("") + l.lamps.map((x) => `<circle cx="${x.x}" cy="${x.y}" r="${x.size}" fill="none" stroke="#7dffb0" stroke-width="1.6"/>`).join("");
  t += l.flippers.map((f) => `<line x1="${f.x}" y1="${f.y}" x2="${f.x + Math.cos(f.rest ?? 0.5) * f.length * f.side}" y2="${f.y + Math.sin(f.rest ?? 0.5) * f.length}" stroke="#ffb000" stroke-width="14" stroke-linecap="round" opacity=".8"/>`).join("");
  t += Object.entries(l.schoten).map(([id, s]) => `<text x="${s.x}" y="${s.y - 9}" font-size="12" font-weight="700" text-anchor="middle" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${id}</text>`).join("");
  const rechts = await sharp(plaat).composite([{ input: svg(t) }]).png().toBuffer();
  await sharp({ create: { width: B * 2 + 12, height: H, channels: 3, background: "#fff" } }).composite([{ input: links, left: 0, top: 0 }, { input: rechts, left: B + 12, top: 0 }]).png().toFile(`${WERK}leg-${slug}.png`);
}
console.log(`klaar: vpx/.bouw/web/leg-${slug}.png`);
