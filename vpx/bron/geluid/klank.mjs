// Bouwstenen voor geluid: trillingen, ruis, filters, snaren, trommels, galm en WAV-bestanden. Geen opnames, alles berekend.
export const RT = 44100;
export const toeval = (z) => () => { z |= 0; z = (z + 0x6d2b79f5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const stil = (sec, rt = RT) => new Float32Array(Math.ceil(sec * rt));
export const noot = (n) => 440 * 2 ** ((n - 69) / 12);
const NOTEN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "E2" of "F#3" naar een toonhoogte in Hz. */
export const toon = (s) => { const m = s.match(/^([A-G])(#|b)?(-?\d)$/); return noot(NOTEN[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * (+m[3] + 1)); };

/** Zet een klank in een spoor vanaf tijd t. Met `rond` loopt het einde door in het begin, zodat een lus naadloos is. */
export function leg(spoor, klank, t = 0, sterk = 1, rt = RT, rond = false) {
  const o = Math.round(t * rt), n = spoor.length;
  for (let i = 0; i < klank.length; i++) { let k = o + i; if (k >= n) { if (!rond) break; k %= n; } if (k >= 0) spoor[k] += klank[i] * sterk; }
  return spoor;
}
/** Klank uit een functie van de tijd in seconden. */
export function maak(sec, f, rt = RT) { const b = stil(sec, rt); for (let i = 0; i < b.length; i++) b[i] = f(i / rt, i); return b; }
export const daal = (t, tau) => Math.exp(-t / tau);
export const op = (t, a) => (t < a ? t / a : 1);

/** Tweede-orde filter. soort: laag, hoog, band. */
export function filter(b, soort, f, q = 0.707, rt = RT) {
  const uit = new Float32Array(b.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0, a0, a1, a2, b1, b2, vorig = -1;
  for (let i = 0; i < b.length; i++) {
    const fr = typeof f === "function" ? f(i / rt) : f;
    if (fr !== vorig) {
      const w = (2 * Math.PI * Math.min(fr, rt * 0.45)) / rt, al = Math.sin(w) / (2 * q), c = Math.cos(w), n = 1 + al;
      if (soort === "laag") [a0, a1, a2] = [(1 - c) / 2 / n, (1 - c) / n, (1 - c) / 2 / n];
      else if (soort === "hoog") [a0, a1, a2] = [(1 + c) / 2 / n, -(1 + c) / n, (1 + c) / 2 / n];
      else [a0, a1, a2] = [al / n, 0, -al / n];
      b1 = (-2 * c) / n; b2 = (1 - al) / n; vorig = fr;
    }
    const y = a0 * b[i] + a1 * x1 + a2 * x2 - b1 * y1 - b2 * y2; x2 = x1; x1 = b[i]; y2 = y1; y1 = y; uit[i] = y;
  }
  return uit;
}
export const ruis = (sec, z = 1, rt = RT) => { const r = toeval(z); return maak(sec, () => r() * 2 - 1, rt); };
export const vorm = (b, f, rt = RT) => { for (let i = 0; i < b.length; i++) b[i] *= f(i / rt); return b; };
export const bijt = (b, k) => { for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i] * k); return b; };

/** Zaagtand of blok zonder scherpe randen in de hoge tonen. f mag een functie zijn (glijden, trillen). */
export function golf(sec, f, soort = "zaag", rt = RT, breed = 0.5, fase = 0) {
  let p = fase;
  const pb = (t, d) => { if (t < d) { t /= d; return t + t - t * t - 1; } if (t > 1 - d) { t = (t - 1) / d; return t * t + t + t + 1; } return 0; };
  return maak(sec, (t) => {
    const fr = typeof f === "function" ? f(t) : f, d = fr / rt; let y;
    if (soort === "sinus") y = Math.sin(2 * Math.PI * p);
    else if (soort === "zaag") y = 2 * p - 1 - pb(p, d);
    else y = (p < breed ? 1 : -1) - (2 * breed - 1) + pb(p, d) - pb((p + 1 - breed) % 1, d);
    p += d; if (p >= 1) p -= 1; return y;
  }, rt);
}
/** Aangeslagen snaar (Karplus-Strong). */
export function snaar(sec, f, z = 1, demp = 0.996, rt = RT, zacht = 0.5) {
  const c = 1 - zacht * 0.5, n = rt / f - (1 - c) / c, N = Math.floor(n), rest = n - N, r = toeval(z), lijn = new Float32Array(N + 2); let v = 0;
  for (let i = 0; i < lijn.length; i++) { const x = r() * 2 - 1; v += (x - v) * (1 - zacht * 0.7); lijn[i] = v; }
  const b = stil(sec, rt); let p = 0, l = 0; const L = lijn.length;
  for (let i = 0; i < b.length; i++) {
    const a = lijn[(p + L - N) % L], e = lijn[(p + L - N - 1 + L) % L], y = a * (1 - rest) + e * rest;
    l = l + (y - l) * c; lijn[p] = l * demp; b[i] = y; p = (p + 1) % L;
  }
  return b;
}
/** Voorwerp dat aangetikt wordt: een rij eigentonen [Hz, sterkte, uitsterftijd]. */
export const tik = (sec, tonen, rt = RT) => maak(sec, (t) => tonen.reduce((s, [f, a, d]) => s + a * Math.sin(2 * Math.PI * f * t) * Math.exp(-t / d), 0), rt);
/** Belletje met frequentiemodulatie. */
export const bel = (sec, f, v = 3.5, m = 2.2, d = 0.35, rt = RT) => maak(sec, (t) => Math.sin(2 * Math.PI * f * t + m * Math.exp(-t / (d * 0.5)) * Math.sin(2 * Math.PI * f * v * t)) * Math.exp(-t / d) * op(t, 0.002), rt);

// ---------- trommels ----------
export const kick = (rt, s = 1) => { let p = 0; const b = maak(0.32, (t) => { p += (48 + 150 * Math.exp(-t / 0.028)) / rt; return Math.sin(2 * Math.PI * p) * Math.exp(-t / 0.13) * op(t, 0.001); }, rt); leg(b, vorm(filter(ruis(0.02, 3, rt), "hoog", 1800, 0.7, rt), (t) => Math.exp(-t / 0.004), rt), 0, 0.5, rt); return bijt(b, 1.6 * s); };
export const snare = (rt, z = 5) => { const b = vorm(filter(ruis(0.3, z, rt), "band", 2400, 0.5, rt), (t) => Math.exp(-t / 0.075) * 1.7, rt); leg(b, maak(0.16, (t) => (Math.sin(2 * Math.PI * 190 * t) + 0.6 * Math.sin(2 * Math.PI * 330 * t)) * Math.exp(-t / 0.04), rt), 0, 0.8, rt); return bijt(b, 1.5); };
export const hat = (rt, d = 0.03, z = 7) => vorm(filter(ruis(d * 6, z, rt), "hoog", 7500, 0.8, rt), (t) => Math.exp(-t / d), rt);
export const tom = (rt, f) => { let p = 0; return bijt(maak(0.4, (t) => { p += (f + f * 0.9 * Math.exp(-t / 0.04)) / rt; return Math.sin(2 * Math.PI * p) * Math.exp(-t / 0.14); }, rt), 1.8); };
export const bekken = (rt, d = 0.9, z = 11) => vorm(filter(leg(ruis(d * 3, z, rt), maak(d * 3, (t) => [3170, 4230, 5410, 6730, 8120].reduce((s, f) => s + Math.sign(Math.sin(2 * Math.PI * f * t)), 0) * 0.12, rt), 0, 1, rt), "hoog", 3600, 0.7, rt), (t) => Math.exp(-t / d), rt);

/** Kleine galm. Met `rond` wordt twee keer gelopen, zodat de staart in een lus klopt. */
export function galm(b, mengsel = 0.2, tijd = 0.75, rt = RT, rond = false, extra = 0) {
  const kam = [1116, 1188, 1277, 1356, 1422, 1491].map((n) => ({ l: new Float32Array(Math.round(((n + extra) * rt) / 44100)), p: 0, f: 0 })), al = [556, 441, 341].map((n) => ({ l: new Float32Array(Math.round(((n + extra) * rt) / 44100)), p: 0 }));
  const uit = new Float32Array(b.length);
  for (let ronde = rond ? 0 : 1; ronde < 2; ronde++) for (let i = 0; i < b.length; i++) {
    let s = 0;
    for (const k of kam) { const y = k.l[k.p]; k.f = y * 0.75 + k.f * 0.25; k.l[k.p] = b[i] + k.f * tijd; if (++k.p >= k.l.length) k.p = 0; s += y; }
    for (const a of al) { const y = a.l[a.p], x = s + y * 0.5; a.l[a.p] = x; s = y - x * 0.5; if (++a.p >= a.l.length) a.p = 0; }
    uit[i] = b[i] + s * mengsel * 0.25;
  }
  return uit;
}

/** Schrijft 16-bits WAV. kanalen: een of twee rijen. piek: hoogste uitslag na bijstellen. */
export function wav(kanalen, { rt = RT, piek = 0.9, lus = false } = {}) {
  const k = Array.isArray(kanalen) ? kanalen : [kanalen], n = k[0].length;
  for (const c of k) { let s = 0; for (const v of c) s += v; s /= n; if (lus) for (let i = 0; i < n; i++) c[i] -= s; }
  let m = 1e-9; for (const c of k) for (const v of c) m = Math.max(m, Math.abs(v));
  const g = piek / m, b = Buffer.alloc(44 + n * k.length * 2), rand = Math.min(n >> 2, Math.round(rt * 0.004));
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * k.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(k.length, 22);
  b.writeUInt32LE(rt, 24); b.writeUInt32LE(rt * k.length * 2, 28); b.writeUInt16LE(k.length * 2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * k.length * 2, 40);
  for (let i = 0; i < n; i++) { const uit = lus ? 1 : Math.min(1, (n - 1 - i) / rand); for (let c = 0; c < k.length; c++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, k[c][i] * g * uit)) * 32767), 44 + (i * k.length + c) * 2); }
  return b;
}
