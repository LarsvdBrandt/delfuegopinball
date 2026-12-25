// Mechaniek van de kast: spoelen, rubber, metaal, plastic, rollende ballen.
import { bijt, daal, filter, galm, golf, leg, maak, op, ruis, stil, tik, toeval, vorm } from "./klank.mjs";

const klap = (sec, laag, hoog, tau, z) => vorm(filter(filter(ruis(sec, z), "hoog", laag), "laag", hoog), (t) => daal(t, tau));
/** Spoel die een ijzeren kern aantrekt: droge klik, doffe klap in het hout, beetje nazoemen. */
function spoel(sterk, diep, ring, z, sec = 0.22) {
  const b = klap(sec, 1200, 7000, 0.004, z);
  leg(b, tik(sec, [[diep, 1.1, 0.035], [diep * 1.7, 0.7, 0.025], [diep * 2.9, 0.35, 0.018]]), 0.001, sterk);
  leg(b, tik(sec, [[ring, 0.22, 0.03], [ring * 1.47, 0.15, 0.022], [ring * 2.31, 0.1, 0.014]]), 0.002, 1);
  leg(b, klap(sec, 150, 900, 0.03, z + 1), 0.002, 0.7 * sterk);
  leg(b, klap(0.05, 900, 4000, 0.006, z + 2), 0.016, 0.35);
  return bijt(b, 1.4);
}
const kletter = (sec, n, f, z, tot = 0.8) => { const r = toeval(z), b = stil(sec); for (let i = 0; i < n; i++) { const t = (i / n) ** 1.2 * sec * tot; leg(b, tik(0.09, [[f * (0.85 + r() * 0.3), 0.5, 0.014], [f * 2.3 * (0.9 + r() * 0.2), 0.3, 0.008]]), t, (1 - i / n) * (0.5 + r() * 0.5)); } return b; };

export function tafelKlanken() {
  const k = {};
  k.flipop = spoel(1.1, 118, 1450, 11);
  k.flipneer = vorm(spoel(0.6, 150, 1100, 21, 0.16), (t) => daal(t, 0.09));
  for (const [i, d, r] of [[1, 98, 1850], [2, 108, 2080], [3, 90, 1650]]) k[`bumper${i}`] = leg(spoel(1.3, d, r, 30 + i, 0.3), klap(0.3, 300, 2500, 0.045, 40 + i), 0.012, 0.5);
  k.sling1 = leg(spoel(0.9, 170, 2300, 51), klap(0.1, 600, 5000, 0.012, 52), 0.008, 0.6); k.sling2 = leg(spoel(0.9, 185, 2500, 53), klap(0.1, 600, 5000, 0.012, 54), 0.008, 0.6);
  k.schop = leg(spoel(1.3, 105, 1250, 61, 0.34), klap(0.3, 200, 1500, 0.06, 62), 0.01, 0.6);
  k.schiet = leg(leg(spoel(1, 130, 900, 71, 0.7), maak(0.6, (t) => Math.sin(2 * Math.PI * (210 + 40 * Math.sin(t * 170)) * t) * daal(t, 0.16) * 0.3), 0.01), vorm(filter(ruis(0.7, 72), "band", (t) => 500 + 1500 * t, 1.2), (t) => op(t, 0.05) * daal(t, 0.22) * 0.7), 0.02);
  k.veer = maak(0.8, (t, i) => { const s = Math.sin(2 * Math.PI * (24 + 26 * t) * t); return (s > 0.86 ? Math.sin(2 * Math.PI * (900 + 500 * t) * t) * 0.4 : 0) * op(t, 0.05) * (1 - t / 0.8); }); leg(k.veer, vorm(filter(ruis(0.8, 74), "band", 1500, 1), (t) => op(t, 0.1) * (1 - t / 0.8) * 0.25), 0);
  k.klopper = galm(leg(spoel(1.6, 88, 780, 81, 0.6), klap(0.4, 200, 3500, 0.03, 82), 0, 1), 0.25, 0.6);
  k.doel = leg(klap(0.16, 500, 5200, 0.007, 91), tik(0.16, [[620, 0.7, 0.02], [1240, 0.5, 0.016], [2380, 0.3, 0.01]]), 0);
  k.valdoel = leg(leg(klap(0.3, 400, 4800, 0.009, 95), tik(0.3, [[430, 0.8, 0.025], [980, 0.5, 0.018], [1900, 0.3, 0.012]]), 0), spoel(0.4, 210, 1500, 96, 0.15), 0.07, 0.6);
  k.bank = stil(0.5); [0, 0.018, 0.041].forEach((t, i) => leg(k.bank, spoel(1, 120 + i * 14, 1300 + i * 160, 101 + i, 0.3), t, 0.8));
  k.kuil = leg(leg(tik(0.5, [[92, 1, 0.07], [151, 0.6, 0.05], [260, 0.35, 0.03]]), klap(0.4, 120, 1600, 0.035, 111), 0, 0.9), kletter(0.35, 4, 540, 112), 0.09, 0.4);
  k.metaal = leg(tik(0.35, [[1710, 0.5, 0.06], [2890, 0.4, 0.045], [4330, 0.25, 0.03], [610, 0.3, 0.03]]), klap(0.1, 1500, 8000, 0.004, 121), 0, 0.8);
  k.hout = leg(tik(0.2, [[240, 0.9, 0.025], [510, 0.5, 0.016], [890, 0.3, 0.01]]), klap(0.1, 300, 2500, 0.008, 125), 0, 0.6);
  k.rubber = leg(tik(0.18, [[135, 0.9, 0.03], [270, 0.5, 0.02]]), klap(0.12, 200, 1400, 0.012, 128), 0, 0.7);
  k.poort = kletter(0.3, 6, 2100, 131); k.balbal = tik(0.12, [[3900, 0.7, 0.012], [6100, 0.5, 0.009], [8700, 0.3, 0.006], [2400, 0.3, 0.012]]);
  k.rollover = leg(klap(0.06, 1500, 7000, 0.003, 135), klap(0.05, 900, 5000, 0.004, 136), 0.013, 0.6);
  k.spinner = leg(tik(0.1, [[1250, 0.6, 0.018], [2740, 0.4, 0.012], [5200, 0.2, 0.006]]), klap(0.05, 1000, 6000, 0.004, 138), 0, 0.7);
  k.munt = leg(leg(kletter(0.7, 9, 3100, 141), tik(0.5, [[4200, 0.4, 0.12], [6350, 0.25, 0.09]]), 0.02), tik(0.3, [[310, 0.6, 0.04], [700, 0.4, 0.03]]), 0.42, 0.9);
  k.balin = leg(leg(vorm(filter(ruis(0.6, 145), "laag", 420), (t) => op(t, 0.1) * daal(t, 0.25) * 2.4), spoel(0.6, 140, 900, 146), 0, 0.7), tik(0.3, [[180, 0.8, 0.04], [420, 0.4, 0.03]]), 0.32, 0.8);
  k.afvoer = leg(leg(vorm(filter(ruis(0.9, 151), "laag", 380), (t) => op(t, 0.06) * daal(t, 0.35) * 2.6), k.hout, 0.02, 0.9), k.kuil, 0.36, 0.7);
  k.duw = leg(tik(0.35, [[62, 1, 0.08], [104, 0.6, 0.05]]), klap(0.3, 60, 600, 0.05, 155), 0, 0.8);
  k.helling = vorm(filter(filter(ruis(1, 161), "band", (t) => 520 + 420 * t, 1.4), "laag", 2200), (t) => op(t, 0.06) * daal(t, 0.36) * 2);
  leg(k.helling, tik(0.2, [[330, 0.6, 0.03], [720, 0.4, 0.02]]), 0, 0.5);
  k.draad = vorm(filter(ruis(1.1, 165), "band", 2650, 3.5), (t) => op(t, 0.05) * daal(t, 0.4) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 31 * t)) * 2.2); leg(k.draad, tik(1, [[2650, 0.12, 0.3], [3970, 0.08, 0.22]]), 0.03);
  // Rollen: laag gerommel met de draaiing van de bal erin, naadloos in de lus
  for (let i = 0; i < 10; i++) {
    const sec = 1.4 + i * 0.03, n = 22050, lang = Math.round(sec * n), ruw = filter(filter(ruis(sec * 2, 200 + i, n), "laag", 620, 0.7, n), "hoog", 70, 0.7, n), b = new Float32Array(lang);
    for (let j = 0; j < lang; j++) { // de eerste 0,2 s loopt over uit het stuk na het einde
      const m = Math.min(1, j / (n * 0.2)), v = m < 1 ? ruw[j + lang] * Math.sqrt(1 - m) + ruw[j] * Math.sqrt(m) : ruw[j];
      b[j] = v * (0.75 + 0.25 * Math.sin((2 * Math.PI * Math.round(9 * sec) * j) / lang));
    }
    k[`rol${i}`] = b;
  }
  return k;
}
