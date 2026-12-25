// Een uitgesneden figuur die over de tafel beweegt, naast het vaste beeld: gekleurde vlakken met een donkere rand, als een houten schietbord.
import type { Mesh } from "three";
import type { Drie } from "../../drie/beeld";

type Punt = readonly [x: number, y: number];
/** Bolle vorm in x en hoogte. Vormen met dezelfde `laag` delen een rand; een hogere laag ligt ervoor. */
export type Vlak = { p: readonly Punt[]; kleur: string; laag?: number; rand?: number };

/** Zelfde vorm, rondom `d` dikker. Eerst tegen de klok in gezet, zodat hij altijd naar buiten groeit. */
const draai = (p: readonly Punt[]) => (p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0) < 0 ? [...p].reverse() : [...p]);
const dikker = (p: readonly Punt[], d: number): Punt[] => p.map(([x, y], i) => {
  const [a, b] = p[(i + p.length - 1) % p.length], [c, e] = p[(i + 1) % p.length], n = (x0: number, y0: number, x1: number, y1: number) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1; return [(y1 - y0) / l, (x0 - x1) / l]; };
  const [px, py] = n(a, b, x, y), [qx, qy] = n(x, y, c, e), l = Math.max(0.35, 1 + px * qx + py * qy);
  return [x + ((px + qx) / l) * d, y + ((py + qy) / l) * d];
});
export const rond = (x: number, y: number, a: number, b: number, hoek = 0, n = 18): Punt[] => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2, u = a * Math.cos(t), v = b * Math.sin(t); return [x + u * Math.cos(hoek) - v * Math.sin(hoek), y + u * Math.sin(hoek) + v * Math.cos(hoek)]; });
/** Een balk van a naar b, aan het begin en eind zo dik. */
export const balk = ([ax, ay]: Punt, [bx, by]: Punt, d0: number, d1 = d0): Punt[] => { const l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l, ny = (bx - ax) / l; return [[ax + nx * d0, ay + ny * d0], [ax - nx * d0, ay - ny * d0], [bx - nx * d1, by - ny * d1], [bx + nx * d1, by + ny * d1]]; };

/** Zet de figuur in het beeld van de kast. Hij gebruikt de verf van de flippers, dus licht en schaduw kloppen vanzelf. */
export async function figuur(d: Drie, vlakken: readonly Vlak[], inkt: string): Promise<Mesh> {
  const { Bouw } = await import("../../drie/los"), b = new Bouw();
  for (const { p, kleur, laag = 0, rand = 1.6 } of vlakken) {
    const q = draai(p), z = laag * 0.8;
    if (rand) b.vlak(dikker(q, rand).map(([x, y]) => [x, y, z]), inkt);
    b.vlak(q.map(([x, y]) => [x, y, z + 0.4]), kleur);
  }
  const mesh = d["flippers"][0].clone();
  mesh.geometry = b.klaar();
  mesh.visible = false;
  d["scene"].add(mesh);
  return mesh;
}
/** De doelen onder de figuur hoeven niet meer in beeld. */
export const verberg = (d: Drie, ids: readonly string[]) => d["doelen"].forEach((x) => { if (ids.includes(d["g"].walls[x.index].id ?? "")) x.mesh.scale.setScalar(0.001); });
