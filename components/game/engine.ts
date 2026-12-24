// De Del Fuego-flipperkast: physics en spelregels, zonder beeld of geluid.

export const W = 540;
export const H = 960;
export const BALL_R = 11;
export const LETTERS = ["F", "U", "E", "G", "O"];
export const TOTAL_BALLS = 3;
/** De server weigert scores die sneller oplopen dan dit. Ruim boven wat haalbaar is. */
export const MAX_POINTS_PER_SECOND = 60_000;

const GRAVITY = 840;
const STEP = 1 / 1200;
const MAX_SPEED = 1750;

type Kind = "wall" | "rubber" | "sling" | "gate" | "target";
export type Segment = { ax: number; ay: number; bx: number; by: number; r: number; kind: Kind; id?: number };
export type Ball = {
  x: number; y: number; vx: number; vy: number; trail: number[];
  held: number; // seconden dat het gat hem nog vasthoudt
  onPlunger: boolean; restX: number; restY: number; rest: number;
};
export type Flipper = { px: number; py: number; side: 1 | -1; angle: number; omega: number; on: boolean };
export type GameEvent =
  | { type: "hit"; what: "bumper" | "sling" | "target" | "spin" | "lane" | "flip" | "launch" | "saucer" | "wall" | "nudge"; x: number; y: number; points: number }
  | { type: "show"; text: string; sub?: string; big?: boolean }
  | { type: "drain" | "over" | "tilt" | "multiball" | "jackpot" | "bank" | "fuego" | "extra" };

export const LANES = LETTERS.map((_, i) => ({ x: 144 + i * 56, y: 142 }));
export const BUMPERS = [{ x: 186, y: 290, r: 32 }, { x: 326, y: 290, r: 32 }, { x: 256, y: 392, r: 32 }];
export const SAUCER = { x: 450, y: 432, r: 15 };
export const SPINNER = { x: 49, y: 325 };
export const PLUNGER = { x: 508, y: 905 };
export const FLIPPER = { length: 70, r: 8, rest: 0.52, up: -0.5 };

const mirror = (s: Segment): Segment => ({ ...s, ax: 512 - s.bx, ay: s.by, bx: 512 - s.ax, by: s.ay });
const seg = (ax: number, ay: number, bx: number, by: number, kind: Kind = "wall", r = 3, id?: number): Segment => ({ ax, ay, bx, by, r, kind, id });

function buildWalls(): Segment[] {
  const out: Segment[] = [seg(20, 230, 20, 980), seg(524, 230, 524, 980), seg(492, 252, 492, 980)];
  const n = 40;
  const at = (i: number) => {
    const a = Math.PI + (i / n) * Math.PI;
    return [272 + 252 * Math.cos(a), 230 + 205 * Math.sin(a)] as const;
  };
  for (let i = 0; i < n; i++) out.push(seg(...at(i), ...at(i + 1)));
  out.push(seg(524, 214, 492, 252, "gate", 2));
  for (let i = 0; i <= 5; i++) out.push(seg(116 + i * 56, 122, 116 + i * 56, 160, "rubber", 4));
  out.push(seg(78, 254, 78, 400, "wall", 4));
  // Geleiders boven de doelen, zodat een vallende bal ze niet gratis omgooit.
  out.push(seg(20, 408, 40, 440), seg(492, 462, 472, 494));
  const left = [
    seg(60, 684, 60, 791), seg(60, 791, 172, 855.5),
    seg(102, 690, 102, 770, "rubber", 4), seg(102, 770, 158, 805, "rubber", 4), seg(102, 690, 158, 805, "sling", 4, 0),
  ];
  return [...out, ...left, ...left.map((s) => ({ ...mirror(s), id: s.kind === "sling" ? 1 : undefined }))];
}
export const WALLS = buildWalls();
export const TARGETS: Segment[] = [0, 1, 2].flatMap((i) => [
  seg(34, 452 + i * 42, 34, 484 + i * 42, "target", 5, i),
  seg(478, 506 + i * 42, 478, 538 + i * 42, "target", 5, i + 3),
]).sort((a, b) => a.id! - b.id!);

const newBall = (): Ball => ({
  x: PLUNGER.x, y: PLUNGER.y, vx: 0, vy: 0, trail: [], held: 0, onPlunger: true, restX: 0, restY: 0, rest: 0,
});

export class Pinball {
  phase: "attract" | "playing" | "over" = "attract";
  score = 0;
  ballNr = 1;
  mult = 1;
  letters = [false, false, false, false, false];
  targets = [true, true, true, true, true, true];
  balls: Ball[] = [];
  flippers: [Flipper, Flipper] = [
    { px: 172, py: 862, side: 1, angle: FLIPPER.rest, omega: 0, on: false },
    { px: 340, py: 862, side: -1, angle: FLIPPER.rest, omega: 0, on: false },
  ];
  bumperFlash = [0, 0, 0];
  slingFlash = [0, 0];
  laneFlash = [0, 0, 0, 0, 0];
  spin = 0;
  spinSpeed = 0;
  charge = 0;
  charging = false;
  lit = false; // INFERNO staat klaar in het gat
  multiball = false;
  tilted = false;
  skill = -1;
  saveLeft = 0;
  extraGiven = false;
  events: GameEvent[] = [];
  time = 0;
  rescues = 0;

  private carry = 0;
  private pending = 0; // ballen die nog afgeschoten moeten worden
  private pendingWait = 0;
  private nudges: number[] = [];
  private resetTargets: number[] = [0, 0];
  private aiHold = [0, 0];
  private overWait = 0;

  constructor(private rng: () => number = Math.random) {
    this.attract();
  }

  attract() {
    this.phase = "attract";
    this.reset();
  }

  start() {
    this.phase = "playing";
    this.reset();
    this.events.push({ type: "show", text: "BAL 1", sub: "SCHIET MAAR" });
  }

  private reset() {
    this.score = 0;
    this.ballNr = 1;
    this.extraGiven = false;
    this.targets.fill(true);
    this.letters.fill(false);
    this.nextBall();
  }

  private nextBall() {
    this.balls = [newBall()];
    this.mult = 1;
    this.lit = false;
    this.multiball = false;
    this.tilted = false;
    this.pending = 0;
    this.saveLeft = 0;
    this.charge = 0;
    this.charging = false;
    this.nudges = [];
    this.skill = Math.floor(this.rng() * 5);
  }

  get waiting() {
    return this.balls.some((b) => b.onPlunger);
  }

  private add(points: number) {
    if (this.tilted) return;
    const before = this.score;
    this.score += points;
    if (this.phase === "playing" && !this.extraGiven && before < 750_000 && this.score >= 750_000) {
      this.extraGiven = true;
      this.ballNr -= 1;
      this.events.push({ type: "extra" }, { type: "show", text: "EXTRA BAL", big: true });
    }
  }

  private hit(what: Extract<GameEvent, { type: "hit" }>["what"], x: number, y: number, points = 0) {
    const total = points * this.mult;
    if (total) this.add(total);
    this.events.push({ type: "hit", what, x, y, points: this.tilted ? 0 : total });
  }

  // ---------- Bediening ----------

  flip(side: 0 | 1, on: boolean) {
    const f = this.flippers[side];
    if (this.tilted) on = false;
    if (on && !f.on) {
      // Net als op een echte kast schuif je met de flippers de brandende letters door.
      if (side === 0) this.letters.push(this.letters.shift()!);
      else this.letters.unshift(this.letters.pop()!);
      this.hit("flip", f.px, f.py);
    }
    f.on = on;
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
    const ball = this.balls.find((b) => b.onPlunger);
    if (!ball) return;
    ball.onPlunger = false;
    ball.vy = -(880 + power * 800);
    ball.vx = 0;
    if (!auto) this.saveLeft = 12; // een geredde bal krijgt niet opnieuw bescherming
    this.hit("launch", ball.x, ball.y);
  }

  nudge(dir: -1 | 1) {
    if (this.phase !== "playing" || this.tilted) return;
    this.nudges = [...this.nudges.filter((t) => this.time - t < 4), this.time];
    for (const b of this.balls) {
      if (b.onPlunger || b.held) continue;
      b.vx += dir * 130;
      b.vy -= 90;
    }
    this.hit("nudge", W / 2, H / 2);
    if (this.nudges.length === 3) this.events.push({ type: "show", text: "PAS OP" });
    if (this.nudges.length > 3) {
      this.tilted = true;
      this.flip(0, false);
      this.flip(1, false);
      this.saveLeft = 0;
      this.pending = 0;
      this.events.push({ type: "tilt" }, { type: "show", text: "TILT", big: true });
    }
  }

  // ---------- Tijd ----------

  update(dt: number) {
    if (this.phase === "over") return;
    this.carry += Math.min(dt, 0.05);
    if (this.phase === "attract") this.play(dt);
    if (this.charging) this.charge = Math.min(1, this.charge + dt / 1.1);
    while (this.carry >= STEP) {
      this.carry -= STEP;
      this.time += STEP;
      this.step();
    }
    const fade = (a: number[]) => a.forEach((v, i) => (a[i] = Math.max(0, v - dt * 5)));
    fade(this.bumperFlash);
    fade(this.slingFlash);
    fade(this.laneFlash);
    this.saveLeft = this.waiting && !this.multiball ? this.saveLeft : Math.max(0, this.saveLeft - dt);
    this.spin += this.spinSpeed * dt;
    this.spinSpeed *= Math.exp(-dt * 1.6);
    if (Math.abs(this.spinSpeed) < 2) this.spinSpeed = 0;
    [0, 1].forEach((bank) => {
      if (this.resetTargets[bank] > 0 && (this.resetTargets[bank] -= dt) <= 0) this.targets.fill(true, bank * 3, bank * 3 + 3);
    });
    if (this.pending > 0 && (this.pendingWait -= dt) <= 0 && !this.waiting) {
      this.pending--;
      this.pendingWait = 0.9;
      this.balls.push(newBall());
      this.launch(0.55 + this.rng() * 0.4, true);
    }
    for (const b of this.balls) {
      b.trail.push(b.x, b.y);
      if (b.trail.length > 18) b.trail.splice(0, 2);
      this.rescue(b, dt);
    }
    if (this.overWait > 0 && (this.overWait -= dt) <= 0) {
      this.phase = "over";
      this.events.push({ type: "over" });
    }
  }

  /** Een bal die nergens meer heen rolt krijgt vanzelf een zetje. */
  private rescue(b: Ball, dt: number) {
    const cradled = this.flippers.some((f) => f.on) && b.y > 780;
    if (b.onPlunger || b.held || cradled || Math.hypot(b.x - b.restX, b.y - b.restY) > 5) {
      b.restX = b.x;
      b.restY = b.y;
      b.rest = 0;
    } else if ((b.rest += dt) > 2.5) {
      b.rest = 0;
      this.rescues++;
      b.vx = (this.rng() - 0.5) * 500;
      b.vy = -250 - this.rng() * 200;
    }
  }

  /** De kast speelt zichzelf zolang niemand op start drukt. */
  private play(dt: number) {
    if (this.waiting) {
      this.charge += dt * 0.9;
      if (this.charge > 0.45 + this.rng() * 0.6) {
        this.launch(Math.min(1, this.charge));
        this.charge = 0;
      }
    }
    this.flippers.forEach((f, i) => {
      if (this.aiHold[i] > 0) {
        this.aiHold[i] -= dt;
        if (this.aiHold[i] <= 0) this.flip(i as 0 | 1, false);
        return;
      }
      const close = this.balls.some((b) => {
        const along = (b.x - f.px) * f.side;
        const top = f.py + along * Math.tan(FLIPPER.rest);
        return along > 22 && along < 74 && b.y > top - 38 && b.y < top + 6 && b.vy > -60;
      });
      if (close && this.rng() < 0.5) {
        this.flip(i as 0 | 1, true);
        this.aiHold[i] = 0.16;
      }
    });
  }

  private step() {
    for (const f of this.flippers) {
      const goal = f.on ? FLIPPER.up : FLIPPER.rest;
      const speed = f.on ? -23 : 13;
      const next = f.angle + speed * STEP;
      const there = f.on ? next <= goal : next >= goal;
      f.omega = there ? 0 : speed;
      f.angle = there ? goal : next;
    }
    for (const b of [...this.balls]) this.move(b);
    for (let i = 0; i < this.balls.length; i++) for (let j = i + 1; j < this.balls.length; j++) this.collideBalls(this.balls[i], this.balls[j]);
  }

  private move(b: Ball) {
    if (b.onPlunger) {
      b.y = PLUNGER.y + (this.charging || this.phase === "attract" ? this.charge * 28 : 0);
      return;
    }
    if (b.held > 0) {
      b.held -= STEP;
      if (b.held <= 0) {
        b.held = 0;
        b.vx = -260 - this.rng() * 120;
        b.vy = 120;
        b.x -= 16;
        this.hit("saucer", b.x, b.y);
      }
      return;
    }
    b.vy += GRAVITY * STEP;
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

    for (const s of WALLS) this.collideSegment(b, s);
    for (const t of TARGETS) if (this.targets[t.id!]) this.collideSegment(b, t);
    for (let i = 0; i < 3; i++) this.collideBumper(b, i);
    for (const f of this.flippers) this.collideFlipper(b, f);
    this.triggers(b, px, py);

    if (b.x > 494 && b.y >= PLUNGER.y && b.vy >= 0) {
      Object.assign(b, { ...newBall(), trail: b.trail });
      if (this.multiball || this.balls.length > 1) this.launch(0.6 + this.rng() * 0.3, true);
    } else if (b.y > H + 30) this.drain(b);
  }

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

  private collideSegment(b: Ball, s: Segment) {
    const dx = s.bx - s.ax, dy = s.by - s.ay;
    const t = Math.max(0, Math.min(1, ((b.x - s.ax) * dx + (b.y - s.ay) * dy) / (dx * dx + dy * dy)));
    let nx = b.x - (s.ax + t * dx), ny = b.y - (s.ay + t * dy);
    const d = Math.hypot(nx, ny), reach = BALL_R + s.r;
    if (d >= reach || d === 0) return;
    if (s.kind === "gate") {
      // Klepje bij de afschietbaan: van onderen open, van boven dicht.
      const len = Math.hypot(dx, dy);
      const ux = dy / len, uy = -dx / len;
      const up = uy < 0 ? 1 : -1;
      if ((nx * ux + ny * uy) * up <= 0 || (b.vx * ux + b.vy * uy) * up > 0) return;
    }
    nx /= d;
    ny /= d;
    const force = this.bounce(b, nx, ny, reach - d, s.kind === "wall" || s.kind === "gate" ? 0.38 : 0.62);
    if (s.kind === "target" && force > 25) this.dropTarget(s.id!, b);
    else if (s.kind === "sling" && force > 70 && !this.tilted && nx * (s.id ? -1 : 1) > 0) {
      b.vx += nx * 430;
      b.vy += ny * 430;
      this.slingFlash[s.id!] = 1;
      this.hit("sling", b.x, b.y, 300);
    } else if (force > 330) this.hit("wall", b.x, b.y);
  }

  private collideBumper(b: Ball, i: number) {
    const c = BUMPERS[i];
    const nx = b.x - c.x, ny = b.y - c.y, d = Math.hypot(nx, ny), reach = BALL_R + c.r;
    if (d >= reach || d === 0) return;
    const force = this.bounce(b, nx / d, ny / d, reach - d, 0.6);
    if (!force || this.tilted) return;
    const out = (b.vx * nx + b.vy * ny) / d;
    if (out < 560) {
      b.vx += (nx / d) * (560 - out);
      b.vy += (ny / d) * (560 - out);
    }
    this.bumperFlash[i] = 1;
    this.hit("bumper", b.x, b.y, 1000);
  }

  private collideFlipper(b: Ball, f: Flipper) {
    const cos = Math.cos(f.angle) * f.side, sin = Math.sin(f.angle);
    const rx = b.x - f.px, ry = b.y - f.py;
    const t = Math.max(0, Math.min(FLIPPER.length, rx * cos + ry * sin));
    const cx = cos * t, cy = sin * t;
    const nx = rx - cx, ny = ry - cy, d = Math.hypot(nx, ny), reach = BALL_R + FLIPPER.r;
    if (d >= reach || d === 0) return;
    const w = f.omega * f.side;
    this.bounce(b, nx / d, ny / d, reach - d, 0.34, -w * cy, w * cx);
  }

  private collideBalls(a: Ball, b: Ball) {
    if (a.onPlunger || b.onPlunger || a.held || b.held) return;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d >= BALL_R * 2 || d === 0) return;
    const nx = dx / d, ny = dy / d, half = (BALL_R * 2 - d) / 2;
    a.x -= nx * half;
    a.y -= ny * half;
    b.x += nx * half;
    b.y += ny * half;
    const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (v <= 0) return;
    a.vx -= v * nx * 0.95;
    a.vy -= v * ny * 0.95;
    b.vx += v * nx * 0.95;
    b.vy += v * ny * 0.95;
  }

  // ---------- Regels ----------

  private triggers(b: Ball, px: number, py: number) {
    if (this.tilted) return;
    LANES.forEach((l, i) => {
      if (Math.abs(b.x - l.x) < 24 && py < l.y !== b.y < l.y) this.lane(i, b);
    });
    if (b.x < 78 && py < SPINNER.y !== b.y < SPINNER.y) {
      this.spinSpeed = -b.vy / 14;
      const turns = Math.min(12, 1 + Math.floor(Math.abs(b.vy) / 110));
      this.hit("spin", SPINNER.x, SPINNER.y, 400 * turns);
    }
    const d = Math.hypot(b.x - SAUCER.x, b.y - SAUCER.y);
    if (d < 13 && Math.hypot(b.vx, b.vy) < 1050 && Math.hypot(px - SAUCER.x, py - SAUCER.y) >= 13) this.saucer(b);
  }

  private lane(i: number, b: Ball) {
    this.laneFlash[i] = 1;
    if (this.skill >= 0) {
      if (this.skill === i) {
        this.add(25_000);
        this.events.push({ type: "show", text: "SKILL SHOT", sub: "25.000" });
      }
      this.skill = -1;
    }
    this.hit("lane", b.x, b.y, this.letters[i] ? 1000 : 5000);
    this.letters[i] = true;
    if (!this.letters.every(Boolean)) return;
    this.letters.fill(false);
    this.add(50_000);
    this.mult = Math.min(5, this.mult + 1);
    this.lit = !this.multiball;
    this.events.push({ type: "fuego" }, { type: "show", text: "FUEGO!", sub: this.lit ? "RAAK HET GAT" : `SCORE X${this.mult}`, big: true });
  }

  private dropTarget(id: number, b: Ball) {
    this.targets[id] = false;
    this.hit("target", b.x, b.y, 4000);
    const bank = id < 3 ? 0 : 1;
    if (this.targets.slice(bank * 3, bank * 3 + 3).some(Boolean)) return;
    this.resetTargets[bank] = 1.2;
    this.add(30_000 * this.mult);
    this.saveLeft = Math.max(this.saveLeft, 6);
    this.events.push({ type: "bank" }, { type: "show", text: "RIJ OM!", sub: `${(30_000 * this.mult).toLocaleString("nl-NL")}` });
  }

  private saucer(b: Ball) {
    Object.assign(b, { x: SAUCER.x, y: SAUCER.y, vx: 0, vy: 0, held: 0.9 });
    this.hit("saucer", b.x, b.y, 10_000);
    if (this.multiball) {
      this.add(75_000);
      this.events.push({ type: "jackpot" }, { type: "show", text: "JACKPOT", sub: "75.000", big: true });
    } else if (this.lit) {
      this.lit = false;
      this.multiball = true;
      this.pending = 2;
      this.pendingWait = 0.6;
      this.saveLeft = 14;
      b.held = 1.8;
      this.events.push({ type: "multiball" }, { type: "show", text: "INFERNO", sub: "3 BALLEN", big: true });
    } else {
      const dark = this.letters.flatMap((on, i) => (on ? [] : [i]));
      const free = dark[Math.floor(this.rng() * dark.length)];
      if (dark.length > 1) {
        this.letters[free] = true;
        this.laneFlash[free] = 1;
        this.events.push({ type: "show", text: `LETTER ${LETTERS[free]}`, sub: "CADEAU" });
      }
    }
  }

  private drain(b: Ball) {
    this.balls = this.balls.filter((x) => x !== b);
    if (this.saveLeft > 0 && !this.tilted) {
      this.pending++;
      this.pendingWait = Math.max(this.pendingWait, 0.4);
      if (!this.multiball) {
        this.saveLeft = 0;
        this.events.push({ type: "show", text: "GERED!", sub: "SPEEL DOOR" });
      }
      return;
    }
    if (this.balls.length + this.pending > 1) return;
    if (this.multiball && this.balls.length + this.pending === 1) {
      this.multiball = false;
      return;
    }
    if (this.balls.length + this.pending > 0) return;
    this.events.push({ type: "drain" });
    if (this.phase === "attract") return this.reset();
    if (this.ballNr >= TOTAL_BALLS) {
      this.overWait = 1.2;
      this.events.push({ type: "show", text: "GAME OVER", big: true });
      return;
    }
    this.ballNr++;
    this.nextBall();
    this.events.push({ type: "show", text: `BAL ${this.ballNr}`, sub: this.ballNr === TOTAL_BALLS ? "DE LAATSTE" : undefined });
  }
}
