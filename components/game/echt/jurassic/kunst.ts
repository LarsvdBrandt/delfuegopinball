import { alpha, type Ctx, disc, ei, maakKunst, op, poly, vul } from "../kunst";
import { LETTERS, SCHERM } from "./tafel";

const GEEL = "#ffd02e", ROOD = "#e0341f", WIT = "#fff6e0", INKT = "#0a1d38", ZAND = "#e8c98c", ORANJE = "#f27b22", GRAS = "#58a83c", BLAD = "#2c8a3c", LICHTBLAD = "#4db04a", LUCHT = "#37b0e6", ZEE = "#1273bb", DIEP = "#0b4a86";

/** Palmblad vanaf 0,0 naar rechts, `l` lang. */
function palm(ctx: Ctx, l: number, kleur: string, nerf: string) {
  ctx.beginPath(); ctx.moveTo(0, 0);
  const n = 6, punt = (t: number): [number, number] => [l * t, -l * 0.2 * Math.sin(t * Math.PI * 0.9)];
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const q = s < 0 ? i : n - 1 - i, t0 = (q + 0.1) / n, t1 = (q + 0.95) / n, [ax, ay] = punt(s < 0 ? t0 : t1), [bx, by] = punt(s < 0 ? t1 : t0), w = l * 0.3 * Math.sin((q + 1.2) / n * 2.6) + 3, [cx, cy] = punt(Math.min(1.02, (q + 1.5) / n)); ctx.lineTo(ax, ay); ctx.quadraticCurveTo((ax + cx) / 2, (ay + cy) / 2 + s * w * 0.75, cx, cy + s * w); ctx.quadraticCurveTo((bx + cx) / 2, (by + cy) / 2 + s * w * 0.35, bx, by); if (s < 0 && i === n - 1) ctx.lineTo(...punt(1.05)); }
  ctx.closePath(); vul(ctx, kleur, alpha(INKT, 0.3), 1.4);
  ctx.beginPath(); for (let i = 0; i <= 12; i++) { const [x, y] = punt(i / 12); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.strokeStyle = nerf; ctx.lineWidth = 2.6; ctx.stroke();
}
/** Lijn met ronde uiteinden, voor nekken, poten en staarten. */
const lijn = (ctx: Ctx, dik: number, ...p: [number, number][]) => { ctx.lineWidth = dik; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(...p[0]); if (p.length === 3) ctx.quadraticCurveTo(...p[1], ...p[2]); else p.slice(1).forEach((q) => ctx.lineTo(...q)); ctx.stroke(); };
const staart = (ctx: Ctx, x: number, y: number, dik: number, ex: number, ey: number) => { poly(ctx, [[x, y - dik], [ex, ey], [x, y + dik]]); ctx.fill(); };

/** Zes eigen dino's als schaduw, kijken naar rechts, ongeveer 60 breed. */
const DINO: ((ctx: Ctx) => void)[] = [
  (c) => { staart(c, -8, 2, 7, -36, -4); ei(c, 0, 0, 13, 9, -0.5); c.fill(); lijn(c, 7, [8, -5], [15, -12], [15, -18]); poly(c, [[5, -20], [10, -30], [20, -33], [27, -27], [25, -15], [15, -11]]); c.fill(); ei(c, 22, -21, 9, 5, 0.15); c.fill(); lijn(c, 5.5, [-2, 6], [4, 13], [-1, 22]); lijn(c, 5.5, [-7, 5], [-7, 14], [-12, 21]); lijn(c, 4, [-1, 22], [6, 22]); lijn(c, 4, [-12, 21], [-6, 22]); lijn(c, 3.4, [9, 0], [15, 4], [18, 2]); },
  (c) => { staart(c, -16, 0, 8, -36, 7); ei(c, -4, 0, 20, 12, 0); c.fill(); poly(c, [[8, -4], [9, -21], [20, -20], [27, -8], [22, 6], [10, 9]]); c.fill(); ei(c, 26, 2, 11, 7, 0.35); c.fill(); poly(c, [[21, -4], [37, -19], [28, 0]]); c.fill(); poly(c, [[32, -2], [39, -8], [37, 3]]); c.fill(); for (const x of [-17, -6, 7, 14]) lijn(c, 7, [x, 6], [x, 19]); },
  (c) => { staart(c, -6, 0, 6, -40, -9); ei(c, 2, -2, 15, 8, -0.25); c.fill(); lijn(c, 8, [12, -6], [19, -10], [22, -17]); ei(c, 28, -18, 11, 5.4, 0.1); c.fill(); lijn(c, 6, [0, 2], [8, 9], [2, 19]); lijn(c, 6, [-5, 2], [-3, 11], [-11, 18]); lijn(c, 4, [2, 20], [10, 20]); lijn(c, 4, [-11, 19], [-4, 20]); lijn(c, 3.2, [12, 0], [17, 5], [20, 3]); },
  (c) => { staart(c, -12, 4, 8, -40, 16); ei(c, -3, 4, 17, 11, 0); c.fill(); lijn(c, 8.5, [8, 0], [20, -8], [19, -31]); ei(c, 24, -33, 8, 4.4, 0.15); c.fill(); for (const x of [-15, -6, 4, 10]) lijn(c, 6.5, [x, 8], [x, 24]); },
  (c) => { staart(c, -8, 0, 8, -38, 2); ei(c, 0, -2, 16, 9.5, -0.2); c.fill(); poly(c, [[-12, -7], [-4, -18], [6, -17], [12, -8]]); c.fill(); lijn(c, 8, [12, -5], [18, -9], [20, -13]); lijn(c, 6.5, [20, -14], [38, -9]); lijn(c, 6.5, [-1, 3], [6, 10], [1, 19]); lijn(c, 6.5, [-7, 3], [-6, 11], [-12, 18]); lijn(c, 4, [1, 20], [9, 20]); lijn(c, 4, [-12, 19], [-5, 20]); lijn(c, 5, [12, 2], [18, 8], [23, 5]); },
  (c) => { staart(c, -6, -2, 5, -30, 1); ei(c, 0, -3, 12, 7.5, -0.15); c.fill(); lijn(c, 4.4, [9, -6], [19, -12], [17, -28]); ei(c, 21, -30, 6.4, 3.8, 0.1); c.fill(); lijn(c, 4.6, [0, 1], [7, 11], [1, 22]); lijn(c, 4.6, [-4, 1], [-9, 10], [-3, 14]); lijn(c, 3.4, [1, 22], [8, 23]); lijn(c, 3, [9, 0], [14, 5], [12, 7]); },
];
/** Voetafdruk met drie tenen, wijst naar boven. */
export function voet(ctx: Ctx, kleur: string) {
  ctx.fillStyle = kleur;
  for (const [h, l] of [[-0.62, 0.86], [0, 1], [0.62, 0.86]]) { ctx.save(); ctx.rotate(h); ctx.beginPath(); ctx.moveTo(-7, 2); ctx.quadraticCurveTo(-9, -18 * l, 0, -34 * l); ctx.quadraticCurveTo(9, -18 * l, 7, 2); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ei(ctx, 0, 4, 11, 10); ctx.fill();
}
function jeep(ctx: Ctx) { // rijdt naar links
  ei(ctx, 0, 36, 74, 8); vul(ctx, alpha(INKT, 0.35));
  poly(ctx, [[-68, 10], [-64, -8], [-22, -12], [-8, -38], [46, -38], [56, -12], [64, -8], [64, 18], [-66, 20]]); vul(ctx, "#e9e2c8", INKT, 4);
  poly(ctx, [[-14, -13], [-4, -32], [16, -32], [16, -13]]); vul(ctx, "#9fd8e2", INKT, 3); poly(ctx, [[22, -13], [22, -32], [42, -32], [49, -13]]); vul(ctx, "#9fd8e2", INKT, 3);
  poly(ctx, [[-66, 4], [64, 4], [64, 18], [-66, 20]]); vul(ctx, GRAS, INKT, 3);
  ctx.fillStyle = INKT; ctx.fillRect(-72, 12, 14, 8); ctx.fillRect(58, 12, 12, 8); ctx.fillRect(22, -8, 10, 3); disc(ctx, -62, -1, 4, GEEL);
  ctx.beginPath(); ctx.roundRect(58, -18, 9, 28, 4); vul(ctx, "#2b2f2a", INKT, 3);
  for (const x of [-40, 38]) { disc(ctx, x, 22, 17, INKT); disc(ctx, x, 22, 9, "#c9ccc0"); disc(ctx, x, 22, 3.5, INKT); }
}

/** Lijn met een donkere rand: eerst alles donker, dan alles in kleur. */
function lijf(ctx: Ctx, kleur: string, rand: number, delen: [number, ...[number, number][]][]) {
  for (const [extra, k] of [[rand, INKT], [0, kleur]] as const) { ctx.strokeStyle = k; for (const [dik, ...p] of delen) lijn(ctx, dik + extra * 2, ...p); }
}
/** Brullende kop van opzij, kijkt naar links, ongeveer 150 breed. */
function brul(ctx: Ctx) {
  // Nek en achterkop
  ctx.beginPath(); ctx.moveTo(34, -40); ctx.bezierCurveTo(74, -44, 92, -10, 96, 66); ctx.lineTo(20, 66); ctx.bezierCurveTo(26, 44, 18, 30, 8, 22); ctx.closePath(); vul(ctx, "#9a6a34", INKT, 4);
  // Bek van binnen
  poly(ctx, [[-58, -10], [22, -14], [24, 18], [-44, 44]]); vul(ctx, "#8e1a1a", INKT, 3);
  ctx.beginPath(); ctx.moveTo(18, 16); ctx.quadraticCurveTo(-8, 10, -34, 30); ctx.quadraticCurveTo(-8, 34, 18, 24); vul(ctx, "#e8635a");
  // Onderkaak
  ctx.beginPath(); ctx.moveTo(30, 4); ctx.bezierCurveTo(8, 32, -20, 34, -52, 38); ctx.bezierCurveTo(-60, 50, -40, 58, -20, 56); ctx.bezierCurveTo(14, 54, 38, 44, 48, 20); ctx.closePath(); vul(ctx, "#b98446", INKT, 4);
  // Bovenkop
  ctx.beginPath(); ctx.moveTo(44, 14); ctx.bezierCurveTo(28, 6, 26, -8, 12, -8); ctx.bezierCurveTo(-14, -8, -34, -4, -62, -8); ctx.bezierCurveTo(-78, -14, -76, -36, -58, -38); ctx.bezierCurveTo(-42, -42, -28, -44, -16, -46); ctx.bezierCurveTo(-8, -58, 8, -60, 18, -52); ctx.bezierCurveTo(46, -52, 64, -30, 60, 0); ctx.closePath(); vul(ctx, "#a87238", INKT, 4);
  // Donkere rug en strepen
  ctx.beginPath(); ctx.moveTo(-16, -45); ctx.bezierCurveTo(-8, -58, 8, -60, 18, -52); ctx.bezierCurveTo(50, -52, 66, -26, 60, 0); ctx.bezierCurveTo(54, -22, 40, -36, 16, -38); ctx.closePath(); ctx.fillStyle = "#6e431d"; ctx.fill();
  ctx.fillStyle = "#6e431d"; for (const [x, y] of [[-34, -42], [-48, -39]]) { poly(ctx, [[x - 6, y], [x + 6, y - 2], [x + 2, y + 12]]); ctx.fill(); }
  for (const [x, y] of [[70, 6], [78, 28], [82, 50]]) { poly(ctx, [[x + 14, y - 6], [x + 12, y + 10], [x - 12, y + 6]]); ctx.fill(); }
  // Tanden
  for (let i = 0; i < 7; i++) { const x = -58 + i * 11; poly(ctx, [[x, -9], [x + 8, -9], [x + 3, 5 - (i % 2) * 4]]); vul(ctx, WIT, INKT, 1.6); }
  for (let i = 0; i < 5; i++) { const x = -46 + i * 11, y = 37 - i * 2.4; poly(ctx, [[x, y], [x + 8, y - 1.6], [x + 3, y - 13]]); vul(ctx, WIT, INKT, 1.6); }
  // Oog en neus
  ei(ctx, 6, -34, 8, 6.4, -0.2); vul(ctx, GEEL, INKT, 3); ei(ctx, 4, -34, 2, 5.4, -0.2); ctx.fillStyle = INKT; ctx.fill();
  poly(ctx, [[-6, -44], [18, -42], [16, -37]]); ctx.fillStyle = INKT; ctx.fill(); ei(ctx, -62, -27, 3.4, 2.2, -0.6); ctx.fill();
}
/** Slanke jager, kop naar rechts, ongeveer 90 hoog. */
function jager(ctx: Ctx) {
  ctx.lineCap = "round";
  lijf(ctx, "#4f8f7a", 3.4, [[30, [-26, 74], [-34, 42], [-10, 16]], [19, [-12, 20], [4, 2], [0, -26]], [22, [2, -30], [10, -33], [16, -32]], [14, [16, -32], [32, -28], [46, -24]], [7, [12, -20], [28, -16], [40, -13]]]);
  ctx.strokeStyle = "#2f6553"; for (const p of [[[-44, 56], [-34, 46]], [[-38, 36], [-26, 30]], [[-22, 18], [-12, 14]], [[-8, 0], [2, -4]], [[-8, -18], [0, -20]]] as [number, number][][]) lijn(ctx, 5, ...p);
  poly(ctx, [[22, -23], [46, -18], [40, -13], [22, -17]]); ctx.fillStyle = "#8e1a1a"; ctx.fill();
  for (let i = 0; i < 4; i++) { poly(ctx, [[25 + i * 6, -23 + i], [30 + i * 6, -22 + i], [28 + i * 6, -17 + i]]); ctx.fillStyle = WIT; ctx.fill(); }
  ei(ctx, 12, -36, 5.4, 4.4); vul(ctx, GEEL, INKT, 2.4); ei(ctx, 13, -36, 1.4, 3.8); ctx.fillStyle = INKT; ctx.fill();
}
/** Gele knal met rode rand, achter een letter. */
function knal(ctx: Ctx, x: number, y: number, r: number, nr: number) {
  for (const [d, k] of [[7, INKT], [4.4, ROOD], [0, GEEL]] as const) { ctx.beginPath(); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2 + nr, q = (i % 2 ? r * 0.76 : r * (1 + 0.1 * Math.sin(i * 2.7 + nr))) + d; ctx.lineTo(x + Math.cos(a) * q * 1.08, y + Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = k; ctx.fill(); }
}
/** De lus waar de bal om de T-Rex rijdt, van de steiger tot bij het hol. */
const lus = (ctx: Ctx) => { ctx.beginPath(); ctx.moveTo(524, 386); ctx.lineTo(527, 262); ctx.bezierCurveTo(526, 150, 440, 62, 304, 60); ctx.bezierCurveTo(170, 60, 60, 120, 53, 226); ctx.bezierCurveTo(54, 278, 110, 292, 166, 320); ctx.lineTo(246, 362); };
const EILAND: readonly (readonly [number, number])[] = [[304, 540], [346, 556], [350, 590], [394, 618], [416, 660], [398, 704], [372, 704], [352, 726], [394, 734], [398, 752], [352, 772], [342, 806], [306, 826], [262, 834], [222, 820], [222, 780], [208, 736], [232, 708], [196, 672], [222, 632], [262, 616], [284, 588], [286, 556]];
/** Vloeiende lijn om de punten heen. */
function rond(ctx: Ctx, p: readonly (readonly [number, number])[], d = 0) {
  const mx = p.reduce((s, q) => s + q[0], 0) / p.length, my = p.reduce((s, q) => s + q[1], 0) / p.length, q = p.map(([x, y]) => { const l = Math.hypot(x - mx, y - my); return [x + ((x - mx) / l) * d, y + ((y - my) / l) * d] as const; });
  ctx.beginPath(); q.forEach((a, i) => { const b = q[(i + 1) % q.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const; if (!i) { const z = q[q.length - 1]; ctx.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); } ctx.quadraticCurveTo(a[0], a[1], ...m); }); ctx.closePath();
}

/** Bosje: een paar ronde kruinen bij elkaar. */
function bos(ctx: Ctx, x: number, y: number, r: number) { for (const [k, d] of [["#2c7a34", 0], ["#3f9440", -2.4]] as const) for (const [a, b, q] of [[-0.9, 0.25, 0.7], [0.9, 0.3, 0.66], [0, -0.3, 0.95]] as const) disc(ctx, x + a * r + d, y + b * r + d, r * q + d, k); }

export const kunst = maakKunst({
  naam: "JURASSIC PARK",
  palet: { veld: [LUCHT, ZEE, DIEP], rand: "#0f3f78", streep: [GEEL, ROOD], een: "#f7a52a", twee: ROOD, licht: WIT, inkt: INKT, flipper: "#ffd21f", band: "#d92616", bumper: ["#ffc822", "#e08a12"], doel: ROOD, helling: "225,240,246" },
  icons: {
    ...Object.fromEntries(["spit-1", "spit-2", "spit-3", "tri", "her-1", "her-2", "bra-1", "bra-2", "bar", "gal", "dino-1", "dino-2", "dino-3", "dino-4", "dino-5", "dino-6"].map((id) => [id, "M12 20c-2.500 0-3.500-2-3.500-4.500L5 8.500l4.500 4L11 4h2l1.500 8.500 4.500-4-3.500 7c0 2.500-1 4.500-3.500 4.500"])),
    ...Object.fromEntries(["heli-1", "heli-2", "kaart-1", "kaart-3"].map((id) => [id, "M4 6h14 M11 6v3 M6 13a5 4 0 0 1 9-3l6 3v2H10a4 4 0 0 1-4-2"])), ...Object.fromEntries(["heli-3", "kaart-2"].map((id) => [id, "M4 14h16l-3 5H7z M12 4v8 M12 4l5 7h-5"])),
    barnsteen: "M12 8v12 M12 11L4 6 M12 11l8-5 M12 14l-7 4 M12 14l7 4 M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4", vizier: "M12 1v7 M12 16v7 M1 12h7 M16 12h7 M12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14", "ei-lamp": "M12 3c4 4 6 8 6 12a6 6 0 0 1-12 0c0-4 2-8 6-12",
  },
  borden: [
    ["BUNKER", 114, 556, 46, 15, INKT, GEEL, -0.4], ["CONTROL ROOM", 219, 545, 66, 15, INKT, GEEL, -0.3], ["DANGER", 389, 194, 50, 16, GEEL, INKT, 0.2], ["POWER SHED", 491, 304, 46, 13, INKT, GEEL, 0.2], ["BOAT DOCK", 521, 136, 50, 14, INKT, GEEL],
  ],
  veld(ctx) {
    // Zee met lichte golven, onderin rots
    ctx.strokeStyle = alpha(WIT, 0.22); ctx.lineWidth = 3; ctx.lineCap = "round";
    for (const [x, y] of [[150, 760], [170, 700], [440, 716], [430, 790], [186, 840], [404, 838], [454, 700]]) { ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.quadraticCurveTo(x - 7, y - 7, x, y); ctx.quadraticCurveTo(x + 7, y - 7, x + 14, y); ctx.stroke(); }
    // Jungle langs de zijkanten
    for (const [x, y, l, h, k] of [[556, 590, 80, 3.6, 0], [552, 566, 64, 3.0, 1], [16, 600, 70, -0.7, 0], [18, 640, 60, 0.1, 1], [14, 980, 110, -0.75, 1], [14, 1006, 120, -0.3, 0], [554, 980, 110, -2.4, 1], [554, 1006, 120, -2.85, 0]] as const) op(ctx, x, y, 1, h, () => palm(ctx, l, k ? LICHTBLAD : BLAD, alpha(INKT, 0.55)));
    // Het verblijf van de T-Rex, binnen de lus
    poly(ctx, [[86, 212], [114, 164], [162, 124], [228, 100], [304, 94], [384, 104], [450, 134], [492, 190], [506, 250], [507, 316], [500, 354], [462, 350], [402, 352], [384, 322], [344, 314], [298, 322], [293, 331], [237, 332], [170, 294], [112, 256]]); vul(ctx, "#2f7d3b", INKT, 4);
    ctx.save(); ctx.clip();
    for (const [x, y, l, h, k] of [[120, 206, 60, -0.6, 1], [150, 250, 60, -1.1, 0], [196, 296, 60, -1.5, 1], [268, 200, 60, -0.9, 0], [290, 150, 60, 0.4, 1], [420, 118, 60, 2.3, 0], [470, 170, 60, 2.6, 1]] as const) op(ctx, x, y, 1, h, () => palm(ctx, l, k ? LICHTBLAD : BLAD, alpha(INKT, 0.45)));
    // Kiezels bij het ei, en de helling
    poly(ctx, [[298, 330], [304, 200], [334, 200], [342, 330]]); vul(ctx, "#d8d2c0", INKT, 3);
    ctx.fillStyle = "#a9a290"; for (let i = 0; i < 26; i++) disc(ctx, 306 + ((i * 37) % 28), 300 + ((i * 23) % 26), 2 + (i % 3), i % 2 ? "#b8b19f" : WIT);
    ctx.restore();
    // De raptorkuil: gele rand met zwarte strepen, rode bodem
    poly(ctx, [[340, 326], [364, 208], [390, 196], [410, 222], [392, 330]]); vul(ctx, GEEL, INKT, 3);
    ctx.save(); ctx.clip(); ctx.strokeStyle = INKT; ctx.lineWidth = 6; for (let i = 0; i < 22; i++) { ctx.beginPath(); ctx.moveTo(320, 190 + i * 16); ctx.lineTo(430, 130 + i * 16); ctx.stroke(); } ctx.restore();
    poly(ctx, [[349, 324], [369, 222], [387, 208], [402, 226], [385, 328]]); vul(ctx, "#7c1a12", INKT, 3);
    // Oranje weg: precies waar de bal de grote lus maakt
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const weg = () => { for (const [b, k] of [[54, INKT], [48, GEEL], [40, ORANJE]] as const) { ctx.strokeStyle = k; ctx.lineWidth = b; lus(ctx); ctx.stroke(); } };
    weg();
    ctx.strokeStyle = alpha(ROOD, 0.45); ctx.lineWidth = 12; ctx.setLineDash([30, 26]); lus(ctx); ctx.stroke(); ctx.setLineDash([]);
    // Zwaaiende oranje vlakken voor het hol en de helling
    ctx.beginPath(); ctx.moveTo(232, 368); ctx.bezierCurveTo(300, 356, 380, 346, 512, 366); ctx.bezierCurveTo(520, 420, 496, 452, 452, 446); ctx.bezierCurveTo(400, 440, 350, 452, 306, 416); ctx.bezierCurveTo(280, 394, 258, 382, 232, 368); vul(ctx, ORANJE, INKT, 3.5);
    ctx.beginPath(); ctx.moveTo(300, 402); ctx.bezierCurveTo(350, 446, 400, 432, 456, 438); ctx.strokeStyle = GEEL; ctx.lineWidth = 5; ctx.stroke();
    // Linker baan langs de bumpers: een oranje vlam
    ctx.beginPath(); ctx.moveTo(152, 604); ctx.bezierCurveTo(150, 556, 132, 520, 116, 500); ctx.bezierCurveTo(70, 470, 60, 420, 88, 366); ctx.bezierCurveTo(100, 420, 134, 440, 158, 446); ctx.bezierCurveTo(196, 470, 206, 540, 202, 604); vul(ctx, ORANJE, INKT, 3.5);
    ctx.beginPath(); ctx.moveTo(164, 600); ctx.bezierCurveTo(164, 540, 140, 500, 118, 482); ctx.bezierCurveTo(88, 456, 82, 430, 90, 398); ctx.strokeStyle = GEEL; ctx.lineWidth = 5; ctx.stroke();
    // Blauw blad onder de lus
    poly(ctx, [[86, 300], [166, 352], [238, 392], [228, 470], [204, 440], [182, 372], [120, 352]]); vul(ctx, "#0f5da6", INKT, 3);
    // Het eiland met zandwegen
    rond(ctx, EILAND, 13); ctx.strokeStyle = alpha(WIT, 0.35); ctx.lineWidth = 4; ctx.stroke(); rond(ctx, EILAND, 6); vul(ctx, ZAND, INKT, 4.5); rond(ctx, EILAND, -2); ctx.fillStyle = GRAS; ctx.fill();
    ctx.save(); rond(ctx, EILAND, -2); ctx.clip();
    for (const [x, y, r] of [[318, 612, 9], [298, 636, 11], [352, 610, 9], [392, 664, 12], [376, 688, 9], [304, 706, 10], [330, 742, 8], [244, 690, 8], [240, 730, 9], [308, 792, 9], [258, 812, 8]] as const) bos(ctx, x, y, r);
    ctx.strokeStyle = ZAND; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(214, 676); ctx.bezierCurveTo(260, 660, 290, 690, 318, 684); ctx.bezierCurveTo(330, 660, 324, 610, 322, 580); ctx.moveTo(300, 688); ctx.bezierCurveTo(270, 720, 244, 716, 252, 742); ctx.moveTo(290, 762); ctx.bezierCurveTo(320, 744, 350, 748, 372, 752); ctx.moveTo(268, 792); ctx.lineTo(276, 812); ctx.stroke();
    ctx.restore();
    disc(ctx, 262, 764, 34, INKT); disc(ctx, 262, 764, 30, ROOD); ctx.strokeStyle = WIT; ctx.lineWidth = 3; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.arc(262, 764, 27.5, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    // Onze dino's rechts, en een jeep op weg naar het park
    op(ctx, 342, 486, 0.72, 0, () => jager(ctx));
    op(ctx, 432, 512, 0.86, 0, () => brul(ctx));
    op(ctx, 424, 600, 0.52, 0.06, () => jeep(ctx));
    LETTERS.forEach(([x, y], i) => knal(ctx, x, y, 23, i));
    // De Control Room: een bureau vol beeldschermen
    ctx.beginPath(); ctx.moveTo(172, 858); ctx.lineTo(222, 852); ctx.lineTo(236, 864); ctx.lineTo(332, 864); ctx.lineTo(346, 852); ctx.lineTo(396, 858); ctx.lineTo(398, 946); ctx.lineTo(350, 952); ctx.lineTo(218, 952); ctx.lineTo(170, 946); ctx.closePath(); vul(ctx, "#8d8a86", INKT, 4.5);
    for (const [, x, y] of [...SCHERM, ["", 284, 914]] as const) { ctx.beginPath(); ctx.roundRect(x - 20.5, y - 13, 41, 26, 4); vul(ctx, "#c9c4bb", INKT, 2.4); ctx.beginPath(); ctx.roundRect(x - 19, y - 9.5, 38, 19, 3); ctx.fillStyle = "#15120f"; ctx.fill(); }
    ctx.beginPath(); ctx.roundRect(232, 933, 104, 15, 4); vul(ctx, "#5d5a57", INKT, 2.4); ctx.fillStyle = "#b9b4ab"; for (let i = 0; i < 15; i++) for (const r of [0, 1]) ctx.fillRect(237 + i * 6.4, 936 + r * 5, 4.6, 3.4);
  },
  dop(ctx, r) { op(ctx, 0, r * 0.16, r / 34, 0, () => voet(ctx, "#6b3a0c")); },
  stijl: { paal: "glas:#ffd23a", bumper: "glas:#ffb820", zijkant: "plastic:#0f2f5c", hoog: 1.25, gloed: "#ffb030", gi: [[300, 150, 0.5, 40], [430, 480, 0.4, 60]] },
});
