import type { Kind, Point, Segment } from "./types";

type Extra = Partial<Omit<Segment, "ax" | "ay" | "bx" | "by">>;
const RADIUS: Record<Kind, number> = { wall: 3, rubber: 4, sling: 4, gate: 2, target: 5 };

export const seg = (ax: number, ay: number, bx: number, by: number, kind: Kind = "wall", extra: Extra = {}): Segment =>
  ({ ax, ay, bx, by, r: RADIUS[kind], kind, ...extra });

/** Een doorlopende lijn door alle punten. */
export const line = (points: readonly Point[], kind: Kind = "wall", extra: Extra = {}): Segment[] =>
  points.slice(1).map((p, i) => seg(points[i][0], points[i][1], p[0], p[1], kind, extra));

/** Boog in graden. 0 is rechts, 90 is onder, zoals op het scherm. */
export function arc(cx: number, cy: number, rx: number, ry: number, from: number, to: number, kind: Kind = "wall", extra: Extra = {}) {
  const n = Math.max(3, Math.ceil((Math.abs(to - from) * Math.max(rx, ry)) / 57.3 / 7));
  return line(Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] as const;
  }), kind, extra);
}

/** Spiegelt lijnen rond x = mid. */
export const mirror = (list: Segment[], mid: number, rename: (id: string) => string = (s) => s): Segment[] =>
  list.map((s) => ({
    ...s, ax: 2 * mid - s.bx, ay: s.by, bx: 2 * mid - s.ax, by: s.ay,
    ...(s.id ? { id: rename(s.id) } : {}), ...(s.pass ? { pass: [-s.pass[0], s.pass[1]] as const } : {}),
  }));

/** Een rij doelen naast elkaar van a naar b. */
export function bank(ids: string[], a: Point, b: Point, drop: boolean, gap = 5, extra: Extra = {}): Segment[] {
  const n = ids.length, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), g = (gap + 10) / 2 / len;
  return ids.map((id, i) => {
    const p = i / n + g, q = (i + 1) / n - g;
    return seg(a[0] + dx * p, a[1] + dy * p, a[0] + dx * q, a[1] + dy * q, "target", { id, drop, ...extra });
  });
}
