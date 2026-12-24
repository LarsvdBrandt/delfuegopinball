import { BALL_R, BUMPERS, FLIPPER, type GameEvent, H, LANES, LETTERS, type Pinball, PLUNGER, SAUCER, SPINNER, TARGETS, W, WALLS } from "./engine";

type Particle = { x: number; y: number; vx: number; vy: number; life: number; size: number };
type Popup = { x: number; y: number; text: string; life: number };
type Ctx = CanvasRenderingContext2D;

const FONT = "italic 800";
const family = () => getComputedStyle(document.body).fontFamily;

export class Renderer {
  private ctx: Ctx;
  private base = document.createElement("canvas");
  private glow = document.createElement("canvas");
  private particles: Particle[] = [];
  private popups: Popup[] = [];
  private flash = 0;
  private shake = 0;
  private time = 0;
  private font = family();
  scale = 1;

  constructor(private canvas: HTMLCanvasElement, private logo: HTMLImageElement | null, private calm: boolean) {
    this.ctx = canvas.getContext("2d")!;
    this.glow.width = this.glow.height = 128;
    const g = this.glow.getContext("2d")!;
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,196,90,1)");
    r.addColorStop(0.3, "rgba(255,110,10,.55)");
    r.addColorStop(1, "rgba(225,29,12,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  }

  setLogo(logo: HTMLImageElement) {
    this.logo = logo;
    this.resize(true);
  }

  resize(force = false) {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const width = Math.round(this.canvas.clientWidth * dpr);
    if (!width || (!force && width === this.canvas.width)) return;
    this.canvas.width = this.base.width = width;
    this.canvas.height = this.base.height = Math.round((width * H) / W);
    this.scale = width / W;
    this.paintBase();
  }

  react(events: GameEvent[]) {
    for (const e of events) {
      if (e.type === "hit") {
        const amount = { bumper: 14, sling: 9, target: 11, saucer: 16, wall: 2, lane: 8, spin: 5, flip: 0, launch: 12, nudge: 0 }[e.what];
        for (let i = 0; i < amount && this.particles.length < 260; i++) {
          const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 260;
          this.particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, life: 0.35 + Math.random() * 0.5, size: 1.5 + Math.random() * 2.5 });
        }
        if (e.points >= 1000) this.popups.push({ x: Math.min(440, Math.max(70, e.x)), y: e.y - 20, text: e.points.toLocaleString("nl-NL"), life: 0.8 });
        if (e.what === "nudge") this.shake = 1;
      } else if (e.type === "jackpot" || e.type === "multiball" || e.type === "fuego" || e.type === "extra") this.flash = 1;
      else if (e.type === "tilt") this.shake = 1.6;
    }
    if (this.popups.length > 14) this.popups.splice(0, this.popups.length - 14);
  }

  private light(ctx: Ctx, x: number, y: number, r: number, alpha: number) {
    if (alpha <= 0.01) return;
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.drawImage(this.glow, x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  private text(ctx: Ctx, text: string, x: number, y: number, size: number, fill: string, stretch: CanvasFontStretch = "condensed") {
    ctx.font = `${FONT} ${size}px ${this.font}`;
    ctx.fontStretch = stretch;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
  }

  /** Alles wat stilstaat: speelveld, tekening, rails. Een keer tekenen is genoeg. */
  private paintBase() {
    const ctx = this.base.getContext("2d")!;
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#1c0805");
    bg.addColorStop(0.45, "#260b06");
    bg.addColorStop(0.8, "#4a1007");
    bg.addColorStop(1, "#120503");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(20, H);
    ctx.lineTo(20, 230);
    ctx.ellipse(272, 230, 252, 205, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(524, H);
    ctx.clip();

    // Vlammen in de lagen van het logo: rood, oranje, goud.
    const flame = new Path2D("M0 0C-46-58-10-104-26-168C6-140 18-112 14-84C34-104 38-138 30-176C70-128 74-52 44 0Z");
    const row = (y: number, s: number, color: string, shift: number, alpha: number) => {
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;
      for (let i = 0; i < 9; i++) {
        ctx.save();
        ctx.translate(-20 + i * 68 + shift, y);
        const k = s * (0.8 + 0.45 * Math.abs(Math.sin(i * 2.1 + shift)));
        ctx.scale(i % 2 ? -k : k, k);
        ctx.fill(flame);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };
    row(H + 10, 3.1, "#6d0a0a", 0, 0.85);
    row(H + 20, 2.3, "#b3160b", 30, 0.7);
    row(H + 30, 1.6, "#ff6a00", 8, 0.6);
    row(H + 34, 0.95, "#ffb81c", 40, 0.6);
    ctx.strokeStyle = "rgba(255,106,0,.13)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * 60, 330 + Math.sin(a) * 60);
      ctx.lineTo(256 + Math.cos(a) * 340, 330 + Math.sin(a) * 340);
      ctx.stroke();
    }
    const dark = ctx.createRadialGradient(256, 585, 40, 256, 585, 210);
    dark.addColorStop(0, "rgba(7,4,3,.92)");
    dark.addColorStop(0.6, "rgba(7,4,3,.6)");
    dark.addColorStop(1, "rgba(7,4,3,0)");
    ctx.fillStyle = dark;
    ctx.fillRect(20, 360, 480, 430);
    if (this.logo) {
      const w = 232, h = (w * this.logo.naturalHeight) / this.logo.naturalWidth;
      ctx.drawImage(this.logo, 256 - w / 2, 580 - h / 2, w, h);
    }
    ctx.fillStyle = "rgba(7,4,3,.55)";
    ctx.fillRect(493, 252, 31, H);
    ctx.restore();

    // Buitenkant van de kast
    ctx.fillStyle = "#0a0504";
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.moveTo(20, H);
    ctx.lineTo(20, 230);
    ctx.ellipse(272, 230, 252, 205, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(524, H);
    ctx.closePath();
    ctx.fill("evenodd");

    // Slingshots
    for (const m of [0, 1]) {
      ctx.save();
      if (m) { ctx.translate(512, 0); ctx.scale(-1, 1); }
      const g = ctx.createLinearGradient(102, 690, 140, 800);
      g.addColorStop(0, "#ffb81c");
      g.addColorStop(1, "#e11d0c");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(102, 692); ctx.lineTo(102, 770); ctx.lineTo(158, 804); ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.lineCap = "round";
    const line = (s: (typeof WALLS)[number], color: string, width: number, dy = 0) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(s.ax, s.ay + dy);
      ctx.lineTo(s.bx, s.by + dy);
      ctx.stroke();
    };
    const solid = WALLS.filter((s) => s.kind !== "gate");
    solid.forEach((s) => line(s, "rgba(0,0,0,.55)", s.r * 2 + 3, 5));
    solid.forEach((s) => line(s, s.kind === "wall" ? "#6b6764" : "#7c0d08", s.r * 2 + 1));
    solid.forEach((s) => line(s, s.kind === "wall" ? "#f1eeea" : "#ff5a2a", s.r * 0.8, -1));
    ctx.fillStyle = "#050202";
    ctx.beginPath(); ctx.arc(SAUCER.x, SAUCER.y, SAUCER.r + 2, 0, 7); ctx.fill();
    ctx.strokeStyle = "#cfcac5";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  private lamp(ctx: Ctx, x: number, y: number, r: number, on: number, label: string, size = r * 1.2) {
    ctx.fillStyle = on > 0.5 ? "#ffb81c" : "#3a150c";
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = on > 0.5 ? "#fff3d0" : "#6b2a17";
    ctx.lineWidth = 2;
    ctx.stroke();
    if (label) this.text(ctx, label, x, y + 1, size, on > 0.5 ? "#2a0a02" : "#a0654c");
    if (on > 0.5) this.light(ctx, x, y, r * 3.2, 0.5);
  }

  draw(game: Pinball, dt: number) {
    const ctx = this.ctx;
    this.time += dt;
    this.shake = Math.max(0, this.shake - dt * 4);
    this.flash = Math.max(0, this.flash - dt * 1.6);
    const sx = this.calm ? 0 : Math.sin(this.time * 70) * this.shake * 5;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.base, 0, 0);
    ctx.setTransform(this.scale, 0, 0, this.scale, sx * this.scale, 0);
    const blink = Math.sin(this.time * 9) > 0;

    LANES.forEach((l, i) => {
      const on = game.letters[i] || game.laneFlash[i] > 0 || (game.skill === i && blink) ? 1 : 0;
      this.lamp(ctx, l.x, l.y + 44, 15, on, LETTERS[i], 21);
    });
    for (let i = 2; i <= 5; i++) this.lamp(ctx, 256 + (i - 3.5) * 44, 742, 14, game.mult >= i ? 1 : 0, `${i}×`, 16);
    if (game.phase !== "attract") this.lamp(ctx, 256, 918, 13, game.saveLeft > 0 && (game.saveLeft > 3 || blink) ? 1 : 0, "↺", 18);

    const ready = game.lit || game.multiball;
    for (let i = 0; i < 3; i++) {
      const on = ready && Math.floor(this.time * 8) % 3 === i;
      ctx.fillStyle = on ? "#ffb81c" : "#4a1c0e";
      ctx.save();
      ctx.translate(SAUCER.x - 22 - (2 - i) * 13, SAUCER.y + 32 + (2 - i) * 20);
      ctx.rotate(0.58);
      ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(9, 7); ctx.lineTo(-9, 7); ctx.fill();
      ctx.restore();
    }
    if (ready) this.light(ctx, SAUCER.x, SAUCER.y, 60, blink ? 0.9 : 0.35);

    // Spinner
    const face = Math.cos(game.spin);
    ctx.fillStyle = face > 0 ? "#ffb81c" : "#e11d0c";
    ctx.fillRect(28, SPINNER.y - 11 * Math.abs(face), 42, Math.max(2, 22 * Math.abs(face)));
    ctx.fillStyle = "#d8d4cf";
    ctx.fillRect(22, SPINNER.y - 1.5, 54, 3);

    TARGETS.forEach((t, i) => {
      const up = game.targets[i];
      ctx.lineCap = "round";
      ctx.strokeStyle = up ? "#ffb81c" : "#2a100a";
      ctx.lineWidth = up ? 11 : 5;
      ctx.beginPath(); ctx.moveTo(t.ax, t.ay); ctx.lineTo(t.bx, t.by); ctx.stroke();
      if (up) {
        ctx.strokeStyle = "#e11d0c";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(t.ax, t.ay + 5); ctx.lineTo(t.bx, t.by - 5); ctx.stroke();
      }
    });

    BUMPERS.forEach((b, i) => {
      const f = game.bumperFlash[i];
      ctx.fillStyle = "rgba(0,0,0,.5)";
      ctx.beginPath(); ctx.arc(b.x + 3, b.y + 9, b.r + 2, 0, 7); ctx.fill();
      ctx.fillStyle = "#d9d5d0";
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r + f * 4, 0, 7); ctx.fill();
      ctx.fillStyle = "#8d1010";
      ctx.beginPath(); ctx.arc(b.x, b.y - 2, b.r - 5 + f * 3, 0, 7); ctx.fill();
      const cap = ctx.createRadialGradient(b.x - 6, b.y - 12, 2, b.x, b.y - 4, b.r - 8);
      cap.addColorStop(0, f > 0.1 ? "#ffffff" : "#ffdf8a");
      cap.addColorStop(0.5, f > 0.1 ? "#ffd257" : "#ff8a12");
      cap.addColorStop(1, "#e1350c");
      ctx.fillStyle = cap;
      ctx.beginPath(); ctx.arc(b.x, b.y - 4, b.r - 9, 0, 7); ctx.fill();
      this.light(ctx, b.x, b.y, 80, 0.16 + f * 0.9);
    });
    game.slingFlash.forEach((f, i) => this.light(ctx, i ? 512 - 126 : 126, 748, 80, f * 0.9));

    // Klepje en plunjer
    ctx.strokeStyle = "#ff8a3a";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(524, 214); ctx.lineTo(492, 252); ctx.stroke();
    const pull = PLUNGER.y + 14 + game.charge * 28;
    ctx.fillStyle = "#d9d5d0";
    ctx.fillRect(498, pull, 20, 6);
    ctx.fillStyle = "#e11d0c";
    ctx.fillRect(504, pull + 6, 8, H - pull);
    if (game.charging) this.light(ctx, 508, pull, 26 + game.charge * 40, 0.4 + game.charge * 0.6);

    for (const f of game.flippers) {
      ctx.save();
      ctx.translate(f.px, f.py);
      ctx.scale(f.side, 1);
      ctx.rotate(f.angle);
      const shape = (r0: number, r1: number, dy: number) => {
        ctx.beginPath();
        ctx.arc(0, dy, r0, Math.PI / 2, Math.PI * 1.5);
        ctx.arc(FLIPPER.length, dy, r1, -Math.PI / 2, Math.PI / 2);
        ctx.closePath();
        ctx.fill();
      };
      ctx.fillStyle = "rgba(0,0,0,.5)";
      shape(12, 9, 7);
      ctx.fillStyle = "#e11d0c";
      shape(12, 8.5, 0);
      ctx.fillStyle = "#fbf6ef";
      shape(8, 5, -0.5);
      ctx.fillStyle = "#ff6a00";
      ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, 7); ctx.fill();
      ctx.restore();
    }

    for (const b of game.balls) {
      if (b.held) this.light(ctx, b.x, b.y, 50, blink ? 0.9 : 0.3);
      if (!this.calm && !b.onPlunger)
        for (let i = 0; i < b.trail.length; i += 2) this.light(ctx, b.trail[i], b.trail[i + 1], 6 + i * 0.6, (i / b.trail.length) * 0.28);
      ctx.fillStyle = "rgba(0,0,0,.45)";
      ctx.beginPath(); ctx.arc(b.x + 4, b.y + 8, BALL_R, 0, 7); ctx.fill();
      const g = ctx.createRadialGradient(b.x - 4, b.y - 5, 1, b.x, b.y, BALL_R);
      g.addColorStop(0, "#fff");
      g.addColorStop(0.35, "#d5d2ce");
      g.addColorStop(0.75, "#6f6b68");
      g.addColorStop(1, "#ff8b35");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(b.x, b.y, BALL_R, 0, 7); ctx.fill();
    }

    this.particles = this.particles.filter((p) => (p.life -= dt) > 0);
    ctx.globalCompositeOperation = "lighter";
    for (const p of this.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt;
      ctx.fillStyle = p.life > 0.45 ? "#ffd257" : p.life > 0.22 ? "#ff7a10" : "#c21b0a";
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalCompositeOperation = "source-over";
    this.popups = this.popups.filter((p) => (p.life -= dt) > 0);
    for (const p of this.popups) {
      p.y -= 46 * dt;
      ctx.globalAlpha = Math.min(1, p.life * 2.4);
      this.text(ctx, p.text, p.x + 1.5, p.y + 1.5, 21, "#1a0501");
      this.text(ctx, p.text, p.x, p.y, 21, "#fff1cf");
      ctx.globalAlpha = 1;
    }
    if (this.flash > 0 && !this.calm) {
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = `rgba(255,110,10,${this.flash * 0.35})`;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
    }
    if (game.tilted) {
      ctx.fillStyle = "rgba(0,0,0,.45)";
      ctx.fillRect(0, 0, W, H);
    }
  }
}
