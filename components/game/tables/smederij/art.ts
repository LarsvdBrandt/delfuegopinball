import type { Art } from "../../art";
import { alpha, blaze, C, type Ctx, disc, FIRE, mix, poly, screw, text } from "../../paint";
import type { Renderer } from "../../render";
import { H, MID, W } from "./layout";
import type { SmederijRules } from "./rules";

const STAAL = "#3a3634", ZWART = "#100c0b", CREME = "#f2e4c4";

const outline = (ctx: Ctx) => {
  ctx.beginPath();
  ctx.moveTo(22, H); ctx.lineTo(22, 250); ctx.ellipse(304, 250, 282, 225, 0, Math.PI, Math.PI * 2); ctx.lineTo(586, H);
  ctx.closePath();
};

/** Drie strepen naast elkaar langs dezelfde lijn, de handtekening van de jaren 80. */
function stripes(ctx: Ctx, draw: (c: Ctx) => void, width = 15) {
  ctx.lineCap = "butt";
  ctx.lineJoin = "round";
  for (const [k, color] of [[3.7, ZWART], [3, C.gloed], [2, C.vlam], [1, C.goud]] as const) {
    ctx.beginPath();
    draw(ctx);
    ctx.lineWidth = width * k;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
}

function hammer(ctx: Ctx, x: number, y: number, k: number, angle: number, head = CREME, grip = "#a4480c") {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle); ctx.scale(k, k);
  ctx.lineJoin = "round"; ctx.lineWidth = 4; ctx.strokeStyle = ZWART;
  ctx.fillStyle = grip;
  poly(ctx, [[-5, -10], [5, -10], [7, 92], [-7, 92]]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = head;
  poly(ctx, [[-34, -30], [22, -30], [38, -20], [38, -10], [22, -4], [-34, -4]]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = alpha(ZWART, 0.22);
  ctx.fillRect(-32, -13, 54, 8);
  ctx.restore();
}

const ANVIL: [number, number][] = [[-92, -30], [-58, -34], [-52, -46], [66, -46], [66, -20], [34, -12], [22, 14], [30, 36], [52, 44], [52, 62], [-44, 62], [-44, 44], [-22, 36], [-14, 14], [-28, -10], [-62, -14]];

function field(ctx: Ctx) {
  ctx.save();
  outline(ctx);
  ctx.clip();
  const steel = ctx.createLinearGradient(0, 0, W, H);
  steel.addColorStop(0, "#4a4441"); steel.addColorStop(0.35, "#2c2826"); steel.addColorStop(0.6, "#3d3835"); steel.addColorStop(1, "#1d1a18");
  ctx.fillStyle = steel;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(255,255,255,.022)"; // geborsteld staal
  ctx.lineWidth = 1;
  for (let i = 0; i < 260; i++) { const y = (i * 73.3) % H; ctx.beginPath(); ctx.moveTo((i * 131) % 300, y); ctx.lineTo(300 + ((i * 97) % 300), y + 2); ctx.stroke(); }
  // Klinknagels op de naden van de platen
  ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 3;
  for (const y of [196, 520, 770]) { ctx.beginPath(); ctx.moveTo(22, y); ctx.lineTo(586, y); ctx.stroke(); for (let x = 40; x < 546; x += 36) { disc(ctx, x + 1, y - 10, 3.6, "rgba(0,0,0,.5)"); disc(ctx, x, y - 11, 3, "#7d7772"); } }
  // Gloed van het vuur in het midden
  const heat = ctx.createRadialGradient(MID, 700, 10, MID, 700, 236);
  heat.addColorStop(0, "#ffe08a"); heat.addColorStop(0.2, C.goud); heat.addColorStop(0.45, C.vlam); heat.addColorStop(0.72, C.gloed); heat.addColorStop(1, C.bloed);
  disc(ctx, MID, 700, 178, ZWART);
  disc(ctx, MID, 700, 170, heat);
  for (let i = 0; i < 24; i++) { // stralenkrans
    const a = (i / 24) * Math.PI * 2;
    ctx.save();
    ctx.beginPath(); ctx.arc(MID, 700, 170, 0, 7); ctx.clip();
    poly(ctx, [[MID, 700], [MID + Math.cos(a) * 200, 700 + Math.sin(a) * 200], [MID + Math.cos(a + 0.13) * 200, 700 + Math.sin(a + 0.13) * 200]]);
    ctx.fillStyle = "rgba(255,240,190,.17)"; ctx.fill();
    ctx.restore();
  }
  ctx.lineWidth = 3; ctx.strokeStyle = CREME;
  ctx.beginPath(); ctx.arc(MID, 700, 174, 0, 7); ctx.stroke();
  // Strepen die naar de spinners en de flippers lopen
  stripes(ctx, (c) => { c.moveTo(48, 250); c.lineTo(48, 640); c.bezierCurveTo(48, 760, 130, 800, 130, 900); c.lineTo(130, H); });
  stripes(ctx, (c) => { c.moveTo(424, 230); c.lineTo(424, 470); c.bezierCurveTo(424, 560, 520, 610, 520, 730); c.bezierCurveTo(520, 800, 438, 820, 438, 900); c.lineTo(438, H); });
  // Aambeeld met hamers
  hammer(ctx, 196, 606, 0.86, -0.62);
  hammer(ctx, 372, 606, 0.86, 0.62);
  ctx.save();
  ctx.translate(MID + 4, 716);
  ctx.lineJoin = "round";
  poly(ctx, ANVIL); ctx.lineWidth = 9; ctx.strokeStyle = CREME; ctx.stroke();
  ctx.fillStyle = "#191514"; ctx.fill();
  ctx.save(); poly(ctx, ANVIL); ctx.clip();
  ctx.fillStyle = "#4e4845"; ctx.fillRect(-92, -46, 160, 11);
  ctx.fillStyle = alpha(C.vlam, 0.35); ctx.fillRect(-92, -35, 160, 5);
  ctx.restore();
  ctx.restore();
  // Oven en bak
  ctx.fillStyle = "#120a07";
  poly(ctx, [[76, 270], [150, 302], [130, 322], [180, 456], [136, 471], [74, 292]]); ctx.fill();
  ctx.strokeStyle = "rgba(225,80,20,.35)"; ctx.lineWidth = 1.6;
  for (let i = 0; i < 11; i++) { ctx.beginPath(); ctx.moveTo(84 + i * 5.2, 318 + i * 14.5); ctx.lineTo(122 + i * 5.2, 304 + i * 14.5); ctx.stroke(); }
  ctx.fillStyle = "#120a07";
  poly(ctx, [[270, 432], [270, 398], [295, 380], [320, 398], [320, 432]]); ctx.fill();
  // Donkere banen buitenom
  ctx.fillStyle = "rgba(12,8,7,.6)";
  poly(ctx, [[22, 746], [60, 770], [60, 880], [186, 962], [186, 990], [22, 990]]); ctx.fill();
  poly(ctx, [[546, 746], [508, 770], [508, 880], [382, 962], [382, 990], [546, 990]]); ctx.fill();
  const lane = ctx.createLinearGradient(548, 0, 586, 0);
  lane.addColorStop(0, "#1b1715"); lane.addColorStop(0.5, "#3f3936"); lane.addColorStop(1, "#151210");
  ctx.fillStyle = lane; ctx.fillRect(547, 262, 40, H);
  const name = (t: string, x: number, y: number, angle: number, size: number) => text(ctx, t, x, y, size, CREME, { angle, italic: false, line: ZWART, width: 4, stretch: "semi-condensed", spacing: 1 });
  name("BLAASBALG", 48, 308, -Math.PI / 2, 13);
  name("SCHOORSTEEN", 424, 306, -Math.PI / 2, 12);
  "IJZER".split("").forEach((c, i) => text(ctx, c, 462, 299 + i * 36, 25, C.goud, { italic: false, line: ZWART, width: 6 }));
  text(ctx, "DEL FUEGO", 566, 700, 20, CREME, { angle: -Math.PI / 2, stretch: "semi-condensed" });
  ctx.restore();
}

function covers(ctx: Ctx) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.moveTo(19, H); ctx.lineTo(19, 250); ctx.ellipse(304, 250, 285, 228, 0, Math.PI, Math.PI * 2); ctx.lineTo(589, H); ctx.closePath();
  ctx.clip("evenodd");
  ctx.fillStyle = ZWART;
  ctx.fillRect(0, 0, W, H);
  for (const [k, c] of [[52, C.gloed], [38, C.vlam], [24, C.goud]] as const) {
    ctx.strokeStyle = c; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.ellipse(304, 250, 282 + k, 225 + k, 0, Math.PI, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  for (const [x, y] of [[36, 30], [564, 30]]) screw(ctx, x, y, 6);
  for (const side of [1, -1]) { // platen op de slingshots
    ctx.save();
    ctx.translate(MID, -9); ctx.scale(side, 1); ctx.translate(-MID, 0);
    const shape: [number, number][] = [[110, 801], [110, 859], [150, 886]];
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 6; ctx.shadowOffsetY = 5;
    poly(ctx, shape); ctx.fillStyle = C.goud; ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.lineWidth = 3; ctx.strokeStyle = ZWART; ctx.stroke();
    poly(ctx, [[110, 826], [110, 842], [140, 879], [131, 873]]); ctx.fillStyle = C.gloed; ctx.fill();
    ctx.restore();
  }
  // Ovendeur van gietijzer
  ctx.save();
  ctx.translate(104, 268);
  ctx.rotate(0.22);
  ctx.lineWidth = 3; ctx.strokeStyle = ZWART;
  ctx.fillStyle = STAAL;
  ctx.beginPath(); ctx.roundRect(-28, -24, 62, 42, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#180703"; ctx.beginPath(); ctx.roundRect(-20, -16, 46, 26, 4); ctx.fill();
  blaze(ctx, 3, 9, 32, 26, 0.6, FIRE, false);
  ctx.strokeStyle = STAAL; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-12 + i * 10, -16); ctx.lineTo(-12 + i * 10, 10); ctx.stroke(); }
  for (const [x, y] of [[-24, -20], [30, -20], [-24, 14], [30, 14]]) screw(ctx, x, y, 2);
  ctx.restore();
  // Plaat boven het aambeeldgat
  ctx.save();
  ctx.translate(295, 380);
  ctx.fillStyle = C.gloed; ctx.strokeStyle = ZWART; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-46, -14, 92, 24, 5); ctx.fill(); ctx.stroke();
  text(ctx, "AAMBEELD", 0, -1, 17, CREME, { italic: false });
  ctx.restore();
}

function apron(ctx: Ctx, logo: HTMLImageElement | null) {
  const shape: [number, number][] = [[22, 1004], [58, 1004], [176, 1046], [392, 1046], [510, 1004], [546, 1004], [546, H], [22, H]];
  poly(ctx, shape); ctx.fillStyle = ZWART; ctx.fill();
  ctx.save(); poly(ctx, shape); ctx.clip();
  for (const [d, c] of [[10, C.gloed], [20, C.vlam], [30, C.goud]] as const) {
    ctx.strokeStyle = c; ctx.lineWidth = 7;
    poly(ctx, shape.slice(0, 6).map(([x, y]) => [x, y + d] as const), false); ctx.stroke();
  }
  ctx.restore();
  text(ctx, "DE SMEDERIJ", 142, 1076, 23, CREME, { italic: false });
  text(ctx, "WEERT  1981", 424, 1076, 23, CREME, { italic: false });
  if (logo) ctx.drawImage(logo, MID - 41, 1019, 82, (82 * logo.naturalHeight) / logo.naturalWidth);
}

/** De staaf op het aambeeld gloeit na en koelt langzaam af. */
function under(r: Renderer, g: { rules: unknown }) {
  const { ctx } = r, rules = g.rules as SmederijRules, k = Math.min(1, rules.heat / 14);
  const core = k ? mix("#8d1a0b", "#ffe9a8", k) : "#57504c";
  ctx.save();
  ctx.translate(MID + 12, 663);
  ctx.fillStyle = ZWART;
  ctx.fillRect(-78, -8, 148, 16);
  ctx.fillStyle = k ? mix("#3b0f08", C.vlam, k) : "#3a3634";
  ctx.fillRect(-75, -6, 142, 12);
  ctx.fillStyle = core;
  ctx.fillRect(-75, -4, 142, 5);
  ctx.restore();
  if (k) {
    r.light(MID + 8, 662, 96, k * 0.55);
    if (!r.calm && Math.random() < k * 0.18) r.spray(MID - 40 + Math.random() * 90, 656, 1, 0, 150);
  }
}

export const art: Art = {
  look: {
    rail: ["#57524e", "#c4c0bb", "#ffffff"], rubber: ["#1a1614", "#3a3431", "#8a837e"],
    target: { face: C.vlam, edge: CREME, ink: ZWART },
    flipper: { body: C.goud, side: ZWART, band: "#2b2523", dot: CREME },
    ramp: "200,200,200", popup: CREME, sparks: ["#ffe9a8", C.goud, C.vlam],
  },
  icons: { opnieuw: "M19.5 5v5h-5M19 10a7.8 7.8 0 1 0 .8 4" },
  field, covers, apron, under,
  bumper(ctx, b, lit) {
    const { x, y, r } = b;
    disc(ctx, x + 5, y + 8, r + 2, "rgba(0,0,0,.5)");
    disc(ctx, x, y, r + 1, ZWART);
    disc(ctx, x, y - 2, r - 1, lit ? "#ffe9b8" : "#bdb5ae");
    for (let h = 0; h < 13; h++) disc(ctx, x, y - 3 - h, r - 5, "#1f1a18");
    const top = y - 17;
    disc(ctx, x, top, r - 1, ZWART);
    disc(ctx, x, top, r - 3, lit ? "#fff3cf" : C.goud);
    disc(ctx, x, top, r - 9, lit ? C.vlam : C.gloed);
    disc(ctx, x, top, r - 15, lit ? "#fff3cf" : ZWART);
    ctx.strokeStyle = ZWART; ctx.lineWidth = 3; // tandwiel
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r - 9), top + Math.sin(a) * (r - 9)); ctx.lineTo(x + Math.cos(a) * (r - 3), top + Math.sin(a) * (r - 3)); ctx.stroke(); }
    ctx.fillStyle = "rgba(255,255,255,.4)";
    ctx.beginPath(); ctx.ellipse(x - r * 0.3, top - r * 0.45, r * 0.34, r * 0.16, -0.5, 0, 7); ctx.fill();
  },
};
