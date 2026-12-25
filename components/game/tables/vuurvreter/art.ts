import type { Art } from "../../art";
import { blaze, C, type Ctx, disc, FIRE, poly, text } from "../../paint";
import type { Renderer } from "../../render";
import { FACE, H, layout, MID, W } from "./layout";
import type { VuurvreterRules } from "./rules";

const CREME = "#f4e8cb", ROOD = "#c9200f", INKT = "#1d0b06", GOUD = "#f2ab1d", HUID = "#f0b98a";

const outline = (ctx: Ctx) => {
  ctx.beginPath();
  ctx.moveTo(22, H); ctx.lineTo(22, 250); ctx.ellipse(304, 250, 282, 225, 0, Math.PI, Math.PI * 2); ctx.lineTo(586, H);
  ctx.closePath();
};
const star = (ctx: Ctx, x: number, y: number, r: number, fill: string, turn = 0) => {
  poly(ctx, Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2 + turn, d = i % 2 ? r * 0.42 : r; return [x + Math.cos(a) * d, y + Math.sin(a) * d] as const; }));
  ctx.fillStyle = fill;
  ctx.fill();
};

/** De vuurvreter zelf. Zijn mond is het gat. */
function face(ctx: Ctx) {
  const { x, y } = FACE;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.strokeStyle = INKT; ctx.lineWidth = 5;
  // Kraag
  ctx.fillStyle = ROOD;
  poly(ctx, [[-96, 132], [-70, 84], [0, 112], [70, 84], [96, 132]]); ctx.fill(); ctx.stroke();
  for (let i = -2; i <= 2; i++) star(ctx, i * 34, 120 - Math.abs(i) * 6, 8, GOUD);
  // Oren en hoofd
  ctx.fillStyle = HUID;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 84, -4, 15, 24, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-80, -20); ctx.bezierCurveTo(-84, -116, 84, -116, 80, -20); ctx.bezierCurveTo(82, 60, 46, 104, 0, 104); ctx.bezierCurveTo(-46, 104, -82, 60, -80, -20); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Rode wangen
  for (const s of [-1, 1]) disc(ctx, s * 52, 20, 17, "rgba(225,70,30,.4)");
  // Haar in een krul
  ctx.fillStyle = INKT;
  ctx.beginPath(); ctx.moveTo(-81, -26); ctx.bezierCurveTo(-90, -122, 90, -122, 81, -26); ctx.bezierCurveTo(70, -66, 34, -76, 0, -56); ctx.bezierCurveTo(-34, -76, -70, -66, -81, -26); ctx.fill();
  // Wenkbrauwen, ogen, neus
  ctx.lineWidth = 9;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 18, -30); ctx.quadraticCurveTo(s * 40, -50, s * 62, -30); ctx.stroke(); }
  for (const s of [-1, 1]) {
    ctx.fillStyle = "#fffaf0"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(s * 35, -11, 17, 13, 0, 0, 7); ctx.fill(); ctx.stroke();
    disc(ctx, s * 30, -8, 6.5, INKT); disc(ctx, s * 28, -11, 2.2, "#fff");
  }
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-10, 8); ctx.quadraticCurveTo(0, 18, 10, 8); ctx.stroke();
  // Snor met krullen
  ctx.fillStyle = INKT;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(0, 13); ctx.bezierCurveTo(s * 20, 6, s * 40, 22, s * 58, 14); ctx.bezierCurveTo(s * 70, 8, s * 72, -6, s * 62, -5); ctx.bezierCurveTo(s * 86, -14, s * 84, 24, s * 56, 30); ctx.bezierCurveTo(s * 34, 34, s * 18, 28, 0, 23); ctx.fill();
  }
  // Open mond
  ctx.lineWidth = 5; ctx.strokeStyle = INKT; ctx.fillStyle = "#8d120a";
  ctx.beginPath(); ctx.ellipse(0, 46, 34, 26, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fffaf0";
  ctx.beginPath(); ctx.moveTo(-26, 32); ctx.quadraticCurveTo(0, 22, 26, 32); ctx.quadraticCurveTo(0, 34, -26, 32); ctx.fill();
  ctx.restore();
}

function field(ctx: Ctx) {
  ctx.save();
  outline(ctx);
  ctx.clip();
  ctx.fillStyle = CREME;
  ctx.fillRect(0, 0, W, H);
  // Circustent: banen vanuit het gezicht
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2, b = ((i + 0.5) / 28) * Math.PI * 2;
    poly(ctx, [[FACE.x, FACE.y], [FACE.x + Math.cos(a) * 900, FACE.y + Math.sin(a) * 900], [FACE.x + Math.cos(b) * 900, FACE.y + Math.sin(b) * 900]]);
    ctx.fillStyle = "#f0d9a2"; ctx.fill();
  }
  // Rode rand met sterren langs de boog
  ctx.strokeStyle = ROOD; ctx.lineWidth = 60;
  ctx.beginPath(); ctx.moveTo(22, H); ctx.lineTo(22, 250); ctx.ellipse(304, 250, 282, 225, 0, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = GOUD; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(56, 760); ctx.lineTo(56, 250); ctx.ellipse(304, 250, 248, 191, 0, Math.PI, Math.PI * 1.93); ctx.stroke();
  for (let i = 1; i < 14; i++) { const a = Math.PI + (i / 14) * Math.PI * 0.94; star(ctx, 304 + Math.cos(a) * 264, 250 + Math.sin(a) * 207, 9, CREME, a + Math.PI / 2); }
  for (let y = 276; y < 760; y += 44) if (y < 366 || y > 470) star(ctx, 38, y, 7, CREME);
  ctx.fillStyle = ROOD; ctx.fillRect(520, 268, 28, 500);
  ctx.fillStyle = GOUD; ctx.fillRect(516, 268, 4, 500);
  for (let y = 290; y < 760; y += 44) if (y < 366 || y > 470) star(ctx, 533, y, 7, CREME);
  // Slinger met vlaggetjes
  ctx.strokeStyle = INKT; ctx.lineWidth = 2;
  for (const [x0, x1, y] of [[84, 206, 190], [362, 486, 190]]) {
    const at = (t: number) => [x0 + (x1 - x0) * t, y + Math.sin(t * Math.PI) * 22];
    ctx.beginPath(); for (let i = 0; i <= 12; i++) { const [x, yy] = at(i / 12); if (i) ctx.lineTo(x, yy); else ctx.moveTo(x, yy); } ctx.stroke();
    for (let i = 0; i < 6; i++) { const [a, b] = at(i / 6 + 0.02), [c, d] = at((i + 1) / 6 - 0.02); poly(ctx, [[a, b], [c, d], [(a + c) / 2, (b + d) / 2 + 20]]); ctx.fillStyle = [ROOD, GOUD, INKT][i % 3]; ctx.fill(); }
  }
  // Ringen onder de bumpers
  for (const b of layout.bumpers) { disc(ctx, b.x, b.y, b.r + 17, INKT); disc(ctx, b.x, b.y, b.r + 14, ROOD); disc(ctx, b.x, b.y, b.r + 8, CREME); }
  // Ster achter het gezicht
  poly(ctx, Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * Math.PI * 2, d = i % 2 ? 142 : 186; return [FACE.x + Math.cos(a) * d, FACE.y + 8 + Math.sin(a) * d] as const; }));
  ctx.fillStyle = INKT; ctx.fill();
  poly(ctx, Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * Math.PI * 2, d = i % 2 ? 136 : 177; return [FACE.x + Math.cos(a) * d, FACE.y + 8 + Math.sin(a) * d] as const; }));
  ctx.fillStyle = ROOD; ctx.fill();
  disc(ctx, FACE.x, FACE.y + 8, 126, GOUD);
  face(ctx);
  // Ruiten onderin
  ctx.save();
  poly(ctx, [[22, 905], [70, 905], [196, 985], [196, H], [22, H]]); ctx.moveTo(546, 905); ctx.lineTo(498, 905); ctx.lineTo(372, 985); ctx.lineTo(372, H); ctx.lineTo(546, H); ctx.closePath();
  ctx.clip();
  for (let i = 0; i < 24; i++) for (let j = 0; j < 9; j++) { ctx.fillStyle = (i + j) % 2 ? INKT : CREME; ctx.fillRect(22 + i * 23, 896 + j * 23, 23, 23); }
  ctx.restore();
  // Zwart lint met de naam
  ctx.fillStyle = INKT;
  poly(ctx, [[166, 868], [402, 868], [386, 890], [402, 912], [166, 912], [182, 890]]); ctx.fill();
  text(ctx, "VUURVRETER", MID, 891, 32, GOUD, { italic: false, stretch: "semi-condensed", spacing: 2 });
  const lane = ctx.createLinearGradient(548, 0, 586, 0);
  lane.addColorStop(0, "#7a4a26"); lane.addColorStop(0.5, "#c58a4c"); lane.addColorStop(1, "#6b3f1e");
  ctx.fillStyle = lane; ctx.fillRect(547, 262, 40, H);
  ctx.strokeStyle = "rgba(70,34,12,.4)"; ctx.lineWidth = 1.4;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(552 + i * 6, 262); ctx.lineTo(554 + i * 5.6, H); ctx.stroke(); }
  text(ctx, "100", 526, 822, 14, CREME, { italic: false, line: INKT, width: 4 });
  ctx.restore();
}

function covers(ctx: Ctx) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.moveTo(19, H); ctx.lineTo(19, 250); ctx.ellipse(304, 250, 285, 228, 0, Math.PI, Math.PI * 2); ctx.lineTo(589, H); ctx.closePath();
  ctx.clip("evenodd");
  const wood = ctx.createLinearGradient(0, 0, W, 0);
  wood.addColorStop(0, "#5b2f14"); wood.addColorStop(0.5, "#8a4d22"); wood.addColorStop(1, "#5b2f14");
  ctx.fillStyle = wood;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(40,16,4,.35)"; ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(0, i * 19); ctx.bezierCurveTo(200, i * 19 + 14, 400, i * 19 - 12, W, i * 19 + 6); ctx.stroke(); }
  ctx.restore();
  for (const s of [1, -1]) {
    ctx.save();
    ctx.translate(MID, -9); ctx.scale(s, 1); ctx.translate(-MID, 0);
    ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 5; ctx.shadowOffsetY = 5;
    poly(ctx, [[116, 807], [116, 843], [160, 872]]); ctx.fillStyle = ROOD; ctx.fill();
    ctx.shadowColor = "transparent"; ctx.lineWidth = 2.5; ctx.strokeStyle = CREME; ctx.stroke();
    star(ctx, 127, 841, 8.5, GOUD);
    ctx.restore();
  }
}

function apron(ctx: Ctx, logo: HTMLImageElement | null) {
  const shape: [number, number][] = [[22, 1004], [58, 1004], [176, 1040], [392, 1040], [510, 1004], [546, 1004], [546, H], [22, H]];
  poly(ctx, shape); ctx.fillStyle = ROOD; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = GOUD; poly(ctx, shape.slice(0, 6), false); ctx.stroke();
  for (const x of [58, 398]) { // spelkaarten achter glas
    ctx.fillStyle = CREME; ctx.fillRect(x, 1052, 112, 40);
    ctx.strokeStyle = INKT; ctx.lineWidth = 2; ctx.strokeRect(x + 3, 1055, 106, 34);
  }
  text(ctx, "5 BALLEN", 114, 1073, 21, INKT, { italic: false });
  text(ctx, "WEERT 1965", 454, 1073, 19, INKT, { italic: false });
  disc(ctx, MID, 1066, 44, INKT);
  if (logo) ctx.drawImage(logo, MID - 37, 1027, 74, (74 * logo.naturalHeight) / logo.naturalWidth);
}

/** Bij een voltreffer spuwt hij vuur. */
function over(r: Renderer, g: { rules: unknown }) {
  const rules = g.rules as VuurvreterRules;
  if (!rules.breath) return;
  const { ctx } = r, k = Math.min(1, rules.breath * 2);
  ctx.save();
  ctx.translate(FACE.x, FACE.y + 30);
  ctx.rotate(Math.PI);
  blaze(ctx, 0, 0, 74 * k, 176 * k, (r.time * 1.6) % 1, FIRE);
  ctx.restore();
}

export const art: Art = {
  look: {
    rail: ["#6a4a30", "#d9c39a", "#fffaf0"], rubber: ["#b7aa92", "#fffaf0", "#ffffff"],
    target: { face: ROOD, edge: CREME, ink: CREME },
    flipper: { body: "#fffaf0", side: ROOD, band: "#8d120a", dot: INKT },
    ramp: "255,255,255", popup: "#fffaf0", sparks: [GOUD, C.vlam, "#fff3cf"],
  },
  field, covers, apron, over,
  bumper(ctx, b, lit) {
    const { x, y, r } = b;
    disc(ctx, x + 5, y + 8, r + 2, "rgba(60,20,5,.4)");
    disc(ctx, x, y, r + 1, INKT);
    disc(ctx, x, y - 1, r - 1, "#fffaf0");
    for (let h = 0; h < 14; h++) disc(ctx, x, y - 2 - h, r - 6, h % 5 ? "#efe2c2" : "#c9b88f");
    const top = y - 17, dome = ctx.createRadialGradient(x - 8, top - 10, 2, x, top, r);
    if (lit) { dome.addColorStop(0, "#fffef6"); dome.addColorStop(0.7, "#ffe08a"); dome.addColorStop(1, "#ffb52e"); }
    else { dome.addColorStop(0, "#fffdf5"); dome.addColorStop(0.7, "#ecdcb6"); dome.addColorStop(1, "#c9b283"); }
    disc(ctx, x, top, r, INKT);
    disc(ctx, x, top, r - 2, dome);
    for (let i = 0; i < 8; i += 2) { const a = (i / 8) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x, top); ctx.arc(x, top, r - 3, a, a + Math.PI / 4); ctx.closePath(); ctx.fillStyle = lit ? "#ff5a1f" : ROOD; ctx.fill(); }
    disc(ctx, x, top, r * 0.42, lit ? "#fffdf0" : CREME);
    star(ctx, x, top, r * 0.34, INKT);
  },
};
