import type { Art } from "../../art";
import { alpha, C, canvas, type Ctx, disc, LIFT, poly, screw, text } from "../../paint";
import type { Renderer } from "../../render";
import { ARROWS, DECK, H, KOLK, MID, ROOS, SHOTS, TOWER, W } from "./layout";
import type { VuurtorenRules } from "./rules";

const CREME = "#f2e4c4", ROOD = "#c9210f", INKT = "#0a0f16", NACHT = "#04182b";
const ZEE = ["#1277c4", "#0c62a8", "#0a4f8b", "#083e70", "#062f57", "#052341"];
const SCHIP = "M3 14.5h18L18 20H6zM11 14.5V4l7 8h-7M8 12 4.5 12 8 7";
const ICONS: Record<string, string> = {
  ...Object.fromEntries(SHOTS.map((s) => [`schip-${s}`, SCHIP])),
  "doel-storm": "M3 9h11a3 3 0 1 0-3-3M3 14h14.5a3 3 0 1 1-3 3M3 19h7",
  "doel-kolk": "M12 12.5a1.8 1.8 0 0 1 2-1.5c2 .3 2.3 3.5-.5 4.5-3.5 1-6-1.5-5-5C9.5 7 14 5.5 17 8c3.5 3 2.5 9-2 11.5",
  "doel-licht": "M9 21l1-10h4l1 10zM10 11V7h4v4M9.5 7h5M12 4V2.5M4 6.5 7 8M20 6.5 17 8M10 16h4.5",
  "doel-sos": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M5.8 5.8l3.4 3.4M14.8 14.8l3.4 3.4M18.2 5.8l-3.4 3.4M9.2 14.8l-3.4 3.4",
  opnieuw: "M19.5 5v5h-5M19 10a7.8 7.8 0 1 0 .8 4",
};
ICONS["boei-l"] = ICONS["boei-r"] = ICONS["doel-sos"];

const outline = (ctx: Ctx, grow = 0) => {
  ctx.beginPath();
  ctx.moveTo(22 - grow, H); ctx.lineTo(22 - grow, 250);
  ctx.ellipse(354, 250, 332 + grow, 225 + grow, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(686 + grow, H); ctx.closePath();
};

/** Een rij golven met omkrullende koppen, van rand tot rand. */
function swell(ctx: Ctx, y: number, step: number, amp: number, shift: number, fill: string, foam: string) {
  const crest = () => {
    ctx.beginPath();
    ctx.moveTo(-step + shift, y);
    for (let x = -step + shift; x < W + step; x += step) {
      ctx.bezierCurveTo(x + step * 0.34, y + amp * 0.12, x + step * 0.5, y - amp * 0.95, x + step * 0.8, y - amp);
      ctx.bezierCurveTo(x + step * 0.98, y - amp, x + step * 1.06, y - amp * 0.6, x + step * 0.94, y - amp * 0.42);
      ctx.bezierCurveTo(x + step * 0.93, y - amp * 0.62, x + step * 0.82, y - amp * 0.66, x + step * 0.8, y - amp * 0.46);
      ctx.bezierCurveTo(x + step * 0.78, y - amp * 0.2, x + step * 0.88, y, x + step, y);
    }
  };
  crest();
  ctx.lineTo(W + step, H); ctx.lineTo(-step, H); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  crest();
  ctx.lineJoin = "round"; ctx.strokeStyle = foam; ctx.lineWidth = 2.4; ctx.stroke();
}

/** Een breker: donkere rug, lichte banen langs de holte en schuim op de kop. */
function breaker(ctx: Ctx, x: number, y: number, w: number, h: number, side: number) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(side, 1);
  const body = () => {
    ctx.beginPath();
    ctx.moveTo(-w * 0.2, h * 0.3);
    ctx.bezierCurveTo(w * 0.02, -h * 0.1, w * 0.12, -h * 0.94, w * 0.62, -h);
    ctx.bezierCurveTo(w * 0.92, -h * 1.02, w * 1.08, -h * 0.78, w * 1.02, -h * 0.5);
    ctx.bezierCurveTo(w * 0.94, -h * 0.72, w * 0.76, -h * 0.76, w * 0.66, -h * 0.6);
    ctx.bezierCurveTo(w * 0.52, -h * 0.36, w * 0.66, h * 0.02, w * 1.16, h * 0.3);
    ctx.closePath();
  };
  body();
  ctx.lineJoin = "round"; ctx.lineWidth = 9; ctx.strokeStyle = NACHT; ctx.stroke();
  ctx.fillStyle = ZEE[1]; ctx.fill();
  ctx.save(); body(); ctx.clip();
  for (let i = 0; i < 6; i++) { // banen
    const k = i * 0.085;
    ctx.beginPath();
    ctx.moveTo(w * (1.1 - k * 1.5), h * 0.32);
    ctx.bezierCurveTo(w * (0.6 - k * 1.1), h * 0.02, w * (0.46 - k * 1.1), -h * (0.38 + k * 0.4), w * (0.62 - k * 0.7), -h * (0.62 + k * 0.7));
    ctx.bezierCurveTo(w * (0.74 - k * 0.3), -h * (0.8 + k * 0.42), w * (0.96 + k * 0.1), -h * (0.76 + k * 0.4), w * 1.05, -h * 0.5);
    ctx.lineWidth = i % 2 ? 5 : 9; ctx.strokeStyle = i % 2 ? CREME : i === 0 ? "#8fcdf7" : i === 2 ? C.water : ZEE[0]; ctx.stroke();
  }
  ctx.restore();
  // Schuimvingers langs de kop
  const foam: [number, number, number][] = [[0.36, -0.86, 9], [0.47, -0.95, 11], [0.6, -1.01, 12], [0.73, -1, 12], [0.85, -0.93, 12], [0.95, -0.82, 11], [1.02, -0.68, 10], [1.03, -0.55, 7], [1.08, -0.42, 4], [1.0, -0.36, 3], [1.13, -0.6, 3.5], [0.3, -1, 3]];
  for (const [fx, fy, r] of foam) disc(ctx, fx * w, fy * h, r + 3.4, NACHT);
  for (const [fx, fy, r] of foam) disc(ctx, fx * w, fy * h, r, CREME);
  for (const [fx, fy, r] of foam) if (r > 8) disc(ctx, fx * w - r * 0.1, fy * h + r * 0.45, r * 0.42, "#a9d8f5");
  ctx.restore();
}

function curved(ctx: Ctx, word: string, x: number, y: number, r: number, from: number, step: number, size: number, fill: string) {
  [...word].forEach((c, i) => { const a = from - i * step; text(ctx, c, x + Math.cos(a) * r, y + Math.sin(a) * r, size, fill, { italic: false, angle: a - Math.PI / 2 }); });
}

function field(ctx: Ctx) {
  ctx.save();
  outline(ctx);
  ctx.clip();
  // Avondlucht in vlakke ringen rond de maan
  const mx = 462, my = 262;
  ctx.fillStyle = "#14070a"; ctx.fillRect(0, 0, W, H);
  for (const [r, c] of [[430, "#240a0b"], [350, "#430c0b"], [280, C.bloed], [222, "#9c140c"], [176, C.gloed], [142, C.vlam]] as const) disc(ctx, mx, my, r, c);
  disc(ctx, mx, my, 112, C.goud);
  disc(ctx, mx, my, 102, "#ffe2a0");
  for (const [x, y, r] of [[-54, -44, 13], [40, 58, 17], [-14, 70, 9], [66, -26, 10], [-70, 26, 8]]) disc(ctx, mx + x, my + y, r, "#f3cb7c");
  for (let i = 0; i < 70; i++) { // sterren
    const x = 30 + ((i * 167) % 640), y = 40 + ((i * 97) % 330);
    if (Math.hypot(x - mx, y - my) > 236) disc(ctx, x, y, i % 7 ? 1.1 : 2, alpha(CREME, i % 3 ? 0.4 : 0.9));
  }
  for (const [x, y, w] of [[600, 214, 150], [330, 330, 190], [560, 372, 230], [60, 250, 130]] as const) { // wolkenbanken
    ctx.fillStyle = "#2b0a0b";
    ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, 13, 7); ctx.roundRect(x - w * 0.3, y - 11, w * 0.5, 16, 8); ctx.roundRect(x - w * 0.18, y + 9, w * 0.62, 11, 6); ctx.fill();
  }
  // Zee
  [[424, 74, 19, 0], [470, 92, 25, 34], [528, 112, 31, 8], [596, 130, 37, 70], [676, 150, 43, 20], [768, 172, 48, 96]].forEach(([y, step, amp, shift], i) => swell(ctx, y, step, amp, shift, ZEE[i], i < 2 ? "#bfe6ff" : alpha("#bfe6ff", 0.8 - i * 0.1)));
  // Maanlicht op het water
  ctx.fillStyle = alpha("#ffe2a0", 0.75);
  for (let i = 0; i < 9; i++) { const w = 92 - i * 7; ctx.beginPath(); ctx.roundRect(mx - w / 2 + Math.sin(i * 2.4) * 18, 432 + i * 17, w, 4.5, 2.5); ctx.fill(); }
  breaker(ctx, 30, 760, 158, 176, 1);
  breaker(ctx, 638, 760, 158, 176, -1);
  swell(ctx, 812, 104, 30, 44, ZEE[5], alpha("#bfe6ff", 0.75));
  swell(ctx, 902, 126, 34, 4, "#041b30", alpha("#bfe6ff", 0.35));
  // Schaduw en binnenkant van de lichtkamer
  ctx.fillStyle = "rgba(0,0,0,.5)";
  deckShape(ctx, 9, 14); ctx.fill();
  // Rots onder de toren
  ctx.fillStyle = "#17100e"; ctx.strokeStyle = INKT; ctx.lineWidth = 3;
  poly(ctx, [[74, 304], [150, 326], [403, 410], [403, 474], [384, 470], [347, 470], [330, 414], [276, 388], [214, 414], [196, 474], [184, 448], [150, 350], [74, 330]]); ctx.fill();
  ctx.fillStyle = "#3a2a22";
  poly(ctx, [[150, 326], [340, 389], [350, 398], [318, 398], [270, 376], [214, 356]]); ctx.fill();
  poly(ctx, [[347, 398], [403, 414], [403, 430], [372, 424], [352, 440]]); ctx.fill();
  // Kolk
  disc(ctx, KOLK.x, KOLK.y, KOLK.r + 8, NACHT);
  // Windroos
  disc(ctx, ROOS.x, ROOS.y, 143, INKT);
  disc(ctx, ROOS.x, ROOS.y, 138, CREME);
  disc(ctx, ROOS.x, ROOS.y, 134, NACHT);
  ctx.strokeStyle = alpha(CREME, 0.8); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(ROOS.x, ROOS.y, 103, 0, 7); ctx.stroke();
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2, r = i % 6 ? 98 : 93; ctx.lineWidth = i % 6 ? 1 : 2.4; ctx.beginPath(); ctx.moveTo(ROOS.x + Math.cos(a) * 103, ROOS.y + Math.sin(a) * 103); ctx.lineTo(ROOS.x + Math.cos(a) * r, ROOS.y + Math.sin(a) * r); ctx.stroke(); }
  for (let i = 0; i < 8; i++) { // punten van de roos, licht en donker om en om
    const a = (i * Math.PI) / 4, long = i % 2 ? 92 : 50;
    const tip = [ROOS.x + Math.cos(a) * long, ROOS.y + Math.sin(a) * long] as const, side = (d: number) => [ROOS.x + Math.cos(a + d) * 27, ROOS.y + Math.sin(a + d) * 27] as const;
    poly(ctx, [[ROOS.x, ROOS.y], side(0.39), tip]); ctx.fillStyle = CREME; ctx.fill();
    poly(ctx, [[ROOS.x, ROOS.y], side(-0.39), tip]); ctx.fillStyle = ROOD; ctx.fill();
  }
  curved(ctx, "VUURTOREN", ROOS.x, ROOS.y, 118, Math.PI / 2 + 0.72, 0.18, 24, C.goud);
  // Banen buitenom
  ctx.fillStyle = alpha(INKT, 0.62);
  poly(ctx, [[22, 744], [58, 756], [58, 874], [234, 962], [234, 1010], [22, 1010]]); ctx.fill();
  poly(ctx, [[646, 744], [610, 756], [610, 874], [434, 962], [434, 1010], [646, 1010]]); ctx.fill();
  // Steiger: planken in de afschietbaan
  for (let y = 262, i = 0; y < H; y += 26, i++) {
    ctx.fillStyle = ["#6b4326", "#7a4e2c", "#5d3a20"][i % 3]; ctx.fillRect(647, y, 40, 25);
    ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.fillRect(647, y + 24, 40, 2.5);
    disc(ctx, 653, y + 12, 1.5, "#1c100a"); disc(ctx, 681, y + 12, 1.5, "#1c100a");
  }
  text(ctx, "WEERT AAN ZEE", 666, 720, 19, CREME, { angle: -Math.PI / 2, line: "#2b170c", width: 5, spacing: 1 });
  ctx.restore();
}

function covers(ctx: Ctx) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H);
  ctx.moveTo(19, H); ctx.lineTo(19, 250); ctx.ellipse(354, 250, 335, 228, 0, Math.PI, Math.PI * 2); ctx.lineTo(689, H); ctx.closePath();
  ctx.clip("evenodd");
  ctx.fillStyle = "#1a0b08"; ctx.fillRect(0, 0, W, H);
  // Rood-wit als de toren, met een touw langs de rand
  for (let i = 0; i < 7; i++) { ctx.strokeStyle = i % 2 ? CREME : ROOD; ctx.lineWidth = 22; ctx.beginPath(); ctx.ellipse(354, 250, 362 + i * 22, 256 + i * 22, 0, Math.PI, Math.PI * 2); ctx.stroke(); }
  ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 15; ctx.beginPath(); ctx.ellipse(354, 250, 345, 238, 0, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#d8b071"; ctx.lineWidth = 11; ctx.stroke();
  ctx.strokeStyle = "#8a5f2c"; ctx.lineWidth = 2;
  for (let i = 0; i < 130; i++) { const a = Math.PI + (i / 130) * Math.PI, x = 354 + Math.cos(a) * 345, y = 250 + Math.sin(a) * 238, t = a + 0.75; ctx.beginPath(); ctx.moveTo(x - Math.cos(t) * 7, y - Math.sin(t) * 7); ctx.lineTo(x + Math.cos(t) * 7, y + Math.sin(t) * 7); ctx.stroke(); }
  ctx.restore();
  for (const [x, y] of [[26, 26], [674, 26]]) screw(ctx, x, y, 6);
  for (const side of [1, -1]) { // platen op de slingshots
    ctx.save();
    ctx.translate(MID, -9); ctx.scale(side, 1); ctx.translate(-MID, 0);
    const shape: [number, number][] = [[152, 804], [152, 848], [197, 875]];
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 6; ctx.shadowOffsetY = 5;
    poly(ctx, shape); ctx.fillStyle = ROOD; ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.save(); ctx.clip();
    ctx.fillStyle = CREME; ctx.fillRect(140, 822, 70, 12); ctx.fillRect(140, 848, 70, 12);
    ctx.restore();
    poly(ctx, shape); ctx.lineJoin = "round"; ctx.lineWidth = 3; ctx.strokeStyle = INKT; ctx.stroke();
    ctx.restore();
  }
  // Bord boven de haven
  ctx.save();
  ctx.translate(375, 396);
  ctx.fillStyle = "#6b4326"; ctx.strokeStyle = INKT; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-36, -12, 72, 24, 3); ctx.fill(); ctx.stroke();
  text(ctx, "HAVEN", 0, 1, 18, CREME, { italic: false });
  ctx.restore();
}

function apron(ctx: Ctx, logo: HTMLImageElement | null) {
  const shape: [number, number][] = [[22, 1010], [70, 1010], [214, 1050], [454, 1050], [598, 1010], [646, 1010], [646, H], [22, H]];
  poly(ctx, shape); ctx.fillStyle = INKT; ctx.fill();
  ctx.save(); poly(ctx, shape); ctx.clip();
  for (const [d, c, w] of [[5, CREME, 6], [13, ROOD, 10], [21, CREME, 6]] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; poly(ctx, shape.slice(0, 6).map(([x, y]) => [x, y + d] as const), false); ctx.stroke(); }
  ctx.restore();
  text(ctx, "DE VUURTOREN", 132, 1080, 20, CREME, { italic: false });
  text(ctx, "DEL FUEGO  2024", 536, 1080, 20, CREME, { italic: false });
  if (logo) ctx.drawImage(logo, MID - 41, 1019, 82, (82 * logo.naturalHeight) / logo.naturalWidth);
}

function deckShape(ctx: Ctx, dx = 0, dy = 0) {
  ctx.beginPath();
  ctx.moveTo(88 + dx, 336 + dy); ctx.lineTo(88 + dx, 190 + dy);
  ctx.ellipse(150 + dx, 190 + dy, 62, 60, 0, Math.PI, Math.PI * 1.5);
  ctx.lineTo(344 + dx, 130 + dy); ctx.lineTo(344 + dx, 300 + dy);
  ctx.bezierCurveTo(330 + dx, 330 + dy, 300 + dx, 340 + dy, 288 + dx, 356 + dy);
  ctx.arc(238 + dx, 352 + dy, 47, 0.1, Math.PI * 0.94);
  ctx.bezierCurveTo(186 + dx, 344 + dy, 168 + dx, 336 + dy, 148 + dx, 336 + dy);
  ctx.closePath();
}

function upper(ctx: Ctx) {
  const lift = DECK * LIFT;
  for (const [x, y] of [[96, 326], [336, 292], [286, 366]]) { // poten
    ctx.strokeStyle = "#2a1c10"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + lift); ctx.stroke();
    ctx.strokeStyle = "#d9a441"; ctx.lineWidth = 4; ctx.stroke();
  }
  deckShape(ctx, 0, 7); ctx.fillStyle = "#4a0b07"; ctx.fill();
  deckShape(ctx); ctx.fillStyle = "#24100b"; ctx.fill();
  ctx.save(); deckShape(ctx); ctx.clip();
  // Lichtstralen vanaf de flipper naar de doelen
  const ox = 262, oy = 372;
  for (let i = 0; i < 15; i++) {
    const a = -Math.PI * 0.985 + i * 0.145, p = (d: number) => [ox + Math.cos(a + d) * 420, oy + Math.sin(a + d) * 420] as const;
    ctx.fillStyle = i % 2 ? C.goud : ROOD; poly(ctx, [[ox, oy], p(0), p(0.146)]); ctx.fill();
  }
  for (const [r, c, w] of [[74, CREME, 5], [92, INKT, 3], [150, CREME, 3]] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(ox, oy, r, 0, 7); ctx.stroke(); }
  disc(ctx, ox, oy, 72, "#24100b");
  ctx.fillStyle = "rgba(20,6,4,.72)"; ctx.fillRect(88, 130, 260, 84); // rustige band achter de letters
  ctx.restore();
  deckShape(ctx); ctx.strokeStyle = CREME; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, "LICHTKAMER", 222, 240, 25, CREME, { italic: false, line: INKT, width: 7, spacing: 1 });
}

// ---------- Beweging ----------

const once: { beam?: HTMLCanvasElement; tower?: HTMLCanvasElement; whirl?: HTMLCanvasElement } = {};
let spun = 0;

/** Lichtbundel die naar rechts wijst, wordt daarna alleen nog gedraaid. */
function beamImage() {
  const c = canvas(840, 300), ctx = c.getContext("2d")!;
  for (const [w, a] of [[1, 0.34], [0.72, 0.3], [0.4, 0.3]]) {
    const g = ctx.createLinearGradient(0, 0, 840, 0);
    g.addColorStop(0, `rgba(255,236,180,${a})`); g.addColorStop(0.55, `rgba(255,214,130,${a * 0.6})`); g.addColorStop(1, "rgba(255,190,90,0)");
    ctx.fillStyle = g;
    poly(ctx, [[0, 150 - 7], [840, 150 - 140 * w], [840, 150 + 140 * w], [0, 150 + 7]]); ctx.fill();
  }
  return c;
}

const TOP = 176; // hoogte van de toren op het scherm
function towerImage() {
  const c = canvas(180, 480), ctx = c.getContext("2d")!;
  ctx.scale(2, 2); ctx.translate(45, 226);
  const half = (y: number) => 19 - (y / 140) * 6;
  ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.beginPath(); ctx.ellipse(7, 3, 28, 9, 0, 0, 7); ctx.fill();
  const body = () => { ctx.beginPath(); ctx.moveTo(-half(0), 0); ctx.lineTo(-half(140), -140); ctx.lineTo(half(140), -140); ctx.lineTo(half(0), 0); ctx.ellipse(0, 0, half(0), 6, 0, 0, Math.PI); ctx.closePath(); };
  body(); ctx.fillStyle = CREME; ctx.fill();
  ctx.save(); body(); ctx.clip();
  ctx.fillStyle = ROOD;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-24, -i * 50 - 6); ctx.quadraticCurveTo(0, -i * 50 + 6, 24, -i * 50 - 6); ctx.lineTo(24, -i * 50 - 31); ctx.quadraticCurveTo(0, -i * 50 - 19, -24, -i * 50 - 31); ctx.fill(); }
  const round = ctx.createLinearGradient(-19, 0, 19, 0);
  round.addColorStop(0, "rgba(0,0,0,.35)"); round.addColorStop(0.3, "rgba(255,255,255,.22)"); round.addColorStop(0.55, "rgba(0,0,0,0)"); round.addColorStop(1, "rgba(0,0,0,.55)");
  ctx.fillStyle = round; ctx.fillRect(-24, -146, 48, 160);
  ctx.fillStyle = INKT;
  for (const y of [-58, -106]) { ctx.beginPath(); ctx.roundRect(-3, y, 6, 11, 3); ctx.fill(); }
  ctx.beginPath(); ctx.roundRect(-5, -14, 10, 20, [5, 5, 0, 0]); ctx.fill();
  ctx.restore();
  body(); ctx.strokeStyle = INKT; ctx.lineWidth = 2.5; ctx.lineJoin = "round"; ctx.stroke();
  ctx.fillStyle = INKT; ctx.beginPath(); ctx.roundRect(-20, -147, 40, 8, 2); ctx.fill(); // omloop
  ctx.strokeStyle = INKT; ctx.lineWidth = 1.5;
  for (let x = -18; x <= 18; x += 6) { ctx.beginPath(); ctx.moveTo(x, -147); ctx.lineTo(x, -156); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-19, -156); ctx.lineTo(19, -156); ctx.stroke();
  ctx.fillStyle = "#fff0c2"; ctx.fillRect(-9, -172, 18, 25); // lamp
  ctx.fillStyle = C.goud; ctx.fillRect(-9, -172, 5, 25); ctx.fillRect(4, -172, 5, 25);
  ctx.strokeStyle = INKT; ctx.lineWidth = 2; ctx.strokeRect(-9, -172, 18, 25); ctx.beginPath(); ctx.moveTo(-3, -172); ctx.lineTo(-3, -147); ctx.moveTo(3, -172); ctx.lineTo(3, -147); ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = ROOD; ctx.beginPath(); ctx.moveTo(-14, -171); ctx.quadraticCurveTo(-10, -187, 0, -190); ctx.quadraticCurveTo(10, -187, 14, -171); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
  disc(ctx, 0, -192, 3, C.goud);
  return c;
}

/** Schuimstrepen die de put in draaien. */
function whirlImage() {
  const size = (KOLK.r + 6) * 4, c = canvas(size, size), ctx = c.getContext("2d")!, r = KOLK.r + 5;
  ctx.scale(2, 2); ctx.translate(size / 4, size / 4);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.clip();
  ctx.fillStyle = ZEE[3]; ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.lineCap = "round";
  for (let arm = 0; arm < 10; arm++) {
    for (let i = 0; i < 26; i++) {
      const p = i / 26, q = (i + 1.15) / 26, at = (k: number) => { const a = (arm / 10) * Math.PI * 2 + k * 3.6, d = 11 + (1 - k) * (r - 7); return [Math.cos(a) * d, Math.sin(a) * d] as const; };
      ctx.strokeStyle = [ZEE[0], ZEE[4], C.water, ZEE[4], "#d6efff"][arm % 5];
      ctx.lineWidth = (arm % 5 === 4 ? 4 : 11) * (1 - p) + 1.5;
      ctx.beginPath(); ctx.moveTo(...at(p)); ctx.lineTo(...at(q)); ctx.stroke();
    }
  }
  const deep = ctx.createRadialGradient(0, 0, 6, 0, 0, 40);
  deep.addColorStop(0, "#02070d"); deep.addColorStop(1, "rgba(2,10,20,0)");
  disc(ctx, 0, 0, 40, deep);
  return c;
}

function under(r: Renderer, g: { rules: unknown }, dt: number) {
  const { ctx } = r, rules = g.rules as VuurtorenRules, img = (once.whirl ??= whirlImage()), s = KOLK.r + 6;
  if (!r.calm) spun -= dt * (rules.multi ? 5 : 1.6 + rules.force * 0.16);
  ctx.save();
  ctx.translate(KOLK.x, KOLK.y); ctx.rotate(spun);
  ctx.drawImage(img, -s, -s, s * 2, s * 2);
  ctx.restore();
  disc(ctx, KOLK.x, KOLK.y, 15, "#010306");
}

function over(r: Renderer, g: { rules: unknown; tilted: boolean }) {
  const { ctx } = r, rules = g.rules as VuurtorenRules;
  const lamp = { x: TOWER.x, y: TOWER.y + 13 - TOP };
  if (!g.tilted) {
    const i = Math.max(0, Math.min(4, Math.floor(rules.sweep))), k = rules.sweep - i, a = ARROWS[SHOTS[i]], b = ARROWS[SHOTS[i + 1]];
    const tx = a.x + (b.x - a.x) * k, ty = a.y + (b.y - a.y) * k, img = (once.beam ??= beamImage());
    ctx.save();
    ctx.translate(lamp.x, lamp.y); ctx.rotate(Math.atan2(ty - lamp.y, tx - lamp.x));
    ctx.globalCompositeOperation = "lighter";
    const long = Math.hypot(tx - lamp.x, ty - lamp.y) * 1.45, wide = rules.wide > 0 ? 300 : 116;
    ctx.globalAlpha = rules.multi ? 0.75 : 0.95;
    ctx.drawImage(img, 0, -wide / 2, long, wide);
    ctx.restore();
  }
  ctx.drawImage((once.tower ??= towerImage()), TOWER.x - 45, TOWER.y - 226, 90, 240);
  if (!g.tilted) r.light(lamp.x, lamp.y - 4, 34, 0.8);
  if ((rules.multi === "storm" || rules.multi === "springtij") && !r.calm) { // regen
    ctx.strokeStyle = "rgba(150,210,255,.42)"; ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 46; i++) { const x = Math.random() * 760 - 20, y = Math.random() * H, l = 22 + Math.random() * 26; ctx.moveTo(x, y); ctx.lineTo(x - l * 0.34, y + l); }
    ctx.stroke();
  }
}

export const art: Art = {
  look: {
    rail: ["#5a3b17", "#d9a441", "#fff3cc"], rubber: ["#7d6f60", "#d8ccba", "#ffffff"],
    target: { face: ROOD, edge: CREME, ink: "#fff4e0" },
    flipper: { body: CREME, side: "#5e0f08", band: ROOD, dot: C.goud },
    ramp: "168,214,255", popup: "#ffe9b0", sparks: ["#fff3cc", C.goud, CREME],
  },
  icons: ICONS, field, covers, apron, upper, under, over,
  /** De bumpers zijn boeien. */
  bumper(ctx, b, lit) {
    const { x, y, r } = b;
    disc(ctx, x + 5, y + 8, r + 2, "rgba(0,0,0,.45)");
    disc(ctx, x, y, r + 1, INKT);
    disc(ctx, x, y - 2, r - 1, lit ? "#fff0c2" : "#cfc2ac");
    for (let h = 0; h < 13; h++) disc(ctx, x, y - 3 - h, r - 5, "#5e0f08");
    const top = y - 17;
    disc(ctx, x, top, r, INKT);
    for (let i = 0; i < 8; i++) {
      ctx.beginPath(); ctx.moveTo(x, top); ctx.arc(x, top, r - 2.5, (i * Math.PI) / 4 - 0.39, ((i + 1) * Math.PI) / 4 - 0.39); ctx.closePath();
      ctx.fillStyle = i % 2 ? (lit ? "#ff5a2a" : ROOD) : lit ? "#ffffff" : CREME; ctx.fill();
    }
    disc(ctx, x, top, r - 12, INKT);
    disc(ctx, x, top, r - 14, lit ? "#fff3c8" : C.goud);
    ctx.fillStyle = "rgba(255,255,255,.4)";
    ctx.beginPath(); ctx.ellipse(x - r * 0.35, top - r * 0.5, r * 0.32, r * 0.14, -0.5, 0, 7); ctx.fill();
  },
};
