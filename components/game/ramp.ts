import { seg } from "./build";
import type { RampSpec, Segment } from "./types";

/** Een helling, opgeknipt in stukjes van gelijke lengte. */
export type Track = {
  spec: RampSpec; n: number; ds: number; length: number;
  x: Float32Array; y: Float32Array; z: Float32Array;
  /** Richting, bocht en stijging per stukje. */
  tx: Float32Array; ty: Float32Array; bend: Float32Array; climb: Float32Array;
};

export const BALL_R = 12;
/** Vanaf deze hoogte past er een bal onderdoor. */
export const CLEAR = 30;

export function buildTrack(spec: RampSpec): Track {
  const p = spec.path, raw: [number, number, number][] = [];
  const at = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < 24; k++) {
      const t = k / 24;
      raw.push([0, 1, 2].map((j) =>
        0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)) as [number, number, number]);
    }
  }
  raw.push([...p[p.length - 1]] as [number, number, number]);
  let length = 0;
  const along = raw.map((q, i) => (i ? (length += Math.hypot(q[0] - raw[i - 1][0], q[1] - raw[i - 1][1])) : 0));
  const n = Math.ceil(length / 5), ds = length / n;
  const make = () => new Float32Array(n + 1);
  const t: Track = { spec, n, ds, length, x: make(), y: make(), z: make(), tx: make(), ty: make(), bend: make(), climb: make() };
  for (let i = 0, k = 0; i <= n; i++) {
    const s = i * ds;
    while (k < raw.length - 2 && along[k + 1] < s) k++;
    const f = Math.min(1, (s - along[k]) / (along[k + 1] - along[k] || 1));
    const mix = (j: number) => raw[k][j] + (raw[k + 1][j] - raw[k][j]) * f;
    t.x[i] = mix(0); t.y[i] = mix(1); t.z[i] = mix(2);
  }
  for (let i = 0; i <= n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n, i + 1);
    const dx = t.x[b] - t.x[a], dy = t.y[b] - t.y[a], d = Math.hypot(dx, dy);
    t.tx[i] = dx / d; t.ty[i] = dy / d; t.climb[i] = (t.z[b] - t.z[a]) / d;
  }
  for (let i = 0; i <= n; i++) {
    const a = Math.max(0, i - 2), b = Math.min(n, i + 2);
    let turn = Math.atan2(t.ty[b], t.tx[b]) - Math.atan2(t.ty[a], t.tx[a]);
    if (turn > Math.PI) turn -= 2 * Math.PI;
    if (turn < -Math.PI) turn += 2 * Math.PI;
    t.bend[i] = turn / ((b - a) * ds);
  }
  return t;
}

/** Het begin van een helling ligt laag: daar botst een bal op het speelveld tegen de zijkant. */
export function rampSides(t: Track): Segment[] {
  const layer = t.spec.inLayer ?? 0, h = t.spec.half + 2;
  let end = 1;
  while (end < t.n && t.z[end] - t.z[0] < CLEAR) end++;
  const side = (i: number, k: number): [number, number] => [t.x[i] - t.ty[i] * h * k, t.y[i] + t.tx[i] * h * k];
  const out: Segment[] = [];
  const step = Math.max(2, Math.round(end / 6));
  for (const k of [-1, 1])
    for (let i = 0; i < end; i += step)
      out.push(seg(...side(i, k), ...side(Math.min(end, i + step), k), "wall", { layer, hidden: true }));
  // Achterkant als puntdak, zodat een bal van boven eraf rolt.
  const tip: [number, number] = [t.x[end] + t.tx[end] * h * 0.75, t.y[end] + t.ty[end] * h * 0.75];
  out.push(seg(...side(end, -1), ...tip, "wall", { layer, hidden: true }), seg(...tip, ...side(end, 1), "wall", { layer, hidden: true }));
  return out;
}
