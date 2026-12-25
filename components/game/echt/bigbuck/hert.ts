// Het hert van de kast: loopt over de tafel van plek naar plek en klapt om als het geraakt is.
import type { Kast3D } from "../../drie/beeld";
import type { EchteRegels } from "../tafel";
import { balk, figuur, rond, verberg, type Vlak } from "./beweeg";
import type { Staat } from "./tafel";

const VACHT = "#b4713a", LICHT = "#efcf9f", GEWEI = "#f0d9ac", INKT = "#231a12", GRAS = "#4f8a3f";
/** Van opzij, kijkt naar rechts. Ongeveer 64 breed en 74 hoog, de voeten op 0. */
const HERT: Vlak[] = [
  { p: balk([-15, 24], [-17, 3], 3, 2.2), kleur: "#8f5628" }, { p: balk([11, 24], [15, 3], 3, 2.2), kleur: "#8f5628" },
  { p: balk([-20, 24], [-23, 3], 4.2, 2.4), kleur: VACHT, laag: 1 }, { p: balk([15, 24], [12, 3], 3.6, 2.4), kleur: VACHT, laag: 1 },
  { p: rond(-28, 35, 3.4, 6, -0.5), kleur: LICHT, laag: 1 },
  { p: [[-26, 34], [-23, 25], [-10, 21], [10, 21], [20, 27], [22, 37], [14, 41], [-18, 42]], kleur: VACHT, laag: 2 },
  { p: [[8, 38], [20, 28], [32, 50], [23, 55]], kleur: VACHT, laag: 2 },
  { p: [[-14, 24], [-8, 22], [10, 22], [15, 26], [0, 28]], kleur: LICHT, laag: 3, rand: 0 }, { p: [[14, 31], [20, 29], [28, 44], [25, 47]], kleur: LICHT, laag: 3, rand: 0 },
  ...([[[26, 56], [17, 66]], [[17, 66], [18, 79]], [[21, 61], [10, 68]], [[17.5, 70], [9, 78]], [[29, 57], [37, 66]], [[37, 66], [36, 79]], [[33, 61], [44, 66]], [[37, 70], [45, 77]]] as const).map(([a, b]): Vlak => ({ p: balk(a, b, 1.7, 1.2), kleur: GEWEI, laag: 1 })),
  { p: rond(20, 54, 6, 2.8, 0.35), kleur: VACHT, laag: 3 },
  { p: [[21, 49], [27, 46], [42, 44], [45, 48], [43, 51], [32, 58], [24, 57]], kleur: VACHT, laag: 4 },
  { p: [[37, 45.4], [42, 44.6], [44, 48], [42.6, 50.6], [38, 50]], kleur: LICHT, laag: 5, rand: 0 }, { p: rond(43.4, 49, 2, 1.8), kleur: INKT, laag: 6, rand: 0 }, { p: rond(31, 52.6, 1.6, 1.9), kleur: INKT, laag: 6, rand: 0 },
  { p: [[-28, 0], [-24, 9], [-17, 3], [-10, 10], [-3, 3], [4, 9], [10, 3], [17, 10], [23, 3], [28, 8], [30, 0]].filter((_, i) => i % 2 === 0) as [number, number][], kleur: GRAS, laag: 7 },
  ...[-22, -9, 5, 18].map((x): Vlak => ({ p: [[x - 7, 1], [x + 7, 1], [x + 1, 11]], kleur: GRAS, laag: 7 })),
];
const HELT = -0.62;

/** Waar het hert staat als het beeld begint, en hoe hard het loopt. */
export function hertBeeld(plekken: readonly (readonly [number, number])[], ids: readonly string[]): Kast3D {
  let voor: object | null = null, mesh: Awaited<ReturnType<typeof figuur>> | null = null, x = 0, y = 0, was = -1, om = 1, kant = 1;
  return {
    elkBeeld(d, g, dt) {
      if (voor !== d) { voor = d; mesh = null; was = -1; verberg(d, ids); void figuur(d, HERT, INKT).then((m) => { if (voor === d) mesh = m; }); }
      if (!mesh) return;
      const nu = (g.rules as EchteRegels<Staat>).staat.hert.plek, plek = plekken[nu];
      if (plek) {
        if (was < 0 || om > 0.9) { [x, y] = plek; om = was < 0 ? 0 : om; } // hij komt overeind op de nieuwe plek
        was = nu;
        const dx = plek[0] - x, dy = plek[1] - y, ver = Math.hypot(dx, dy), stap = Math.min(ver, 420 * dt);
        if (ver > 2) { x += (dx / ver) * stap; y += (dy / ver) * stap; if (Math.abs(dx) > 4) kant = Math.sign(dx); }
      }
      om += ((plek ? 0 : 1) - om) * Math.min(1, dt * 9);
      const loopt = plek && Math.hypot(plek[0] - x, plek[1] - y) > 3, wip = loopt && !d.calm ? Math.abs(Math.sin(d.time * 14)) * 5 : 0, maat = nu === 5 && !loopt ? 0.78 : 0.94;
      mesh.visible = om < 0.93;
      mesh.position.set(x, 1 + wip, y + 3);
      mesh.rotation.set(HELT - om * 0.9, 0, loopt && !d.calm ? Math.sin(d.time * 14) * 0.05 : 0);
      mesh.scale.set(kant * maat, maat * (1 - om * 0.35), maat);
    },
  };
}
