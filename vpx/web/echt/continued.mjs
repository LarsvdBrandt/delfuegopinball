// Continued: alles van Cactus Canyon, met een schotel boven de kloof en een bierpul bij de saloon.
import { speelgoed as basis } from "./cactus.mjs";

export function speelgoed(o) {
  const { zet, lamp, Vorm, schoten } = o;
  basis(o);
  const bol = (r, n, k) => Array.from({ length: n + 1 }, (_, i) => { const a = (Math.PI / 2) * (i / n); return [Math.max(0.01, r * Math.cos(a)), r * k * Math.sin(a)]; });
  // De schotel hangt schuin boven de rechter rots
  const S = { x: 452, y: 262, z: 92 }, schuin = (v) => v.draaiX(14);
  zet("schotel", schuin(new Vorm().draai([[0.01, -7], [15, -6], [34, 0], [36, 2.5], [33, 5], [16, 10], [0.01, 11]], 40)), "metaal:#aeb8cc", S);
  zet("schotel-rand", schuin(new Vorm().draai([[34.5, 1], [37, 2.5], [34.5, 4.2]], 40)), "lak:#62e05a", S);
  zet("schotel-koepel", schuin(new Vorm().draai(bol(14, 10, 0.95), 30)), "gloei:#7dff6a", { ...S, z: S.z + 9 });
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + 0.3; zet(`schotel-lamp${i}`, schuin(new Vorm().draai(bol(2.6, 6, 1), 12)), "gloei:#ffe27a", { x: S.x + Math.cos(a) * 25, y: S.y + Math.sin(a) * 25 * 0.97, z: S.z + 7 + Math.sin(a) * 6 }); }
  lamp("gi", S.x, S.y + 10, 60, "#8dff7a", 0.5);
  // De bierpul, achter zijn doel
  const K = { x: schoten.kroes.x, y: schoten.kroes.y - 16 }, pul = (n, v, mat, z, x = 0) => zet(n, v, mat, { x: K.x + x, y: K.y, z });
  pul("pul", new Vorm().draai([[0.01, 0], [10, 0], [10.6, 3], [9.8, 6], [10.4, 26], [0.01, 26]], 24), "lak:#f0a21c", 4);
  for (const z of [6, 26]) pul(`pul-band${z}`, new Vorm().draai([[10.4, 0], [11.6, 0.6], [11.6, 3], [10.4, 3.6]], 24), "metaal:#cfd6e0", z);
  pul("pul-schuim", new Vorm().draai([[11.4, 0], [12.2, 3], [9, 7.5], [0.01, 9]], 24), "dof:#fff6e4", 29);
}
