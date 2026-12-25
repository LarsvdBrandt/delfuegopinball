import type { Kast3D } from "../../drie/beeld";
import { FACE, layout } from "./layout";
import type { VuurvreterRules } from "./rules";

const FAKKELS = layout.lamps.filter((l) => l.id.startsWith("fakkel-"));

export const kast: Kast3D = {
  // De twee koperen fakkels bovenin
  vuur: [{ x: 62, y: 60, z: 80, b: 30, h: 46 }, { x: 546, y: 60, z: 80, b: 30, h: 46 }],
  elkBeeld(d, g, dt) {
    const r = g.rules as VuurvreterRules;
    d.zaal = r.breath ? [0.7, 0.6, 0.52] : r.count === 5 ? [0.82, 0.76, 0.7] : [0.96, 0.96, 0.96];
    if (g.tilted) return;
    FAKKELS.forEach((l, i) => {
      if (!r.torches[i]) return;
      d.vuur(l.x, l.y + 6, 1, 27, 42, 1, [1, 0.95, 0.9], i * 2);
      d.licht(l.x, l.y, 62, [1, 0.45, 0.12], 0.4);
    });
    // Bij een voltreffer spuwt hij vuur
    if (!r.breath) return;
    const k = Math.min(1, r.breath * 2), x = FACE.x, y = FACE.y + 40;
    d.vuur(x, y, 6, 92 * k, 190 * k, 1, [1, 0.94, 0.86], 0);
    d.vuur(x - 16, y + 2, 6, 58 * k, 120 * k, 1, [1, 0.94, 0.86], 3);
    d.vuur(x + 16, y + 2, 6, 58 * k, 128 * k, 1, [1, 0.94, 0.86], 6);
    d.licht(x, y - 40, 240, [1, 0.45, 0.12], 0.7 * k);
    if (!d.calm && Math.random() < dt * 30) d.spray(x, y - 30, 40, 1, "vonk", 260);
  },
};
