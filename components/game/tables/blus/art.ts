import type { Art } from "../../art";
import { blaze, BLUE, C, canvas, type Ctx, disc, FIRE, LIFT } from "../../paint";
import type { Renderer } from "../../render";
import { FLAMES, H, layout, SHOTS, W } from "./layout";
import type { BlusRules } from "./rules";

// Voor toestellen zonder 3D: dezelfde tafel, recht van boven. De tekening is het speelveld van de grote kast.
let veld: HTMLImageElement | null = null, platen: HTMLImageElement | null = null;
const laad = async () => {
  const haal = async (naam: string) => { const i = new Image(); i.src = `/spel/blus/${naam}.webp`; await i.decode(); return i; };
  [veld, platen] = await Promise.all([haal("veld"), haal("platen")]);
};
const heel = (ctx: Ctx, i: HTMLImageElement | null) => { if (i) ctx.drawImage(i, 0, 0, W, H); };

let fires: { red: HTMLCanvasElement[]; blue: HTMLCanvasElement[] } | null = null, firesAt = 0;
const FW = 74, FH = 96, FRAMES = 14;
function flameFrames(scale: number) {
  if (fires && firesAt === scale) return fires;
  firesAt = scale;
  const make = (colors: string[]) => Array.from({ length: FRAMES }, (_, i) => {
    const c = canvas(FW * scale, FH * scale), ctx = c.getContext("2d")!;
    ctx.scale(scale, scale);
    blaze(ctx, FW / 2, FH - 6, 50, 78, i / FRAMES, colors);
    return c;
  });
  return (fires = { red: make(FIRE), blue: make(BLUE) });
}

/** Vlammen op de brandende schoten. Groter naarmate het vuur hoger staat. */
function under(r: Renderer, g: { rules: unknown }) {
  const rules = g.rules as BlusRules, { red, blue } = flameFrames(r.scale);
  SHOTS.forEach((s, i) => {
    const level = rules.saved ? 2 : rules.flames[i];
    if (!level) return;
    const a = FLAMES[s], k = 0.36 + level * 0.16, frame = r.calm ? 0 : Math.floor(r.time * 15 + i * 5) % FRAMES;
    r.light(a.x, a.y, 34 + level * 12, 0.16 + level * 0.07);
    r.ctx.drawImage((rules.saved ? blue : red)[frame], a.x - (FW * k) / 2, a.y + 10 - FH * k, FW * k, FH * k);
  });
}

let wet = 0;
function over(r: Renderer, g: Parameters<NonNullable<Art["over"]>>[1], dt: number) {
  const rules = g.rules as BlusRules;
  // Wie over een helling rijdt, trekt een spoor van water
  if (!r.calm) for (const b of g.balls) if (b.ramp >= 0 && b.v > 60 && Math.random() < dt * 40) r.spray(b.x, b.y - b.z * LIFT, 1, 1, 60);
  if ((rules.multi === "blussen" || rules.saved > 0) && !r.calm && (wet += dt) > 0.05) {
    wet = 0;
    r.jet(66, 372, FLAMES.haard.x, FLAMES.haard.y, 2);
    r.jet(363, 372, FLAMES.haard.x, FLAMES.haard.y, 2);
  }
}

export const art: Art = {
  look: {
    rail: ["#4d4a48", "#b4b0ab", "#ffffff"], rubber: ["#6d0a0a", "#d4210f", "#ff8d6b"],
    target: { face: "#e11d0c", edge: C.goud, ink: "#fff1d0" },
    flipper: { body: "#fbf6ef", side: "#f3e7d2", band: "#d81408", dot: C.goud },
    ramp: "70,170,245", decal: "rgba(46,168,255,.62)", popup: "#fff1cf", sparks: [C.goud, C.vlam, C.gloed],
  },
  laad, field: (ctx) => heel(ctx, veld), covers: (ctx) => heel(ctx, platen), apron: () => {}, under, over, foto: true,
  bumper(ctx, b, lit) {
    const { x, y, r } = b;
    disc(ctx, x + 5, y + 8, r + 2, "rgba(0,0,0,.45)");
    const top = y - 12, cap = ctx.createRadialGradient(x - 7, top - 9, 2, x, top, r);
    if (lit) { cap.addColorStop(0, "#fffbe8"); cap.addColorStop(0.5, "#ffd257"); cap.addColorStop(1, C.vlam); }
    else { cap.addColorStop(0, "#ff7a3a"); cap.addColorStop(0.45, "#d4210f"); cap.addColorStop(1, "#7c0d08"); }
    disc(ctx, x, y, r, "#efe6d6");
    disc(ctx, x, top, r, cap);
    ctx.strokeStyle = lit ? "#fff6d8" : "#ffb81c"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, top, r - 3, 0, 7); ctx.stroke();
    blaze(ctx, x, top + 12, 24, 27, 0.3, lit ? ["#a3210c", "#f25a05", "#ffb81c", "#fffbe0"] : ["#3b0505", "#ff6a00", "#ffb81c"], false);
  },
};
export { layout };
