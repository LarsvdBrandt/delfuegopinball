// Tekengereedschap dat alle kasten delen. Alles is zelf getekend, er zijn geen plaatjes nodig.
import type { Track } from "./ramp";
import type { Lamp, Segment } from "./types";

export type Ctx = CanvasRenderingContext2D;
export const C = {
  roet: "#070403", kool: "#150b08", sintel: "#24120c", rand: "#43210f", as: "#b3a49c", chroom: "#f7f3ee", staal: "#8b8a88",
  vlam: "#ff6a00", goud: "#ffb81c", gloed: "#e11d0c", bloed: "#6d0a0a", water: "#2ea8ff", diep: "#0b4f8a", kaart: "#f2e4c4",
};
/** Hoeveel hoger iets op het scherm komt per eenheid hoogte. */
export const LIFT = 0.38;

export type Look = {
  /** Donker, midden, licht. */
  rail: [string, string, string];
  rubber: [string, string, string];
  target: { face: string; edge: string; ink: string };
  flipper: { body: string; side: string; band: string; dot: string };
  /** Kleur van het plastic van de hellingen, als "r,g,b". */
  ramp: string;
  decal?: string;
  popup: string;
  sparks: string[];
};

export const canvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
};

let family = "sans-serif";
export const readFont = () => { family = getComputedStyle(document.body).fontFamily; };
export function text(ctx: Ctx, value: string, x: number, y: number, size: number, fill: string, o: { stretch?: CanvasFontStretch; italic?: boolean; align?: CanvasTextAlign; angle?: number; line?: string; width?: number; spacing?: number } = {}) {
  ctx.save();
  ctx.translate(x, y);
  if (o.angle) ctx.rotate(o.angle);
  ctx.font = `${o.italic === false ? "" : "italic "}800 ${size}px ${family}`;
  ctx.fontStretch = o.stretch ?? "condensed";
  if (o.spacing) ctx.letterSpacing = `${o.spacing}px`;
  ctx.textAlign = o.align ?? "center";
  ctx.textBaseline = "middle";
  if (o.line) {
    ctx.strokeStyle = o.line;
    ctx.lineWidth = o.width ?? size * 0.22;
    ctx.lineJoin = "round";
    ctx.strokeText(value, 0, 0);
  }
  ctx.fillStyle = fill;
  ctx.fillText(value, 0, 0);
  ctx.restore();
}

export const disc = (ctx: Ctx, x: number, y: number, r: number, fill: string | CanvasGradient) => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fill();
};
export const poly = (ctx: Ctx, points: readonly (readonly [number, number])[], close = true) => {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (close) ctx.closePath();
};

// ---------- Vuur en water ----------

/** Een vlamtong in de stijl van het logo: een S-bocht met een omgekrulde punt en een zijtong. `bend` is de kant waarheen hij krult. */
export function tongue(ctx: Ctx, x: number, y: number, w: number, h: number, bend: number) {
  const m = bend < 0 ? -1 : 1, k = Math.min(1.4, Math.abs(bend) * 2.4);
  const p = (px: number, py: number) => [x + m * w * (px + k * 0.34 * py * py), y - h * py] as const;
  const curve = (a: readonly [number, number], b: readonly [number, number], c: readonly [number, number]) => ctx.bezierCurveTo(...a, ...b, ...c);
  ctx.beginPath();
  ctx.moveTo(...p(-0.5, 0));
  curve(p(-0.74, 0.2), p(-0.3, 0.36), p(-0.36, 0.56));
  curve(p(-0.4, 0.74), p(-0.2, 0.9), p(0.1, 1));
  curve(p(-0.06, 0.84), p(0.06, 0.72), p(0.2, 0.6));
  curve(p(0.28, 0.53), p(0.3, 0.46), p(0.27, 0.38));
  curve(p(0.42, 0.44), p(0.52, 0.54), p(0.5, 0.68)); // zijtong
  curve(p(0.72, 0.5), p(0.72, 0.22), p(0.5, 0));
  ctx.closePath();
}

/** Een grote getekende vlam met lichte kern, voor op het speelveld en de zijkanten. */
export function bigFlame(ctx: Ctx, x: number, y: number, w: number, h: number, bend: number, colors: string[], line = 4) {
  colors.forEach((c, i) => {
    const q = 1 - i * 0.27;
    tongue(ctx, x + bend * w * 0.1 * i, y, w * q, h * (1 - i * 0.24), bend);
    if (!i && line) { ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(12,4,2,.9)"; ctx.lineWidth = line * 2; ctx.stroke(); }
    ctx.fillStyle = c;
    ctx.fill();
  });
}

export const FIRE = ["#7c0d08", C.gloed, C.vlam, C.goud], BLUE = ["#07335c", "#0b66b4", C.water, "#bfe6ff"];

/** Een vuur van losse tongen in vier lagen. */
export function blaze(ctx: Ctx, x: number, y: number, w: number, h: number, t: number, colors = FIRE, outline = true) {
  const parts = [[-0.34, 0.62, 0.4], [0.34, 0.66, 0.42], [0.02, 1, 0.56], [-0.16, 0.5, 0.3], [0.2, 0.46, 0.3]];
  colors.forEach((color, layer) => {
    const k = 1 - layer * 0.21;
    ctx.fillStyle = color;
    parts.forEach(([px, ph, pw], i) => {
      const wave = Math.sin(t * 6.283 + i * 2.2), sway = Math.cos(t * 6.283 + i * 1.7);
      tongue(ctx, x + px * w * (0.86 + layer * 0.02), y, w * pw * k, h * ph * (k - layer * 0.02) * (0.9 + 0.12 * wave), 0.3 * sway + (px > 0 ? -0.22 : 0.22));
      if (!layer && outline) { ctx.strokeStyle = "rgba(10,3,2,.85)"; ctx.lineWidth = Math.max(1.5, w * 0.07); ctx.lineJoin = "round"; ctx.stroke(); }
      ctx.fill();
    });
  });
}

export function dropShape(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.5);
  ctx.bezierCurveTo(x + r * 0.35, y - r * 0.75, x + r, y - r * 0.3, x + r, y + r * 0.2);
  ctx.arc(x, y + r * 0.2, r, 0, Math.PI);
  ctx.bezierCurveTo(x - r, y - r * 0.3, x - r * 0.35, y - r * 0.75, x, y - r * 1.5);
  ctx.closePath();
}

// ---------- Lampen ----------

function lampPath(ctx: Ctx, l: Lamp, grow = 0) {
  const s = l.size + grow;
  ctx.beginPath();
  switch (l.shape) {
    case "pijl":
      poly(ctx, [[0, -s * 1.25], [s, s * 0.05], [s * 0.42, s * 0.05], [s * 0.42, s * 1.1], [-s * 0.42, s * 1.1], [-s * 0.42, s * 0.05], [-s, s * 0.05]]);
      break;
    case "driehoek": poly(ctx, [[0, -s * 1.1], [s, s * 0.75], [-s, s * 0.75]]); break;
    case "vlam": dropShape(ctx, 0, 0, s); break;
    case "balk": ctx.roundRect(-s, -s * 0.42, s * 2, s * 0.84, s * 0.3); break;
    case "ruit": poly(ctx, [[0, -s * 1.15], [s * 0.85, 0], [0, s * 1.15], [-s * 0.85, 0]]); break;
    case "ster":
      poly(ctx, Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? s * 0.5 : s * 1.1;
        return [Math.cos(a) * r, Math.sin(a) * r] as const;
      }));
      break;
    default: ctx.arc(0, 0, s, 0, 7);
  }
}

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, k: number) => {
  const p = hex(a), q = hex(b);
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * k)).join(",")})`;
};
export const alpha = (c: string, a: number) => `rgba(${hex(c).join(",")},${a})`;

/** Een plastic lampje in het speelveld, uit of aan. */
export function insert(ctx: Ctx, l: Lamp, lit: boolean, icon?: string) {
  const color = l.color ?? C.vlam;
  ctx.save();
  ctx.translate(l.x, l.y);
  if (l.angle) ctx.rotate(l.angle);
  if (lit) {
    const halo = ctx.createRadialGradient(0, 0, l.size * 0.7, 0, 0, l.size * 2.1);
    halo.addColorStop(0, alpha(color, 0.5));
    halo.addColorStop(1, alpha(color, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, l.size * 2.1, 0, 7);
    ctx.fill();
  }
  lampPath(ctx, l, 2.2);
  ctx.fillStyle = lit ? "#1a0a05" : "#0b0504";
  ctx.fill();
  lampPath(ctx, l);
  const g = ctx.createRadialGradient(0, -l.size * 0.15, 0, 0, 0, l.size * 1.25);
  if (lit) {
    g.addColorStop(0, mix(color, "#ffffff", 0.78));
    g.addColorStop(0.55, mix(color, "#ffffff", 0.18));
    g.addColorStop(1, color);
  } else {
    g.addColorStop(0, mix(color, "#1a0c08", 0.62));
    g.addColorStop(1, mix(color, "#0c0504", 0.74));
  }
  ctx.fillStyle = g;
  ctx.fill();
  if (!lit) { // randje licht van bovenaf
    ctx.strokeStyle = alpha(color, 0.45);
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  const ink = lit ? (l.ink ?? "#220a02") : mix(color, "#0c0504", 0.25);
  if (l.angle) ctx.rotate(-l.angle);
  if (icon) {
    ctx.save();
    const k = (l.size * 1.3) / 24;
    ctx.scale(k, k);
    ctx.translate(-12, -12);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke(new Path2D(icon));
    ctx.restore();
  } else if (l.label) text(ctx, l.label, 0, l.size * 0.06, l.fontSize ?? l.size * 1.25, ink, { italic: false });
  ctx.restore();
}

// ---------- Rails, rubbers en palen ----------

type Chain = { points: [number, number][]; kind: Segment["kind"]; r: number };
/** Plakt losse stukken die op elkaar aansluiten tot een lijn, zodat de hoeken kloppen. */
export function chains(walls: Segment[]): Chain[] {
  const out: Chain[] = [];
  for (const s of walls) {
    const last = out[out.length - 1], end = last?.points[last.points.length - 1];
    if (last && last.kind === s.kind && end && Math.hypot(end[0] - s.ax, end[1] - s.ay) < 0.6) last.points.push([s.bx, s.by]);
    else out.push({ points: [[s.ax, s.ay], [s.bx, s.by]], kind: s.kind, r: s.r });
  }
  return out;
}

const strokeAt = (ctx: Ctx, c: Chain, dx: number, dy: number, color: string, width: number) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  c.points.forEach(([x, y], i) => (i ? ctx.lineTo(x + dx, y + dy) : ctx.moveTo(x + dx, y + dy)));
  ctx.stroke();
};

/** Een opstaande rand: schaduw, zijkant en glimmende bovenkant. */
export function rail(ctx: Ctx, c: Chain, [dark, mid, light]: [string, string, string], height = 8) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  strokeAt(ctx, c, 4, 6, "rgba(0,0,0,.42)", c.r * 2 + 3);
  for (let h = 0; h < height; h++) strokeAt(ctx, c, 0, -h, dark, c.r * 2);
  strokeAt(ctx, c, 0, -height, mid, c.r * 2);
  strokeAt(ctx, c, -0.6, -height - 0.8, light, Math.max(1.2, c.r * 0.75));
}

export function post(ctx: Ctx, x: number, y: number, r: number, [dark, mid, light]: [string, string, string], height = 9) {
  disc(ctx, x + 4, y + 6, r + 1, "rgba(0,0,0,.4)");
  for (let h = 0; h < height; h++) disc(ctx, x, y - h, r, dark);
  disc(ctx, x, y - height, r, mid);
  disc(ctx, x - r * 0.25, y - height - r * 0.3, r * 0.42, light);
}

/** Schroef of klinknagel. */
export function screw(ctx: Ctx, x: number, y: number, r = 3.4) {
  disc(ctx, x + 0.8, y + 1.2, r, "rgba(0,0,0,.5)");
  disc(ctx, x, y, r, "#a9a6a2");
  disc(ctx, x - r * 0.25, y - r * 0.3, r * 0.55, "#eeebe6");
  ctx.strokeStyle = "#4a4745";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.6, y + r * 0.5);
  ctx.lineTo(x + r * 0.6, y - r * 0.5);
  ctx.stroke();
}

/** De put van een gat, met metalen rand. */
export function pit(ctx: Ctx, x: number, y: number, r: number) {
  disc(ctx, x, y, r + 5, "rgba(0,0,0,.55)");
  const ring = ctx.createLinearGradient(x, y - r, x, y + r);
  ring.addColorStop(0, "#5b5754");
  ring.addColorStop(1, "#dedad5");
  disc(ctx, x, y, r + 3, ring);
  const deep = ctx.createRadialGradient(x, y + r * 0.35, 1, x, y, r);
  deep.addColorStop(0, "#000");
  deep.addColorStop(0.7, "#0a0503");
  deep.addColorStop(1, "#2c1a12");
  disc(ctx, x, y, r, deep);
}

// ---------- Hellingen ----------

type Side = [number, number];
/** Punt op of naast de baan, op het scherm. `up` is extra hoogte boven de bodem. */
const at = (t: Track, i: number, off: number, up = 0): Side => [t.x[i] - t.ty[i] * off, t.y[i] + t.tx[i] * off - (t.z[i] + up) * LIFT];
const strip = (t: Track, a: number, b: number, off: number, up: number) => {
  const out: Side[] = [];
  for (let i = a; i <= b; i++) out.push(at(t, i, off, up));
  return out;
};
const path = (ctx: Ctx, points: Side[]) => {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
};

export function rampShadow(ctx: Ctx, t: Track) {
  const wire = Math.round(t.n * (t.spec.wireFrom ?? 1));
  const p = (i: number, off: number): Side => [t.x[i] - t.ty[i] * off + t.z[i] * 0.2, t.y[i] + t.tx[i] * off + t.z[i] * 0.26];
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,.34)";
  const h = t.spec.half, pts: Side[] = [];
  for (let i = 0; i <= wire; i++) pts.push(p(i, h));
  for (let i = wire; i >= 0; i--) pts.push(p(i, -h));
  poly(ctx, pts);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.3)";
  ctx.lineWidth = 3;
  for (const off of [-12, -5, 5, 12]) {
    path(ctx, Array.from({ length: t.n - wire + 1 }, (_, k) => p(wire + k, off)));
    ctx.stroke();
  }
  ctx.restore();
}

/** Tekent een stuk helling. `front` is alleen de kant die voor de bal langs loopt. */
export function rampPiece(ctx: Ctx, t: Track, from: number, to: number, look: Look, front: boolean) {
  const wire = Math.round(t.n * (t.spec.wireFrom ?? 1)), h = t.spec.half, wall = 26;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (from < wire) {
    const a = from, b = Math.min(to, wire), left = strip(t, a, b, h, 0), right = strip(t, a, b, -h, 0);
    if (!front) {
      poly(ctx, [...left, ...right.slice().reverse()]);
      ctx.fillStyle = `rgba(${look.ramp},.2)`;
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.05)";
      ctx.fill();
      // Pijlen op het plastic
      ctx.fillStyle = look.decal ?? "rgba(255,255,255,.5)";
      for (let i = Math.max(a, 7); i < b - 4; i += 11) {
        const [tipX, tipY] = at(t, Math.min(b, i + 4), 0), l = at(t, i, h * 0.5), r = at(t, i, -h * 0.5), m = at(t, Math.min(b, i + 2), 0), l2 = at(t, Math.max(a, i - 2), h * 0.5), r2 = at(t, Math.max(a, i - 2), -h * 0.5);
        poly(ctx, [l2, l, [tipX, tipY], r, r2, m]);
        ctx.fill();
      }
      if (a === 0) { // metalen klep aan de voet
        const g = ctx.createLinearGradient(t.x[0] - h, 0, t.x[0] + h, 0);
        g.addColorStop(0, "#77736f"); g.addColorStop(0.3, "#f3f0ec"); g.addColorStop(0.6, "#a5a19d"); g.addColorStop(1, "#5d5956");
        ctx.fillStyle = g;
        poly(ctx, [at(t, 0, h), at(t, 3, h), at(t, 3, -h), at(t, 0, -h)]);
        ctx.fill();
        for (const off of [-h + 6, 0, h - 6]) screw(ctx, ...at(t, 2, off), 2.4);
      }
    }
    for (const side of [1, -1]) {
      const near = t.tx[Math.round((a + b) / 2)] * side > 0 || Math.abs(t.tx[Math.round((a + b) / 2)]) < 0.35;
      if (front !== near) continue;
      const low = side > 0 ? left : right, high = strip(t, a, b, h * side, wall);
      poly(ctx, [...low, ...high.slice().reverse()]);
      ctx.fillStyle = `rgba(${look.ramp},.22)`;
      ctx.fill();
      path(ctx, low);
      ctx.strokeStyle = `rgba(${look.ramp},.55)`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      path(ctx, high);
      ctx.strokeStyle = "rgba(20,30,40,.55)";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.88)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  if (to > wire) {
    const a = Math.max(from, wire), rails: [number, number][] = front ? [] : [[-5, 0], [5, 0]];
    for (const side of [1, -1]) {
      const near = t.tx[Math.round((a + to) / 2)] * side > 0;
      if (front === near) rails.push([13 * side, 15]);
    }
    const chrome = (points: Side[], w: number) => {
      path(ctx, points);
      ctx.strokeStyle = "#2b2826";
      ctx.lineWidth = w + 1.8;
      ctx.stroke();
      ctx.strokeStyle = "#b9b5b0";
      ctx.lineWidth = w;
      ctx.stroke();
      ctx.save();
      ctx.translate(-0.4, -0.7);
      path(ctx, points);
      ctx.strokeStyle = "#fffdf9";
      ctx.lineWidth = w * 0.4;
      ctx.stroke();
      ctx.restore();
    };
    if (!front) for (let i = a + 3; i <= to; i += 7) {
      const l = at(t, i, 13, 15), r = at(t, i, -13, 15), lb = at(t, i, 8, -4), rb = at(t, i, -8, -4);
      ctx.beginPath();
      ctx.moveTo(...l);
      ctx.bezierCurveTo(...lb, ...rb, ...r);
      ctx.strokeStyle = "#2b2826";
      ctx.lineWidth = 3.4;
      ctx.stroke();
      ctx.strokeStyle = "#9a9692";
      ctx.lineWidth = 1.7;
      ctx.stroke();
    }
    for (const [off, up] of rails) chrome(strip(t, a, to, off, up), 2.2);
  }
}
