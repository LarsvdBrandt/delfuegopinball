// Verzamelt de losse vormen van een kast voor het beeld op de site. Maten van de tafel: x rechts, y naar de speler, z omhoog.
import { Vorm } from "../bron/vorm.mjs";
import { gelijk } from "./pad.mjs";

export { Vorm };
export const cirkel = (x, y, r, n = 12) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)]);

export function maakDoos() {
  const lijst = [], licht = [];
  /** Zet een vorm neer. `los`: beweegt in het spel en staat dus niet in het vaste beeld. */
  const zet = (naam, vorm, mat, o = {}) => {
    const { x = 0, y = 0, z = 0, draai = 0, ...rest } = o;
    lijst.push({ naam, mat, punten: vorm.draaiZ(draai).verplaats(x, y, z).punten, driehoeken: vorm.driehoeken, ...rest });
  };
  /** Rechte wand rond een veelhoek, met een zijkant en eventueel een dak. */
  const wand = (naam, p, o) => {
    const { h0 = 0, h1 = 50, zij, boven, beeldZij, beeldBoven, uv, ...rest } = o, opp = p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0);
    const q = opp > 0 ? p : [...p].reverse();
    if (zij) {
      const v = new Vorm();
      let lang = 0;
      q.forEach(([x, y], i) => {
        const [a, b] = q[(i + 1) % q.length], l = Math.hypot(a - x, b - y);
        v.vlak([a, b, h0], [x, y, h0], [x, y, h1], [a, b, h1], [[(lang + l) / 300, 1], [lang / 300, 1], [lang / 300, 0], [(lang + l) / 300, 0]]);
        lang += l;
      });
      zet(`${naam}-zij`, v, zij, { beeld: beeldZij, ...rest });
    }
    if (boven) zet(`${naam}-dak`, new Vorm().plaat(q, null, h1, uv), boven, { beeld: beeldBoven, ...rest });
  };
  /** Band om palen heen. */
  const band = (naam, p, r, z, mat, o) => { const v = new Vorm(), ring = [...p, p[0]].map(([x, y]) => [x, y, z]); zet(naam, v.buis(ring, r, 8), mat, o); };
  const lamp = (naam, x, y, z, kleur, kracht, groep = "gi", straal = 6) => licht.push({ naam, x, y, z, kleur, kracht, groep, straal });
  return { lijst, licht, zet, wand, band, lamp };
}

const glad = (p, n) => { // vloeiende lijn door de punten, met gelijke stapjes
  const uit = [], at = (i) => p[Math.max(0, Math.min(p.length - 1, i))];
  for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < n; k++) {
    const t = k / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    uit.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
  }
  uit.push(p.at(-1).slice(0, 3));
  return uit;
};
const richting = (p, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };

/** De rand van een baan. In een bocht die krapper is dan de halve breedte zou de binnenrand omkeren; die punten komen samen op de hoek. */
function zijrand(p, punt) {
  const uit = p.map((_, i) => punt(i)); let vast = 0;
  for (let i = 1; i < uit.length; i++) {
    const [tx, ty] = richting(p, i), [a, b] = [uit[vast], uit[i]];
    if ((b[0] - a[0]) * tx + (b[1] - a[1]) * ty < 0.3 * Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])) { if (i === uit.length - 1) for (let k = vast + 1; k <= i; k++) uit[k] = [a[0], a[1], uit[k][2]]; continue; }
    if (i - vast > 1) {
      const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; for (let k = vast; k <= i; k++) uit[k] = [x, y, uit[k][2]];
      // Punten vlak voor de knik die al voorbij de hoek liggen gaan ook naar de hoek
      for (let k = vast - 1; k > 0; k--) { const [ux, uy] = richting(p, k); if ((x - uit[k][0]) * ux + (y - uit[k][1]) * uy >= 0.2) break; uit[k] = [x, y, uit[k][2]]; }
    }
    vast = i;
  }
  return uit;
}
const samen = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.1;

/** Doorzichtige helling: bodem, twee opstaande randen en pijlen erop. `m` is de maat van een bal gedeeld door 25. */
export function hellingVorm(doos, naam, pad, b0, b1, m = 1, hoog = 30) {
  const p = glad(gelijk(pad, 26 * m), 3), lang = [0], dik = 1.6 * m;
  for (let i = 1; i < p.length; i++) lang.push(lang[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const punt = (i, u) => { const [tx, ty] = richting(p, i), h = ((b0 + ((b1 - b0) * lang[i]) / lang.at(-1)) / 2) * u; return [p[i][0] - ty * h, p[i][1] + tx * h, p[i][2]]; };
  const l = zijrand(p, (i) => punt(i, -1)), r = zijrand(p, (i) => punt(i, 1)), om = (q, z) => [q[0], q[1], q[2] + z];
  const bodem = new Vorm(), pijlen = new Vorm(), rand = new Vorm(), goud = new Vorm(), EEN = [[0, 1], [1, 1], [1, 0], [0, 0]];
  // Een vlak begint nooit bij twee punten die samenvallen, anders weet het niet welke kant boven is
  const vlak = (v, a, b, c, d, uv = EEN) => (samen(a, d) ? v.vlak(b, c, d, a, [uv[1], uv[2], uv[3], uv[0]]) : v.vlak(a, b, c, d, uv));
  for (let i = 0; i < p.length - 1; i++) {
    const v0 = lang[i] / (260 * m), v1 = lang[i + 1] / (260 * m);
    vlak(bodem, om(l[i], 1), om(r[i], 1), om(r[i + 1], 1), om(l[i + 1], 1));
    vlak(pijlen, om(l[i], 2), om(r[i], 2), om(r[i + 1], 2), om(l[i + 1], 2), [[0, 1 - v0], [1, 1 - v0], [1, 1 - v1], [0, 1 - v1]]);
    for (const s of [-1, 1]) {
      const h = hoog * m, e = s < 0 ? l : r, k = 1 - (dik * 2) / b0, binnen = (n) => [p[n][0] + (e[n][0] - p[n][0]) * k, p[n][1] + (e[n][1] - p[n][1]) * k, e[n][2]], [a, b, c, d] = [e[i], e[i + 1], binnen(i), binnen(i + 1)];
      if (samen(a, b)) continue;
      rand.vlak(...(s < 0 ? [c, d, om(d, h), om(c, h)] : [d, c, om(c, h), om(d, h)])).vlak(...(s < 0 ? [b, a, om(a, h), om(b, h)] : [a, b, om(b, h), om(a, h)]));
      rand.vlak(...(s < 0 ? [om(a, h), om(c, h), om(d, h), om(b, h)] : [om(c, h), om(a, h), om(b, h), om(d, h)]));
    }
  }
  for (const e of [l, r]) goud.buis(e.filter((q, i) => !i || !samen(q, e[i - 1])).map((q) => om(q, hoog * m)), 1.5 * m, 6);
  doos.zet(`${naam}-bodem`, bodem, "Helling", { helling: true });
  doos.zet(`${naam}-rand`, rand, "HellingRand", { helling: true });
  doos.zet(`${naam}-pijlen`, pijlen, "Sticker", { beeld: "helling", helling: true });
  doos.zet(`${naam}-goud`, goud, "Goud", { dun: true });
  // Metalen klepje waar de bal oprijdt
  const [tx, ty] = richting(p, 0), voor = 16 * m, [lv, rv] = [l[0], r[0]];
  doos.zet(`${naam}-klep`, new Vorm().vlak([lv[0] - tx * voor, lv[1] - ty * voor, 0.6], [rv[0] - tx * voor, rv[1] - ty * voor, 0.6], [rv[0] + tx * 8, rv[1] + ty * 8, 3 * m], [lv[0] + tx * 8, lv[1] + ty * 8, 3 * m]), "Staal");
}

/** Draadbaan: twee rails onder de bal, twee ernaast en beugels ertussen. */
export function draadVorm(doos, naam, pad, m = 1, { beugel = 120, staander = null } = {}) {
  const p = glad(gelijk(pad, 26 * m), 3), v = new Vorm(), dun = 2.6 * m;
  const lijn = (u, dz) => p.map((q, i) => { const [tx, ty] = richting(p, i); return [q[0] - ty * u * m, q[1] + tx * u * m, q[2] + dz * m]; });
  for (const [u, dz] of [[-15, 1], [15, 1], [-29, 25], [29, 25]]) v.buis(lijn(u, dz), dun, 8);
  let weg = beugel * 0.4;
  for (let i = 1; i < p.length - 1; i++) {
    weg += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (weg < beugel * m) continue;
    weg = 0;
    const [tx, ty] = richting(p, i), q = p[i];
    v.buis(Array.from({ length: 11 }, (_, k) => { const a = Math.PI * (k / 10), u = -Math.cos(a) * 32, dz = 25 - Math.sin(a) * 32; return [q[0] - ty * u * m, q[1] + tx * u * m, q[2] + dz * m]; }), dun * 0.9, 6);
    if (staander?.(q)) v.buis([[q[0], q[1], 0], [q[0], q[1], q[2] - 6 * m]], dun * 1.2, 8);
  }
  doos.zet(naam, v, "Chroom", { dun: true });
}

/** Paaltje met een rubberen ring. */
export function paalVorm(doos, naam, x, y, r = 9, m = 1, mat = "RoodGlas", hoog = 62) {
  const s = (l) => l.map(([a, b]) => [a * m, b * m]), h = hoog / 62;
  doos.zet(`p${naam}`, new Vorm().draai(s([[r - 1, 0], [r - 1, 6], [r * 0.6, 9], [r * 0.6, 34 * h], [r - 1, 37 * h], [r - 1, 46 * h], [r * 0.5, 50 * h], [r * 0.42, 62 * h], [0.01, 63 * h]]), 16), mat, { x, y });
  doos.zet(`r${naam}`, new Vorm().draai(s([[r * 0.6, 21], [r + 0.6, 21.5], [r + 1.6, 24], [r + 1.8, 27], [r + 1.6, 30], [r + 0.6, 32.5], [r * 0.6, 33]]), 20), "ZwartRubber", { x, y });
}

/** Bumper zonder dop. */
export function bumperVorm(doos, naam, x, y, r, m = 1, kleur = "RoodGlas") {
  const s = (l) => l.map(([a, b]) => [a * r / 42, b * m]);
  doos.zet(`${naam}-voet`, new Vorm().draai(s([[46, 0], [46, 3], [30, 9], [30, 14]]), 40), "WitPlastic", { x, y });
  doos.zet(`${naam}-lijf`, new Vorm().draai(s([[29, 12], [29, 70], [34, 78], [34, 88], [0.01, 88]]), 40), kleur, { x, y, bumper: naam });
  doos.zet(`${naam}-ring`, new Vorm().buis(Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * 2 * Math.PI; return [44 * (r / 42) * Math.cos(a), 44 * (r / 42) * Math.sin(a), 58 * m]; }), 3 * m, 10), "Chroom", { x, y });
}

/** Lijn om palen heen gespannen, zoals een elastiek. */
export function omspan(palen, r) {
  const uit = [];
  palen.forEach(([x, y], i) => {
    const [ax, ay] = palen.at(i - 1), [bx, by] = palen[(i + 1) % palen.length], n1 = Math.atan2(-(x - ax), y - ay), n2 = Math.atan2(-(bx - x), by - y);
    let d = n2 - n1;
    while (d < 0) d += 2 * Math.PI;
    for (let k = 0; k <= 6; k++) uit.push([x + r * Math.cos(n1 + (d * k) / 6), y + r * Math.sin(n1 + (d * k) / 6)]);
  });
  return uit;
}
