// Bouwt een getekende kast (components/game/tables) na in 3D: het speelveld wordt de vloer, de rails, palen, hellingen en platen komen uit de indeling.
import { draadVorm, hellingVorm, maakDoos, omspan, paalVorm, Vorm } from "./vormen.mjs";
import { buildTrack } from "../../components/game/ramp";
import { chains, insert, readFont, text } from "../../components/game/paint";
import { art as vuurtorenArt } from "../../components/game/tables/vuurtoren/art";
import * as VT from "../../components/game/tables/vuurtoren/layout";
import { art as smederijArt } from "../../components/game/tables/smederij/art";
import * as SM from "../../components/game/tables/smederij/layout";
import { art as vuurvreterArt } from "../../components/game/tables/vuurvreter/art";
import * as VV from "../../components/game/tables/vuurvreter/layout";

export const m = 0.48, HOOG = 25, PLAAT = 30; // maat van een bal gedeeld door die van de grote tafel, hoogte van rails en van platen
const TAU = Math.PI * 2;
export const boog = (x, y, rx, ry, van, tot, n) => Array.from({ length: n + 1 }, (_, i) => { const a = van + ((tot - van) * i) / n; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
export const doek = (w, h, teken, k = 3) => { const c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext("2d"); x.scale(k, k); teken(x); return c; };
export const rechthoek = (x, y, b, h, a = 0) => [[-b / 2, -h / 2], [b / 2, -h / 2], [b / 2, h / 2], [-b / 2, h / 2]].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]);

/** Omtrek van een lijn met dikte, met ronde uiteinden. */
function strook(p, r) {
  const kant = (s) => p.map((q, i) => {
    const van = p[Math.max(0, i - 1)], naar = p[Math.min(p.length - 1, i + 1)], n = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    const a = i ? n(van, q) : n(q, naar), b = i < p.length - 1 ? n(q, naar) : a, l = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1, d = [(a[0] + b[0]) / l, (a[1] + b[1]) / l], k = Math.min(1.8, 1 / Math.max(0.3, d[0] * a[0] + d[1] * a[1]));
    return [q[0] + d[0] * r * s * k, q[1] + d[1] * r * s * k];
  });
  const dop = (q, van) => { const a = Math.atan2(q[1] - van[1], q[0] - van[0]); return [-0.9, -0.5, 0, 0.5, 0.9].map((t) => [q[0] + r * Math.cos(a - t * 1.2), q[1] + r * Math.sin(a - t * 1.2)]); };
  return [...kant(1), ...dop(p.at(-1), p.at(-2)), ...kant(-1).reverse(), ...dop(p[0], p[1])];
}
const opp = (p) => p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0);

/** Omtrek van een lampje, dezelfde vorm als in paint.ts. */
function lampVorm(l) {
  const s = l.size, d = l.angle ?? 0, p = {
    pijl: [[0, -s * 1.25], [s, s * 0.05], [s * 0.42, s * 0.05], [s * 0.42, s * 1.1], [-s * 0.42, s * 1.1], [-s * 0.42, s * 0.05], [-s, s * 0.05]],
    driehoek: [[0, -s * 1.1], [s, s * 0.75], [-s, s * 0.75]], balk: [[-s, -s * 0.42], [s, -s * 0.42], [s, s * 0.42], [-s, s * 0.42]], ruit: [[0, -s * 1.15], [s * 0.85, 0], [0, s * 1.15], [-s * 0.85, 0]],
    ster: Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU - Math.PI / 2, r = i % 2 ? s * 0.5 : s * 1.1; return [Math.cos(a) * r, Math.sin(a) * r]; }),
    vlam: [[0, -s * 1.5], [s * 0.32, -s * 0.95], [s * 0.74, -s * 0.5], ...boog(0, s * 0.2, s, s, -0.25, Math.PI + 0.25, 16), [-s * 0.74, -s * 0.5], [-s * 0.32, -s * 0.95]],
  }[l.shape] ?? boog(0, 0, s, s, 0, TAU * (23 / 24), 23);
  return p.map(([x, y]) => [l.x + x * Math.cos(d) - y * Math.sin(d), l.y + x * Math.sin(d) + y * Math.cos(d)]);
}

const stil = (ctx) => ({ ctx, calm: true, time: 0, light() {}, spray() {} });

/** Een losse dop met het plaatje erop, een beetje bol. */
function dop(zet, naam, b, z, beeld, aan) {
  const v = new Vorm(), r = b.r - 0.5, n = 40, rij = [[0, 5.4], [0.35, 5.1], [0.62, 4.3], [0.82, 3], [0.94, 1.4], [1, -0.4]], uv = (u, w) => [0.5 + u / 2.06, 0.5 + w / 2.06];
  const ring = rij.map(([k, h], i) => Array.from({ length: n + 1 }, (_, j) => { const a = (j / n) * TAU, [k0, h0] = rij[Math.max(0, i - 1)], [k1, h1] = rij[Math.min(rij.length - 1, i + 1)], x = k * Math.cos(a), y = k * Math.sin(a); return v.punt(x * r, y * r, h, (h0 - h1) * Math.cos(a), (h0 - h1) * Math.sin(a), (k1 - k0) * r, ...uv(x, y)); }));
  for (let i = 0; i < rij.length - 1; i++) for (let j = 0; j < n; j++) v.driehoeken.push([ring[i][j], ring[i][j + 1], ring[i + 1][j + 1]], [ring[i][j], ring[i + 1][j + 1], ring[i + 1][j]]);
  zet(`dop${naam}`, v, "Plaat", { x: b.x, y: b.y, z, beeld, beeldAan: aan, dop: naam });
  zet(`doprand${naam}`, new Vorm().draai([[r, -0.4], [r + 0.6, -1.4], [r, -4.5], [r * 0.7, -5]], 40), "WitPlastic", { x: b.x, y: b.y, z });
}

export function bouw({ art, L, stijl, extra }) {
  const l = L.layout, W = l.w, H = l.h, dek = l.deck ?? 0, doos = maakDoos(), { zet, wand, band, lamp } = doos, beelden = {}, heel = (x, y) => [x / W, y / H], s = { rail: "Staal", railDak: "Chroom", paal: "RoodGlas", rubber: "WitRubber", zijkant: "Zwart", ...stijl };
  const icoon = (x) => art.icons?.[x.id], gleuf = (c, laag) => l.walls.forEach((w) => { if (w.kind !== "target" || (w.layer ?? 0) !== laag) return; c.lineCap = "round"; c.strokeStyle = "rgba(0,0,0,.8)"; c.lineWidth = 8; c.beginPath(); c.moveTo(w.ax, w.ay); c.lineTo(w.bx, w.by); c.stroke(); });
  beelden.speelveld = doek(W, H, (c) => { art.field(c, s.logo); art.under?.(stil(c), { rules: s.rust ?? {}, tilted: false }, 0); for (const x of l.lamps) if (!x.layer) insert(c, x, false, icoon(x)); gleuf(c, 0); });
  beelden.lampen = doek(W, H, (c) => { for (const x of l.lamps) if (!x.layer) insert(c, x, true, icoon(x)); });
  beelden.platen = doek(W, H, (c) => art.covers(c, s.logo));
  beelden.voorplaat = doek(W, H, (c) => art.apron(c, null), 4);
  beelden.logo = doek(82, 82, (c) => { const k = 82 / Math.max(s.logo.naturalWidth, s.logo.naturalHeight), b = s.logo.naturalWidth * k, h = s.logo.naturalHeight * k; c.drawImage(s.logo, 41 - b / 2, 41 - h / 2, b, h); }, 8);
  zet("veld", new Vorm().vlak([0, H, 0], [W, H, 0], [W, 0, 0], [0, 0, 0]), "Speelveld", { beeld: "speelveld" });

  // Bak van de kast: zijkanten, achterwand en de lijst rond het veld
  for (const [n, x0, x1] of [["l", -26, -1], ["r", W + 1, W + 26]]) wand(`bak${n}`, [[x0, -60], [x1, -60], [x1, H + 40], [x0, H + 40]], { h0: -30, h1: 58, zij: s.zijkant, boven: "StaalDof" });
  wand("achter", [[-30, -40], [W + 30, -40], [W + 30, -14], [-30, -14]], { h0: 0, h1: 90, zij: s.zijkant });
  zet("achterplaat", new Vorm().vlak([-2, 0, PLAAT], [W + 2, 0, PLAAT], [W + 2, -14, PLAAT], [-2, -14, PLAAT]), s.zijkant);
  const mid = (W + 8) / 2, rx = mid - 22 + 3, ronding = boog(mid, 250, rx, 228, 0, -Math.PI, 72);
  wand("lijst", [[0, 0], [W, 0], [W, H], [mid + rx, H], ...ronding, [mid - rx, H], [0, H]], { h1: PLAAT, zij: s.rail, boven: "Plaat", beeldBoven: "platen", uv: heel });

  // Rails, rubbers en palen
  const lijnen = chains(l.walls.filter((w) => !w.hidden && !w.switched && (w.kind === "wall" || w.kind === "rubber")).map((w) => w.kind === "wall" && w.layer ? { ...w, r: 2.5 } : w));
  const laagVan = (c) => l.walls.find((w) => w.ax === c.points[0][0] && w.ay === c.points[0][1] && w.kind === c.kind)?.layer ?? 0;
  lijnen.forEach((c, i) => {
    const h0 = laagVan(c) ? dek : 0, punten = c.points.map((p) => [...p]);
    if (c.kind === "wall") return wand(`rail${i}`, strook(punten, c.r), { h0, h1: h0 + (h0 ? 17 : HOOG), zij: s.rail, boven: s.railDak });
    if (Math.hypot(punten[1][0] - punten[0][0], punten[1][1] - punten[0][1]) < 1) return paalVorm(doos, `los${i}`, ...punten[0], c.r / m, m, s.paal, 56);
    punten.forEach(([x, y], k) => paalVorm(doos, `${i}-${k}`, x, y, 6.6, m, s.paal, 56));
    const om = opp(punten) >= 0 ? punten : [...punten].reverse();
    for (const z of [9, 16]) band(`band${i}-${z}`, omspan(om, 3.6), 1.9, z, s.rubber);
  });

  // Poortjes, spinners en schakelaars
  for (const w of l.walls) if (w.kind === "gate" && !w.hidden) {
    const h0 = w.layer ? dek : 0, a = [w.ax, w.ay], b = [w.bx, w.by], op = (t, z) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, h0 + z];
    zet("poort", new Vorm().buis([op(0, 0), op(0, 27), op(1, 27), op(1, 0)], 1.2, 8).buis([op(0.12, 26), op(0.12, 9), op(0.88, 9), op(0.88, 26)], 0.9, 6), "Chroom");
  }
  for (const w of l.spinners) { const op = (t, z) => [w.ax + (w.bx - w.ax) * t, w.ay + (w.by - w.ay) * t, z]; zet("beugel", new Vorm().buis([op(0.03, 0), op(0.03, 31), op(0.97, 31), op(0.97, 0)], 1.2, 8), "Chroom"); }
  for (const w of l.sensors) if ((s.draadje ?? /^(in|uit|baan|wind|boven|zeegat|vaargeul)/).test(w.id)) { const [dx, dy] = w.dir, x = (w.ax + w.bx) / 2, y = (w.ay + w.by) / 2, p = (t, z) => [x + dx * t, y + dy * t, z]; zet("draadje", new Vorm().buis([p(-10, 0), p(-6, 3), p(6, 3), p(10, 0)], 0.85, 6), "Chroom"); }

  // Gaten
  for (const g of l.holes) {
    if (g.kicker) continue;
    const z = g.layer ? dek : 0, r = s.gat?.[g.id] ?? g.r;
    zet("gat", new Vorm().draai([[r, 0.5], [0.01, 0.5]], 40), "Gat", { x: g.x, y: g.y, z });
    if (g.id !== "draaikolk") zet("gatrand", new Vorm().buis(boog(0, 0, r, r, 0, TAU, 40).map(([x, y]) => [x, y, 0.8]), 1.5, 8), s.railDak, { x: g.x, y: g.y, z });
  }

  // Bumpers
  l.bumpers.forEach((b) => {
    const u = (l2) => l2.map(([a, c]) => [a * b.r, c]), teken = (aan) => doek(b.r * 2.06, b.r * 2.06, (c) => { c.translate(-b.x + b.r * 1.03, -b.y + 17 + b.r * 1.03); art.bumper(c, b, aan); }, 10);
    beelden[`dop-${b.id}`] = teken(false); beelden[`dopaan-${b.id}`] = teken(true);
    zet(`${b.id}-voet`, new Vorm().draai(u([[1.08, 0], [1.08, 1.6], [0.72, 5], [0.72, 7]]), 40), "WitPlastic", { x: b.x, y: b.y });
    zet(`${b.id}-lijf`, new Vorm().draai(u([[0.7, 6], [0.7, 34], [0.8, 37]]), 40), s.bumper ?? "RoodGlas", { x: b.x, y: b.y, bumper: b.id });
    zet(`${b.id}-ring`, new Vorm().buis(boog(0, 0, b.r * 1.02, b.r * 1.02, 0, TAU, 40).map(([x, y]) => [x, y, 27]), 1.4, 10), "Chroom", { x: b.x, y: b.y });
    dop(zet, b.id, b, 41, `dop-${b.id}`, `dopaan-${b.id}`);
    lamp(b.id, b.x, b.y, 21, s.gloed ?? "#ff8a30", 1.5, "bumper");
  });

  // Hellingen
  if (l.ramps.length) beelden.helling = doek(128, 256, (c) => { c.strokeStyle = s.pijl ?? "#ffffff"; c.globalAlpha = 0.85; c.lineWidth = 13; c.lineJoin = "miter"; for (const y of [48, 176]) { c.beginPath(); c.moveTo(34, y + 22); c.lineTo(64, y - 10); c.lineTo(94, y + 22); c.stroke(); } }, 2);
  for (const r of l.ramps) {
    const t = buildTrack(r), p = Array.from({ length: t.n + 1 }, (_, i) => [t.x[i], t.y[i], t.z[i]]), w = Math.round(t.n * (r.wireFrom ?? 1));
    hellingVorm(doos, r.id, p.slice(0, w + 1), r.half * 2, r.half * 2 * (r.wireFrom ? 0.92 : 1), m);
    if (w < t.n) draadVorm(doos, `${r.id}-draad`, p.slice(w - 1), m, { beugel: 130 });
  }

  // Platen op de slingshots en borden. De tekening ligt negen hoger dan het veld, dat halen we er hier weer af.
  const kaart = (naam, p, o = {}) => wand(naam, p, { h0: o.h0 ?? PLAAT - 2, h1: o.h1 ?? PLAAT, zij: "RandPlastic", boven: "Plaat", beeldBoven: "platen", uv: (x, y) => [x / W, (y - (o.op ?? 0)) / H] });
  const schroef = (x, y, z = PLAAT) => zet("schroef", new Vorm().draai([[2.8, 0], [2.6, 1.4], [1.2, 2.2], [0.01, 2.3]], 14), "Chroom", { x, y, z });
  for (const k of [1, -1]) { const p = s.sling.map(([x, y]) => [L.MID + (x - L.MID) * k, y]); kaart(`plaat${k}`, p, { op: 9 }); const c = [0, 1].map((i) => p.reduce((a, q) => a + q[i] / 3, 0)); for (const [x, y] of p) schroef(x + (c[0] - x) * 0.2, y + (c[1] - y) * 0.2); }
  for (const [x, y] of s.schroeven ?? []) schroef(x, y);

  // Voorplaat
  wand("voorplaat", s.voorplaat, { h1: 23, zij: s.rail, boven: "Beeld", beeldBoven: "voorplaat", uv: heel });
  zet("logo", new Vorm().vlak([L.MID - 32, H - 2, 26], [L.MID + 32, H - 2, 26], [L.MID + 32, H - 66, 29], [L.MID - 32, H - 66, 29]), "Uitsnede", { beeld: "logo" });

  const inserts = l.lamps.map((x) => ({ naam: x.id, x: x.x, y: x.y, z: x.layer ? dek : 0, r: x.size, kleur: x.color ?? "#ff6a00", p: lampVorm(x), beeld: x.layer ? "bovenaan" : "lampen" }));
  for (const [x, y, k = 1, z] of s.gi) { lamp("gi", x, y, z ?? 19, s.warm ?? "#ffc48a", k); if (!z) zet("peer", new Vorm().draai([[1.9, 3], [2.6, 6.5], [2.9, 9.5], [2.2, 12], [0.01, 13]], 12), "Peer", { x, y }); }
  // Zaallicht van ver boven: zo hoog dat het nergens als stip in de lak spiegelt
  for (const [x, y, z, k] of [[0.05, 860, 1150, 48], [0.95, 860, 1150, 48], [0.5, 1250, 1150, 46], [0.4, 700, 1700, 74]]) lamp("gi", x * W, y, z, "#ffe0bd", k * s.hoog);
  extra?.({ doos, zet, wand, band, lamp, kaart, schroef, beelden, dek, W, H, l, art, heel, icoon, gleuf });
  return { B: W, H, schaal: 1, lijst: doos.lijst, licht: doos.licht, inserts, beelden, veld: "speelveld", gloed: s.gloed };
}

let klaar;
/** Zelfde letters en logo als op de site. */
export const letters = () => (klaar ??= (async () => {
  for (const [stijl, naam] of [["normal", "recht"], ["italic", "schuin"]]) document.fonts.add(await new FontFace("Open Sans", `url(/letter/${naam}.woff2)`, { weight: "300 800", stretch: "75% 100%", style: stijl }).load());
  document.body.style.fontFamily = "Open Sans";
  readFont();
  const logo = new Image();
  logo.src = "/logo.webp";
  await logo.decode();
  return logo;
})());

export async function vuurtoren() {
  const logo = await letters();
  return bouw({
    art: vuurtorenArt, L: VT,
    stijl: {
      logo, rail: "Messing", railDak: "MessingGlad", paal: "MessingGlad", zijkant: "Nachtblauw", bumper: "RoodGlas", rust: { force: 0, multi: null, sweep: 0 }, gat: { val: 27 }, pijl: "#d6efff",
      sling: [[152, 804], [152, 848], [197, 875]], voorplaat: [[22, 1010], [70, 1010], [214, 1050], [454, 1050], [598, 1010], [646, 1010], [646, 1100], [22, 1100]], schroeven: [[26, 26], [674, 26]],
      gi: [[163, 836], [505, 836], [636, 516], [366, 140, 0.8], [462, 140, 0.8], [558, 140, 0.8], [376, 408, 0.6], [212, 372, 0.7], [30, 706, 0.5], [638, 706, 0.5],
        [270, 70, 0.6], [80, 220, 0.5]], hoog: 1,
    },
    extra({ zet, wand, lamp, kaart, schroef, beelden, dek, W, H, l, art, heel, icoon, gleuf }) {
      // Lichtkamer
      beelden.boven = doek(W, 420, (c) => { art.upper(c); for (const x of l.lamps) if (x.layer) insert(c, x, false, icoon(x)); gleuf(c, 1); }, 4);
      beelden.bovenaan = doek(W, H, (c) => { for (const x of l.lamps) if (x.layer) insert(c, x, true, icoon(x)); });
      const bezier = Array.from({ length: 9 }, (_, i) => { const t = (i + 1) / 10, u = 1 - t, p0 = [298 + 46 * Math.cos(Math.PI * 0.8), 358 + 46 * Math.sin(Math.PI * 0.8)]; return [0, 1].map((k) => u ** 3 * p0[k] + 3 * u * u * t * [238, 372][k] + 3 * u * t * t * [214, 352][k] + t ** 3 * [196, 346][k]); });
      const vorm = [[88, 336], [88, 190], ...boog(150, 190, 62, 60, Math.PI, Math.PI * 1.5, 14).slice(1), [344, 130], [344, 358], ...boog(298, 358, 46, 46, 0, Math.PI * 0.8, 22).slice(1), ...bezier, [196, 346], [148, 336]];
      wand("dek", vorm, { h0: dek - 5, h1: dek, zij: "MessingGlad", boven: "Plaat", beeldBoven: "boven", uv: (x, y) => [x / W, y / 420] });
      zet("poten", [[96, 326], [100, 150], [330, 142], [336, 382], [258, 386]].reduce((v, [x, y]) => v.buis([[x, y, 0], [x, y, dek - 4]], 2.6, 10), new Vorm()), "MessingGlad");
      // Touw om de rand
      const lus = boog(354, 250, 345, 238, Math.PI, TAU, 320);
      for (let k = 0; k < 3; k++) zet(`touw${k}`, new Vorm().buis(lus.map(([x, y], i) => { const a = i * 0.42 + (k / 3) * TAU, q = [(x - 354) / 345, (y - 250) / 238], u = 3 * Math.cos(a); return [x + q[0] * u, y + q[1] * u, PLAAT + 4 + 3 * Math.sin(a)]; }), 2.9, 7), "Touw");
      for (const x of [9, 699]) { zet("oog", new Vorm().draai([[7.5, 0], [7.5, 7], [6, 9], [0.01, 9.5]], 20), "MessingGlad", { x, y: 252, z: PLAAT }); }
      // Rots met de vuurtoren
      const [tx, ty] = [VT.TOWER.x, VT.TOWER.y - 2];
      const rots = (r, z0, z1, nr, dy = 0) => wand(`rots${nr}`, boog(tx, ty + dy, r, r * 0.8, 0, TAU * (12 / 13), 12).map(([x, y], i) => [x + Math.sin(i * 7.3 + nr) * r * 0.13, y + Math.cos(i * 5.1 + nr) * r * 0.1]), { h0: z0, h1: z1, zij: "Rots", boven: "Rots" });
      rots(33, 27, 34, 1); rots(27, 34, 41, 2, -1);
      const voet = 41, top = 164, half = (z) => 15.5 - ((z - voet) / (top - voet)) * 5, band6 = (top - voet) / 7;
      for (let i = 0; i < 7; i++) { const a = voet + i * band6, b = a + band6; zet(`toren${i}`, new Vorm().draai([[half(a), a], [half(b), b]], 36), i % 2 ? "WitLak" : "RoodPlastic", { x: tx, y: ty }); }
      zet("deur", new Vorm().blok(-4, half(voet) - 0.6, voet, 4, half(voet) + 0.9, voet + 13), "Zwart", { x: tx, y: ty });
      for (const z of [80, 122]) zet("raam", new Vorm().blok(-2.2, half(z) - 0.8, z, 2.2, half(z) + 0.7, z + 9), "Gloei", { x: tx, y: ty });
      zet("omloop", new Vorm().draai([[9, top - 2], [17, top], [17, top + 3], [9, top + 3]], 32), "Zwart", { x: tx, y: ty });
      const hek = new Vorm().buis(boog(0, 0, 16, 16, 0, TAU, 28).map(([x, y]) => [x, y, top + 12]), 0.7, 6);
      for (let i = 0; i < 14; i++) { const [x, y] = [16 * Math.cos((i / 14) * TAU), 16 * Math.sin((i / 14) * TAU)]; hek.buis([[x, y, top + 2], [x, y, top + 12]], 0.55, 5); }
      zet("hek", hek, "Messing", { x: tx, y: ty });
      zet("lantaarn", new Vorm().draai([[8.4, top + 3], [8.4, top + 24]], 24), "Lantaarn", { x: tx, y: ty });
      zet("stijlen", Array.from({ length: 8 }, (_, i) => (i / 8) * TAU).reduce((v, a) => v.buis([[8.8 * Math.cos(a), 8.8 * Math.sin(a), top + 3], [8.8 * Math.cos(a), 8.8 * Math.sin(a), top + 24]], 0.7, 5), new Vorm()), "Zwart", { x: tx, y: ty });
      zet("kap", new Vorm().draai([[13, top + 23], [12.5, top + 25], [8, top + 32], [2.4, top + 37], [2.4, top + 40], [0.01, top + 42]], 28), "RoodPlastic", { x: tx, y: ty });
      zet("knop", new Vorm().draai([[0.01, top + 40], [2.6, top + 42.5], [0.01, top + 46]], 14), "MessingGlad", { x: tx, y: ty });
      lamp("vuur", tx, ty + 11, top + 14, "#ffd890", 5, "vuur");
      kaart("haven", rechthoek(375, 396 + 14, 74, 25), { op: 14, h0: PLAAT + 1, h1: PLAAT + 4 });
      for (const x of [344, 406]) schroef(x, 410, PLAAT + 4);
    },
  });
}

export async function smederij() {
  const logo = await letters();
  return bouw({
    art: smederijArt, L: SM,
    stijl: {
      logo, rail: "Staal", railDak: "Chroom", paal: "OranjeGlas", rubber: "ZwartRubber", zijkant: "Zwart", bumper: "OranjeGlas", rust: { heat: 0 },
      sling: [[110, 801], [110, 859], [150, 886]], voorplaat: [[22, 1004], [58, 1004], [176, 1046], [392, 1046], [510, 1004], [546, 1004], [546, 1100], [22, 1100]], schroeven: [[36, 30], [564, 30]],
      gi: [[121, 852], [447, 852], [532, 566], [217, 113, 0.8], [321, 113, 0.8], [373, 113, 0.8], [295, 398, 0.5], [534, 300, 0.8], [534, 450, 0.8], [170, 330, 0.4],
        [28, 722, 0.4], [540, 722, 0.4]], hoog: 1.25,
    },
    extra({ zet, wand, lamp, kaart, schroef, beelden, doos }) {
      beelden.steen = doek(120, 60, (c) => { c.fillStyle = "#2b1712"; c.fillRect(0, 0, 120, 60); for (let j = 0; j < 6; j++) for (let i = -1; i < 7; i++) { c.fillStyle = ["#7c3a24", "#8d4429", "#6a2f1e", "#94502f"][(i * 3 + j * 5 + 9) % 4]; c.fillRect(i * 20 + (j % 2) * 10 + 0.8, j * 10 + 0.8, 18.4, 8.4); } }, 4);
      // De oven: gemetseld, met een open deur en een schoorsteen. Hij staat op een plaat, de bal rolt eronderdoor.
      const hoek = -19.5, a = (hoek * Math.PI) / 180, C = [102, 262], op = (x, y) => [C[0] + x * Math.cos(a) - y * Math.sin(a), C[1] + x * Math.sin(a) + y * Math.cos(a)];
      wand("ovenplaat", [[-44, -30], [44, -30], [44, 31], [-44, 31]].map((p) => op(...p)), { h0: PLAAT - 2, h1: PLAAT + 1, zij: "Staal", boven: "StaalDof" });
      const z0 = PLAAT + 1, z1 = 84, uv = (b, h) => ({ alle: [0, 0, b / 60, h / 30] }), blok = (n, x0, y0, za, x1, y1, zb, mat = "Beeld", beeld = "steen") => zet(n, new Vorm().blok(x0, y0, za, x1, y1, zb, mat === "Beeld" ? { voor: [0, 0, (x1 - x0) / 60, (zb - za) / 30], achter: [0, 0, 1, 1], links: [0, 0, (y1 - y0) / 60, (zb - za) / 30], rechts: [0, 0, (y1 - y0) / 60, (zb - za) / 30], boven: [0, 0, (x1 - x0) / 60, (y1 - y0) / 30] } : {}), mat, { x: C[0], y: C[1], draai: hoek, beeld: mat === "Beeld" ? beeld : undefined });
      blok("ovenl", -36, -24, z0, -20, 22, z1); blok("ovenr", 20, -24, z0, 36, 22, z1); blok("ovenb", -20, -24, 66, 20, 22, z1); blok("ovena", -20, -24, z0, 20, -16, 66); blok("ovenv", -20, 8, z0, 20, 22, 38);
      blok("richel", -39, -27, z1, 39, 25, z1 + 5, "Zwart"); blok("pijp", -13, -22, z1 + 5, 13, 4, 118); blok("pijprand", -16, -25, 118, 16, 7, 123, "Zwart");
      blok("kolen", -19, -15, z0, 19, 9, 41, "Gloei");
      zet("boogje", new Vorm().buis([[-21, 23, 38], [-21, 23, 58], ...boog(0, 0, 21, 9, Math.PI, 0, 10).map(([x, y]) => [x, 23, 58 + y]), [21, 23, 38]], 1.7, 8), "Zwart", { x: C[0], y: C[1], draai: hoek });
      for (const [x, y] of [[-40, -26], [40, -26], [-40, 27], [40, 27]]) schroef(...op(x, y), PLAAT + 1);
      lamp("vuur", ...op(0, 0), 54, "#ff7a1c", 1.8, "vuur"); lamp("vuur", ...op(0, 34), 52, "#ff7a1c", 1.4, "vuur"); lamp("vuur", ...op(0, -9), 130, "#ff6a18", 0.7, "vuur");
      // Aambeeld op het bord boven het gat
      kaart("bord", rechthoek(295, 380 + 9, 94, 25), { op: 9 });
      for (const x of [254, 336]) schroef(x, 389);
      wand("tafel", rechthoek(295, 366, 70, 24), { h0: PLAAT - 2, h1: PLAAT, zij: "Zwart", boven: "StaalDof" });
      const k = 0.36, sil = [[-92, -30], [-58, -34], [-52, -46], [66, -46], [66, -20], [34, -12], [22, 14], [30, 36], [52, 44], [52, 62], [-44, 62], [-44, 44], [-22, 36], [-14, 14], [-28, -10], [-62, -14]].map(([x, y]) => [x * k + 3, y * k]);
      zet("aambeeld", new Vorm().plaat(sil, -9, 9).draaiX(90), "IJzer", { x: 295, y: 366, z: PLAAT + 62 * k });
      zet("staaf", new Vorm().blok(-24, -3, 0, 34, 3, 4), "Gloei", { x: 295, y: 366, z: PLAAT + 108 * k });
      lamp("vuur", 298, 378, PLAAT + 58, "#ff7a1c", 0.7, "vuur");
    },
  });
}

export async function vuurvreter() {
  const logo = await letters();
  return bouw({
    art: vuurvreterArt, L: VV,
    stijl: {
      logo, rail: "Esdoorn", railDak: "Esdoorn", paal: "RoodGlas", rubber: "WitRubber", zijkant: "Hout", bumper: "WitPlastic", warm: "#ffcf98", rust: {},
      sling: [[116, 807], [116, 843], [160, 872]], voorplaat: [[22, 1004], [58, 1004], [176, 1040], [392, 1040], [510, 1004], [546, 1004], [546, 1100], [22, 1100]], schroeven: [[30, 30], [570, 30], [80, 74], [528, 74]],
      gi: [[126, 838], [442, 838], [206, 118, 0.8], [258, 118, 0.6], [310, 118, 0.6], [362, 118, 0.8], [38, 572, 0.7], [530, 572, 0.7], [29, 722, 0.4], [539, 722, 0.4],
        [29, 415, 0.4], [540, 415, 0.4]], hoog: 0.62,
    },
    extra({ zet, lamp }) {
      // Koperen fakkels links en rechts bovenin, op de houten hoeken
      for (const [i, [x, y]] of [[62, 60], [546, 60]].entries()) {
        zet(`fakkel${i}`, new Vorm().draai([[9, 0], [9, 2], [3, 4], [2.4, 34], [7, 40], [10, 50], [8.6, 50], [5, 42], [0.01, 41]], 28), "MessingGlad", { x, y, z: PLAAT });
        lamp("vuur", x, y + 8, PLAAT + 70, "#ff8a2a", 1.6, "vuur");
      }
    },
  });
}
