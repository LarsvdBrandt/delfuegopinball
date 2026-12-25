import type { Art } from "../../art";
import { alpha, bigFlame, blaze, BLUE, C, canvas, type Ctx, disc, dropShape, FIRE, LIFT, poly, screw, text, tongue } from "../../paint";
import type { Renderer } from "../../render";
import { ARROWS, H, layout, MID, RING, SHOTS, W } from "./layout";
import type { BlusRules } from "./rules";

const FLAME = "M12.500 3c.5 4 5.500 6 5.500 11.500a6 6 0 0 1-12 0c0-2.500 1.200-4 2.400-5 .1 1.700.8 2.800 1.800 3.300C9.600 9 10.500 6 12.500 3Z";
const ICONS: Record<string, string> = {
  "brand-keuken": "M3 9.500h13v3a5.500 5.500 0 0 1-5.500 5.500h-2A5.500 5.500 0 0 1 3 12.500zM16 11h6M7 3.500v2.500M11.500 3.500v2.500",
  "brand-zolder": "M2.500 12 12 4l9.500 8M5.500 10.500V20h13v-9.500M10 20v-5h4v5",
  "brand-werkplaats": "M14.500 4a5 5 0 0 0-4.300 7L4 17.200 6.800 20l6.200-6.200a5 5 0 0 0 6.700-6L16.500 11 13 7.500 16.300 4.300a5 5 0 0 0-1.800-.3Z",
  "brand-kelder": "M3 19h4.500v-4H12v-4h4.500V7H21M14 19l6-6M20 17v-4h-4",
  "brand-speelhal": "M7 3h10v6H7zM8 9 5 18h14L16 9M6 18v3M18 18v3M10 14.500h4",
  inferno: FLAME,
  opnieuw: "M19.500 5v5h-5M19 10a7.800 7.800 0 1 0 .8 4",
};

/** Omtrek van het speelveld, inclusief de afschietbaan. */
const outline = (ctx: Ctx) => {
  ctx.beginPath();
  ctx.moveTo(22, H);
  ctx.lineTo(22, 250);
  ctx.ellipse(304, 250, 282, 225, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(586, H);
  ctx.closePath();
};

/** Brede waterstraal met lichte kern. */
function stream(ctx: Ctx, pts: number[], wide: number, thin: number) {
  const [x0, y0, x1, y1, x2, y2] = pts;
  const at = (t: number) => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * x1 + t * t * x2, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * y1 + t * t * y2];
  [[1.28, "#04182b"], [1, "#0b4f8a"], [0.66, "#1b86d8"], [0.3, "#7cc8ff"]].forEach(([k, color]) => {
    const left: [number, number][] = [], right: [number, number][] = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40, [x, y] = at(t), [ax, ay] = at(Math.min(1, t + 0.01)), [bx, by] = at(Math.max(0, t - 0.01));
      const d = Math.hypot(ax - bx, ay - by), w = (wide + (thin - wide) * t) * (k as number) * (1 + 0.1 * Math.sin(i * 1.7)) / 2;
      left.push([x - ((ay - by) / d) * w, y + ((ax - bx) / d) * w]);
      right.push([x + ((ay - by) / d) * w, y - ((ax - bx) / d) * w]);
    }
    poly(ctx, [...left, ...right.reverse()]);
    ctx.fillStyle = color as string;
    ctx.fill();
  });
}

function field(ctx: Ctx) {
  ctx.save();
  outline(ctx);
  ctx.clip();
  // Nacht in de hal: bakstenen muur, rood aangelicht vanuit de vuurhaard
  const wall = ctx.createRadialGradient(290, 380, 30, 290, 420, 620);
  wall.addColorStop(0, "#a3210c"); wall.addColorStop(0.28, "#6b1208"); wall.addColorStop(0.62, "#380a06"); wall.addColorStop(1, "#1a0705");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(12,4,3,.5)";
  ctx.lineWidth = 2;
  for (let y = 40; y < 620; y += 17) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    for (let x = ((y / 17) & 1) * 21; x < W; x += 42) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 17); ctx.stroke(); }
  }
  // Rij flipperkasten tegen de muur
  for (let i = 0; i < 7; i++) {
    const x = 96 + i * 66, y = 262 - Math.abs(i - 3) * 5;
    ctx.fillStyle = "#0d0504";
    poly(ctx, [[x - 21, y - 78], [x + 21, y - 78], [x + 21, y - 34], [x + 18, y - 34], [x + 23, y], [x - 23, y], [x - 18, y - 34], [x - 21, y - 34]]);
    ctx.fill();
    ctx.fillRect(x - 21, y, 4, 26); ctx.fillRect(x + 17, y, 4, 26);
    const g = ctx.createLinearGradient(0, y - 76, 0, y - 40);
    g.addColorStop(0, i % 2 ? "#8c1a0b" : "#a4480c"); g.addColorStop(1, i % 2 ? "#4c0d07" : "#5c1d07");
    ctx.fillStyle = g;
    ctx.fillRect(x - 17, y - 74, 34, 31);
  }
  // Stralen uit het vuur
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, b = a + 0.12;
    poly(ctx, [[290, 372], [290 + Math.cos(a) * 900, 372 + Math.sin(a) * 900], [290 + Math.cos(b) * 900, 372 + Math.sin(b) * 900]]);
    ctx.fillStyle = "rgba(255,106,0,.055)";
    ctx.fill();
  }
  // Vlammen van onderaf, in de lagen van het logo
  const DARK = ["#5d0a06", "#8d120a", "#b8200c"], MID_ = ["#a3160a", "#e2380a", "#ff7a10"], HOT = [C.gloed, C.vlam, C.goud, "#ffe08a"];
  for (const [x, w, h, b] of [[40, 150, 560, 0.3], [150, 130, 460, -0.25], [420, 130, 470, 0.25], [530, 150, 570, -0.3], [284, 150, 420, 0.2]]) bigFlame(ctx, x, H + 20, w, h, b, DARK);
  for (const [x, w, h, b] of [[96, 120, 420, -0.3], [214, 116, 330, 0.3], [352, 116, 335, -0.3], [474, 120, 425, 0.3], [18, 90, 330, 0.3], [552, 90, 330, -0.3]]) bigFlame(ctx, x, H + 20, w, h, b, MID_);
  for (const [x, w, h, b] of [[60, 96, 270, 0.32], [160, 92, 230, -0.3], [252, 84, 200, 0.28], [322, 84, 205, -0.28], [410, 92, 232, 0.3], [510, 96, 275, -0.32]]) bigFlame(ctx, x, H + 20, w, h, b, HOT);
  // Twee stralen water kruisen elkaar op de vuurhaard, uit koperen spuitmonden aan een rode slang
  for (const s of [1, -1]) {
    const q = (x: number) => MID + s * (x - MID);
    ctx.lineCap = "round";
    for (const [c, w] of [["#1a0503", 25], ["#a3160a", 20], ["#e2380a", 13], ["#ff8d5a", 3]] as const) {
      ctx.strokeStyle = c; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(q(88), 742); ctx.bezierCurveTo(q(70), 850, q(150), 900, q(120), 980); ctx.bezierCurveTo(q(100), 1040, q(40), 1010, q(60), H + 20); ctx.stroke();
    }
    stream(ctx, [q(92), 726, q(120), 560, q(276), 424], 26, 15);
    ctx.save();
    ctx.translate(q(89), 738); ctx.rotate(s * 0.14);
    const brass = ctx.createLinearGradient(-13, 0, 13, 0);
    brass.addColorStop(0, "#7a4a08"); brass.addColorStop(0.35, "#ffe08a"); brass.addColorStop(0.7, "#c98a18"); brass.addColorStop(1, "#5c3605");
    ctx.fillStyle = brass; ctx.strokeStyle = "#1a0703"; ctx.lineWidth = 2.5;
    poly(ctx, [[-9, -26], [9, -26], [13, 14], [-13, 14]]); ctx.fill(); ctx.stroke();
    ctx.fillRect(-15, 10, 30, 9); ctx.strokeRect(-15, 10, 30, 9);
    ctx.restore();
  }
  ctx.fillStyle = C.water;
  for (let i = 0; i < 30; i++) {
    const a = i * 2.4, r = 34 + (i * 37) % 66;
    dropShape(ctx, 290 + Math.cos(a) * r * 1.1, 432 + Math.sin(a) * r * 0.5, 1.5 + (i % 4) * 0.9);
    ctx.fill();
  }
  // Donkere cirkel waarin de branden staan
  disc(ctx, RING.x, RING.y, 158, "rgba(8,3,2,.9)");
  const ring = ctx.createRadialGradient(RING.x, RING.y, 20, RING.x, RING.y, 154);
  ring.addColorStop(0, "#5a0f07"); ring.addColorStop(0.55, "#2a0a06"); ring.addColorStop(1, "#110605");
  disc(ctx, RING.x, RING.y, 152, ring);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = C.goud;
  ctx.beginPath(); ctx.arc(RING.x, RING.y, 152, 0, 7); ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = alpha(C.goud, 0.45);
  ctx.beginPath(); ctx.arc(RING.x, RING.y, 122, 0, 7); ctx.stroke();
  for (let i = 0; i < 5; i++) { // spaken naar de vijf branden
    const a = ((-90 + i * 72) * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(RING.x + Math.cos(a) * 48, RING.y + Math.sin(a) * 48);
    ctx.lineTo(RING.x + Math.cos(a) * 64, RING.y + Math.sin(a) * 64);
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  // Titel in de ring
  [..."BLUS HET VUUR"].forEach((ch, i, all) => {
    const a = -Math.PI / 2 + (i - (all.length - 1) / 2) * 0.152;
    text(ctx, ch, RING.x + Math.cos(a) * 137, RING.y + Math.sin(a) * 137, 23, C.goud, { angle: a + Math.PI / 2, italic: false, stretch: "semi-condensed" });
  });
  // Banen langs de kant: donker, zodat de bal en de lampjes eruit springen
  ctx.fillStyle = "rgba(8,3,2,.62)";
  ctx.fillRect(22, 250, 50, 240);
  ctx.fillRect(496, 250, 50, 240);
  poly(ctx, [[22, 730], [58, 756], [58, 880], [186, 962], [186, 990], [22, 990]]);
  ctx.fill();
  poly(ctx, [[546, 730], [510, 756], [510, 880], [382, 962], [382, 990], [546, 990]]);
  ctx.fill();
  const lane = ctx.createLinearGradient(548, 0, 586, 0);
  lane.addColorStop(0, "#1c0d08"); lane.addColorStop(0.5, "#3a1c11"); lane.addColorStop(1, "#150906");
  ctx.fillStyle = lane;
  ctx.fillRect(547, 262, 40, H);
  // Pockets van de Kelder en de Vuurhaard
  ctx.fillStyle = "#0c0504";
  poly(ctx, [[72, 284], [181, 337], [177, 414], [157, 417], [79, 446], [72, 440]]);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,184,28,.35)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(86 + i * 4, 424 - i * 11); ctx.lineTo(160 - i * 5, 398 - i * 11); ctx.stroke(); }
  ctx.fillStyle = "#0c0504";
  poly(ctx, [[262, 384], [262, 334], [290, 314], [318, 334], [318, 384]]);
  ctx.fill();
  // Namen
  const name = (t: string, x: number, y: number, angle: number, size = 13) => text(ctx, t, x, y, size, "#ffe2ae", { angle, line: "rgba(12,4,2,.9)", width: 4, stretch: "semi-condensed" });
  name("LADDERWAGEN", 47, 404, -Math.PI / 2, 12);
  name("SIRENE", 521, 402, -Math.PI / 2, 12);
  name("NOODUITGANG", 40, 934, -Math.PI / 2, 9.5);
  name("DEL FUEGO", 566, 700, -Math.PI / 2, 20);
  ctx.restore();
}

function helmet(ctx: Ctx, x: number, y: number, k: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.lineJoin = "round";
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#1a0703";
  ctx.fillStyle = C.goud;
  ctx.beginPath(); ctx.moveTo(-19, 6); ctx.bezierCurveTo(-18, -16, -8, -20, 0, -20); ctx.bezierCurveTo(8, -20, 18, -16, 19, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-25, 12); ctx.quadraticCurveTo(0, -3, 25, 12); ctx.quadraticCurveTo(0, 5, -25, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.gloed;
  poly(ctx, [[-7, -13], [7, -13], [7, -2], [0, 4], [-7, -2]]); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function covers(ctx: Ctx) {
  // Buiten de boog: zwart met vlammen op de zijkant, zoals de kast in het logo
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.moveTo(19, H); ctx.lineTo(19, 250); ctx.ellipse(304, 250, 285, 228, 0, Math.PI, Math.PI * 2); ctx.lineTo(589, H); ctx.closePath();
  ctx.clip("evenodd");
  ctx.fillStyle = "#0b0504";
  ctx.fillRect(0, 0, W, H);
  for (const [x, dir] of [[0, 1], [W, -1]]) {
    for (const [dx, y, w, h] of [[-6, 330, 70, 250], [26, 210, 74, 190], [84, 120, 84, 150]]) bigFlame(ctx, x + dir * dx, y, w, h, 0.42 * dir, [C.bloed, C.gloed, C.vlam, C.goud], 0);
  }
  ctx.restore();

  // Platen boven de slingshots
  for (const side of [1, -1]) {
    ctx.save();
    ctx.translate(MID, 0);
    ctx.scale(side, 1);
    ctx.translate(-MID, -9);
    const shape: [number, number][] = [[107, 787], [107, 855], [152, 885]];
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 6; ctx.shadowOffsetY = 5;
    poly(ctx, shape);
    ctx.fillStyle = C.gloed;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.save();
    ctx.clip();
    for (const [c, w, h, x] of [[C.vlam, 40, 74, 122], [C.goud, 26, 44, 124]] as const) { tongue(ctx, x, 886, w, h, 0.35); ctx.fillStyle = c; ctx.fill(); }
    ctx.restore();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = "#fff0cf";
    poly(ctx, shape);
    ctx.stroke();
    ctx.restore();
  }
  // De Vuurhaard: een gemetselde stookplaats achter het gat
  ctx.save();
  ctx.translate(290, 348);
  ctx.fillStyle = "rgba(0,0,0,.4)";
  ctx.fillRect(-27, -10, 60, 14);
  const brick = ctx.createLinearGradient(0, -56, 0, 0);
  brick.addColorStop(0, "#d9512a"); brick.addColorStop(1, "#7e1f0d");
  ctx.fillStyle = brick;
  ctx.beginPath();
  ctx.moveTo(-29, 0); ctx.lineTo(-29, -34); ctx.lineTo(-20, -52); ctx.lineTo(20, -52); ctx.lineTo(29, -34); ctx.lineTo(29, 0); ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = "rgba(30,6,3,.7)";
  ctx.lineWidth = 1.6;
  for (let y = -48; y < 0; y += 8) for (let x = -34 + ((y / 8) & 1) * 7; x < 34; x += 14) ctx.strokeRect(x, y, 14, 8);
  ctx.restore();
  ctx.lineWidth = 2.5; ctx.strokeStyle = "#1a0703"; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-17, 1); ctx.lineTo(-17, -16); ctx.arc(0, -16, 17, Math.PI, 0); ctx.lineTo(17, 1); ctx.closePath();
  ctx.fillStyle = "#160503"; ctx.fill(); ctx.stroke();
  blaze(ctx, 0, 1, 26, 26, 0.2, FIRE, false);
  ctx.fillStyle = "#efe9e2";
  ctx.fillRect(-32, -57, 64, 7);
  ctx.strokeRect(-32, -57, 64, 7);
  ctx.restore();
  // Kelderluik
  ctx.save();
  ctx.translate(120, 340);
  ctx.rotate(0.45);
  ctx.fillStyle = "#2c2724"; ctx.strokeStyle = "#8b8a88"; ctx.lineWidth = 2;
  ctx.fillRect(-36, -13, 72, 25); ctx.strokeRect(-36, -13, 72, 25);
  text(ctx, "KELDER", 0, 0, 16, C.goud);
  ctx.restore();
  for (const [x, y] of [[92, 322], [150, 350]]) screw(ctx, x, y - 4, 2.6);
}

function apron(ctx: Ctx, logo: HTMLImageElement | null) {
  const shape: [number, number][] = [[22, 1004], [58, 1004], [176, 1046], [392, 1046], [510, 1004], [546, 1004], [546, H], [22, H]];
  ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = -3;
  poly(ctx, shape);
  ctx.fillStyle = "#100605";
  ctx.fill();
  ctx.shadowColor = "transparent"; ctx.shadowOffsetY = 0;
  ctx.save();
  poly(ctx, shape);
  ctx.clip();
  for (const side of [1, -1]) for (let i = 0; i < 5; i++) bigFlame(ctx, MID - side * (258 - i * 44), H + 8, 62, 92 - i * 9, side * 0.36, [C.bloed, C.gloed, C.vlam, C.goud], 2);
  ctx.restore();
  poly(ctx, shape.slice(0, 6), false);
  ctx.strokeStyle = C.goud;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  if (logo) ctx.drawImage(logo, MID - 41, 1019, 82, (82 * logo.naturalHeight) / logo.naturalWidth);
}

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
    const a = ARROWS[s], k = 0.42 + level * 0.2, frame = r.calm ? 0 : Math.floor(r.time * 15 + i * 5) % FRAMES;
    r.light(a.x, a.y, 42 + level * 14, 0.16 + level * 0.07);
    r.ctx.drawImage((rules.saved ? blue : red)[frame], a.x - (FW * k) / 2, a.y + 12 - FH * k, FW * k, FH * k);
  });
}

let wet = 0;
function over(r: Renderer, g: Parameters<NonNullable<Art["over"]>>[1], dt: number) {
  const rules = g.rules as BlusRules;
  // Wie over een helling rijdt, trekt een spoor van water
  if (!r.calm) for (const b of g.balls) if (b.ramp >= 0 && b.v > 60 && Math.random() < dt * 40) r.spray(b.x, b.y - b.z * LIFT, 1, 1, 60);
  if ((rules.multi === "blussen" || rules.saved > 0) && !r.calm && (wet += dt) > 0.05) {
    wet = 0;
    r.jet(76, 800, 262, 420, 2);
    r.jet(492, 800, 318, 420, 2);
  }
}

export const art: Art = {
  look: {
    rail: ["#4d4a48", "#b4b0ab", "#ffffff"], rubber: ["#6d0a0a", "#d4210f", "#ff8d6b"],
    target: { face: C.goud, edge: C.gloed, ink: "#2a0a02" },
    flipper: { body: "#fbf6ef", side: C.gloed, band: "#8d1010", dot: C.goud },
    ramp: "70,170,245", decal: "rgba(46,168,255,.62)", popup: "#fff1cf", sparks: [C.goud, C.vlam, C.gloed],
  },
  icons: ICONS, field, covers, apron, under, over,
  bumper(ctx, b, lit) {
    const { x, y, r } = b;
    disc(ctx, x + 5, y + 8, r + 2, "rgba(0,0,0,.45)");
    disc(ctx, x, y, r + 1, "#2a0d07");
    const skirt = ctx.createRadialGradient(x, y - 4, 4, x, y, r);
    skirt.addColorStop(0, "#fff"); skirt.addColorStop(1, lit ? "#ffe9b8" : "#b8aea6");
    disc(ctx, x, y - 2, r - 1, skirt);
    for (let h = 0; h < 13; h++) disc(ctx, x, y - 3 - h, r - 5, h < 11 ? "#5e0a06" : "#8d1010");
    const top = y - 17, cap = ctx.createRadialGradient(x - 7, top - 9, 2, x, top, r);
    if (lit) { cap.addColorStop(0, "#fffbe8"); cap.addColorStop(0.5, "#ffd257"); cap.addColorStop(1, C.vlam); }
    else { cap.addColorStop(0, "#ff7a3a"); cap.addColorStop(0.45, "#d4210f"); cap.addColorStop(1, "#7c0d08"); }
    disc(ctx, x, top, r - 1, cap);
    ctx.strokeStyle = lit ? "#fff6d8" : "#ffb81c"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, top, r - 4, 0, 7); ctx.stroke();
    blaze(ctx, x, top + 12, 24, 27, 0.3, lit ? ["#a3210c", "#f25a05", "#ffb81c", "#fffbe0"] : ["#3b0505", "#ff6a00", "#ffb81c"], false);
  },
};
export { layout };
