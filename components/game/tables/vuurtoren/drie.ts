import type { Drie, Kast3D } from "../../drie/beeld";
import { whirlImage } from "./art";
import { ARROWS, H, KOLK, SHOTS, TOWER, W } from "./layout";
import type { VuurtorenRules } from "./rules";

let bij: Drie | null = null, draai: (hoek: number) => void = () => {}, hoek = 0;
const LAMP = { x: TOWER.x, y: TOWER.y - 2, z: 178 };

export const kast: Kast3D = {
  elkBeeld(d, g, dt) {
    const r = g.rules as VuurtorenRules, storm = r.multi === "storm" || r.multi === "springtij";
    if (bij !== d) { bij = d; draai = d.schijf(whirlImage(), KOLK.x, KOLK.y, KOLK.r + 6); }
    if (!d.calm) hoek += dt * (r.multi ? 5 : 1.6 + r.force * 0.16);
    draai(hoek);
    d.flakker = false;
    d.gloed = g.tilted ? 0 : 1;
    d.zaal = storm ? [0.42, 0.5, 0.68] : r.multi ? [0.6, 0.66, 0.78] : [0.84, 0.84, 0.88];
    if (g.tilted) return d.straal(LAMP.x, LAMP.y, LAMP.z, LAMP.x, H, 1, [0, 0, 0], 0);
    // De bundel draait langs de zes schoten
    const i = Math.max(0, Math.min(4, Math.floor(r.sweep))), k = r.sweep - i, a = ARROWS[SHOTS[i]], b = ARROWS[SHOTS[i + 1]];
    const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k, breed = r.wide > 0 ? 116 : 46, sterk = r.multi ? 0.75 : 1;
    d.straal(LAMP.x, LAMP.y, LAMP.z, LAMP.x + (x - LAMP.x) * 1.22, LAMP.y + (y - LAMP.y) * 1.22, breed, [1, 0.84, 0.5], 0.46 * sterk);
    d.licht(x, y + 10, breed * 1.7, [1, 0.84, 0.52], 0.85 * sterk);
    // Regen en bliksem
    if (!storm || d.calm) return;
    for (let n = Math.random() * dt * 420; n > 0; n--) d.regen(Math.random() * W, Math.random() * H);
    if (Math.random() < dt * 0.35) d.bliksem();
  },
};
