// Kunststof platen boven het speelveld. Zelfde veelhoeken voor het beeld en de tafel.
import * as M from "./maten.mjs";
const rond = (p, r = 8) => { // hoeken afronden
  const uit = [];
  p.forEach((q, i) => {
    const a = p.at(i - 1), c = p[(i + 1) % p.length], la = Math.hypot(a[0] - q[0], a[1] - q[1]), lc = Math.hypot(c[0] - q[0], c[1] - q[1]), k = Math.min(r, la * 0.45, lc * 0.45);
    const s = [q[0] + ((a[0] - q[0]) * k) / la, q[1] + ((a[1] - q[1]) * k) / la], e = [q[0] + ((c[0] - q[0]) * k) / lc, q[1] + ((c[1] - q[1]) * k) / lc];
    for (let t = 0; t <= 4; t++) { const u = t / 4, v = 1 - u; uit.push([v * v * s[0] + 2 * u * v * q[0] + u * u * e[0], v * v * s[1] + 2 * u * v * q[1] + u * u * e[1]]); }
  });
  return uit;
};
const slingL = rond([[160, 1452], [182, 1452], [262, 1652], [256, 1674], [240, 1674], [158, 1624]], 12);
export const PLATEN = {
  SlingL: { p: slingL, z: 58 }, SlingR: { p: M.spiegel(slingL), z: 58 },
  BlokL: { p: rond([[26, 1000], [50, 1040], [80, 1206], [88, 1264], [26, 1404]], 8), z: 56 }, BlokR: { p: rond(M.spiegel([[26, 1000], [50, 1040], [80, 1206], [88, 1264], [26, 1404]]), 8), z: 56 },
  EilandL: { p: rond(M.EILAND_L, 5), z: 56 }, EilandR: { p: rond(M.EILAND_R, 4), z: 56 },
  Plein: { p: [[104, 470], ...M.boog(M.BOOG.x, M.BOOG.y, 374, -178, -94.5, 5), [449, 262], [400, 432], [398, 437], [236, 437], [232, 455], [196, 470]], z: 56 },
  KelderA: { p: rond(M.BLOK_A, 2), z: 56 }, KelderB: { p: rond(M.BLOK_B, 2), z: 56 }, HaardC: { p: rond(M.BLOK_C, 3), z: 56 },
};
/** Schort onderaan: V-vorm met een gat boven de afvoer. */
export const SCHORT = [[26, 1880], [390, 2036], [498, 2036], [862, 1880], [862, 2162], [26, 2162]];
