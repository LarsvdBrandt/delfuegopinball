// Stem van de meldkamer: eigen spraaksynthese met formanten (stembandpuls door resonanties, ruis voor de medeklinkers),
// daarna door een portofoon. Geen opnames en geen systeemstemmen.
import { bijt, filter, leg, maak, RT, ruis, stil, toeval, vorm } from "./klank.mjs";

// [F1, F2, F3, stem, ruis, ruismidden, ruisbreedte, duur ms]
const K = {
  a: [700, 1080, 2500, 1, 0, 0, 0, 105], A: [760, 1320, 2500, 1, 0, 0, 0, 190], e: [540, 1780, 2500, 1, 0, 0, 0, 95], E: [400, 2050, 2650, 1, 0, 0, 0, 175], i: [280, 2250, 2950, 1, 0, 0, 0, 110],
  o: [520, 860, 2450, 1, 0, 0, 0, 100], O: [430, 780, 2400, 1, 0, 0, 0, 165], u: [310, 780, 2250, 1, 0, 0, 0, 110], U: [400, 1520, 2350, 1, 0, 0, 0, 95], y: [290, 1780, 2200, 1, 0, 0, 0, 150], "@": [480, 1450, 2450, 0.8, 0, 0, 0, 65],
  1: [560, 1420, 2400, 1, 0, 0, 0, 90], 2: [340, 1800, 2250, 1, 0, 0, 0, 90],
  l: [360, 1080, 2600, 0.6, 0, 0, 0, 65], r: [440, 1350, 1850, 0.65, 0.08, 2200, 1, 60], m: [240, 1000, 2200, 0.4, 0, 0, 0, 70], n: [250, 1450, 2450, 0.42, 0, 0, 0, 65], N: [250, 2050, 2600, 0.42, 0, 0, 0, 85],
  j: [280, 2250, 2950, 0.65, 0, 0, 0, 55], w: [290, 720, 2250, 0.55, 0, 0, 0, 55], v: [260, 1100, 2300, 0.35, 0.22, 2600, 0.6, 60],
  s: [300, 1600, 2600, 0, 0.75, 3300, 1.4, 105], f: [300, 1100, 2300, 0, 0.42, 2300, 0.5, 90], x: [420, 1300, 2400, 0, 0.75, 1450, 1.6, 90],
  b: [250, 850, 2200, 0.25, 0, 0, 0, 50], d: [250, 1700, 2600, 0.25, 0, 0, 0, 45], p: [250, 850, 2200, 0, 0, 0, 0, 65], t: [250, 1700, 2600, 0, 0, 0, 0, 60], k: [250, 1700, 2300, 0, 0, 0, 0, 65], g: [420, 1300, 2400, 0.2, 0.55, 1450, 1.6, 75], " ": [450, 1400, 2400, 0, 0, 0, 0, 110],
};
const PLOF = { b: [800, 0.35], d: [2800, 0.3], p: [900, 0.9], t: [3000, 0.9], k: [1750, 0.95] };

/** Spreekt een rij klanken. Hoofdklemtoon met ' ervoor (hoger en langer). */
function spreek(tekst, { hoog = 128, tempo = 1, z = 3 } = {}) {
  const l = []; let klem = false;
  for (const c of tekst) { if (c === "'") { klem = true; continue; } const p = K[c]; if (!p) throw new Error(`klank ${c}`); const klinker = p[3] === 1; l.push({ c, p, d: (p[7] / 1000 / tempo) * (klem && klinker ? 1.35 : 1), k: klem && klinker }); if (klinker) klem = false; }
  let t = 0.03; for (const x of l) { x.t = t; t += x.d; }
  const tot = t + 0.12, stap = 0.002, n = Math.ceil(tot / stap);
  // Lopende waarden: formanten glijden in 45 ms, sterkte in 12 ms
  const spoor = Array.from({ length: n }, (_, i) => {
    const s = i * stap, bij = l.findLast((x) => x.t <= s) ?? l[0], in_ = s - bij.t, na = s > t; const j = l.indexOf(bij), volg = l[Math.min(l.length - 1, j + 1)], vor = l[Math.max(0, j - 1)];
    const g = (a, b, u) => a + (b - a) * (0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u))));
    const rest = bij.d - in_, f = [0, 1, 2].map((q) => (rest < 0.03 ? g(bij.p[q], (bij.p[q] + volg.p[q]) / 2, 1 - rest / 0.03) : in_ < 0.03 ? g((vor.p[q] + bij.p[q]) / 2, bij.p[q], in_ / 0.03) : bij.p[q]));
    return { f, stem: na ? 0 : bij.p[3] * (bij.c === "r" ? 0.65 + 0.35 * Math.sin(2 * Math.PI * 27 * in_) : 1), ruis: na ? 0 : bij.p[4], fr: bij.p[5] || 2000, q: bij.p[6] || 1, klem: bij.k ? 1 : 0 };
  });
  let as = 0, ar = 0, kl = 0, fase = 0; const bron = stil(tot), sis = stil(tot), r = toeval(z), w = (i) => spoor[Math.min(n - 1, Math.floor(i / RT / stap))];
  for (let i = 0; i < bron.length; i++) {
    const s = w(i); as += (s.stem - as) * 0.0022; ar += (s.ruis - ar) * 0.003; kl += (s.klem - kl) * 0.0007;
    const f0 = hoog * (1.12 - 0.26 * (i / bron.length)) * (1 + 0.28 * kl) * (1 + 0.012 * Math.sin((2 * Math.PI * 5 * i) / RT)); fase += f0 / RT; if (fase >= 1) fase -= 1;
    const puls = fase < 0.6 ? 3 * (fase / 0.6) ** 2 - 2 * (fase / 0.6) ** 3 * 1.5 : 0; bron[i] = (puls - 0.32) * as + (r() - 0.5) * 0.05 * as; sis[i] = (r() * 2 - 1) * ar;
  }
  const helder = new Float32Array(bron.length); for (let i = 1; i < bron.length; i++) helder[i] = bron[i] - 0.96 * bron[i - 1]; // straling van de mond
  const reso = (b, k, bw) => { const uit = new Float32Array(b.length); let y1 = 0, y2 = 0, A = 0, B = 0, C = 0; for (let i = 0; i < b.length; i++) { if (i % 88 === 0) { const f = typeof k === "number" ? k : w(i).f[k.q]; C = -Math.exp((-2 * Math.PI * bw) / RT); B = 2 * Math.exp((-Math.PI * bw) / RT) * Math.cos((2 * Math.PI * f) / RT); A = 1 - B - C; } const y = A * b[i] + B * y1 + C * y2; y2 = y1; y1 = y; uit[i] = y; } return uit; };
  let s = reso(reso(reso(reso(helder, { q: 0 }, 70), { q: 1 }, 95), { q: 2 }, 140), 3500, 220);
  let m = 0; for (const v of s) m = Math.max(m, Math.abs(v)); for (let i = 0; i < s.length; i++) s[i] *= 1 / m;
  const uit = leg(s, filter(sis, "band", (q) => spoor[Math.min(n - 1, Math.floor(q / stap))].fr, 0.9), 0, 1.1);
  for (const x of l) if (PLOF[x.c]) { const [f, a] = PLOF[x.c]; leg(uit, vorm(filter(ruis(0.03, 5 + x.t * 1000), "band", f, 1.2), (q) => Math.exp(-q / 0.008)), x.t + x.d - 0.012, a * 1.6); }
  return uit;
}
/** Portofoon: smalle band, samengeperst, oversturing, ruisstaartje en klik. */
function portofoon(b) {
  const lang = b.length / RT, uit = stil(lang + 0.3); let e = 0;
  const scherp = Float32Array.from(b, (v, i) => v - 0.82 * (i ? b[i - 1] : 0)), h = filter(filter(scherp, "hoog", 330, 0.8), "hoog", 330, 0.8); for (let i = 0; i < h.length; i++) { e = Math.max(Math.abs(h[i]), e * 0.9996); h[i] *= 1 / (0.12 + e); }
  leg(uit, bijt(h, 1.7), 0.05, 0.85); const r = filter(ruis(lang + 0.3, 91), "band", 2200, 0.6); leg(uit, vorm(r, (t) => (t < lang + 0.08 ? 0.05 : t < lang + 0.17 ? 0.55 : 0)), 0);
  leg(uit, maak(0.012, (t) => Math.sin(2 * Math.PI * 900 * t) * (1 - t / 0.012)), 0, 0.6); return filter(filter(uit, "laag", 3700, 0.8), "laag", 4200, 0.8);
}
export function stemKlanken() {
  const zeg = (t, o) => portofoon(spreek(t, o));
  return {
    stem_gered: zeg("b'al g@r'Et"), stem_extra: zeg("'ekstrA b'al"), stem_tankvol: zeg("t'aNk f'ol", { hoog: 135 }), stem_jackpot: zeg("dj'ekpot", { hoog: 145 }), stem_brand: zeg("br'ant   br'ant", { hoog: 150 }), stem_geblust: zeg("vyr '12t", { hoog: 130 }),
    stem_super: zeg("s'yp@r dj'ekpot", { hoog: 145 }), stem_blussen: zeg("bl'Us@n", { hoog: 148 }), stem_uitslaand: zeg("'12tslAnd@ br'ant", { hoog: 142 }), stem_inferno: zeg("inf'ernO", { hoog: 120, tempo: 0.85 }), stem_gewonnen: zeg("del fw'EgO g@r'Et", { hoog: 135, tempo: 0.92 }),
  };
}
