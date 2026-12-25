// Vier muzieklussen, zelf geschreven en berekend. Stappen zijn zestienden; "." is rust, "-" laat de toon doorklinken.
import { bekken, bijt, filter, galm, golf, hat, kick, leg, maak, op, snaar, snare, stil, tom, toon, vorm } from "./klank.mjs";
import { gitaar } from "./kopklank.mjs";
export const RM = 24000;

function lied({ tempo, maten, zwaai = 0 }) {
  const stap = 60 / tempo / 4, lang = Math.round(maten * 16 * stap * RM), L = new Float32Array(lang), R = new Float32Array(lang), Lg = new Float32Array(lang), Rg = new Float32Array(lang), bewaard = new Map();
  const uit = {
    stap,
    /** patroon: een of meer maten; wordt herhaald tot het liedje vol is, of geplaatst vanaf maat `van` tot `tot`. */
    speel(patroon, klank, { sterk = 0.5, pan = 0, nat = 0.2, van = 0, tot = maten } = {}) {
      const p = patroon.trim().split(/\s+/).filter((x) => x !== "|"); const l = Math.cos(((pan + 1) * Math.PI) / 4) * 1.41, r = Math.sin(((pan + 1) * Math.PI) / 4) * 1.41;
      for (let s = van * 16; s < tot * 16; s++) {
        const i = (s - van * 16) % p.length, n = p[i]; if (n === "." || n === "-") continue;
        let d = 1; while (d < 32 && p[(i + d) % p.length] === "-" && i + d < p.length) d++;
        const [naam, k] = n.split("*"), hard = k ? +k : 1, sl = `${klank.name}|${naam}|${d}`; if (!bewaard.has(sl)) bewaard.set(sl, klank(naam, d * stap));
        const b = bewaard.get(sl), t = (s + (s % 2 ? zwaai : 0)) * stap;
        leg(L, b, t, sterk * hard * l, RM, true); leg(R, b, t, sterk * hard * r, RM, true); if (nat) { leg(Lg, b, t, sterk * hard * l * nat, RM, true); leg(Rg, b, t, sterk * hard * r * nat, RM, true); }
      }
      return uit;
    },
    klaar(tijd = 0.72, druk = 1.15) {
      const a = galm(Lg, 1, tijd, RM, true), b = galm(Rg, 1, tijd, RM, true, 23); let m = 0;
      for (let i = 0; i < lang; i++) { L[i] += a[i] - Lg[i] * 0.7; R[i] += b[i] - Rg[i] * 0.7; m = Math.max(m, Math.abs(L[i]), Math.abs(R[i])); }
      for (const c of [L, R]) for (let i = 0; i < lang; i++) c[i] = Math.tanh((c[i] / m) * 2.1 * druk);
      return [L, R];
    },
  };
  return uit;
}

// ---------- instrumenten ----------
const Gm = (n, d) => gitaar(d * 0.9, toon(n), true, RM, 3), Go = (n, d) => gitaar(d * 0.98, toon(n), false, RM, 5);
const Bas = (n, d) => { const f = toon(n), b = leg(snaar(d, f, 9, 0.995, RM, 0.6), golf(d, f, "zaag", RM), 0, 0.35, RM); return vorm(bijt(filter(b, "laag", 900, 0.8, RM), 1.8), (t) => op(t, 0.003) * Math.min(1, (d - t) / 0.02), RM); };
const Lead = (n, d) => { const f = toon(n), tril = (t) => 1 + 0.006 * Math.sin(2 * Math.PI * 5.6 * t) * Math.min(1, t * 4), b = leg(golf(d + 0.05, (t) => f * tril(t) * 0.997, "zaag", RM), golf(d + 0.05, (t) => f * tril(t) * 1.003, "blok", RM, 0.35), 0, 0.7, RM); return vorm(filter(b, "laag", (t) => 1100 + 3400 * Math.exp(-t / 0.35), 1.1, RM), (t) => op(t, 0.008) * Math.min(1, (d + 0.05 - t) / 0.05), RM); };
const Schoon = (n, d) => vorm(snaar(d + 0.5, toon(n), 15, 0.9975, RM, 0.15), (t) => Math.min(1, (d + 0.5 - t) / 0.4), RM);
const Koor = (n, d) => { const f = toon(n), b = [0.994, 1, 1.006].reduce((s, m, i) => leg(s, golf(d + 0.3, (t) => f * m * (1 + 0.004 * Math.sin(2 * Math.PI * (4.7 + i * 0.4) * t)), "zaag", RM, 0.5, i * 0.3), 0, 0.33, RM), stil(d + 0.3, RM)); const g = leg(leg(filter(b, "band", 650, 4, RM), filter(b, "band", 1080, 5, RM), 0, 0.7, RM), filter(b, "band", 2700, 5, RM), 0, 0.25, RM); return vorm(g, (t) => Math.min(1, t / 0.12) * Math.min(1, (d + 0.3 - t) / 0.3), RM); };
const Orgel = (n, d) => { const f = toon(n); return maak(d + 0.1, (t) => (Math.sin(2 * Math.PI * f * t) + 0.6 * Math.sin(4 * Math.PI * f * t) + 0.35 * Math.sin(6 * Math.PI * f * t) + 0.2 * Math.sin(8 * Math.PI * f * t)) * 0.4 * op(t, 0.03) * Math.min(1, (d + 0.1 - t) / 0.1), RM); };
const Hoorn = (n, d) => vorm(filter(leg(golf(d, toon(n), "blok", RM, 0.3), golf(d, toon(n) * 1.26, "blok", RM, 0.3), 0, 0.5, RM), "laag", 2200, 0.9, RM), (t) => op(t, 0.01) * Math.min(1, (d - t) / 0.02), RM);
const Slag = (n) => ({ k: () => kick(RM), s: () => snare(RM), h: () => hat(RM), H: () => hat(RM, 0.12, 8), c: () => bekken(RM), 1: () => tom(RM, 150), 2: () => tom(RM, 115), 3: () => tom(RM, 85) })[n]();
const oct = (p, n) => p.replace(/([A-G]#?)(-?\d)/g, (_, a, b) => a + (+b + n));

export function muziek() {
  const m = {};
  { // Wachten in de kazerne: rustig, broeierig, 100 per minuut, e-klein
    const l = lied({ tempo: 100, maten: 8, zwaai: 0.12 });
    const bas = "E2 - . E2 . . G2 - A2 - . A2 G2 - E2 . | E2 - . E2 . . B2 - A2 - G2 - E2 . D2 . | C2 - . C2 . . E2 - G2 - . G2 E2 - C2 . | D2 - . D2 . . F#2 - A2 - F#2 - D2 . D#2 .";
    l.speel(bas, Bas, { sterk: 0.75, nat: 0.03 });
    l.speel("E3 . B3 . E4 . G4 . B3 . E4 . F#4 . G4 . | E3 . B3 . E4 . B4 . A4 . G4 . E4 . D4 . | C3 . G3 . C4 . E4 . G3 . C4 . D4 . E4 . | D3 . A3 . D4 . F#4 . A4 . F#4 . D4 . D#4 .", Schoon, { sterk: 0.42, pan: -0.35, nat: 0.5 });
    l.speel("E3 - - - - - - - - - - - - - - - | E3 - - - - - - - - - - - - - - - | C3 - - - - - - - - - - - - - - - | D3 - - - - - - - - - - - - - - -", Orgel, { sterk: 0.14, pan: 0.3, nat: 0.4 });
    l.speel("B3 - - - - - - - - - - - - - - - | G3 - - - - - - - - - - - - - - - | G3 - - - - - - - - - - - - - - - | A3 - - - - - - - - - - - - - - -", Orgel, { sterk: 0.12, pan: 0.3, nat: 0.4 });
    l.speel("E2 . . . . . E2 . . . . . . . . . | . . . . . . E2 . . . E2 . . . . . | C2 . . . . . C2 . . . . . . . . . | D2 . . . . . D2 . . . D2 . D#2 . . .", Gm, { sterk: 0.24, pan: 0.45, nat: 0.1 });
    l.speel("B4 - - - - - A4 - G4 - - - E4 - - - | G4 - - - F#4 - E4 - - - - - . . . . | E4 - - - G4 - - - C5 - - - B4 - G4 - | A4 - - - - - F#4 - D#4 - - - - - . .", Lead, { sterk: 0.20, pan: 0.15, nat: 0.6, van: 4 });
    l.speel("k . . . . . . k k . . . . . . . | k . . . . . . k . . k . . . . .", Slag, { sterk: 0.75, nat: 0.03 }); l.speel(". . . . s . . . . . . . s . . .", Slag, { sterk: 0.42, nat: 0.25 }); l.speel("h . h*0.5 . h . h*0.5 h*0.3 h . h*0.5 . h . H*0.6 .", Slag, { sterk: 0.17, pan: 0.25, nat: 0.05 });
    m.muz_rust = l.klaar(0.76, 1);
  }
  { // Brand: rijden, 144 per minuut
    const l = lied({ tempo: 144, maten: 16 });
    const A = "E2 . E2 E2 G2 - E2 E2 A2 - E2 E2 B2 - A2 - | E2 . E2 E2 G2 - E2 E2 D2 - E2 E2 G2 - F#2 - ", B = "C2 - - - C2 . C2 C2 D2 - - - D2 . D2 D2 | E2 - - - E2 . E2 E2 G2 - - - F#2 - D2 -";
    l.speel(`${A} | ${A} | ${A} | ${A}`, Gm, { sterk: 0.4, pan: -0.55, nat: 0.08, tot: 8 }); l.speel(`${A} | ${A} | ${A} | ${A}`, Gm, { sterk: 0.34, pan: 0.55, nat: 0.08, tot: 8 });
    l.speel(`${B} | ${B}`, Go, { sterk: 0.36, pan: -0.5, nat: 0.12, van: 8 }); l.speel(`${B} | ${B}`, Go, { sterk: 0.32, pan: 0.5, nat: 0.12, van: 8 });
    l.speel(`${A} | ${A}`, Bas, { sterk: 0.62, nat: 0.02, tot: 8 }); l.speel(B, Bas, { sterk: 0.62, nat: 0.02, van: 8 });
    l.speel("E4 - - - G4 - - - B4 - - - A4 - G4 - | A4 - G4 - E4 - - - - - - - D4 - E4 - | G4 - - - A4 - - - B4 - - - D5 - B4 - | A4 - G4 - B4 - - - - - - - . . . .", Lead, { sterk: 0.38, pan: 0.05, nat: 0.4, van: 4, tot: 8 });
    l.speel("G4 - - - - - E4 - A4 - - - - - F#4 - | B4 - - - - - G4 - D5 - - - C#5 - A4 - | E5 - - - D5 - C5 - D5 - - - C5 - A4 - | B4 - - - - - - - G4 - - - F#4 - D#4 -", Lead, { sterk: 0.39, pan: 0.05, nat: 0.4, van: 8 });
    l.speel("A4 - - - - - - - D5 - - - - - - - | A4 - - - - - - - D5 - - - - - - -", Hoorn, { sterk: 0.07, pan: -0.7, nat: 0.5, van: 12 });
    l.speel("k . . k . . k . k . . k . . k .", Slag, { sterk: 0.8, nat: 0.02 }); l.speel(". . . . s . . . . . . . s . . .", Slag, { sterk: 0.62, nat: 0.2 }); l.speel("H . h . H . h . H . h . H . h .", Slag, { sterk: 0.17, pan: 0.3, nat: 0.05 });
    l.speel("c . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . .", Slag, { sterk: 0.24, pan: -0.3, nat: 0.2 }); l.speel(". . . . . . . . 1 1 1 2 2 2 3 3", Slag, { sterk: 0.5, nat: 0.2, van: 7, tot: 8 }); l.speel(". . . . . . . . s s 1 1 2 2 3 3", Slag, { sterk: 0.5, nat: 0.2, van: 15 });
    m.muz_brand = l.klaar(0.7, 1.15);
  }
  { // Multiball: vol gas, 168 per minuut, a-klein
    const l = lied({ tempo: 168, maten: 16 });
    const g = (n) => `${n} . ${n} ${n} ${n} . ${n} ${n} ${n} . ${n} ${n} ${n} . ${n} ${n}`, R = `${g("A2")} | ${g("F2")} | ${g("G2")} | ${g("A2")}`, S = `${g("A2")} | ${g("F2")} | ${g("G2")} | ${g("E2")}`;
    for (const [p, q] of [[-0.6, 0.36], [0.6, 0.32]]) { l.speel(`${R} | ${S}`, Gm, { sterk: q, pan: p, nat: 0.06 }); l.speel("A2 - - - - - - - . . . . . . . . | F2 - - - - - - - . . . . . . . . | G2 - - - - - - - . . . . . . . . | E2 - - - - - - - . . . . . . . .", Go, { sterk: q * 0.7, pan: p, nat: 0.1, van: 8 }); }
    l.speel(oct(`${R} | ${S}`, 0), Bas, { sterk: 0.55, nat: 0.02 });
    l.speel("A4 - C5 - E5 - - - D5 - C5 - B4 - C5 - | A4 - - - F4 - A4 - C5 - - - A4 - - - | B4 - D5 - G5 - - - F5 - E5 - D5 - B4 - | C5 - B4 - A4 - - - - - - - . . . .", Lead, { sterk: 0.41, pan: 0, nat: 0.35, tot: 8 });
    l.speel("E5 - - - A5 - - - G5 - E5 - C5 - E5 - | F5 - - - A5 - - - F5 - C5 - A4 - C5 - | D5 - - - G5 - - - B5 - G5 - D5 - G5 - | G#5 - - - B5 - - - E5 - D5 - B4 - G#4 -", Lead, { sterk: 0.41, pan: 0, nat: 0.35, van: 8 });
    l.speel("A4 C5 E5 C5 A4 C5 E5 C5 A4 C5 E5 C5 A4 C5 E5 C5 | F4 A4 C5 A4 F4 A4 C5 A4 F4 A4 C5 A4 F4 A4 C5 A4 | G4 B4 D5 B4 G4 B4 D5 B4 G4 B4 D5 B4 G4 B4 D5 B4 | E4 G#4 B4 G#4 E4 G#4 B4 G#4 E4 G#4 B4 G#4 E4 G#4 B4 G#4", Schoon, { sterk: 0.2, pan: 0.4, nat: 0.4, van: 8 });
    l.speel("k . k k . . k . k . k k . . k .", Slag, { sterk: 0.72, nat: 0.02 }); l.speel(". . . . s . . . . . . . s . . s*0.4", Slag, { sterk: 0.6, nat: 0.18 }); l.speel("h . h . H . h . h . h . H . h .", Slag, { sterk: 0.18, pan: 0.3, nat: 0.05 });
    l.speel("c . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . .", Slag, { sterk: 0.24, pan: 0.3, nat: 0.2 }); for (const v of [7, 15]) l.speel(". . . . . . . . s 1 1 2 2 3 3 3", Slag, { sterk: 0.5, nat: 0.2, van: v, tot: v + 1 });
    m.muz_multi = l.klaar(0.68, 1.2);
  }
  { // Inferno: zwaar, frygisch, dubbele bas, koor, 152 per minuut
    const l = lied({ tempo: 152, maten: 16 });
    const P = "D2 D2 D2 . D#2 - D2 D2 D2 . F2 - D#2 - D2 . | D2 D2 D2 . D#2 - D2 D2 A#2 - A2 - G2 - F2 -", Q = "D2 - - - - - - - D#2 - - - - - - - | F2 - - - - - - - D#2 - - - C2 - - -";
    for (const [p, q] of [[-0.6, 0.38], [0.6, 0.34]]) { l.speel(`${P} | ${P}`, Gm, { sterk: q, pan: p, nat: 0.08, tot: 8 }); l.speel(`${Q} | ${Q}`, Go, { sterk: q * 0.9, pan: p, nat: 0.12, van: 8 }); }
    l.speel(P, Bas, { sterk: 0.6, nat: 0.02, tot: 8 }); l.speel(Q, Bas, { sterk: 0.6, nat: 0.02, van: 8 });
    for (const [n, s] of [["D4 - - - - - - - - - - - - - - - | D#4 - - - - - - - - - - - - - - - | F4 - - - - - - - D#4 - - - - - - - | D4 - - - - - - - - - - - - - - -", 0.42], ["A3 - - - - - - - - - - - - - - - | A#3 - - - - - - - - - - - - - - - | C4 - - - - - - - A#3 - - - - - - - | A3 - - - - - - - - - - - - - - -", 0.36]]) l.speel(n, Koor, { sterk: s, pan: 0, nat: 0.7, van: 4 });
    l.speel("D5 - - - D#5 - D5 - C5 - - - A4 - - - | A#4 - - - A4 - G4 - A4 - - - - - - - | F5 - - - D#5 - D5 - D#5 - - - C5 - - - | D5 - - - - - - - A4 - A#4 - C5 - D#5 -", Lead, { sterk: 0.33, pan: 0.1, nat: 0.45, van: 8 });
    l.speel("A4 - - - - - - - D5 - - - - - - -", Hoorn, { sterk: 0.06, pan: 0.7, nat: 0.6, van: 12 });
    l.speel("k k k . k k k . k k k . k k k k", Slag, { sterk: 0.62, nat: 0.02 }); l.speel(". . . . s . . . . . . . s . . .", Slag, { sterk: 0.62, nat: 0.25 }); l.speel("H . . . H . . . H . . . H . . .", Slag, { sterk: 0.2, pan: 0.3, nat: 0.08 });
    l.speel("c . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . .", Slag, { sterk: 0.22, pan: -0.3, nat: 0.25 }); for (const v of [3, 7, 11, 15]) l.speel("1 . 1 1 . 1 2 . 2 2 . 2 3 3 3 3", Slag, { sterk: 0.45, nat: 0.25, van: v, tot: v + 1 });
    m.muz_inferno = l.klaar(0.8, 1.25);
  }
  return m;
}
