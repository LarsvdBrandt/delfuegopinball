import type { Kast3D } from "../../drie/beeld";
import { FLAMES, K, SHOTS } from "./layout";
import type { BlusRules } from "./rules";

const k = (n: number) => n * K;
/** Vuur per stand: hoe hoger, hoe feller. */
const STAND = [0, 0.75, 1.1, 1.5];
let nat = 0;

export const kast: Kast3D = {
  balk: [2.2, 0.62],
  // Uit de deur, de ramen en het dak van de hal, en achter de Vuurhaard
  vuur: [[260, 344, 56, 78, 66], [206, 322, 146, 74, 100], [262, 304, 158, 92, 132], [318, 322, 142, 72, 92], [196, 345, 78, 46, 50], [326, 345, 78, 46, 50], [494, 652, 50, 56, 84], [532, 652, 50, 56, 76]].map(([x, y, z, b, h]) => ({ x: k(x), y: k(y), z: k(z), b: k(b) * 1.15, h: k(h) * 1.1 })),
  elkBeeld(d, g, dt) {
    const r = g.rules as BlusRules;
    d.zaal = r.multi === "inferno" ? [0.62, 0.42, 0.36] : r.multi === "blussen" || r.saved > 0 ? [0.52, 0.66, 0.92] : r.multi ? [0.72, 0.5, 0.4] : r.brand ? [0.74, 0.62, 0.54] : [0.92, 0.92, 0.92];
    SHOTS.forEach((s, i) => {
      const stand = r.saved ? 2 : r.flames[i];
      if (!stand) return;
      const p = FLAMES[s], groot = STAND[stand], kleur = r.saved ? ([0.25, 0.75, 3] as const) : ([1, 1 - stand * 0.07, 1 - stand * 0.12] as const), flakker = d.calm ? 1 : 0.85 + 0.15 * Math.sin(d.time * 17 + i * 2);
      d.vuur(p.x, p.y + 6, 1, 34 * groot, 50 * groot, 1, kleur, i * 2);
      if (stand > 1) { d.vuur(p.x - 11, p.y + 9, 1, 24 * groot, 32 * groot, 0.9, kleur, i * 2 + 1); d.vuur(p.x + 11, p.y + 9, 1, 24 * groot, 34 * groot, 0.9, kleur, i * 2 + 4); }
      d.licht(p.x, p.y, 62 + stand * 26, r.saved ? [0.12, 0.35, 0.9] : [1, 0.42, 0.1], (0.28 + stand * 0.16) * flakker);
    });
    // Water: over de hellingen, en twee stralen zolang je blust
    if (d.calm) return;
    for (const b of g.balls) if (b.ramp >= 0 && b.v > 60 && Math.random() < dt * 45) d.spray(b.x, b.y, b.z + 6, 1, "water", 50);
    if ((r.multi === "blussen" || r.saved > 0) && (nat += dt) > 0.03) {
      nat = 0;
      const doel = SHOTS.map((s, i) => ({ p: FLAMES[s], v: r.flames[i] })).filter((x) => x.v > 0), t = doel[(d.time * 1.3) % doel.length | 0]?.p ?? FLAMES.haard;
      d.jet(k(137), k(842), k(110), t.x, t.y, 2);
      d.jet(k(757), k(790), k(92), t.x, t.y, 2);
    }
  },
};
