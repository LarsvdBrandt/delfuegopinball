import { alpha, type Ctx, disc, ei, maakKunst, mix, naam, op, poly, ruis, stralen, vul } from "../kunst";
import { tempelBeeld } from "./beweeg";
import { DEEL, KOLOMPLEK, RASTER } from "./indeling";

const INKT = "#150a1c", NACHT = "#0c1160", GOUD = "#f7bd24", ORANJE = "#f2701a", ROOD = "#c51c17", PAARS = "#8c1fd2", LILA = "#8d80e2", CYAAN = "#17a8c6", LIME = "#a9dc2c", GROEN = "#2f9a2a", WIT = "#fff6de";
type P = readonly [number, number];

const vlak = (ctx: Ctx, p: readonly P[], kleur: string | CanvasGradient, lijn = INKT, dik = 3) => { poly(ctx, p); vul(ctx, kleur as string, lijn, dik); };
/** Zo groot dat de tekst in deze breedte past. */
function past(ctx: Ctx, t: string, maat: number, breed: number) { ctx.save(); ctx.font = `800 ${maat}px ${getComputedStyle(document.body).fontFamily}`; ctx.fontStretch = "semi-condensed"; const b = ctx.measureText(t).width; ctx.restore(); return maat * Math.min(1, breed / Math.max(1, b)); }
/** Schuin vlaggetje naast een lampje. */
function vlag(ctx: Ctx, t: string, x0: number, x1: number, y: number, maat = 8) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, ORANJE); g.addColorStop(0.55, GOUD);
  vlak(ctx, [[x0, y - 7], [x1, y - 8.5], [x1 - 3, y + 7], [x0 + 1, y + 8]], g, INKT, 2);
  naam(ctx, t, (x0 + x1) / 2, y - 0.2, past(ctx, t, maat, x1 - x0 - 6), INKT, alpha(GOUD, 0.01));
}
/** Varenblad met happen uit de rand, wijst omhoog. */
function blad(ctx: Ctx, l: number, b: number, kleur: string) {
  ctx.beginPath(); ctx.moveTo(0, 4); const n = 5;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const k = s < 0 ? i : n - 1 - i, t = (k + 0.5) / n, w = Math.sin(Math.PI * (0.18 + t * 0.78)) * b; ctx.lineTo(s * w, -l * t - (s < 0 ? 5 : 5)); ctx.lineTo(s * w * 0.55, -l * (t + (s < 0 ? 0.13 : -0.02))); if (s < 0 && i === n - 1) ctx.lineTo(0, -l); }
  ctx.closePath(); vul(ctx, kleur, INKT, 2.2); ctx.strokeStyle = alpha("#0c3a10", 0.7); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -l * 0.86); ctx.stroke();
}
/** Rij bladeren als een waaier. */
const waaier = (ctx: Ctx, x: number, y: number, l: number, b: number, hoeken: readonly number[], kleur: string, licht: string) => hoeken.forEach((h, i) => op(ctx, x, y, 1, h, () => blad(ctx, l * (0.86 + ruis(i + l) * 0.28), b, i % 2 ? kleur : licht)));
/** Bamboestok met ringen en een paar blaadjes. */
function bamboe(ctx: Ctx, [ax, ay]: P, [bx, by]: P, dik = 5.4) {
  const l = Math.hypot(bx - ax, by - ay), n = Math.round(l / 34), h = Math.atan2(by - ay, bx - ax);
  op(ctx, ax, ay, 1, h, () => {
    for (let i = 0; i < n; i++) { const x = (i * l) / n; ctx.beginPath(); ctx.roundRect(x, -dik, l / n, dik * 2, 3); vul(ctx, LIME, INKT, 2.4); ctx.fillStyle = alpha("#e9ff9a", 0.75); ctx.fillRect(x + 4, -dik * 0.62, l / n - 8, 2.2); ctx.fillStyle = alpha("#4c7d12", 0.6); ctx.fillRect(x + 3, dik * 0.32, l / n - 6, 2.6); }
    for (let i = 1; i < n; i += 2) op(ctx, (i * l) / n, i % 4 > 1 ? -dik : dik, 1, i % 4 > 1 ? -0.7 : 0.7, () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(8, -7, 19, 0); ctx.quadraticCurveTo(8, 5, 0, 0); vul(ctx, GROEN, INKT, 1.8); });
  });
}
/** Fakkel, vlam omhoog. */
function fakkel(ctx: Ctx, l: number) {
  ctx.beginPath(); ctx.roundRect(-3.4, 0, 6.8, l, 3); vul(ctx, "#a8481a", INKT, 2.4);
  vlak(ctx, [[-9, -7], [9, -7], [5, 9], [-5, 9]], GOUD, INKT, 2.4);
  for (const [k, c] of [[1, "#e0481a"], [0.72, "#ff9a1e"], [0.42, "#ffe27a"]] as const) { ctx.beginPath(); ctx.moveTo(-10 * k, -7); ctx.bezierCurveTo(-17 * k, -22 * k - 6, -5 * k, -22 * k - 5, -6 * k, -38 * k - 5); ctx.bezierCurveTo(1 * k, -30 * k - 5, 2 * k, -27 * k - 5, 4 * k, -32 * k - 5); ctx.bezierCurveTo(6 * k, -24 * k - 5, 16 * k, -20 * k - 5, 10 * k, -7); ctx.closePath(); vul(ctx, c, k === 1 ? INKT : undefined, 2.2); }
}
/** Grafsteen, als bed voor een lampje. */
const zerk = (ctx: Ctx, x: number, y: number, hoek = 0) => op(ctx, x, y, 1, hoek, () => { ctx.beginPath(); ctx.moveTo(-14, 17); ctx.lineTo(-14, -4); ctx.arc(0, -4, 14, Math.PI, 0); ctx.lineTo(14, 17); ctx.closePath(); vul(ctx, "#a9a4b8", INKT, 2.6); ctx.beginPath(); ctx.moveTo(-10.5, 14); ctx.lineTo(-10.5, -4); ctx.arc(0, -4, 10.5, Math.PI, 0); ctx.strokeStyle = "#dcd8e8"; ctx.lineWidth = 1.8; ctx.stroke(); });
/** Bot, liggend. */
const bot = (ctx: Ctx, x: number, y: number, l: number) => { for (const [c, d] of [[INKT, 1.6], [WIT, 0]] as const) { ctx.strokeStyle = c; ctx.lineWidth = 3 + d * 2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x - l, y); ctx.lineTo(x + l, y); ctx.stroke(); for (const s of [-1, 1]) for (const t of [-1, 1]) disc(ctx, x + s * (l + 1), y + t * 2, 2.3 + d, c); } };
/** Sleutel, wijst naar rechts. */
function sleutel(ctx: Ctx, kleur = GOUD) { for (const [d, c] of [[4.6, INKT], [0, kleur]] as const) { ctx.strokeStyle = c; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = 5 + d; ctx.beginPath(); ctx.arc(-17, 0, 8, 0, Math.PI * 2); ctx.moveTo(-9, 0); ctx.lineTo(24, 0); ctx.moveTo(24, 0); ctx.lineTo(24, 9); ctx.moveTo(15, 0); ctx.lineTo(15, 7); ctx.stroke(); } }

/** De werelddelen, los uit de hand: x van -1 tot 1, y van -1 tot 1 in het ovaal. */
const LAND: readonly (readonly P[])[] = [
  [[-0.86, -0.5], [-0.62, -0.74], [-0.36, -0.76], [-0.26, -0.56], [-0.38, -0.36], [-0.42, -0.14], [-0.52, -0.02], [-0.44, 0.1], [-0.56, 0.02], [-0.66, -0.2], [-0.72, -0.4]],
  [[-0.46, 0.12], [-0.3, 0.12], [-0.2, 0.3], [-0.3, 0.46], [-0.36, 0.76], [-0.42, 0.7], [-0.48, 0.34]],
  [[-0.1, -0.1], [0.12, -0.12], [0.2, 0.06], [0.28, 0.1], [0.18, 0.32], [0.12, 0.58], [0.04, 0.6], [0, 0.26], [-0.12, 0.12]],
  [[-0.08, -0.34], [0, -0.62], [0.2, -0.74], [0.5, -0.76], [0.8, -0.52], [0.74, -0.3], [0.62, -0.12], [0.56, 0.08], [0.48, -0.06], [0.38, 0.1], [0.3, -0.1], [0.14, -0.22], [0, -0.2]],
  [[0.6, 0.32], [0.76, 0.26], [0.84, 0.44], [0.72, 0.56], [0.58, 0.48]],
  [[-0.42, 0.92], [0, 0.86], [0.42, 0.92], [0.3, 1.02], [-0.3, 1.02]],
];
function wereld(ctx: Ctx, x: number, y: number, a: number, b: number) {
  ei(ctx, x, y + 3, a + 9, b + 9); vul(ctx, alpha(INKT, 0.6)); ei(ctx, x, y, a + 8, b + 8); vul(ctx, INKT); ei(ctx, x, y, a + 5.6, b + 5.6); vul(ctx, GOUD);
  for (let i = 0; i < 44; i++) { const h = (i / 44) * Math.PI * 2; ctx.strokeStyle = "#8a4a10"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + Math.cos(h) * (a + 1), y + Math.sin(h) * (b + 1)); ctx.lineTo(x + Math.cos(h + 0.09) * (a + 5.6), y + Math.sin(h + 0.09) * (b + 5.6)); ctx.stroke(); }
  ctx.save(); ei(ctx, x, y, a, b); const g = ctx.createRadialGradient(x - a * 0.2, y - b * 0.4, 4, x, y, a); g.addColorStop(0, "#5fd0ea"); g.addColorStop(1, "#0f5f9e"); vul(ctx, g as unknown as string, INKT, 2.4); ctx.clip();
  ctx.strokeStyle = alpha("#d8f6ff", 0.35); ctx.lineWidth = 1; for (const k of [-0.7, -0.35, 0, 0.35, 0.7]) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(k) * a, b, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - a, y + k * b); ctx.lineTo(x + a, y + k * b); ctx.stroke(); }
  LAND.forEach((p, i) => { const q = p.map(([u, v]) => [x + u * a, y + v * b * 0.94] as const); ctx.beginPath(); q.forEach(([u, v], j) => { const [c, d] = q[(j + 1) % q.length], m = [(u + c) / 2, (v + d) / 2] as const; if (!j) ctx.moveTo(m[0], m[1]); const [e, f] = q[(j + 2) % q.length]; ctx.quadraticCurveTo(c, d, (c + e) / 2, (d + f) / 2); }); ctx.closePath(); vul(ctx, ["#f0a02a", "#e0601e", "#f7c52e", "#a9cf38", "#e0601e", "#f4f6ff"][i], INKT, 1.8); });
  // Reisroute langs alle zeven
  ctx.setLineDash([4, 4]); ctx.strokeStyle = ROOD; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x - 0.56 * a, y - 0.4 * b); ctx.quadraticCurveTo(x - 0.2 * a, y - 0.95 * b, x + 0.1 * a, y - 0.42 * b); ctx.quadraticCurveTo(x + 0.45 * a, y - 0.9 * b, x + 0.6 * a, y - 0.3 * b); ctx.quadraticCurveTo(x + 0.9 * a, y, x + 0.72 * a, y + 0.42 * b); ctx.quadraticCurveTo(x + 0.4 * a, y + 0.95 * b, x + 0.08 * a, y + 0.24 * b); ctx.quadraticCurveTo(x - 0.1 * a, y + 0.8 * b, x - 0.34 * a, y + 0.36 * b); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}
/** Spoor van pijlen: een gekleurde baan waarin de lampjes liggen, met de tekst eronder. */
function spoor(ctx: Ctx, stops: readonly (readonly [number, number, string])[], hoek: number, breed: number, kleur: string, maat = 7.6) {
  for (const [x, y, t] of [...stops].reverse()) op(ctx, x, y, 1, hoek, () => { vlak(ctx, [[0, -breed * 1.5], [breed, -breed * 0.3], [breed, breed * 1.5], [-breed, breed * 1.5], [-breed, -breed * 0.3]], kleur, INKT, 2.8); naam(ctx, t, 0, breed * 1.18, past(ctx, t, maat + 1, breed * 2 - 5), INKT, alpha(kleur, 0.01)); });
}
const tegel = (ctx: Ctx, x: number, y: number, b: number, h: number, kleur: string) => { ctx.beginPath(); ctx.roundRect(x, y, b, h, 4); vul(ctx, kleur, INKT, 2.6); ctx.fillStyle = alpha("#ffffff", 0.22); ctx.fillRect(x + 4, y + 3, b - 8, 2.4); };

export const kunst = maakKunst({
  naam: "RIPLEY'S",
  palet: { veld: ["#160a34", NACHT, "#10146e"], rand: "#120d3c", streep: [GOUD, "#6a1fb0"], een: "#b3201b", twee: GOUD, licht: WIT, inkt: INKT, flipper: "#e6a51c", band: "#191512", bumper: ["#7a1c12", "#b3301c"], doel: "#e9e2cf", helling: "226,46,40" },
  veld(ctx) {
    const nacht = ctx.createLinearGradient(0, 0, 0, 760); nacht.addColorStop(0, "#0a0a3c"); nacht.addColorStop(0.5, NACHT); nacht.addColorStop(1, "#141a86"); ctx.fillStyle = nacht; ctx.fillRect(0, 0, 600, 1100);
    // Onder de tempel: donkerrode stenen vloer
    ctx.save(); poly(ctx, [[22, 250], [70, 110], [170, 50], [300, 40], [352, 104], [352, 300], [270, 300], [208, 214], [208, 330], [160, 322], [110, 324], [66, 262]]); ctx.clip(); ctx.fillStyle = "#3a0d1c"; ctx.fillRect(0, 0, 600, 400);
    for (let r = 0; r < 17; r++) for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.roundRect(20 + i * 28 + (r % 2) * 14, 28 + r * 18, 25, 15, 3); ctx.fillStyle = mix("#5c1626", "#2c0a18", ruis(r * 14 + i)); ctx.fill(); } ctx.restore();
    // Damvloer in de linkerlus
    for (let r = 0; r < 14; r++) for (let i = 0; i < 5; i++) { ctx.fillStyle = (r + i) % 2 ? "#8f9be6" : "#0b0d2e"; ctx.fillRect(23 + i * 10, 272 + r * 10, 10, 10); }
    // Rechtsboven: avondrood boven een dennenbos
    ctx.save(); poly(ctx, [[352, 22], [600, 22], [600, 226], [546, 268], [546, 334], [492, 360], [360, 301], [360, 200], [352, 148]]); ctx.clip();
    const v = ctx.createLinearGradient(0, 40, 0, 176); v.addColorStop(0, "#b3121a"); v.addColorStop(0.35, "#e8331a"); v.addColorStop(0.68, "#ff9a1e"); v.addColorStop(1, "#fff08a"); ctx.fillStyle = v; ctx.fillRect(340, 20, 260, 160); ctx.fillStyle = CYAAN; ctx.fillRect(340, 176, 260, 190);
    for (let i = 0; i < 17; i++) { const x = 346 + i * 14.5, h = 22 + ruis(i) * 16, y = 186; vlak(ctx, [[x, y - h], [x + 5, y - h * 0.62], [x + 3, y - h * 0.62], [x + 8, y - h * 0.28], [x + 5, y - h * 0.28], [x + 10, y], [x - 10, y], [x - 5, y - h * 0.28], [x - 8, y - h * 0.28], [x - 3, y - h * 0.62], [x - 5, y - h * 0.62]], "#12241c", INKT, 0.5); }
    ctx.beginPath(); ctx.moveTo(340, 196); ctx.quadraticCurveTo(400, 172, 460, 190); ctx.quadraticCurveTo(520, 206, 600, 182); ctx.lineTo(600, 256); ctx.quadraticCurveTo(500, 262, 440, 300); ctx.quadraticCurveTo(390, 260, 340, 262); ctx.closePath(); vul(ctx, GROEN, INKT, 3);
    const gl = ctx.createRadialGradient(452, 232, 10, 452, 232, 96); gl.addColorStop(0, alpha("#ffe27a", 0.85)); gl.addColorStop(1, alpha("#ffe27a", 0)); ctx.fillStyle = gl; ctx.fillRect(340, 130, 230, 220);
    ctx.restore();
    // Geel bord met een grote voetafdruk
    op(ctx, 454, 172, 1, 0, () => { vlak(ctx, [[0, -17], [17, 0], [0, 17], [-17, 0]], GOUD, INKT, 3); ctx.fillStyle = INKT; ei(ctx, 0, 4, 4, 7); ctx.fill(); for (const [x, y, r] of [[-4.6, -5, 1.9], [-1.4, -7, 1.7], [1.8, -7, 1.6], [4.4, -5, 1.4]]) disc(ctx, x, y, r, INKT); });
    // De paarse baan naar de stenen kop
    vlak(ctx, [[209, 214], [262, 214], [272, 300], [279, 372], [280, 430], [268, 512], [232, 512], [226, 440], [222, 378], [212, 326]], PAARS, INKT, 3);
    ctx.strokeStyle = alpha("#e6a0ff", 0.55); ctx.lineWidth = 2; for (const s of [0, 1]) { ctx.beginPath(); ctx.moveTo(s ? 258 : 214, 262); ctx.lineTo(s ? 271 : 224, 372); ctx.stroke(); }
    for (let i = 0; i < 4; i++) bot(ctx, 240.4 + i * 1.9, 282.4 + i * 24.5, 12);
    // Groene bladeren en gele pijlen onder de middelste helling
    vlak(ctx, [[302, 288], [360, 288], [353, 388], [346, 404], [340, 440], [282, 400], [282, 366], [302, 366]], "#0d6e8c", INKT, 3);
    for (const [x, y, h] of [[306, 372, -0.5], [303, 404, -0.7], [336, 352, 0.7], [336, 384, 0.8], [326, 412, 1]] as const) op(ctx, x, y, 1, h, () => blad(ctx, 36, 11, GROEN));
    
    // De oranje pijl naar de bovenste lus
    vlak(ctx, [[334, 494], [332, 430], [214, 376], [164, 352], [110, 324], [82, 300], [74, 356], [106, 380], [152, 406], [196, 431], [226, 440], [262, 456], [296, 494]], ORANJE, INKT, 3);
    vlak(ctx, [[334, 464], [331, 436], [150, 352], [156, 344], [96, 326], [122, 384], [130, 374], [262, 446], [300, 484], [322, 484]], GOUD, INKT, 2.4); naam(ctx, "MILLION +", 226, 408, 8.4, INKT, alpha(GOUD, 0.01), 0.45); naam(ctx, "JACKPOT", 297, 466, 9, INKT, alpha(GOUD, 0.01), 0.45);
    spoor(ctx, [[310, 397, "JACKPOT"]], 0.12, 19.5, GOUD, 8.4); spoor(ctx, [[324, 318, "GATE OPEN"], [318, 354, "LITE HEAD"]], 0.1, 13.5, GOUD, 6.4);
    // Achter de bumpers links: een hypnoserad, damp en bladeren
    ctx.save(); poly(ctx, [[22, 420], [73, 414], [152, 408], [224, 442], [224, 516], [180, 546], [180, 604], [22, 640]]); ctx.clip(); ctx.fillStyle = "#0d1470"; ctx.fillRect(20, 400, 210, 250);
    vlak(ctx, [[84, 392], [150, 402], [186, 470], [150, 520], [96, 520]], "#f3efe0", INKT, 3); for (const [x, y, r] of [[84, 420, 17], [98, 400, 15], [120, 396, 16], [142, 404, 14], [160, 424, 13]]) disc(ctx, x, y, r, "#f3efe0"); waaier(ctx, 128, 496, 44, 13, [-1.3, -0.5, 0.4, 1.2], "#1d7a26", GROEN);
    for (let r = 44, i = 0; r > 4; r -= 6, i++) disc(ctx, 142, 522, r, i % 2 ? WIT : INKT); ctx.restore();
    // Rood spoor van de werelddelen
    vlak(ctx, [[340, 402], [384, 396], [380, 424], [325, 646], [284, 646], [294, 606]], ROOD, INKT, 3);
    DEEL.forEach((t, i) => { const [x, y] = KOLOMPLEK[i], n = t.replace("NORTH ", "N ").replace("SOUTH ", "S "); vlag(ctx, n, x + 13, x + [56, 60, 52, 58, 46, 53, 52][i], y, 9); });
    [["?", 26], ["EXTRA BALL", 44], ["SPECIAL", 36]].forEach(([t, b], i) => { const [x, y] = KOLOMPLEK[7 + i]; vlag(ctx, t as string, x - (b as number) - 13, x - 13, y, i ? 9 : 12); });
    ctx.strokeStyle = INKT; ctx.lineWidth = 12; ctx.beginPath(); KOLOMPLEK.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); for (const [x, y] of KOLOMPLEK) { disc(ctx, x, y, 13, INKT); disc(ctx, x, y, 11.6, WIT); }
    // Blauwe borden bij de zij-ingang van het luik
    vlak(ctx, [[236, 519], [246, 512], [306, 512], [312, 536], [246, 537]], "#1f6fe0", INKT, 2.8); vlak(ctx, [[234, 557], [246, 544], [302, 544], [303, 569], [246, 570]], "#1f6fe0", INKT, 2.8); naam(ctx, "SKILL", 259, 525, 10, WIT, INKT); naam(ctx, "BOZO", 255, 557.5, 10, WIT, INKT);
    vlak(ctx, [[180, 546], [206, 532], [230, 544], [230, 606], [180, 606]], "#1a2a8c", INKT, 3); waaier(ctx, 205, 648, 40, 12, [-1.5, -1.05, 1.05, 1.5], "#7fae1c", LIME);
    // Rechts: turkoois met het oranje spoor van de rechterlus
    vlak(ctx, [[492, 350], [546, 330], [546, 512], [478, 600], [430, 560], [476, 470]], CYAAN, INKT, 3); vlak(ctx, [[424, 404], [468, 420], [480, 466], [440, 560], [404, 556], [436, 470]], "#e9edf6", INKT, 3);
    ctx.save(); poly(ctx, [[492, 350], [546, 330], [546, 512], [500, 570], [478, 600]]); ctx.clip(); ctx.strokeStyle = alpha("#f6dde8", 0.85); ctx.lineWidth = 9; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(560, 330 + i * 34); ctx.quadraticCurveTo(520, 350 + i * 40, 512, 420 + i * 34); ctx.stroke(); } ctx.restore();
    ctx.save(); ctx.translate(531, 528); ctx.beginPath(); for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, r = i % 2 ? 30 : 47; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 1.15); } ctx.closePath(); vul(ctx, "#ffe11e", INKT, 3); ctx.restore();
    disc(ctx, 494, 446, 15.5, INKT); disc(ctx, 494, 446, 13.4, ROOD); spoor(ctx, [[471, 496, "ADVANCE"]], 0.4, 20, ORANJE, 8.6);
    // Zebra met een paarse rand, en daarop de wereldkaart
    ctx.save(); const Z: P[] = [[352, 590], [382, 552], [424, 566], [500, 566], [478, 640], [448, 684], [372, 646]]; poly(ctx, Z); ctx.fillStyle = "#f7f5ff"; ctx.fill(); ctx.clip(); ctx.strokeStyle = INKT; ctx.lineCap = "butt"; for (let i = 0; i < 15; i++) { ctx.lineWidth = 5 + ruis(i) * 3; ctx.beginPath(); ctx.moveTo(340 + i * 13, 540); ctx.quadraticCurveTo(326 + i * 14 + ruis(i + 5) * 14, 600, 352 + i * 12, 700); ctx.stroke(); } ctx.restore(); poly(ctx, Z); ctx.lineWidth = 4; ctx.strokeStyle = PAARS; ctx.stroke();
    spoor(ctx, [[453, 545, "PENGUIN"]], 0.44, 17, ORANJE, 7.6); spoor(ctx, [[407, 527, "JACKPOT"]], 0.34, 20, "#4fbf2c", 8.8); spoor(ctx, [[431, 449, "RIPOFF"], [420, 485, "LOCK"]], 0.32, 13.5, LIME, 7.4);
    wereld(ctx, 412, 601, 64, 26);
    for (const [x, y] of [[172, 645], [262, 462], [262, 496], [291, 348], [478, 690]]) zerk(ctx, x, y + 1);
    // Stralenkrans achter het beeldje
    op(ctx, 94, 700, 1, 0, () => stralen(ctx, 0, 0, 46, 15, alpha("#e8ecff", 0.85))); disc(ctx, 94, 700, 25, "#1a2a8c");
    // Boog van palmbladeren achter RIPLEYS, en de bloem met beeldjes
    [-1.35, -1.1, -0.85, -0.6, -0.38, -0.16, 0.06, 0.28, 0.5, 0.74, 1, 1.24, 1.46].forEach((h, i) => op(ctx, 334 + Math.sin(h) * 66, 748 - Math.cos(h) * 36, 1, h, () => blad(ctx, 46 + (i % 2) * 8, 11, i % 2 ? "#1f7d24" : "#46ab2c")));
    waaier(ctx, 178, 764, 50, 13, [0, 0.63, 1.26, 1.88, 2.5, 3.14, 3.77, 4.4, 5.03, 5.65], "#6f9e1e", "#b4d92e"); for (const [x, y] of [[152, 785], [167, 760], [184, 736], [189, 784], [205, 759], [178, 764]]) disc(ctx, x, y, 15.4, INKT); for (const [x, y] of [[152, 785], [167, 760], [184, 736], [189, 784], [205, 759], [178, 764]]) disc(ctx, x, y, 13.4, "#d8ec3a");
    // Lila zuil met een vaas erop
    op(ctx, 442, 772, 1, 0, () => { ctx.beginPath(); ctx.rect(-14, -46, 28, 52); vul(ctx, "#b79be8", INKT, 3); ctx.strokeStyle = alpha("#5a3c9c", 0.8); ctx.lineWidth = 2; for (const x of [-7, 0, 7]) { ctx.beginPath(); ctx.moveTo(x, -44); ctx.lineTo(x, 5); ctx.stroke(); } vlak(ctx, [[-20, 5], [20, 5], [23, 14], [-23, 14]], "#cdb6f4"); vlak(ctx, [[-21, -56], [21, -56], [15, -45], [-15, -45]], "#cdb6f4"); ctx.beginPath(); ctx.moveTo(-6, -84); ctx.lineTo(6, -84); ctx.quadraticCurveTo(3, -78, 13, -70); ctx.quadraticCurveTo(14, -60, 5, -57); ctx.lineTo(-5, -57); ctx.quadraticCurveTo(-14, -60, -13, -70); ctx.quadraticCurveTo(-3, -78, -6, -84); ctx.closePath(); vul(ctx, "#e0601e", INKT, 2.6); ctx.strokeStyle = GOUD; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-11, -68); ctx.lineTo(11, -68); ctx.stroke(); });
    // Onderin: perkament, treden en lila tegels
    vlak(ctx, [[22, 784], [122, 776], [252, 1010], [22, 1010]], "#eda21c", INKT, 3); vlak(ctx, [[546, 784], [446, 776], [316, 1010], [546, 1010]], "#eda21c", INKT, 3);
    ctx.strokeStyle = alpha("#a05a08", 0.55); ctx.lineWidth = 1.6; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(284 + s * 262, 806 + i * 24); ctx.quadraticCurveTo(284 + s * 200, 796 + i * 24, 284 + s * (150 - i * 9), 810 + i * 26); ctx.stroke(); }
    [[846, 132, 34, "#7a4fc0"], [874, 146, 30, "#a78ee6"], [900, 138, 30, "#6a3fb0"], [926, 124, 28, "#9a86e4"]].forEach(([y, b, h, c]) => { vlak(ctx, [[284 - (b as number), y as number], [284 + (b as number), y as number], [284 + (b as number) - 4, (y as number) + (h as number)], [284 - (b as number) + 4, (y as number) + (h as number)]], c as string, INKT, 2.6); ctx.fillStyle = "#efe2ff"; ctx.fillRect(284 - (b as number) + 3, y as number, (b as number) * 2 - 6, 4); });
    ctx.save(); poly(ctx, [[150, 952], [418, 952], [470, 1100], [98, 1100]]); ctx.clip(); ctx.fillStyle = LILA; ctx.fillRect(90, 950, 390, 150); ctx.strokeStyle = alpha(INKT, 0.7); ctx.lineWidth = 2; for (const y of [975, 1002, 1032]) { ctx.beginPath(); ctx.moveTo(90, y); ctx.lineTo(480, y); ctx.stroke(); } for (let i = -5; i < 6; i++) { ctx.beginPath(); ctx.moveTo(284 + i * 34, 950); ctx.lineTo(284 + i * 48, 1060); ctx.stroke(); } ctx.restore();
    // De stenen poort met het raster
    const [x0, , x2] = RASTER.x, [y0, , y2] = RASTER.y;
    ctx.beginPath(); ctx.moveTo(224, 728); ctx.quadraticCurveTo(302, 690, 380, 728); ctx.closePath(); vul(ctx, "#ecc58c", INKT, 3); tegel(ctx, 246, 706, 38, 20, "#ecc58c"); tegel(ctx, 284, 703, 36, 23, "#f6d8a6"); tegel(ctx, 320, 706, 38, 20, "#ecc58c");
    RASTER.y.forEach((y, i) => { tegel(ctx, 220 + (i % 2) * 4, y - 14, 29 - (i % 2) * 4, 28, i % 2 ? "#a98ae0" : "#c0a6ee"); naam(ctx, `${i + 1}`, 237, y + 1, 17, "#5a1ca0", WIT); });
    ctx.beginPath(); ctx.roundRect(x0 - 18, y0 - 18, x2 - x0 + 36, y2 - y0 + 35, 4); vul(ctx, "#10156e", INKT, 3); RASTER.x.forEach((x, i) => { naam(ctx, "ABC"[i], x, 717, 16, "#7a18b8", WIT); RASTER.y.forEach((y) => { ctx.beginPath(); ctx.roundRect(x - 14, y - 13.4, 28, 26.8, 5); vul(ctx, "#3a2a10", "#d8a63a", 1.8); }); });
    for (const y of RASTER.y) vlak(ctx, [[353, y], [364, y - 14], [364, y - 11], [413, y - 12], [413, y + 12], [364, y + 11], [364, y + 14]], "#1f7d24", INKT, 2.4);
    for (const x of RASTER.x) vlak(ctx, [[x, 818], [x + 17.5, 829], [x + 17.5, 846], [x - 17.5, 846], [x - 17.5, 829]], "#1f7d24", INKT, 2.4);
    vlak(ctx, [[201, 826], [236, 826], [247, 818], [247, 846], [201, 846]], "#1f7d24", INKT, 2.4); vlak(ctx, [[403, 826], [368, 826], [357, 818], [357, 846], [403, 846]], "#1f7d24", INKT, 2.4);
    // Zes rode blokken met de superjackpots
    for (const [x, y] of [[218, 880], [350, 880], [284, 870], [251, 896], [317, 896], [284, 914]]) { vlak(ctx, [[x - 17, y - 16], [x - 11, y - 22], [x + 23, y - 22], [x + 17, y - 16]], "#ff5a3a", INKT, 2.4); vlak(ctx, [[x + 17, y - 16], [x + 23, y - 22], [x + 23, y + 11], [x + 17, y + 17]], "#7a0f10", INKT, 2.4); ctx.beginPath(); ctx.rect(x - 17, y - 16, 34, 33); vul(ctx, ROOD, INKT, 2.6); }
    naam(ctx, "SPECIAL", 319, 866, 7.4, GOUD, INKT); naam(ctx, "EXTRA BALL", 217, 907, past(ctx, "EXTRA BALL", 9, 34), GOUD, INKT);
    bamboe(ctx, [130, 784], [238, 1016]); bamboe(ctx, [438, 784], [330, 1016]);
    // Fakkels en het rode schild tussen de flippers
    op(ctx, 246, 944, 1, -0.5, () => fakkel(ctx, 66)); op(ctx, 322, 944, 1, 0.5, () => fakkel(ctx, 66)); disc(ctx, 284, 967, 25, INKT); disc(ctx, 284, 967, 22.6, ROOD); disc(ctx, 284, 967, 18, "#5a0c10"); naam(ctx, "SUPER JACKPOT", 284, 939, 9.6, GOUD, INKT);
    for (const s of [-1, 1]) { disc(ctx, 284 + s * 243, 846, 17, INKT); disc(ctx, 284 + s * 243, 846, 15, "#5a1014"); }
  },
  platen(ctx) { op(ctx, 122, 836, 0.62, 1.02, () => sleutel(ctx)); op(ctx, 446, 836, -0.62, -1.02, () => sleutel(ctx)); },
  // Links roodbruin glas, rechts helder glas met een ster van facetten
  dop(ctx, r, aan, nr) {
    const links = nr > 3, [a, b, c] = links ? [aan ? "#ff6a3a" : "#a8321c", aan ? "#e0341a" : "#6e180f", aan ? "#ffd27a" : "#d8602e"] : [aan ? "#fff3c0" : "#c9c5b6", aan ? "#ffd45a" : "#98968a", aan ? "#fff" : "#f3eedc"];
    disc(ctx, 0, 0, r - 3, INKT); disc(ctx, 0, 0, r - 4.4, a); disc(ctx, 0, 0, r - 8.5, b); ctx.strokeStyle = c; ctx.lineWidth = r * 0.07; ctx.lineJoin = "round";
    if (links) { for (const k of [0.56, 0.36]) { ctx.beginPath(); ctx.arc(0, 0, r * k, 0, Math.PI * 2); ctx.stroke(); } disc(ctx, 0, 0, r * 0.17, c); } else { for (const h of [0, Math.PI / 6]) { ctx.beginPath(); for (let i = 0; i < 6; i++) { const t = h + (i / 6) * Math.PI * 2; ctx.lineTo(Math.cos(t) * r * 0.68, Math.sin(t) * r * 0.68); } ctx.closePath(); ctx.stroke(); } disc(ctx, 0, 0, r * 0.2, aan ? "#ffb81e" : "#d8a63a"); }
    ei(ctx, -r * 0.32, -r * 0.44, r * 0.22, r * 0.1, -0.6); vul(ctx, alpha("#ffffff", 0.6));
  },
  stijl: { paal: "glas:#d8241c", rubber: "ZwartRubber", bumper: "glas:#f0c890", zijkant: "plastic:#120d3c", hoog: 1.3, gloed: "#ffb04a", warm: "#ffe2b8" },
  drie: tempelBeeld(),
});
