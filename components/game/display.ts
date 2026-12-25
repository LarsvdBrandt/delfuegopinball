// De schermen boven de kast: puntjes, segmenten of draaiende rollen, elk uit zijn eigen tijd.
import { DotScreen, eachDot, textWidth } from "@/lib/dots";
import { number } from "@/lib/format";
import type { Machine } from "./engine";
import type { GameEvent } from "./types";

export type Show = Extract<GameEvent, { type: "show" }>;
export type View = { g: Machine; now: number; show: Show | null; idle: string[]; calm: boolean };
export interface Display {
  paint(ctx: CanvasRenderingContext2D, w: number, h: number, v: View): void;
}

const wait = (g: Machine) => g.waiting && !g.charging && g.phase === "playing" && g.inPlay === 1;

// ---------- Puntjesscherm ----------

/** Cijfers met smalle punten ertussen, zodat ook honderden miljoenen passen. */
const scoreWidth = (t: string, k: number) => [...t].reduce((w, c) => w + (c === "." ? 3 : 6) * k, -k);

class Dots implements Display {
  private screen = new DotScreen(128, 32);

  paint(ctx: CanvasRenderingContext2D, w: number, h: number, { g, now, show, idle, calm }: View) {
    const s = this.screen;
    s.clear();
    if (g.phase === "attract") {
      if (!calm) s.fire(0.5);
      this.line(idle[Math.floor(now / 2200) % idle.length], 8);
    } else if (show) {
      if (show.big && !calm) this.scene(show.scene, now);
      if (!show.big || calm || Math.floor(now / 110) % 4) this.line(show.text, show.sub ? 3 : 9);
      if (show.sub) s.text(show.sub, 22, { v: 3 });
    } else {
      const text = number(g.score), k = scoreWidth(text, 2) <= 126 ? 2 : 1;
      let x = Math.round((128 - scoreWidth(text, k)) / 2);
      for (const c of text) {
        eachDot(c, c === "." ? x - 2 * k : x, k === 2 ? 3 : 7, k, (px, py) => s.dot(px, py, 3));
        x += (c === "." ? 3 : 6) * k;
      }
      s.text(wait(g) && Math.floor(now / 500) % 2 ? "HOU VAST, LAAT LOS" : g.rules.line(), 23, { v: 2 });
    }
    s.draw(ctx, w, h);
  }

  private line(text: string, y: number) {
    const k = textWidth(text, 2) <= 126 ? 2 : 1;
    this.screen.text(text, k === 2 ? y : y + 4, { scale: k });
  }

  private scene(name: Show["scene"], now: number) {
    const s = this.screen, t = now / 1000;
    if (name === "water") {
      for (let x = 0; x < s.w; x++) {
        const top = 25 + Math.sin(x * 0.16 + t * 7) * 2.4 + Math.sin(x * 0.07 - t * 4) * 2;
        for (let y = Math.floor(top); y < s.h; y++) s.dot(x, y, y < top + 1 ? 3 : 1);
      }
      for (let i = 0; i < 16; i++) s.dot((i * 53) % 128, (i * 17 + t * 46) % 32, 2);
    } else if (name === "ballen") {
      for (let i = 0; i < 3; i++) {
        const cx = 22 + i * 42, cy = 26 - Math.abs(Math.sin(t * 5 + i)) * 18;
        for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= 10) s.dot(cx + x, cy + y, x + y < -2 ? 3 : 1);
      }
    } else if (name === "flits") {
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * 6.283, r = (t * 90 + i * 11) % 76;
        s.dot(64 + Math.cos(a) * r, 16 + Math.sin(a) * r * 0.5, 1 + (i % 2));
      }
    } else s.fire(0.8);
  }
}

// ---------- Segmenten ----------

// a boven, b c rechts, d onder, e f links, g h midden, i j k l m n schuin en recht in het midden
const S: Record<string, string> = {
  "0": "abcdef", "1": "bc", "2": "abdegh", "3": "abcdgh", "4": "bcfgh", "5": "acdfgh", "6": "acdefgh", "7": "abc", "8": "abcdefgh", "9": "abcdfgh",
  A: "abcefgh", B: "abcdhjm", C: "adef", D: "abcdjm", E: "adefgh", F: "aefg", G: "acdefh", H: "bcefgh", I: "adjm", J: "bcde", K: "efgkn",
  L: "def", M: "bcefik", N: "bcefin", O: "abcdef", P: "abefgh", Q: "abcdefn", R: "abefghn", S: "acdfgh", T: "ajm", U: "bcdef", V: "efkl",
  W: "bcefln", X: "ikln", Y: "ikm", Z: "adkl", "-": "gh", "+": "ghjm", "'": "k", "/": "kl",
};
function segment(ctx: CanvasRenderingContext2D, ch: string, x: number, y: number, w: number, h: number, on: string, off: string) {
  const m = h / 2, c = w / 2, i = w * 0.1;
  const L: Record<string, [number, number, number, number]> = {
    a: [i, 0, w - i, 0], b: [w, i, w, m - i], c: [w, m + i, w, h - i], d: [i, h, w - i, h], e: [0, m + i, 0, h - i], f: [0, i, 0, m - i],
    g: [i, m, c - i, m], h: [c + i, m, w - i, m], i: [i * 1.6, i * 2, c - i, m - i * 1.4], j: [c, i, c, m - i], k: [w - i * 1.6, i * 2, c + i, m - i * 1.4],
    l: [c - i, m + i * 1.4, i * 1.6, h - i * 2], m: [c, m + i, c, h - i], n: [c + i, m + i * 1.4, w - i * 1.6, h - i * 2],
  };
  const lit = S[ch] ?? "";
  for (const pass of [0, 1]) {
    ctx.strokeStyle = pass ? on : off;
    ctx.beginPath();
    for (const k in L) if (lit.includes(k) === !!pass) {
      const [x0, y0, x1, y1] = L[k];
      ctx.moveTo(x + x0 + (h - y0) * 0.1, y + y0); ctx.lineTo(x + x1 + (h - y1) * 0.1, y + y1);
    }
    ctx.stroke();
  }
}
class Segments implements Display {
  paint(ctx: CanvasRenderingContext2D, w: number, h: number, { g, now, show, idle }: View) {
    ctx.fillStyle = "#0b0402";
    ctx.fillRect(0, 0, w, h);
    const blink = Math.floor(now / 140) % 4 > 0;
    const top = g.phase === "attract" ? idle[Math.floor(now / 2200) % idle.length] : show ? (show.big && !blink ? "" : show.text) : number(g.score);
    const low = g.phase === "attract" ? "" : show?.sub ?? (wait(g) && Math.floor(now / 500) % 2 ? "HOU VAST LAAT LOS" : g.rules.line());
    this.row(ctx, top, w, h * 0.14, h * 0.42, 13, "#ff7a1a", "#2a1006");
    this.row(ctx, low, w, h * 0.7, h * 0.18, 26, "#ffb340", "#200c05");
  }
  private row(ctx: CanvasRenderingContext2D, text: string, w: number, y: number, h: number, cells: number, on: string, off: string) {
    const chars: { ch: string; dot: boolean }[] = [];
    for (const ch of text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase()) {
      if (ch === "." && chars.length) chars[chars.length - 1].dot = true;
      else chars.push({ ch, dot: false });
    }
    const n = Math.max(cells, chars.length), step = (w * 0.95) / n, cw = step * 0.62;
    const lead = Math.floor((n - chars.length) / 2);
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(1.3, cw * 0.15);
    for (let i = 0; i < n; i++) {
      const c = chars[i - lead], x = w * 0.025 + i * step + step * 0.12;
      segment(ctx, c?.ch ?? " ", x, y, cw, h, on, off);
      if (c?.dot) { ctx.fillStyle = on; ctx.beginPath(); ctx.arc(x + cw * 1.24, y + h, ctx.lineWidth * 0.75, 0, 7); ctx.fill(); }
    }
  }
}

// ---------- Telrollen ----------

class Reels implements Display {
  private at: number[] = [];
  private last = 0;

  paint(ctx: CanvasRenderingContext2D, w: number, h: number, { g, now, show, idle }: View) {
    const dt = Math.min(0.1, (now - this.last) / 1000), font = getComputedStyle(document.body).fontFamily;
    this.last = now;
    ctx.fillStyle = "#7c0d08";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#a3160a";
    for (let i = -1; i < 14; i++) { ctx.beginPath(); ctx.moveTo(i * w * 0.08, h); ctx.lineTo((i + 0.5) * w * 0.08, h); ctx.lineTo((i + 1) * w * 0.08, 0); ctx.lineTo((i + 0.5) * w * 0.08, 0); ctx.fill(); }
    const digits = 5, rw = w * 0.105, rh = h * 0.62, x0 = w / 2 - (digits * rw) / 2, y0 = h * 0.1;
    const label = (t: string, x: number, on: boolean, y = h * 0.86, size = h * 0.15) => {
      ctx.font = `800 ${size}px ${font}`;
      ctx.fontStretch = "condensed";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = on ? "#ffe9b0" : "#4d0805";
      ctx.fillText(t, x, y);
    };
    ctx.fillStyle = "#1a0703";
    ctx.fillRect(x0 - w * 0.012, y0 - h * 0.045, digits * rw + w * 0.024, rh + h * 0.09);
    for (let i = 0; i < digits; i++) {
      const want = Math.floor(g.score / 10 ** (digits - 1 - i)) % 10, at = (this.at[i] ??= 0);
      const gap = (want - at + 10) % 10;
      this.at[i] = gap < 0.02 || gap > 9.98 ? want : (at + Math.min(gap, dt * 14)) % 10;
      const x = x0 + i * rw, base = Math.floor(this.at[i]), off = this.at[i] - base;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 1, y0, rw - 2, rh);
      ctx.clip();
      ctx.fillStyle = "#f6ecd2";
      ctx.fillRect(x, y0, rw, rh);
      ctx.font = `800 ${rh * 0.86}px ${font}`;
      ctx.fontStretch = "semi-condensed";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#1a0b06";
      ctx.fillText(String(base), x + rw / 2, y0 + rh * (0.53 - off));
      ctx.fillText(String((base + 1) % 10), x + rw / 2, y0 + rh * (1.53 - off));
      const shade = ctx.createLinearGradient(0, y0, 0, y0 + rh);
      shade.addColorStop(0, "rgba(0,0,0,.55)"); shade.addColorStop(0.28, "rgba(0,0,0,0)"); shade.addColorStop(0.72, "rgba(0,0,0,0)"); shade.addColorStop(1, "rgba(0,0,0,.6)");
      ctx.fillStyle = shade;
      ctx.fillRect(x, y0, rw, rh);
      ctx.restore();
    }
    const side = (t: string, x: number, on: boolean, y: number) => label(t, x, on, y, h * 0.17);
    side("TILT", w * 0.1, g.tilted, h * 0.3);
    side("VRIJE BAL", w * 0.1, g.extraBalls > 0, h * 0.6);
    side("GAME", w * 0.9, g.phase !== "playing", h * 0.3);
    side("OVER", w * 0.9, g.phase !== "playing", h * 0.6);
    if (g.phase === "attract") label(idle[Math.floor(now / 2200) % idle.length], w / 2, true);
    else if (show && !/^BAL \d/.test(show.text)) label(show.sub ? `${show.text}  ${show.sub}` : show.text, w / 2, Math.floor(now / 160) % 3 > 0);
    else for (let i = 1; i <= g.table.balls; i++) label(String(i), w / 2 + (i - (g.table.balls + 1) / 2) * w * 0.07, g.phase === "playing" && g.ballNr === i);
  }
}

export const makeDisplay = (kind: "dots" | "segmenten" | "rollen"): Display => (kind === "segmenten" ? new Segments() : kind === "rollen" ? new Reels() : new Dots());
