import type { Art } from "./art";
import { BALL_R, type Machine } from "./engine";
import { BLUE, C, canvas, chains, type Ctx, disc, insert, LIFT, pit, post, rail, rampPiece, rampShadow, readFont, text } from "./paint";
import type { Beeld, Punt } from "./toon";
import type { Ball, GameEvent, Lamp, Segment } from "./types";

type Particle = { x: number; y: number; vx: number; vy: number; life: number; full: number; size: number; kind: 0 | 1 | 2; color: string };
type Popup = { x: number; y: number; text: string; life: number };
type Sprite = { img: HTMLCanvasElement; x: number; y: number; w: number; h: number };
type Piece = { ramp: number; from: number; to: number; z: number; back: Sprite; front: Sprite };

const GRAVITY = [420, 620, -40];
let pijl: Path2D | null = null;

export class Renderer implements Beeld {
  readonly plat = true;
  readonly ctx: Ctx;
  scale = 1;
  time = 0;
  /** Lichtkrans die de kasten zuinig mogen gebruiken. */
  readonly glow: HTMLCanvasElement;
  private base = document.createElement("canvas");
  private front!: Sprite;
  private deck: Sprite | null = null;
  private pieces: Piece[] = [];
  private lamps: { lamp: Lamp; lit: Sprite; level: number }[] = [];
  private caps: { off: Sprite; on: Sprite }[] = [];
  private targets: { index: number; img: Sprite }[] = [];
  private ball?: Sprite;
  private particles: Particle[] = [];
  private popups: Popup[] = [];
  private flash = 0;
  private shake = 0;
  spot: Punt | null = null;
  wijs: Punt | null = null;
  private w: number;
  private h: number;

  constructor(private canvas: HTMLCanvasElement, private g: Machine, readonly art: Art, private logo: HTMLImageElement | null, readonly calm: boolean) {
    this.ctx = canvas.getContext("2d", { alpha: false })!;
    this.w = g.layout.w;
    this.h = g.layout.h;
    this.glow = canvasGlow("255,150,40");
    readFont();
  }

  plek(x: number, y: number, z = 0) { return { x: x / this.w, y: (y - z * LIFT) / this.h }; }
  dispose() {}

  resize(force = false) {
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    const width = Math.min(960, Math.round(this.canvas.clientWidth * dpr));
    if (!width || (!force && width === this.canvas.width)) return;
    this.canvas.width = this.base.width = width;
    this.canvas.height = this.base.height = Math.round((width * this.h) / this.w);
    this.scale = width / this.w;
    this.paint();
  }

  /** Los plaatje op de schaal van het scherm, met de hoek linksboven op (x, y). */
  sprite(x: number, y: number, w: number, h: number, draw: (ctx: Ctx) => void): Sprite {
    const img = canvas(w * this.scale, h * this.scale), ctx = img.getContext("2d")!;
    ctx.scale(this.scale, this.scale);
    ctx.translate(-x, -y);
    draw(ctx);
    return { img, x, y, w, h };
  }
  stamp(s: Sprite, dx = 0, dy = 0) {
    this.ctx.drawImage(s.img, s.x + dx, s.y + dy, s.img.width / this.scale, s.img.height / this.scale);
  }

  /** Alles wat stilstaat. Een keer tekenen is genoeg. */
  private paint() {
    const { g, art } = this, l = g.layout, { look } = art, deckLift = (l.deck ?? 0) * LIFT;
    const ctx = this.base.getContext("2d")!;
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    ctx.fillStyle = C.roet;
    ctx.fillRect(0, 0, this.w, this.h);
    art.field(ctx, this.logo);
    const icon = (x: Lamp) => art.icons?.[x.id];
    if (!art.foto) for (const x of l.lamps) if (!x.layer && !x.double) insert(ctx, x, false, icon(x));
    const visible = (layer: number) => (s: Segment) => !s.hidden && s.kind !== "target" && s.kind !== "gate" && s.kind !== "sling" && (s.layer ?? 0) === layer;
    const slot = (c: Ctx, s: Segment) => {
      c.lineCap = "round";
      c.strokeStyle = "rgba(0,0,0,.75)";
      c.lineWidth = 8;
      c.beginPath(); c.moveTo(s.ax, s.ay); c.lineTo(s.bx, s.by); c.stroke();
    };
    const build = (c: Ctx, layer: number) => {
      for (const s of g.walls) if (s.kind === "target" && (s.layer ?? 0) === layer) slot(c, s);
      for (const h of l.holes) if ((h.layer ?? 0) === layer && !h.kicker) pit(c, h.x, h.y, h.r);
      const lines = chains(g.walls.filter(visible(layer))).sort((a, b) => a.points[0][1] - b.points[0][1]);
      for (const x of lines) rail(c, x, x.kind === "rubber" ? look.rubber : look.rail, layer ? 6 : 8);
      for (const x of lines) if (x.kind === "rubber" && x.points.length > 1) for (const p of x.points) post(c, p[0], p[1], x.r + 2.2, look.rail, layer ? 7 : 9);
    };
    for (const t of g.tracks) rampShadow(ctx, t);
    build(ctx, 0);
    art.covers(ctx, this.logo);

    this.lamps = l.lamps.map((lamp) => {
      const m = lamp.size * 2.2 + 3, up = lamp.layer ? deckLift : 0;
      const lit = this.sprite(lamp.x - m, lamp.y - m, m * 2, m * 2, (c) => (art.foto ? this.glowing(c, lamp) : insert(c, lamp, true, icon(lamp))));
      return { lamp, lit: { ...lit, y: lit.y - up }, level: 0 };
    });
    this.caps = l.bumpers.map((b) => {
      const m = b.r + 24, make = (lit: boolean) => this.sprite(b.x - m, b.y - m, m * 2, m * 2, (c) => art.bumper(c, b, lit));
      return { off: make(false), on: make(true) };
    });
    this.targets = g.walls.flatMap((s, index) => (s.kind === "target" ? [{ index, img: this.target(s) }] : []));
    this.ball = this.sprite(-BALL_R - 1, -BALL_R - 1, BALL_R * 2 + 2, BALL_R * 2 + 2, ballShape);
    this.front = this.sprite(0, this.h - 160, this.w, 160, (c) => art.apron(c, this.logo));

    this.pieces = g.tracks.flatMap((t, ramp) => {
      const cuts = [0, ...(t.spec.split ?? []).map((f) => Math.round(f * t.n)), t.n];
      return cuts.slice(1).map((to, i) => {
        const from = cuts[i];
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z = 0;
        for (let k = from; k <= to; k++) {
          x0 = Math.min(x0, t.x[k]); x1 = Math.max(x1, t.x[k]); y0 = Math.min(y0, t.y[k] - t.z[k] * LIFT); y1 = Math.max(y1, t.y[k] - t.z[k] * LIFT);
          z += t.z[k] / (to - from + 1);
        }
        const m = t.spec.half + 16, box = [x0 - m, y0 - m - 6, x1 - x0 + m * 2, y1 - y0 + m * 2] as const;
        const part = (front: boolean) => this.sprite(...box, (c) => rampPiece(c, t, from, to, look, front));
        return { ramp, from, to, z, back: part(false), front: part(true) };
      });
    }).sort((a, b) => a.z - b.z);

    this.deck = null;
    if (art.upper) {
      this.deck = this.sprite(0, 0, this.w, this.h * 0.75, (c) => {
        c.translate(0, -deckLift);
        art.upper!(c);
        for (const x of l.lamps) if (x.layer && !x.double) insert(c, x, false, icon(x));
        build(c, 1);
      });
    }
  }

  /** Een lampje dat al op de tekening staat, maar dan aan. */
  private glowing(c: Ctx, { x, y, size, shape }: Lamp) {
    c.save();
    c.beginPath();
    if (shape === "balk") c.rect(x - size * 2.2, y - size * 0.7, size * 4.4, size * 1.4); else c.arc(x, y, size * 1.15, 0, 7);
    c.clip();
    this.art.field(c, this.logo);
    c.globalCompositeOperation = "lighter";
    this.art.field(c, this.logo);
    c.restore();
    const g = c.createRadialGradient(x, y, size * 0.4, x, y, size * 2.2);
    g.addColorStop(0, "rgba(255,225,170,.45)"); g.addColorStop(1, "rgba(255,170,70,0)");
    c.fillStyle = g;
    c.fillRect(x - size * 3, y - size * 3, size * 6, size * 6);
  }

  private target(s: Segment): Sprite {
    const { face, edge, ink } = this.art.look.target, up = 15, m = 12;
    const lift = s.layer ? (this.g.layout.deck ?? 0) * LIFT : 0;
    const x = Math.min(s.ax, s.bx) - m, y = Math.min(s.ay, s.by) - m - up, w = Math.abs(s.bx - s.ax) + m * 2, h = Math.abs(s.by - s.ay) + m * 2 + up;
    const img = this.sprite(x, y, w, h, (c) => {
      c.lineCap = "round";
      const stroke = (dy: number, color: string, width: number) => {
        c.strokeStyle = color; c.lineWidth = width;
        c.beginPath(); c.moveTo(s.ax, s.ay + dy); c.lineTo(s.bx, s.by + dy); c.stroke();
      };
      stroke(5, "rgba(0,0,0,.4)", 10);
      for (let i = 0; i < up; i++) stroke(-i, i < up - 3 ? face : edge, 8);
      stroke(-up, edge, 8);
      stroke(-up - 0.7, "#fff", 2.4);
      const label = s.id!.split("-").pop()!, flat = Math.abs(s.bx - s.ax) > Math.abs(s.by - s.ay);
      if (label.length === 1 && flat) text(c, label.toUpperCase(), (s.ax + s.bx) / 2, (s.ay + s.by) / 2 - 4, 13, ink, { italic: false, angle: Math.atan2(s.by - s.ay, s.bx - s.ax) });
    });
    return { ...img, y: img.y - lift };
  }

  // ---------- Reageren op het spel ----------

  spray(x: number, y: number, n: number, kind: 0 | 1 | 2, speed = 260, colors?: string[]) {
    const list = colors ?? (kind === 1 ? BLUE.slice(2) : kind === 2 ? ["#cfc8c2"] : this.art.look.sparks);
    for (let i = 0; i < n && this.particles.length < 320; i++) {
      const a = Math.random() * Math.PI * 2, v = speed * (0.25 + Math.random() * 0.75), life = (kind === 2 ? 0.7 : 0.3) + Math.random() * 0.5;
      this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (kind === 2 ? 30 : 70), life, full: life, size: kind === 2 ? 5 + Math.random() * 7 : 1.6 + Math.random() * 2.4, kind, color: list[(Math.random() * list.length) | 0] });
    }
  }
  /** Straal van a naar b, bijvoorbeeld uit een brandslang. */
  jet(x: number, y: number, tx: number, ty: number, n: number) {
    for (let i = 0; i < n && this.particles.length < 320; i++) {
      const t = 0.45 + Math.random() * 0.16;
      this.particles.push({ x, y, vx: (tx - x) / t + (Math.random() - 0.5) * 50, vy: (ty - y) / t - 310 * t + (Math.random() - 0.5) * 50, life: t, full: t, size: 2 + Math.random() * 2.6, kind: 1, color: BLUE[2 + ((Math.random() * 2) | 0)] });
    }
  }

  react(events: GameEvent[], getal: (n: number) => string = (n) => n.toLocaleString("nl-NL")) {
    for (const e of events) {
      if (e.type === "hit") {
        const y = e.y - e.z * LIFT, n = { bumper: 9, sling: 6, target: 7, hole: 10, eject: 8, kick: 14, launch: 8, spin: 1, lane: 4, ramp: 0, wall: 2, flip: 0, nudge: 0, chute: 0 }[e.what];
        if (n) this.spray(e.x, y, n, 0);
        if (e.points >= (this.g.table.balls === 5 ? 50 : 1000) && e.what !== "spin") this.popups.push({ x: Math.min(this.w - 90, Math.max(60, e.x)), y: y - 22, text: getal(e.points), life: 0.75 });
        if (e.what === "nudge") this.shake = 1;
      } else if (e.type === "cue") {
        if (e.name === "jackpot" || e.name === "super" || e.name === "multiball" || e.name === "win" || e.name === "extra") this.flash = 1;
        else if (e.name === "tilt") this.shake = 1.6;
      }
    }
    if (this.popups.length > 10) this.popups.splice(0, this.popups.length - 10);
  }

  // ---------- Elk beeld ----------

  light(x: number, y: number, r: number, a: number, glow = this.glow) {
    if (a <= 0.02) return;
    const { ctx } = this;
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = Math.min(1, a);
    ctx.drawImage(glow, x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  private drawLamps(layer: number, dt: number) {
    const { ctx, g } = this, slow = Math.sin(this.time * 7.5) > 0, fast = Math.sin(this.time * 20) > 0;
    for (const x of this.lamps) {
      if ((x.lamp.layer ?? 0) !== layer) continue;
      const s = g.tilted ? 0 : g.rules.lamp(x.lamp.id), want = s === 1 || (s === 2 && (slow || this.calm)) || (s === 3 && (fast || this.calm)) ? 1 : 0;
      x.level += (want - x.level) * Math.min(1, dt * (want ? 30 : 13));
      if (x.level < 0.03) continue;
      ctx.globalAlpha = x.level;
      this.stamp(x.lit);
    }
    ctx.globalAlpha = 1;
  }

  private drawTargets(layer: number) {
    const { ctx, g } = this;
    for (const t of this.targets) {
      const s = g.walls[t.index];
      if ((s.layer ?? 0) !== layer) continue;
      if (s.drop && !g.solid[t.index]) continue;
      const f = s.drop ? 0 : g.flash[s.id!] ?? 0;
      if (f > 0) { // een vast doel veert even naar achteren
        const len = Math.hypot(s.bx - s.ax, s.by - s.ay);
        ctx.drawImage(t.img.img, t.img.x + ((s.by - s.ay) / len) * -f * 3 * Math.sign(s.bx - s.ax || 1), t.img.y - f * 2, t.img.w, t.img.h);
      } else this.stamp(t.img);
    }
  }

  private drawBumpers(layer: number) {
    this.g.layout.bumpers.forEach((b, i) => {
      if ((b.layer ?? 0) !== layer) return;
      const f = this.g.flash[b.id] ?? 0, { off, on } = this.caps[i];
      this.stamp(f > 0.15 || this.g.rules.lamp(`bumper-${b.id}`) === 1 ? on : off, 0, -(layer ? (this.g.layout.deck ?? 0) * LIFT : 0));
    });
  }

  private drawFlippers(layer: number) {
    const { ctx, g } = this, { body, side, band, dot } = this.art.look.flipper, up = layer ? (g.layout.deck ?? 0) * LIFT : 0;
    for (const f of g.flippers) {
      if ((f.layer ?? 0) !== layer) continue;
      const shape = (r0: number, r1: number, dx: number, dy: number, color: string) => {
        ctx.save();
        ctx.translate(f.x + dx, f.y + dy - up);
        ctx.scale(f.side, 1);
        ctx.rotate(f.angle);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(0, 0, r0, Math.PI / 2, Math.PI * 1.5);
        ctx.arc(f.length, 0, r1, -Math.PI / 2, Math.PI / 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };
      shape(f.r0, f.r1, 5, 8, "rgba(0,0,0,.4)");
      for (let h = 0; h < 7; h++) shape(f.r0, f.r1, 0, -h, h < 2 ? side : band);
      shape(f.r0 - 0.5, f.r1 - 0.5, 0, -8, side);
      shape(f.r0 - 2.5, f.r1 - 2.5, 0, -9, body);
      disc(ctx, f.x, f.y - 9 - up, 4.6, side);
      disc(ctx, f.x - 1, f.y - 10 - up, 2.4, dot);
    }
  }

  private drawBall(b: Ball) {
    const { ctx } = this, z = b.layer ? (this.g.layout.deck ?? 0) : b.z, k = 1 + z * 0.0022, y = b.y - z * LIFT;
    if (!b.onPlunger && !this.calm && Math.hypot(b.vx, b.vy) > 420 && b.trail.length > 8) {
      ctx.lineCap = "round";
      for (let i = 3; i < b.trail.length; i += 3) {
        const p = i / b.trail.length;
        ctx.strokeStyle = `rgba(235,228,220,${p * 0.17})`;
        ctx.lineWidth = BALL_R * 2 * (0.3 + p * 0.6);
        ctx.beginPath();
        ctx.moveTo(b.trail[i - 3], b.trail[i - 2] - (b.layer ? z : b.trail[i - 1]) * LIFT);
        ctx.lineTo(b.trail[i], b.trail[i + 1] - (b.layer ? z : b.trail[i + 2]) * LIFT);
        ctx.stroke();
      }
    }
    if (b.ramp < 0) disc(ctx, b.x + 4 + b.z * 0.2, b.y + 6 - (b.layer ? z * LIFT : 0) + b.z * 0.26, BALL_R, "rgba(0,0,0,.42)");
    else disc(ctx, b.x + 1.5, y + 3, BALL_R, "rgba(0,0,0,.3)");
    const s = this.ball!;
    ctx.drawImage(s.img, b.x + s.x * k, y + s.y * k, s.w * k, s.h * k);
  }

  private drawSpinners(layer: number) {
    const { ctx, g } = this;
    for (const s of g.layout.spinners) {
      if ((s.layer ?? 0) !== layer) continue;
      const face = Math.cos(g.spin[s.id].angle), len = Math.hypot(s.bx - s.ax, s.by - s.ay), up = 9, tall = Math.abs(face) * 17;
      ctx.save();
      ctx.translate((s.ax + s.bx) / 2, (s.ay + s.by) / 2);
      ctx.fillStyle = "rgba(0,0,0,.35)";
      ctx.rotate(Math.atan2(s.by - s.ay, s.bx - s.ax));
      ctx.fillRect(-len / 2 + 8, 3, len - 12, 5);
      ctx.translate(0, -up);
      ctx.fillStyle = face > 0 ? this.art.look.target.face : this.art.look.target.edge;
      ctx.fillRect(-len / 2 + 7, -tall / 2, len - 14, Math.max(2.4, tall));
      if (tall > 8) {
        ctx.fillStyle = face > 0 ? this.art.look.target.edge : this.art.look.target.face;
        ctx.fillRect(-len / 2 + 11, -tall / 4, len - 22, tall / 2);
      }
      ctx.fillStyle = "#d6d2cd";
      ctx.fillRect(-len / 2 + 2, -1.3, len - 4, 2.6);
      ctx.restore();
    }
  }

  private drawGates() {
    const { ctx, g } = this;
    ctx.lineCap = "round";
    g.walls.forEach((s, i) => {
      if (s.kind !== "gate" || s.hidden) return;
      const open = !g.solid[i], f = g.flash[s.id ?? ""] ?? 0;
      ctx.strokeStyle = open ? "rgba(200,195,190,.35)" : "#e9e5df";
      ctx.lineWidth = open ? 1.6 : 2.6;
      ctx.beginPath();
      ctx.moveTo(s.ax, s.ay - 8);
      ctx.lineTo(s.bx, s.by - 8 - f * 4);
      ctx.stroke();
      disc(ctx, s.ax, s.ay - 8, 3, "#8b8a88");
      disc(ctx, s.bx, s.by - 8, 3, "#8b8a88");
    });
  }

  private drawPlunger() {
    const { ctx, g } = this, { x, y } = g.layout.plunger, top = y + 13 + g.charge * 28;
    ctx.fillStyle = "#3a3634";
    ctx.fillRect(x - 4, top, 8, this.h - top);
    ctx.strokeStyle = "#a9a5a0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const coil = (this.h - 30 - top) / 7;
    for (let i = 0; i < 7; i++) { ctx.moveTo(x - 9, top + 8 + i * coil); ctx.lineTo(x + 9, top + 8 + (i + 0.5) * coil); }
    ctx.stroke();
    ctx.fillStyle = "#e4e0da";
    ctx.fillRect(x - 11, top, 22, 6);
    ctx.fillStyle = this.art.look.target.face;
    ctx.fillRect(x - 11, top + 4, 22, 3);
  }

  draw(dt: number) {
    if (!this.ball) return; // de kast heeft nog geen maat, dus er is nog niets getekend
    const { ctx, g, art } = this;
    this.time += dt;
    this.shake = Math.max(0, this.shake - dt * 4);
    this.flash = Math.max(0, this.flash - dt * 2.4);
    const sx = this.calm ? 0 : Math.sin(this.time * 70) * this.shake * 5;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.base, 0, 0);
    ctx.setTransform(this.scale, 0, 0, this.scale, sx * this.scale, 0);

    this.drawLamps(0, dt);
    art.under?.(this, g, dt);
    this.drawTargets(0);
    this.drawSpinners(0);
    this.drawPlunger();
    for (const b of g.balls) if (b.ramp < 0 && !b.layer && !(b.held > 0)) this.drawBall(b);
    for (const b of g.balls) if (b.held > 0 && !b.layer) { ctx.globalAlpha = 0.55; this.drawBall(b); ctx.globalAlpha = 1; }
    this.drawBumpers(0);
    this.drawGates();
    this.drawFlippers(0);
    let deck = this.deck;
    const upper = () => {
      this.stamp(deck!);
      deck = null;
      this.drawLamps(1, dt);
      art.onUpper?.(this, g, dt);
      this.drawTargets(1);
      this.drawSpinners(1);
      for (const b of g.balls) if (b.ramp < 0 && b.layer) this.drawBall(b);
      this.drawBumpers(1);
      this.drawFlippers(1);
    };
    for (const p of this.pieces) {
      if (deck && p.z > (g.layout.deck ?? 0) * 0.8) upper();
      this.stamp(p.back);
      const { ds } = g.tracks[p.ramp];
      for (const b of g.balls) if (b.ramp === p.ramp && b.s >= p.from * ds && (b.s < p.to * ds || p.to === g.tracks[p.ramp].n)) this.drawBall(b);
      this.stamp(p.front);
    }
    if (deck) upper();
    art.over?.(this, g, dt);
    this.stamp(this.front);
    this.drawParticles(dt);
    if (this.spot) {
      const { x, y, z = 0, r = 40 } = this.spot, dim = ctx.createRadialGradient(x, y - z * LIFT, r * 0.9, x, y - z * LIFT, r * 1.5);
      dim.addColorStop(0, "rgba(5,2,1,0)"); dim.addColorStop(1, "rgba(5,2,1,.66)");
      ctx.fillStyle = dim;
      ctx.fillRect(0, 0, this.w, this.h);
    }
    if (this.wijs) {
      const { x, y, z = 0 } = this.wijs;
      ctx.save();
      ctx.translate(x, y - z * LIFT - 30 - (this.calm ? 0 : Math.abs(Math.sin(this.time * 4)) * 8));
      ctx.lineJoin = "round";
      ctx.lineWidth = 7; ctx.strokeStyle = "#140604"; ctx.stroke((pijl ??= new Path2D("M-6-15H6V-1H14L0 15L-14-1H-6Z")));
      ctx.fillStyle = C.goud; ctx.fill(pijl);
      ctx.restore();
    }

    if (this.flash > 0 && !this.calm) {
      ctx.fillStyle = `rgba(255,236,205,${this.flash * 0.16})`;
      ctx.fillRect(0, 0, this.w, this.h);
    }
    if (g.tilted) {
      ctx.fillStyle = "rgba(0,0,0,.5)";
      ctx.fillRect(0, 0, this.w, this.h);
    }
  }

  private drawParticles(dt: number) {
    const { ctx } = this;
    let n = 0;
    for (const p of this.particles) {
      if ((p.life -= dt) <= 0) continue;
      this.particles[n++] = p;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += GRAVITY[p.kind] * dt;
      const k = p.life / p.full;
      ctx.fillStyle = p.color;
      if (p.kind === 2) {
        ctx.globalAlpha = k * 0.3;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (2 - k), 0, 7); ctx.fill();
      } else {
        ctx.globalAlpha = Math.min(1, k * 1.6);
        const len = Math.min(9, Math.hypot(p.vx, p.vy) * 0.022), v = Math.hypot(p.vx, p.vy) || 1;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - (p.vx / v) * len, p.y - (p.vy / v) * len); ctx.stroke();
      }
    }
    this.particles.length = n;
    ctx.globalAlpha = 1;
    this.popups = this.popups.filter((p) => (p.life -= dt) > 0);
    for (const p of this.popups) {
      p.y -= 44 * dt;
      ctx.globalAlpha = Math.min(1, p.life * 2.6);
      text(ctx, p.text, p.x, p.y, 20, this.art.look.popup, { line: "rgba(10,3,1,.9)", width: 5 });
      ctx.globalAlpha = 1;
    }
  }
}

export function canvasGlow(rgb: string) {
  const c = canvas(96, 96), ctx = c.getContext("2d")!, g = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  g.addColorStop(0, `rgba(${rgb},.9)`);
  g.addColorStop(0.35, `rgba(${rgb},.35)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 96, 96);
  return c;
}

/** Verchroomde bal: donkere horizon, licht van boven, gloed van onder. */
function ballShape(ctx: Ctx) {
  const r = BALL_R;
  const g = ctx.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, "#fdfcfa"); g.addColorStop(0.3, "#c9c5c0"); g.addColorStop(0.5, "#5d5854"); g.addColorStop(0.58, "#2f2a27"); g.addColorStop(0.72, "#8d7566"); g.addColorStop(1, "#f0a05a");
  disc(ctx, 0, 0, r, g);
  const shade = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.2, 0, 0, r);
  shade.addColorStop(0, "rgba(255,255,255,.35)"); shade.addColorStop(0.55, "rgba(255,255,255,0)"); shade.addColorStop(1, "rgba(0,0,0,.6)");
  disc(ctx, 0, 0, r, shade);
  ctx.fillStyle = "rgba(255,255,255,.95)";
  ctx.beginPath();
  ctx.ellipse(-r * 0.34, -r * 0.45, r * 0.3, r * 0.19, -0.6, 0, 7);
  ctx.fill();
}
