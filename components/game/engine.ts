// De motor onder alle kasten: natuurkunde en het verloop van een potje. Zonder beeld of geluid.
import { buildTrack, BALL_R, rampSides, type Track } from "./ramp";
import type { Aim, Ball, Bumper, Cue, FlipperSpec, GameEvent, Hole, Layout, Rules, Scene, Segment, What } from "./types";

export { BALL_R };
export type Table = {
  slug: string; name: string; balls: number;
  layout: Layout;
  rules: (g: Machine) => Rules;
  /** Seconden balredding per bal, 0 is geen. */
  save: number;
  /** Hoe vaak je mag duwen voor de kast op tilt gaat. */
  warnings: number;
};
export type Flipper = FlipperSpec & { rest: number; up: number; r0: number; r1: number; speed: number; angle: number; omega: number; on: boolean };

const GRAVITY = 950;
const CLIMB = 4.2; // hoogte kost op een helling meer dan afstand op het veld
const STEP = 1 / 1000;
const MAX_SPEED = 2300;
/** Hoeveel het rubber van een flipper de bal vasthoudt, en hoe snel hij opkomt. */
const GRIP = 0.3, FLIP_SPEED = 24, FLIP_POWER = 800;
const CELL = 40;
export const FLIP_R0 = 12, FLIP_R1 = 8;

export class Machine {
  phase: "attract" | "playing" | "over" = "attract";
  score = 0;
  ballNr = 1;
  extraBalls = 0;
  balls: Ball[] = [];
  flippers: Flipper[];
  readonly tracks: Track[];
  readonly walls: Segment[];
  readonly layout: Layout;
  /** Per lijn: doet hij mee? Valdoelen en schakelbare klepjes veranderen dit. */
  readonly solid: Uint8Array;
  flash: Record<string, number> = {};
  spin: Record<string, { angle: number; speed: number }> = {};
  fieldsOn: Record<string, boolean> = {};
  /** Ballen die in een gat op slot liggen. */
  locked: Record<string, number> = {};
  charge = 0;
  charging = false;
  tilted = false;
  saveLeft = 0;
  /** Elke bal komt terug zolang de redding loopt, niet alleen de eerste. */
  saveAll = false;
  events: GameEvent[] = [];
  time = 0;
  rescues = 0;
  searches = 0;
  rules: Rules;

  private grid: Int16Array[][] = [];
  private cols: number;
  private index = new Map<string, number>();
  private carry = 0;
  private pending = 0;
  private pendingWait = 0;
  private spawning: { hole: number; wait: number }[] = [];
  private raising = new Set<number>();
  private nudges: number[] = [];
  private pause = 0;
  private quiet = 0;
  private bonusShown = false;
  private plans: ({ at: number } | null)[] = [];
  private hold: number[] = [];

  constructor(readonly table: Table, public rng: () => number = Math.random) {
    const l = (this.layout = table.layout);
    this.tracks = l.ramps.map(buildTrack);
    this.walls = [...l.walls, ...this.tracks.flatMap(rampSides)];
    this.solid = new Uint8Array(this.walls.length).fill(1);
    this.walls.forEach((s, i) => { if (s.id) this.index.set(s.id, i); if (s.switched) this.solid[i] = 0; });
    this.flippers = l.flippers.map((f) => ({ ...f, rest: f.rest ?? 0.5, up: f.up ?? -0.5, r0: f.r0 ?? FLIP_R0, r1: f.r1 ?? FLIP_R1, speed: f.speed ?? 1, angle: f.rest ?? 0.5, omega: 0, on: false }));
    for (const s of l.spinners) this.spin[s.id] = { angle: 0, speed: 0 };
    this.cols = Math.ceil(l.w / CELL) + 1;
    this.buildGrid();
    this.rules = table.rules(this);
    this.attract();
  }

  private buildGrid() {
    const rows = Math.ceil(this.layout.h / CELL) + 3;
    const cells: number[][][] = [0, 1].map(() => Array.from({ length: this.cols * rows }, () => []));
    this.walls.forEach((s, i) => {
      const m = s.r + BALL_R + 4;
      const x0 = Math.floor((Math.min(s.ax, s.bx) - m) / CELL), x1 = Math.floor((Math.max(s.ax, s.bx) + m) / CELL);
      const y0 = Math.floor((Math.min(s.ay, s.by) - m) / CELL), y1 = Math.floor((Math.max(s.ay, s.by) + m) / CELL);
      for (let y = Math.max(0, y0); y <= Math.min(rows - 1, y1); y++)
        for (let x = Math.max(0, x0); x <= Math.min(this.cols - 1, x1); x++) cells[s.layer ?? 0][y * this.cols + x].push(i);
    });
    this.grid = cells.map((layer) => layer.map((c) => Int16Array.from(c)));
  }

  // ---------- Verloop van een potje ----------

  attract() {
    this.phase = "attract";
    this.reset();
  }

  start() {
    this.phase = "playing";
    this.reset();
    this.cue("start");
    this.show("BAL 1");
  }

  private reset() {
    this.score = 0;
    this.ballNr = 1;
    this.extraBalls = 0;
    this.locked = {};
    this.fieldsOn = {};
    this.raising.clear();
    this.carry = this.pause = 0;
    this.plans = [];
    this.hold = [];
    this.flippers.forEach((f) => { f.on = false; f.angle = f.rest; f.omega = 0; });
    for (const k in this.spin) this.spin[k] = { angle: 0, speed: 0 };
    this.walls.forEach((s, i) => (this.solid[i] = s.switched ? 0 : 1));
    this.rules.newGame();
    this.nextBall();
  }

  private nextBall() {
    this.balls = [this.newBall()];
    this.tilted = false;
    this.saveAll = false;
    this.pending = 0;
    this.spawning = [];
    this.saveLeft = 0;
    this.charge = 0;
    this.charging = false;
    this.nudges = [];
    this.quiet = 0;
    this.bonusShown = false;
    this.rules.newBall();
  }

  private newBall(): Ball {
    const { x, y } = this.layout.plunger;
    return {
      x, y, vx: 0, vy: 0, layer: 0, z: 0, vz: 0, ramp: -1, s: 0, u: 0, v: 0, w: 0, made: false,
      held: 0, hole: -1, free: 0, onPlunger: true, restX: 0, restY: 0, rest: 0, trail: [],
    };
  }

  get waiting() {
    return this.balls.some((b) => b.onPlunger);
  }
  /** Ballen in het spel, inclusief wat nog onderweg is. */
  get inPlay() {
    return this.balls.length + this.pending + this.spawning.length;
  }

  // ---------- Hulp voor de spelregels ----------

  add(points: number) {
    if (!this.tilted) this.score += points;
  }
  show(text: string, sub?: string, big = false, scene?: Scene) {
    this.events.push({ type: "show", text, sub, big, scene });
  }
  cue(name: Cue) {
    this.events.push({ type: "cue", name });
  }
  /** Extra ballen, een voor een via de afschietbaan. */
  serve(n: number, save = 0) {
    this.pending += n;
    this.pendingWait = Math.max(this.pendingWait, 0.5);
    if (save) this.protect(save);
  }
  /** Eén bal over en niets meer onderweg. Voor de voorbeelden bij de uitleg. */
  single(): Ball {
    this.pending = 0;
    this.spawning = [];
    this.balls = [this.balls.find((b) => !b.onPlunger) ?? this.newBall()];
    return this.balls[0];
  }
  protect(seconds: number) {
    this.saveLeft = Math.max(this.saveLeft, seconds);
    this.saveAll = true;
  }
  /** Laat ballen die op slot liggen weer los. */
  release(hole: string, n = this.locked[hole] ?? 0, first = 0.8) {
    const i = this.layout.holes.findIndex((h) => h.id === hole);
    for (let k = 0; k < n; k++) this.spawning.push({ hole: i, wait: first + k * 0.9 });
    this.locked[hole] = Math.max(0, (this.locked[hole] ?? 0) - n);
  }
  isDown(id: string) {
    return !this.solid[this.index.get(id)!];
  }
  drop(id: string) {
    this.solid[this.index.get(id)!] = 0;
  }
  /** Zet valdoelen weer rechtop, of een klepje dicht. Wacht als er een bal op ligt. */
  raise(...ids: string[]) {
    for (const id of ids) this.raising.add(this.index.get(id)!);
  }
  gate(id: string, closed: boolean) {
    if (closed) this.raise(id);
    else { this.raising.delete(this.index.get(id)!); this.drop(id); }
  }
  wall(id: string) {
    return this.walls[this.index.get(id)!];
  }

  private hit(what: What, id: string, b: { x: number; y: number; z?: number }, points = 0, force = 0) {
    if (points) this.add(points);
    if (this.events.length < 400) this.events.push({ type: "hit", what, id, x: b.x, y: b.y, z: b.z ?? 0, points: this.tilted ? 0 : points, force });
  }
  private contact(what: What, id: string, b: Ball, dir = 1, force = 0) {
    this.quiet = 0;
    this.flash[id] = 1;
    this.hit(what, id, b, this.tilted ? 0 : this.rules.hit(what, id, b, dir), force);
  }

  // ---------- Bediening ----------

  flip(button: 0 | 1, on: boolean) {
    if (this.tilted) on = false;
    let turned = false;
    for (const f of this.flippers) {
      if (f.button !== button) continue;
      if (on && !f.on) turned = true;
      f.on = on;
    }
    if (turned) {
      const f = this.flippers[button];
      this.rules.hit("flip", String(button), this.balls[0], 1);
      this.hit("flip", String(button), f);
    }
  }

  pull(on: boolean) {
    if (on) this.charging = this.waiting;
    else if (this.charging) {
      this.charging = false;
      this.launch(this.charge);
      this.charge = 0;
    }
  }

  launch(power: number, auto = false) {
    const b = this.balls.find((x) => x.onPlunger);
    if (!b) return;
    const { min, max } = this.layout.plunger;
    b.onPlunger = false;
    b.vy = -(min + power * (max - min));
    b.vx = 0;
    // Een geredde bal krijgt niet opnieuw bescherming.
    if (!auto) { this.saveLeft = this.table.save; this.saveAll = false; }
    this.rules.hit("launch", auto ? "auto" : "speler", b, 1);
    this.hit("launch", "", b);
  }

  nudge(dir: -1 | 1) {
    if (this.phase !== "playing" || this.tilted || this.pause > 0) return;
    this.nudges = [...this.nudges.filter((t) => this.time - t < 4), this.time];
    for (const b of this.balls) {
      if (b.onPlunger || b.held > 0 || b.ramp >= 0) continue;
      b.vx += dir * 140;
      b.vy -= 100;
    }
    this.hit("nudge", "", { x: this.layout.w / 2, y: this.layout.h / 2 });
    const over = this.nudges.length - this.table.warnings;
    if (over > 0) {
      this.tilted = true;
      this.flip(0, false);
      this.flip(1, false);
      this.saveLeft = 0;
      this.pending = 0;
      this.spawning = [];
      for (const id of Object.keys(this.fieldsOn)) this.fieldsOn[id] = false;
      this.cue("tilt");
      this.show("TILT", undefined, true);
    } else if (over > -2) this.show("PAS OP");
  }

  // ---------- Tijd ----------

  update(dt: number) {
    if (this.phase === "over") return;
    dt = Math.min(dt, 0.05);
    if (this.phase === "attract") this.play(dt, 0.75);
    if (this.charging) this.charge = Math.min(1, this.charge + dt / 1.1);
    this.carry += dt;
    while (this.carry >= STEP) {
      this.carry -= STEP;
      this.time += STEP;
      this.step();
    }
    for (const k in this.flash) this.flash[k] = Math.max(0, this.flash[k] - dt * 5);
    for (const s of this.layout.spinners) this.turn(s.id, dt);
    if (!this.waiting || this.inPlay > 1) this.saveLeft = Math.max(0, this.saveLeft - dt);
    if (!this.saveLeft) this.saveAll = false;
    if (this.raising.size) this.raiseTargets();
    this.feed(dt);
    for (const b of this.balls) {
      b.trail.push(b.x, b.y, b.z);
      if (b.trail.length > 24) b.trail.splice(0, 3);
      if (b.free > 0) b.free -= dt;
      this.rescue(b, dt);
    }
    if (!this.tilted && !this.pause) this.rules.tick(dt);
    if (this.pause > 0) this.between(dt);
  }

  private raiseTargets() {
    for (const i of this.raising) {
      const s = this.walls[i], mx = (s.ax + s.bx) / 2, my = (s.ay + s.by) / 2, half = Math.hypot(s.bx - s.ax, s.by - s.ay) / 2;
      if (this.balls.some((b) => b.ramp < 0 && Math.hypot(b.x - mx, b.y - my) < half + BALL_R + s.r + 6)) continue;
      this.solid[i] = 1;
      this.raising.delete(i);
    }
  }

  /** Nieuwe ballen: via de afschietbaan of uit een slot. */
  private feed(dt: number) {
    if (this.pending > 0 && (this.pendingWait -= dt) <= 0 && !this.waiting) {
      this.pending--;
      this.pendingWait = 0.9;
      this.balls.push(this.newBall());
      this.launch(0.3 + this.rng() * 0.6, true);
    }
    for (const s of this.spawning) s.wait -= dt;
    const next = this.spawning.findIndex((s) => s.wait <= 0 && !this.balls.some((b) => b.held > 0 && b.hole === s.hole));
    if (next < 0) return;
    const [{ hole }] = this.spawning.splice(next, 1), h = this.layout.holes[hole];
    this.balls.push({ ...this.newBall(), onPlunger: false, x: h.x, y: h.y, layer: h.layer ?? 0, held: 0.35, hole });
  }

  /** Een bal die nergens meer heen rolt krijgt vanzelf een zetje. */
  private rescue(b: Ball, dt: number) {
    const cradled = this.flippers.some((f) => f.on && f.layer === b.layer || (f.on && Math.hypot(b.x - f.x, b.y - f.y) < f.length + 40));
    if (b.onPlunger || b.held > 0 || cradled || Math.hypot(b.x - b.restX, b.y - b.restY) > 6) {
      b.restX = b.x;
      b.restY = b.y;
      b.rest = 0;
    } else if ((b.rest += dt) > 2.5) {
      b.rest = 0;
      this.rescues++;
      if (b.ramp >= 0) b.v += this.rng() < 0.5 ? -260 : 260;
      else {
        b.vx = (this.rng() - 0.5) * 500;
        b.vy = -250 - this.rng() * 250;
      }
    }
    // Komt een bal wel van zijn plek, maar raakt hij heel lang niets, dan zoekt de kast hem.
    if (!b.onPlunger && !cradled && (this.quiet += dt / this.balls.length) > 12) {
      this.quiet = 6;
      this.searches++;
      for (const o of this.balls) if (o.ramp < 0 && !o.held) { o.vx += (this.rng() - 0.5) * 600; o.vy -= 300; }
    }
  }

  private step() {
    for (const f of this.flippers) this.swing(f);
    const list = this.balls;
    for (let i = list.length - 1; i >= 0; i--) this.move(list[i]);
    for (let i = 0; i < this.balls.length; i++) for (let j = i + 1; j < this.balls.length; j++) this.collideBalls(this.balls[i], this.balls[j]);
  }

  /** Een flipper komt op gang, dus wie vroeg slaat schiet een andere kant op dan wie laat slaat. */
  private swing(f: Flipper) {
    const goal = f.on ? f.up : f.rest, way = Math.sign(goal - f.angle);
    if (!way) { f.omega = 0; return; }
    const speed = (f.on ? FLIP_SPEED : 14) * f.speed;
    f.omega = Math.sign(f.omega) === way || !f.omega ? f.omega : 0;
    f.omega = way * Math.min(speed, Math.abs(f.omega) + (f.on ? FLIP_POWER : 260) * f.speed * STEP);
    const next = f.angle + f.omega * STEP;
    if ((goal - next) * way <= 0) { f.angle = goal; return; } // de volgende stap staat hij stil
    f.angle = next;
  }

  private move(b: Ball) {
    if (b.onPlunger) {
      b.y = this.layout.plunger.y + (this.charging || this.phase === "attract" ? this.charge * 28 : 0);
      return;
    }
    if (b.held > 0) return this.wait(b);
    if (b.ramp >= 0) return this.slide(b);
    b.vy += GRAVITY * STEP;
    if (this.layout.fields) this.pullBall(b);
    const speed = Math.hypot(b.vx, b.vy);
    if (speed > MAX_SPEED) {
      b.vx *= MAX_SPEED / speed;
      b.vy *= MAX_SPEED / speed;
    }
    const drag = 1 - 0.09 * STEP;
    b.vx *= drag;
    b.vy *= drag;
    const px = b.x, py = b.y;
    b.x += b.vx * STEP;
    b.y += b.vy * STEP;
    if (b.z > 0 || b.vz) {
      b.vz -= 700 * STEP;
      b.z += b.vz * STEP;
      if (b.z <= 0) { b.z = 0; b.vz = b.vz < -90 ? -b.vz * 0.35 : 0; }
    }
    const cell = this.grid[b.layer][Math.floor(b.y / CELL) * this.cols + Math.floor(b.x / CELL)];
    if (cell) for (let i = 0; i < cell.length; i++) if (this.solid[cell[i]]) this.collideSegment(b, cell[i]);
    for (const c of this.layout.bumpers) if ((c.layer ?? 0) === b.layer) this.collideBumper(b, c);
    for (const f of this.flippers) if ((f.layer ?? 0) === b.layer) this.collideFlipper(b, f);
    this.triggers(b, px, py);
    if (b.layer && b.y > this.layout.h * 0.4) { b.layer = 0; b.z = this.layout.deck ?? 0; } // over de rand gerold
    const p = this.layout.plunger;
    if (b.x > p.left && b.y >= p.y && b.vy >= 0) {
      Object.assign(b, { ...this.newBall(), trail: b.trail });
      if (this.inPlay > 1) this.launch(0.4 + this.rng() * 0.5, true);
    } else if (b.y > this.layout.h + 30) this.drain(b);
  }

  private pullBall(b: Ball) {
    for (const f of this.layout.fields!) {
      if (!this.fieldsOn[f.id] || (f.layer ?? 0) !== b.layer) continue;
      const dx = f.x - b.x, dy = f.y - b.y, d = Math.hypot(dx, dy);
      if (d > f.r || d < 1) continue;
      const k = (1 - d / f.r) * STEP;
      b.vx += ((dx / d) * f.pull - (dy / d) * f.swirl) * k;
      b.vy += ((dy / d) * f.pull + (dx / d) * f.swirl) * k;
      b.vx -= b.vx * 1.6 * k;
      b.vy -= b.vy * 1.6 * k;
    }
  }

  // ---------- Hellingen ----------

  private slide(b: Ball) {
    const t = this.tracks[b.ramp];
    // Op een draadbaan ligt de bal klem tussen de rails.
    const { half: wide, end = wide, wireFrom = 2 } = t.spec, along = b.s / (t.length * Math.min(1, wireFrom));
    const half = along > 1 ? Math.max(1.5, Math.abs(b.u) - 40 * STEP) : wide + (end - wide) * along - BALL_R;
    let i = Math.max(0, Math.min(t.n, Math.round(b.s / t.ds)));
    b.v += (GRAVITY * (t.ty[i] - CLIMB * t.climb[i]) - b.v * 0.12 - Math.sign(b.v) * 14) * STEP;
    b.w += (-t.bend[i] * b.v * b.v + GRAVITY * t.tx[i] - b.w * 5) * STEP;
    b.s += b.v * STEP;
    b.u += b.w * STEP;
    if (Math.abs(b.u) > half) {
      b.u = Math.sign(b.u) * half;
      if (Math.abs(b.w) > 260) this.hit("chute", t.spec.id, b, 0, Math.abs(b.w));
      b.w *= -0.3;
      if (Math.abs(b.w) < 30) b.w = 0;
    }
    i = Math.max(0, Math.min(t.n, Math.round(b.s / t.ds)));
    const f = b.s - i * t.ds; // tussen twee punten in, anders schokt het beeld
    b.x = t.x[i] + t.tx[i] * f - t.ty[i] * b.u;
    b.y = t.y[i] + t.ty[i] * f + t.tx[i] * b.u;
    b.z = t.z[i] + t.climb[i] * f;
    b.vx = t.tx[i] * b.v - t.ty[i] * b.w;
    b.vy = t.ty[i] * b.v + t.tx[i] * b.w;
    if (!b.made && b.s > t.length * t.spec.made) {
      b.made = true;
      this.contact("ramp", t.spec.id, b);
    }
    if (b.s <= 0 && b.v < 0) { // te zacht geschoten: hij rolt terug
      b.ramp = -1;
      b.layer = t.spec.inLayer ?? 0;
      b.z = 0;
    } else if (b.s >= t.length) {
      const v = Math.min(b.v, t.spec.outMax);
      b.ramp = -1;
      b.layer = t.spec.outLayer ?? 0;
      b.vx = t.tx[t.n] * v;
      b.vy = t.ty[t.n] * v;
      b.vz = 0;
      if (b.layer) b.z = 0;
      this.hit("chute", t.spec.id, b, 0, 400);
    }
  }

  private enterRamp(b: Ball, px: number, py: number): boolean {
    for (let k = 0; k < this.tracks.length; k++) {
      const t = this.tracks[k];
      if ((t.spec.inLayer ?? 0) !== b.layer) continue;
      const tx = t.tx[0], ty = t.ty[0], dx = b.x - t.x[0], dy = b.y - t.y[0];
      const now = dx * tx + dy * ty;
      if (now < 0 || now > 30 || (px - t.x[0]) * tx + (py - t.y[0]) * ty >= 0) continue;
      const u = -dx * ty + dy * tx;
      if (Math.abs(u) > t.spec.half - 2) continue;
      const half = t.spec.half - BALL_R;
      Object.assign(b, { ramp: k, s: now, u: Math.max(-half, Math.min(half, u)), v: b.vx * tx + b.vy * ty, w: (-b.vx * ty + b.vy * tx) * 0.6, made: false });
      return true;
    }
    return false;
  }

  // ---------- Botsingen ----------

  private bounce(b: Ball, nx: number, ny: number, depth: number, e: number, svx = 0, svy = 0): number {
    b.x += nx * depth;
    b.y += ny * depth;
    const vn = (b.vx - svx) * nx + (b.vy - svy) * ny;
    if (vn >= 0) return 0;
    const k = 1 + (vn > -45 ? 0 : e);
    b.vx -= k * vn * nx;
    b.vy -= k * vn * ny;
    return -vn;
  }

  private collideSegment(b: Ball, index: number) {
    const s = this.walls[index];
    const dx = s.bx - s.ax, dy = s.by - s.ay, len2 = dx * dx + dy * dy;
    const t = len2 ? Math.max(0, Math.min(1, ((b.x - s.ax) * dx + (b.y - s.ay) * dy) / len2)) : 0;
    let nx = b.x - (s.ax + t * dx), ny = b.y - (s.ay + t * dy);
    const d = Math.hypot(nx, ny), reach = BALL_R + s.r;
    if (d >= reach || d === 0) return;
    if (s.pass && (nx * s.pass[0] + ny * s.pass[1] <= 0 || b.vx * s.pass[0] + b.vy * s.pass[1] > 0)) return;
    nx /= d;
    ny /= d;
    const force = this.bounce(b, nx, ny, reach - d, s.kind === "wall" || s.kind === "gate" ? 0.36 : s.kind === "target" ? 0.45 : 0.6);
    if (s.kind === "target") {
      if (force < 40) return;
      if (s.drop) {
        this.solid[index] = 0;
        this.raising.delete(index);
      }
      this.contact("target", s.id!, b, 1, force);
    } else if (s.kind === "sling") {
      if (force < 70 || this.tilted) return;
      b.vx += nx * 440;
      b.vy += ny * 440;
      this.contact("sling", s.id!, b, 1, force);
    } else if (force > 260) this.hit("wall", s.id ?? "", b, 0, force);
  }

  private collideBumper(b: Ball, c: Bumper) {
    const nx = b.x - c.x, ny = b.y - c.y, d = Math.hypot(nx, ny), reach = BALL_R + c.r;
    if (d >= reach || d === 0) return;
    const force = this.bounce(b, nx / d, ny / d, reach - d, 0.6);
    if (!force || this.tilted) return;
    const out = (b.vx * nx + b.vy * ny) / d, kick = c.kick ?? 580;
    if (out < kick) {
      b.vx += (nx / d) * (kick - out);
      b.vy += (ny / d) * (kick - out);
    }
    const aside = (this.rng() - 0.5) * 60; // nooit twee keer precies hetzelfde, anders kan een bal eeuwig op en neer gaan
    b.vx -= (ny / d) * aside;
    b.vy += (nx / d) * aside;
    this.contact("bumper", c.id, b, 1, force);
  }

  private collideFlipper(b: Ball, f: Flipper) {
    const cos = Math.cos(f.angle) * f.side, sin = Math.sin(f.angle);
    const rx = b.x - f.x, ry = b.y - f.y;
    const t = Math.max(0, Math.min(f.length, rx * cos + ry * sin));
    const cx = cos * t, cy = sin * t;
    const nx = rx - cx, ny = ry - cy, d = Math.hypot(nx, ny), reach = BALL_R + f.r0 + ((f.r1 - f.r0) * t) / f.length;
    if (d >= reach || d === 0) return;
    const w = f.omega * f.side;
    const force = this.bounce(b, nx / d, ny / d, reach - d, 0.3, -w * cy, w * cx);
    // Het rubber remt de bal die naar de punt schuift, zodat je ook naar je eigen kant kunt schieten.
    if (force && f.omega) {
      const tx = -ny / d, ty = nx / d, slip = (b.vx + w * cy) * tx + (b.vy - w * cx) * ty;
      const grip = Math.sign(slip) * Math.min(Math.abs(slip), force * GRIP);
      b.vx -= tx * grip;
      b.vy -= ty * grip;
    }
    if (force > 300) this.hit("wall", "flipper", b, 0, force * 0.7);
  }

  private collideBalls(a: Ball, b: Ball) {
    if (a.onPlunger || b.onPlunger || a.held > 0 || b.held > 0) return;
    if (a.ramp >= 0 || b.ramp >= 0) {
      if (a.ramp !== b.ramp || Math.abs(a.s - b.s) >= BALL_R * 2) return;
      const [low, high] = a.s < b.s ? [a, b] : [b, a], half = (BALL_R * 2 - (high.s - low.s)) / 2;
      low.s -= half;
      high.s += half;
      if (low.v > high.v) [low.v, high.v] = [high.v * 0.95, low.v * 0.95];
      return;
    }
    if (a.layer !== b.layer) return;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d >= BALL_R * 2 || d === 0) return;
    const nx = dx / d, ny = dy / d, half = (BALL_R * 2 - d) / 2;
    a.x -= nx * half;
    a.y -= ny * half;
    b.x += nx * half;
    b.y += ny * half;
    const v = ((a.vx - b.vx) * nx + (a.vy - b.vy) * ny) * 0.97;
    if (v <= 0) return;
    a.vx -= v * nx;
    a.vy -= v * ny;
    b.vx += v * nx;
    b.vy += v * ny;
  }

  // ---------- Schakelaars, spinners en gaten ----------

  private triggers(b: Ball, px: number, py: number) {
    for (const s of this.layout.sensors) {
      if ((s.layer ?? 0) !== b.layer) continue;
      const side = (x: number, y: number) => (x - s.ax) * s.dir[0] + (y - s.ay) * s.dir[1];
      const was = side(px, py), is = side(b.x, b.y);
      if (was < 0 === is < 0 || Math.abs(is) > 20) continue;
      const lx = s.bx - s.ax, ly = s.by - s.ay, t = ((b.x - s.ax) * lx + (b.y - s.ay) * ly) / (lx * lx + ly * ly);
      if (t < 0 || t > 1) continue;
      this.contact("lane", s.id, b, is >= 0 ? 1 : -1);
    }
    for (const s of this.layout.spinners) {
      if ((s.layer ?? 0) !== b.layer) continue;
      const lx = s.bx - s.ax, ly = s.by - s.ay, len = Math.hypot(lx, ly), nx = -ly / len, ny = lx / len;
      const was = (px - s.ax) * nx + (py - s.ay) * ny, is = (b.x - s.ax) * nx + (b.y - s.ay) * ny;
      if (was < 0 === is < 0 || Math.abs(is) > 20) continue;
      const t = ((b.x - s.ax) * lx + (b.y - s.ay) * ly) / (len * len);
      if (t < 0 || t > 1) continue;
      this.spin[s.id].speed = (b.vx * nx + b.vy * ny) / 15;
    }
    if (this.enterRamp(b, px, py) || b.free > 0 || this.tilted && !this.layout.holes.length) return;
    this.layout.holes.forEach((h, i) => {
      if ((h.layer ?? 0) !== b.layer || b.held > 0 || Math.hypot(b.x - h.x, b.y - h.y) > h.r) return;
      if (Math.hypot(b.vx, b.vy) > h.max || !this.balls.includes(b)) return;
      if (this.balls.some((o) => o !== b && o.held > 0 && o.hole === i)) return;
      if (!this.tilted && !this.rules.open(h.id) || this.tilted && h.kicker) return;
      Object.assign(b, { x: h.x, y: h.y, vx: 0, vy: 0, z: 0, vz: 0, held: 0.5, hole: i });
      const hold = this.tilted ? 0.5 : this.rules.hole(h.id, b);
      this.quiet = 0;
      this.flash[h.id] = 1;
      this.hit("hole", h.id, b);
      if (hold < 0) {
        this.balls.splice(this.balls.indexOf(b), 1);
        this.locked[h.id] = (this.locked[h.id] ?? 0) + 1;
      } else b.held = hold;
    });
  }

  private wait(b: Ball) {
    b.held -= STEP;
    if (b.held > 0) return;
    const h = this.layout.holes[b.hole], turn = (this.rng() - 0.5) * 2 * h.spread;
    const cos = Math.cos(turn), sin = Math.sin(turn), k = 0.94 + this.rng() * 0.12;
    b.held = 0;
    b.hole = -1;
    b.free = 0.45;
    if (h.out) { b.x = h.out[0]; b.y = h.out[1]; b.layer = h.outLayer ?? 0; if (h.layer && !b.layer) b.z = this.layout.deck ?? 0; }
    b.vx = (h.eject[0] * cos - h.eject[1] * sin) * k;
    b.vy = (h.eject[0] * sin + h.eject[1] * cos) * k;
    this.flash[h.id] = 1;
    this.hit(h.kicker ? "kick" : "eject", h.id, b);
  }

  /** Een spinner tikt bij elke halve slag. */
  private turn(id: string, dt: number) {
    const s = this.spin[id];
    if (!s.speed) return;
    const before = Math.floor(s.angle / Math.PI);
    s.angle += s.speed * dt;
    s.speed *= Math.exp(-dt * 1.9);
    if (Math.abs(s.speed) < 2.4) { // hij valt terug in zijn ruststand
      s.speed = 0;
      s.angle = Math.round(s.angle / Math.PI) * Math.PI;
    }
    const turns = Math.min(4, Math.abs(Math.floor(s.angle / Math.PI) - before));
    const spec = this.layout.spinners.find((x) => x.id === id)!;
    const at = { x: (spec.ax + spec.bx) / 2, y: (spec.ay + spec.by) / 2, z: 0 } as Ball;
    for (let i = 0; i < turns; i++) this.contact("spin", id, at);
  }

  // ---------- Einde van een bal ----------

  private drain(b: Ball) {
    const i = this.balls.indexOf(b);
    if (i < 0) return;
    this.balls.splice(i, 1);
    if (this.saveLeft > 0 && !this.tilted) {
      this.serve(1);
      if (!this.saveAll) {
        this.saveLeft = 0;
        this.cue("saved");
        this.show("GERED");
      }
      return;
    }
    if (this.inPlay > 0) {
      if (!this.tilted) this.rules.ballLost(this.inPlay);
      return;
    }
    this.cue("drain");
    if (this.phase === "attract") return this.reset();
    this.pause = this.tilted ? 1.4 : 2.6;
  }

  /** Bonus tellen, en dan de volgende bal of het einde. */
  private between(dt: number) {
    const last = this.pause;
    this.pause = Math.max(0, this.pause - dt);
    if (!this.tilted && !this.bonusShown && this.pause < 1.9) {
      this.bonusShown = true;
      const bonus = this.rules.bonus();
      if (bonus > 0) {
        this.add(bonus);
        this.cue("bonus");
        this.show("BONUS", bonus.toLocaleString("nl-NL"));
      }
    }
    if (this.pause > 0 || last <= 0) return;
    if (this.extraBalls > 0) {
      this.extraBalls--;
      this.nextBall();
      this.show("NOG EEN BAL", `BAL ${this.ballNr}`);
    } else if (this.ballNr >= this.table.balls) {
      this.phase = "over";
      this.cue("over");
      return;
    } else {
      this.ballNr++;
      this.nextBall();
      this.show(`BAL ${this.ballNr}`);
    }
    this.cue("ball");
  }

  // ---------- De kast speelt zichzelf ----------

  /** `skill` 0 is wild slaan, 1 is bijna altijd raak. */
  play(dt: number, skill: number) {
    if (this.waiting && !this.charging) this.charging = true;
    if (this.charging && this.charge > 0.25 + this.rng() * 0.75) this.pull(false);
    this.flippers.forEach((f, i) => {
      if (this.hold[i] > 0) {
        this.hold[i] -= dt;
        if (this.hold[i] <= 0) this.flip(f.button, false);
        return;
      }
      if (this.tilted || this.hold.some((h, k) => h > 0 && this.flippers[k].button === f.button)) return;
      let best = -1;
      for (const b of this.balls) {
        if (b.held > 0 || b.ramp >= 0 || b.onPlunger || b.layer !== (f.layer ?? 0) || b.vy < -80) continue;
        const cos = Math.cos(f.angle) * f.side, sin = Math.sin(f.angle);
        const rx = b.x - f.x, ry = b.y - f.y, along = rx * cos + ry * sin, over = (-rx * sin * f.side + ry * cos * f.side) * -1;
        if (along > 0 && along < f.length + 14 && over < 34 + Math.max(0, b.vy) * 0.02 && over > -6) best = Math.max(best, along);
      }
      if (best < 0) { this.plans[i] = null; return; }
      const plan = (this.plans[i] ??= { at: this.choose(i, skill) });
      if (best < plan.at) return;
      this.flip(f.button, true);
      this.hold[i] = 0.17;
      this.plans[i] = null;
    });
  }

  private choose(flipper: number, skill: number): number {
    const mine = this.layout.aims.filter((a) => a.flipper === flipper);
    const noise = (this.rng() + this.rng() + this.rng() - 1.5) * 34 * (1 - skill);
    const length = this.flippers[flipper].length;
    if (!mine.length || this.rng() > skill) return length * (0.35 + this.rng() * 0.6);
    const wants = this.rules.wants();
    const first = wants.find((w) => mine.some((a) => a.shot === w)), choice = mine.filter((a) => a.shot === first);
    const wanted: Aim | undefined = choice[Math.floor(this.rng() * choice.length)];
    const aim = wanted && this.rng() < 0.85 ? wanted : mine[Math.floor(this.rng() * mine.length)];
    return Math.min(length + 2, aim.at + noise);
  }

  /** Welk gat bij deze naam hoort. */
  holeAt(id: string): Hole {
    return this.layout.holes.find((h) => h.id === id)!;
  }
}
