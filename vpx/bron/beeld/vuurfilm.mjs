// Bewegende vlammen voor de flitsers: een klein vuursimulatie-tje dat rondloopt (laatste beeld sluit aan op het eerste).
import { join } from "node:path";
import sharp from "sharp";
import { willekeur } from "./kunst.mjs";

export const VUURBEELDEN = 12;
export async function vuurbeelden(map) {
  const b = 96, h = 144, n = VUURBEELDEN, stap = 9, r = willekeur(77);
  // Ruis die in de tijd rondloopt, met vaste golven per hoogte.
  const golven = Array.from({ length: 26 }, () => ({ kx: 0.02 + r() * 0.16, ky: 0.03 + r() * 0.1, f: 1 + Math.floor(r() * 3), a: r() * 6.28, s: 0.35 + r() }));
  const ruis = (x, y, t) => { let s = 0, w = 0; for (const g of golven) { s += g.s * Math.sin(g.kx * x * 2 + g.a + Math.sin(g.ky * y + t * 6.283 * g.f + g.a * 2) * 1.4) * Math.cos(g.ky * y * 1.7 + t * 6.283 * g.f + g.a); w += g.s; } return s / w; };
  for (let i = 0; i < n; i++) {
    const t = i / n, uit = Buffer.alloc(b * h * 3);
    for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
      const hoog = 1 - y / h, mid = (x - b / 2) / (b / 2), scheef = mid + ruis(x * 0.7, y, t) * 0.55 * (0.25 + hoog);
      const vorm = 1.18 - Math.abs(scheef) * (1.05 + hoog * 1.5) - Math.pow(hoog, 1.35) * 1.18 + ruis(x * 1.6 + 40, y * 1.5, t) * 1.15 * (0.25 + hoog * 0.9);
      const v = Math.max(0, Math.min(1, vorm * 1.35)) * Math.min(1, (1 - Math.abs(mid)) * 5) * Math.min(1, (h - y) / 10);
      const o = (y * b + x) * 3;
      uit[o] = Math.min(255, v * 620); uit[o + 1] = Math.min(255, Math.max(0, v * 470 - 90)); uit[o + 2] = Math.min(255, Math.max(0, v * 420 - 235));
    }
    await sharp(uit, { raw: { width: b, height: h, channels: 3 } }).resize(192, 288, { kernel: "cubic" }).blur(0.8).webp({ quality: 86 }).toFile(join(map, `vuur${String(i).padStart(2, "0")}.webp`));
  }
  return n;
}
