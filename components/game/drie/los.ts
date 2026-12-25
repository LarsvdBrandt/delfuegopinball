// De onderdelen die bewegen, als kleine three.js-vormen.
import { BufferAttribute, BufferGeometry, Color } from "three";
import type { Flipper } from "../engine";

type V3 = [number, number, number];
/** Verzamelt driehoeken met een kleur per hoek. Ruimte: x rechts, y omhoog, z naar de speler. */
export class Bouw {
  private p: number[] = [];
  private n: number[] = [];
  private c: number[] = [];
  private u: number[] = [];
  /** Vlak met hoeken tegen de klok in. */
  vlak(q: V3[], kleur: string, uv?: [number, number][]) {
    const k = new Color(kleur), [a, b, c] = q, e = b.map((v, i) => v - a[i]), f = c.map((v, i) => v - a[i]);
    const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n) || 1;
    for (let i = 1; i < q.length - 1; i++) for (const j of [0, i, i + 1]) {
      this.p.push(...q[j]); this.n.push(...n.map((v) => v / l)); this.c.push(k.r, k.g, k.b); this.u.push(...(uv?.[j] ?? [-1, -1]));
    }
    return this;
  }
  blok(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, kleur: string, voor?: [number, number, number, number]) {
    this.vlak([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], kleur, voor && [[voor[0], voor[1]], [voor[2], voor[1]], [voor[2], voor[3]], [voor[0], voor[3]]]);
    this.vlak([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], kleur);
    this.vlak([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], kleur);
    this.vlak([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], kleur);
    return this.vlak([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], kleur);
  }
  /** Ring van een platte vorm (x, z) tussen twee hoogtes, eventueel met een andere vorm bovenaan. */
  rand(onder: [number, number][], boven: [number, number][], y0: number, y1: number, kleur: string) {
    onder.forEach(([x, z], i) => { const k = (i + 1) % onder.length, [a, b] = onder[k], [c, d] = boven[k], [e, f] = boven[i]; this.vlak([[x, y0, z], [a, y0, b], [c, y1, d], [e, y1, f]], kleur); });
    return this;
  }
  klaar() {
    const g = new BufferGeometry(), zet = (naam: string, l: number[], n: number) => g.setAttribute(naam, new BufferAttribute(new Float32Array(l), n));
    zet("position", this.p, 3); zet("normal", this.n, 3); zet("color", this.c, 3); zet("uv", this.u, 2);
    return g;
  }
}

/** Druppelvorm van een flipper, tegen de klok in van boven gezien (x rechts, z naar de speler). */
const druppel = (r0: number, r1: number, l: number): [number, number][] => {
  const uit: [number, number][] = [];
  for (let i = 0; i <= 10; i++) { const a = Math.PI / 2 - (i / 10) * Math.PI; uit.push([l + r1 * Math.cos(a), r1 * Math.sin(a)]); }
  for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 - (i / 12) * Math.PI; uit.push([r0 * Math.cos(a), r0 * Math.sin(a)]); }
  return uit;
};
export function flipperVorm(f: Flipper, k: { body: string; side: string; band: string; dot: string }) {
  const b = new Bouw(), v = (d: number) => { const p = druppel(f.r0 - d, f.r1 - d, f.length); return f.side < 0 ? p.map(([x, z]) => [-x, z] as [number, number]).reverse() : p; };
  const dik = v(0), smal = v(1.8), top = v(3.4), hoog = 23;
  b.rand(smal, smal, 3, 6, k.side).rand(smal, dik, 6, 7, k.band).rand(dik, dik, 7, 17, k.band).rand(dik, smal, 17, 18.5, k.band).rand(smal, smal, 18.5, hoog - 1.4, k.side).rand(smal, top, hoog - 1.4, hoog, k.side);
  b.vlak(top.map(([x, z]) => [x, hoog, z]), k.body);
  const rond = (r: number, y: number, kleur: string) => { const p = Array.from({ length: 16 }, (_, i) => { const a = (-i / 16) * Math.PI * 2; return [r * Math.cos(a), r * Math.sin(a)] as [number, number]; }); b.rand(p, p, hoog, y, kleur).vlak(p.map(([x, z]) => [x, y, z]), kleur); };
  rond(5.4, hoog + 1.2, k.side);
  rond(2.6, hoog + 2, k.dot);
  return b.klaar();
}
export const doelVorm = (breed: number, hoog: number, kleur: { face: string; edge: string }, uv: [number, number, number, number]) =>
  new Bouw().blok(-breed / 2, 0, -1.6, breed / 2, hoog, 1.6, kleur.face, uv).blok(-breed / 2 - 0.4, hoog, -2, breed / 2 + 0.4, hoog + 1.2, 2, kleur.edge).klaar();
export const spinnerVorm = (breed: number, kleur: { face: string; edge: string }) =>
  new Bouw().blok(-breed / 2, -11, -0.8, breed / 2, 11, 0.8, kleur.face).blok(-breed / 2 + 3, -7, -1.1, breed / 2 - 3, 7, 1.1, kleur.edge).blok(-breed / 2 + 6, -4, -1.4, breed / 2 - 6, 4, 1.4, kleur.face).klaar();
export function plunjerVorm(kleur: string) {
  const b = new Bouw(), rond = (r: number) => Array.from({ length: 14 }, (_, i) => { const a = (-i / 14) * Math.PI * 2; return [r * Math.cos(a), r * Math.sin(a)] as [number, number]; });
  // Ligt plat: de as wijst naar de speler. Daarom y en z omgewisseld.
  const ring = (r0: number, r1: number, z0: number, z1: number, k: string) => { const p = rond(r0), q = rond(r1); p.forEach(([x, y], i) => { const j = (i + 1) % p.length; b.vlak([[x, 12 + y, z0], [p[j][0], 12 + p[j][1], z0], [q[j][0], 12 + q[j][1], z1], [q[i][0], 12 + q[i][1], z1]], k); }); };
  ring(0.1, 7, 0, 0.5, "#f2eee8"); ring(7, 7, 0.5, 5, kleur); ring(7, 3, 5, 6, "#cfcac4"); ring(3, 3, 6, 130, "#b9b4ae");
  for (let i = 0; i < 9; i++) ring(6.2, 6.2, 12 + i * 5.5, 14 + i * 5.5, "#8c8883");
  return b.klaar();
}
