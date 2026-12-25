// Klanken uit de kopkast: signalen, water, vuur, fanfares. De tweetonige hoorn van de brandweer is het herkenningsteken.
import { bekken, bel, bijt, daal, filter, galm, golf, kick, leg, maak, op, RT, ruis, snaar, snare, stil, tik, toeval, tom, toon, vorm } from "./klank.mjs";

const blazer = (sec, f, los = 0.08, trek = 0) => {
  const h = (d) => golf(sec, (t) => f * d * (1 + trek * Math.exp(-t / 0.05)) * (1 + 0.004 * Math.sin(2 * Math.PI * 5.5 * t) * Math.min(1, t * 3)));
  const b = leg(leg(h(0.996), h(1.004)), golf(sec, f / 2), 0, 0.5);
  return vorm(filter(b, "laag", (t) => 700 + 3600 * Math.min(1, t / 0.05) * Math.exp(-t / (sec * 0.9)), 0.9), (t) => op(t, 0.012) * (t > sec - los ? (sec - t) / los : 1));
};
const akkoord = (sec, noten, d = 0.28) => noten.reduce((b, n) => leg(b, blazer(sec, toon(n)), 0, d), stil(sec));
export const gitaar = (sec, f, gedempt = false, rt = RT, z = 1) => {
  const b = [[1, 1], [1.498, 0.8], [2, 0.6]].reduce((s, [m, a], i) => leg(s, snaar(sec, f * m, z + i * 7, gedempt ? 0.955 : 0.997, rt, gedempt ? 0.55 : 0.25), 0, a, rt), stil(sec, rt));
  const v = filter(filter(bijt(filter(b, "hoog", 90, 0.7, rt), 7), "laag", 4200, 0.8, rt), "hoog", 95, 0.7, rt), los = Math.min(0.03, sec / 3);
  return vorm(v, (t) => op(t, 0.002) * (t > sec - los ? Math.max(0, (sec - t) / los) : 1), rt);
};
/** Hoorn van de brandweer: twee tonen om en om. */
const hoorn = (keer, stap = 0.28) => { const b = stil(keer * stap * 2 + 0.1); for (let i = 0; i < keer * 2; i++) { const f = i % 2 ? 500 : 375; leg(b, vorm(filter(leg(golf(stap, f, "blok", RT, 0.3), golf(stap, f * 1.26, "blok", RT, 0.3), 0, 0.5), "laag", 2600, 0.9), (t) => op(t, 0.01) * Math.min(1, (stap - t) / 0.02)), i * stap, 0.5); } return b; };
const vlaag = (sec, van, tot, top = 0.3, z = 5) => vorm(filter(ruis(sec, z), "band", (t) => van + (tot - van) * Math.min(1, t / sec), 0.8), (t) => (t < top * sec ? (t / (top * sec)) ** 1.5 : daal(t - top * sec, sec * 0.25)));
const druppels = (sec, n, z, laag = 500, hoog = 1500) => { const r = toeval(z), b = stil(sec); for (let i = 0; i < n; i++) { const f = laag + r() * (hoog - laag), d = 0.03 + r() * 0.05; let p = 0; leg(b, maak(d * 3, (t) => { p += (f * (1 + t * 9)) / RT; return Math.sin(2 * Math.PI * p) * daal(t, d) * op(t, 0.003); }), r() * (sec - 0.2), 0.25 + r() * 0.35); } return b; };
const dreun = (sec, z = 9) => { const b = vorm(filter(ruis(sec, z), "laag", (t) => 1800 * Math.exp(-t / 0.18) + 110, 0.8), (t) => daal(t, sec * 0.3) * 2.2); return bijt(leg(b, maak(sec, (t) => Math.sin(2 * Math.PI * (38 * t + 9 * (1 - Math.exp(-t / 0.06)))) * daal(t, sec * 0.25)), 0, 1.1), 1.5); };
const loopje = (noten, stap, klank, tot = 0.6) => { const b = stil(noten.length * stap + tot); noten.forEach((n, i) => leg(b, klank(toon(n), i), i * stap)); return b; };
const belletje = (f) => bel(0.9, f, 3.5, 1.8, 0.28);

export function kopKlanken() {
  const k = {}, zaal = (b, m = 0.22, t = 0.72) => galm(leg(stil(b.length / RT + 0.6), b), m, t);
  k.fx_laan = bel(0.25, 880, 2, 1.2, 0.07); k.fx_tel = bel(0.12, 1250, 2, 1, 0.035);
  k.fx_letter = zaal(leg(bel(0.7, 620, 2.76, 3, 0.18), tik(0.4, [[3100, 0.3, 0.06], [4870, 0.2, 0.04]])), 0.12);
  k.fx_letters = zaal(loopje(["E4", "G4", "B4", "E5", "G5", "B5"], 0.055, belletje));
  k.fx_erbij = zaal(loopje(["B4", "E5"], 0.09, belletje), 0.18);
  k.fx_start = zaal(leg(leg(leg(stil(2.5), hoorn(2, 0.24)), gitaar(1.5, toon("E2")), 0.96, 0.9), leg(kick(RT), bekken(RT, 0.6), 0, 0.3), 0.96, 0.9));
  k.fx_afvoer = zaal(leg(leg(stil(1.4), golf(1, (t) => 330 * Math.exp(-t * 0.9), "blok", RT, 0.35), 0, 0.3).map((v, i) => v * Math.min(1, Math.max(0, 1 - i / RT))), vlaag(1.2, 4200, 900, 0.1, 21), 0, 0.6));
  k.fx_bonus = leg(bel(0.35, 660, 2, 1.5, 0.1), kick(RT), 0, 0.35);
  k.fx_eind = zaal(leg(leg(stil(2.6), akkoord(0.4, ["E3", "G3", "B3"]), 0), leg(akkoord(1.6, ["E3", "B3", "E4", "G#4"]), dreun(1.4), 0, 0.5), 0.45));
  k.fx_pasop = zaal([0, 0.22].reduce((b, t) => leg(b, vorm(golf(0.17, 220, "blok", RT, 0.25), (x) => op(x, 0.006) * Math.min(1, (0.17 - x) / 0.02)), t, 0.6), stil(0.6)), 0.1);
  k.fx_tilt = zaal(leg(leg(stil(1.9), vorm(bijt(golf(1.4, (t) => 180 * Math.exp(-t * 1.4)), 3), (t) => 1 - t / 1.4), 0, 0.6), dreun(1.2, 31), 0, 0.9));
  k.fx_extra = zaal(leg(loopje(["C5", "E5", "G5", "C6", "G5", "C6", "E6"], 0.085, belletje, 0.9), akkoord(0.9, ["C4", "E4", "G4"]), 0.34, 0.7), 0.3);
  k.fx_skill = zaal(leg(leg(vlaag(0.9, 600, 5200, 0.55, 33), loopje(["B4", "E5", "B5"], 0.07, belletje), 0.22, 0.9), akkoord(0.5, ["E4", "G#4", "B4"]), 0.3, 0.7));
  k.fx_sis = vorm(filter(filter(ruis(1.3, 35), "hoog", 2600), "laag", (t) => 11000 * Math.exp(-t * 1.6) + 1500), (t) => op(t, 0.02) * daal(t, 0.38));
  { const b = stil(1.4); for (let i = 0; i < 26; i++) leg(b, tik(0.5, [[1630, 0.5, 0.11], [2540, 0.4, 0.09], [3890, 0.3, 0.06], [820, 0.25, 0.08]]), i * 0.045, 0.7); k.fx_alarm = zaal(b, 0.12); }
  k.fx_combo = zaal(leg(leg(stil(0.6), akkoord(0.14, ["E4", "B4"], 0.45)), akkoord(0.32, ["A4", "E5"], 0.45), 0.12));
  k.fx_water = leg(leg(vlaag(1.1, 900, 2600, 0.12, 41), druppels(1.1, 26, 42), 0, 0.6), vorm(filter(ruis(1.1, 43), "hoog", 3500), (t) => op(t, 0.04) * daal(t, 0.25)), 0, 0.35);
  { const b = stil(2.2); leg(b, druppels(1, 34, 45, 300, 1100), 0, 0.7); leg(b, maak(1, (t) => Math.sin(2 * Math.PI * (180 * t + 260 * t * t)) * 0.35 * op(t, 0.05) * Math.min(1, (1 - t) / 0.1))); leg(b, loopje(["E5", "A5", "E6"], 0.08, belletje), 0.92, 1.1); k.fx_tankvol = zaal(b, 0.25); }
  k.fx_jackpot = zaal(leg(leg(leg(leg(stil(1.7), akkoord(0.16, ["E4", "B4", "E5"])), akkoord(0.9, ["A4", "C#5", "E5", "A5"]), 0.17), dreun(1.2, 51), 0.17, 0.7), loopje(["E6", "C#6", "A5", "E6", "C#6", "A5", "E6"], 0.06, belletje), 0.2, 0.5), 0.28);
  k.fx_super = zaal(leg(leg(leg(leg(leg(stil(2.8), akkoord(0.14, ["E4", "B4"])), akkoord(0.14, ["G4", "D5"]), 0.16), akkoord(0.14, ["A4", "E5"]), 0.32), akkoord(1.5, ["B3", "B4", "D#5", "F#5", "B5"]), 0.48), leg(dreun(1.6, 53), loopje(["B5", "D#6", "F#6", "B6", "F#6", "D#6", "B5", "D#6", "F#6", "B6"], 0.055, belletje), 0, 0.5), 0.48, 0.8), 0.32);
  { const b = stil(2.6); [["E4", 0, 0.14], ["E4", 0.16, 0.08], ["E4", 0.26, 0.08], ["G4", 0.36, 0.26], ["A4", 0.64, 0.26], ["B4", 0.92, 1.1]].forEach(([n, t, d]) => leg(b, akkoord(d + 0.06, [n, n.replace("4", "3")], 0.42), t)); leg(b, akkoord(1.1, ["E4", "G#4", "B4"]), 0.92, 0.7); leg(b, snare(RT), 0.36, 0.5); leg(b, snare(RT), 0.64, 0.5); leg(b, dreun(1.2, 55), 0.92, 0.6); k.fx_gewonnen = zaal(b, 0.3); }
  { const b = stil(2); ["E4", "D#4", "D4", "C#4"].forEach((n, i) => leg(b, blazer(i === 3 ? 0.9 : 0.26, toon(n), 0.1, i === 3 ? 0.05 : 0), i * 0.27, 0.6)); leg(b, vlaag(1.6, 300, 1400, 0.4, 57), 0.3, 1.2); k.fx_verloren = zaal(b); }
  { const b = stil(1.5); const r = toeval(61); for (let i = 0; i < 12; i++) leg(b, tik(0.08, [[2200 + r() * 500, 0.5, 0.01], [900, 0.4, 0.012]]), i * 0.045, 0.6); leg(b, tik(0.5, [[140, 1, 0.08], [330, 0.6, 0.06], [760, 0.3, 0.05]]), 0.6); leg(b, loopje(["G5", "B5", "D6", "G6"], 0.06, belletje), 0.7, 0.7); k.fx_kluis = zaal(b, 0.25); }
  { const b = stil(2.9); leg(b, hoorn(3, 0.2), 0, 0.8); leg(b, vorm(golf(1.3, (t) => 220 * 2 ** (t * 1.7)), (t) => (t / 1.3) ** 2), 0, 0.35); leg(b, dreun(1.7, 63), 1.22, 1); leg(b, gitaar(1.5, toon("E2")), 1.22, 0.8); leg(b, bekken(RT, 0.7), 1.22, 0.35); k.fx_multi = zaal(b, 0.25); }
  { const b = stil(5.2); [["C4", 0, 0.2], ["C4", 0.24, 0.1], ["C4", 0.36, 0.1], ["F4", 0.48, 0.42], ["G4", 0.96, 0.42], ["A4", 1.44, 0.2], ["G4", 1.68, 0.1], ["A4", 1.8, 0.1], ["C5", 1.92, 2.4]].forEach(([n, t, d]) => leg(b, akkoord(d + 0.06, [n, n.replace(/\d/, (x) => x - 1)], 0.4), t)); [["F3", "A3", "C4"], ["C4", "E4", "G4"]].forEach((a, i) => leg(b, akkoord(0.44, a), 0.48 + i * 0.48, 0.6)); leg(b, akkoord(2.4, ["F3", "A3", "C4", "F4", "A4"]), 1.92, 0.7);
    for (let i = 0; i < 8; i++) leg(b, tom(RT, 90 + i * 14), 1.44 + i * 0.06, 0.5); leg(b, dreun(2.2, 65), 1.92, 0.8); leg(b, bekken(RT, 1.1), 1.92, 0.4); for (let i = 0; i < 16; i++) leg(b, belletje(toon(["C6", "A5", "F5", "C6"][i % 4])), 2 + i * 0.11, 0.35); k.fx_gered = zaal(b, 0.35, 0.8); }
  k.fx_vuur = leg(vlaag(0.8, 250, 1500, 0.25, 71), (() => { const r = toeval(72), b = stil(0.8); for (let i = 0; i < 30; i++) leg(b, vorm(ruis(0.006, 73 + i), (t) => daal(t, 0.0015)), r() * 0.75, 0.5 * r()); return b; })(), 0, 0.8);
  k.fx_uitlaan = zaal(golf(0.5, (t) => 420 * Math.exp(-t * 2.2), "blok", RT, 0.3).map((v, i) => v * 0.5 * Math.max(0, 1 - i / (0.5 * RT))), 0.15);
  k.fx_slot = zaal(leg(leg(tik(0.7, [[96, 1, 0.12], [187, 0.7, 0.09], [410, 0.4, 0.07], [1130, 0.25, 0.05]]), vorm(ruis(0.1, 75), (t) => daal(t, 0.006)), 0, 0.7), blazer(0.7, toon("E3")), 0.12, 0.4), 0.3);
  k.fx_uitworp = [0, 0.09, 0.18].reduce((b, t) => leg(b, vorm(golf(0.055, 990, "blok", RT, 0.4), (x) => Math.min(1, (0.055 - x) / 0.01)), t, 0.4), stil(0.32));
  return k;
}
