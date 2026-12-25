import type { Kast3D } from "../../drie/beeld";
import { MID } from "./layout";
import type { SmederijRules } from "./rules";

export const kast: Kast3D = {
  // Vuur in de oven en uit de schoorsteen
  vuur: [{ x: 101, y: 276, z: 40, b: 26, h: 34 }, { x: 113, y: 272, z: 40, b: 24, h: 30 }, { x: 99, y: 253, z: 121, b: 22, h: 34 }],
  elkBeeld(d, g, dt) {
    const r = g.rules as SmederijRules, k = Math.min(1, r.heat / 14), open = r.ovenOpen || r.hot;
    d.gloed = (open ? 1.5 : 1) + k * 0.5;
    d.zaal = r.times > 1 ? [0.66, 0.5, 0.42] : r.hot ? [0.78, 0.64, 0.54] : [0.95, 0.94, 0.92];
    if (g.tilted) return;
    if (open) d.vuur(112, 300, 4, 34, 46, 0.9, [1, 0.94, 0.86], 5);
    // De staaf op het aambeeld gloeit na en koelt langzaam af
    if (k > 0) {
      for (const x of [-48, -16, 16, 48]) d.licht(MID + 12 + x, 663, 34, [1, 0.42 + k * 0.3, 0.12 + k * 0.2], 0.9 * k);
      d.licht(MID + 8, 670, 130, [1, 0.36, 0.08], 0.55 * k);
      if (!d.calm && Math.random() < dt * 9 * k) d.spray(MID - 40 + Math.random() * 96, 660, 6, 2, "vonk", 130);
    }
    if (r.times > 1 && !d.calm && Math.random() < dt * 5) d.spray(295, 366, 74, 5, "vonk", 210);
    if (!d.calm && Math.random() < dt * (open ? 4 : 1)) d.spray(99, 253, 124, 1, "vonk", 90);
  },
};
