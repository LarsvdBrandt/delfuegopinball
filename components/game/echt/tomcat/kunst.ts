import { alpha, type Ctx, disc, ei, maakKunst, naam, op, poly, ruis, vul } from "../kunst";

const INKT = "#07090f", ROOD = "#e0301e", WIT = "#f2f6fb", GEEL = "#ffc21e", ORANJE = "#ff7a1c", BLAUW = "#2f8fe6", GRIJS = "#39414e";
type P = readonly (readonly [number, number])[];

/** Een straaljager van boven, neus naar boven. Van -100 tot 100 lang. */
const ROMP: P = [[0, -100], [5, -84], [9, -62], [11, -46], [22, -40], [24, -14], [84, 24], [86, 36], [26, 26], [25, 46], [50, 70], [50, 80], [22, 76], [20, 88], [5, 88], [3, 62], [0, 60]];
const heel = (p: P): P => [...p, ...p.slice(1, -1).reverse().map(([x, y]) => [-x, y] as const)];
function jet(ctx: Ctx, kleur: string, accent: string, lijn = 4) {
  poly(ctx, heel(ROMP)); vul(ctx, kleur, INKT, lijn);
  for (const s of [1, -1]) {
    poly(ctx, [[s * 66, 14], [s * 84, 24], [s * 86, 36], [s * 68, 33]]); vul(ctx, accent);
    poly(ctx, [[s * 12, 34], [s * 19, 44], [s * 19, 82], [s * 12, 74]]); vul(ctx, accent, INKT, lijn * 0.6);
  }
  ei(ctx, 0, -58, 5.5, 17); vul(ctx, "#ffd36a", INKT, lijn * 0.6);
}
/** Vuurbal met rook erachter. */
function knal(ctx: Ctx, x: number, y: number, r: number, zaad: number) {
  const ster = (n: number, a: number, b: number, k: string) => { poly(ctx, Array.from({ length: n * 2 }, (_, i) => { const h = (i / n) * Math.PI + zaad, q = (i % 2 ? b : a) * (0.8 + 0.4 * ruis(i + zaad * 31)); return [x + Math.cos(h) * q, y + Math.sin(h) * q] as const; })); ctx.fillStyle = k; ctx.fill(); };
  for (let i = 0; i < 9; i++) { const h = i * 2.4 + zaad, q = r * (0.75 + 0.5 * ruis(i + zaad)); disc(ctx, x + Math.cos(h) * q, y + Math.sin(h) * q, r * (0.34 + 0.2 * ruis(i * 3 + zaad)), INKT); }
  ster(11, r, r * 0.55, ROOD); ster(10, r * 0.78, r * 0.42, ORANJE); ster(9, r * 0.5, r * 0.26, "#ffe27a");
}
/** Zwarte baan met rode randen, van a naar b. */
function strook(ctx: Ctx, p: P, breed: number) {
  const pad = () => { ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); };
  ctx.lineJoin = "round"; ctx.lineCap = "butt";
  for (const [b, k] of [[breed + 7, INKT], [breed + 3, ROOD], [breed - 3, INKT]] as const) { pad(); ctx.strokeStyle = k; ctx.lineWidth = b; ctx.stroke(); }
}
/** Ondergrond van een spits lampje. */
const lijst = (ctx: Ctx, x: number, y: number, hoek: number, k = ROOD, s = 12) => op(ctx, x, y, s / 12, hoek, () => { poly(ctx, [[-3.5, -21], [3.5, -21], [16, 12], [13, 16], [-13, 16], [-16, 12]]); vul(ctx, INKT, k, 2.6); });
/** Raket met rood-gele strepen, punt naar rechts. */
function raket(ctx: Ctx, x: number, y: number, k: number, s: number, hoek: number) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * k, k); ctx.rotate(hoek);
  for (const [a, b, c, kl] of [[-46, -11, -21, ROOD], [-46, 11, 21, ROOD], [-6, -10, -24, WIT], [-6, 10, 24, WIT]] as const) { poly(ctx, [[a + 26, b], [a - 8, c], [a - 18, c], [a - 6, b]]); vul(ctx, kl, INKT, 2.5); }
  ctx.beginPath(); ctx.moveTo(-62, -10); ctx.lineTo(30, -12); ctx.quadraticCurveTo(66, -8, 84, 0); ctx.quadraticCurveTo(66, 8, 30, 12); ctx.lineTo(-62, 10); ctx.closePath(); vul(ctx, INKT, INKT, 4);
  ctx.save(); ctx.clip(); for (const [a, b, kl] of [[-13, 7, WIT], [-4, 5, GEEL], [2, 5, ORANJE], [8, 6, ROOD]] as const) { ctx.fillStyle = kl; ctx.fillRect(-70, a, 170, b); } ctx.fillStyle = INKT; ctx.fillRect(18, -14, 5, 28); ctx.restore();
  ctx.restore();
}
/** Een lege vliegershelm met een dicht vizier. */
function helm(ctx: Ctx, x: number, y: number, s: number, schil: string, streep: string) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, 1);
  ctx.beginPath(); ctx.moveTo(-30, 22); ctx.bezierCurveTo(-40, -34, 34, -46, 38, 2); ctx.lineTo(38, 18); ctx.lineTo(14, 24); ctx.lineTo(8, 34); ctx.lineTo(-22, 34); ctx.closePath(); vul(ctx, schil, INKT, 4);
  ctx.save(); ctx.clip(); ctx.strokeStyle = streep; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-6, -40); ctx.quadraticCurveTo(-18, 0, -12, 40); ctx.stroke(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(4, -14); ctx.quadraticCurveTo(26, -20, 39, -4); ctx.lineTo(40, 15); ctx.quadraticCurveTo(20, 20, 6, 10); ctx.closePath(); vul(ctx, GRIJS, INKT, 3.5);
  ctx.strokeStyle = alpha(WIT, 0.65); ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(14, -8); ctx.quadraticCurveTo(26, -10, 33, -2); ctx.stroke();
  ctx.restore();
}

const EILAND: P = [[188, 240], [178, 243], [163, 224], [163, 162], [178, 130], [215, 98], [270, 80], [350, 78], [410, 96], [455, 124], [478, 165], [482, 212], [462, 243], [432, 243], [376, 144], [240, 144]];
const TUNNEL: P = [[22, 526], [22, 250], [38, 168], [92, 88], [170, 44], [250, 30], [170, 66], [120, 118], [105, 185], [107, 290], [100, 308], [62, 318], [44, 346], [44, 432], [58, 468]];
const BANK_L: P = [[62, 538], [88, 552], [88, 648], [87, 684], [74, 702], [60, 690]], BANK_R: P = [[546, 520], [510, 546], [510, 648], [521, 700], [546, 742]], V: P = [[217, 436], [256, 384], [303, 364], [350, 384], [391, 436], [344, 536], [264, 536]];
const plaat = (ctx: Ctx, p: P, k = BLAUW) => { poly(ctx, p); ctx.save(); ctx.clip(); const g = ctx.createLinearGradient(0, 80, 0, 720); g.addColorStop(0, "#4aa6f2"); g.addColorStop(0.35, k); g.addColorStop(1, "#1a5fbf"); ctx.fillStyle = g; ctx.fillRect(0, 0, 600, 1100); ctx.restore(); poly(ctx, p); ctx.lineJoin = "round"; ctx.strokeStyle = INKT; ctx.lineWidth = 11; ctx.save(); ctx.clip(); ctx.stroke(); ctx.strokeStyle = ROOD; ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); };

export const kunst = maakKunst({
  naam: "F-14 TOMCAT",
  palet: { veld: ["#1c62bd", "#2f86d8", "#0d3a8c"], rand: "#0c0e13", streep: [ROOD, GEEL], een: "#1f6fd0", twee: ROOD, licht: WIT, inkt: INKT, flipper: WIT, band: "#b3201a", doel: "#f1f3f6", helling: "170,205,240" },
  veld(ctx) {
    // De tunnel links en alles buiten de lus
    poly(ctx, TUNNEL); ctx.fillStyle = "#23272f"; ctx.fill();
    // Vlieglus: rood met een zwarte baan erin
    poly(ctx, [[105, 330], [105, 185], [120, 118], [170, 62], [240, 30], [304, 25], [400, 30], [500, 78], [570, 160], [586, 232], [516, 306], [508, 330], [452, 330], [470, 236], [440, 90], [300, 60], [170, 100], [166, 240], [172, 330]]); ctx.fillStyle = ROOD; ctx.fill();
    ctx.lineCap = "butt"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(150, 372); ctx.lineTo(136, 300); ctx.lineTo(133, 190); ctx.bezierCurveTo(138, 96, 210, 54, 310, 52); ctx.bezierCurveTo(430, 52, 520, 110, 528, 206); ctx.lineTo(496, 280); ctx.lineTo(474, 372); ctx.strokeStyle = GEEL; ctx.lineWidth = 31; ctx.stroke(); ctx.strokeStyle = INKT; ctx.lineWidth = 26; ctx.stroke();
    for (const s of [1, -1]) { ctx.fillStyle = ROOD; poly(ctx, s > 0 ? [[104, 322], [168, 322], [186, 402], [128, 402]] : [[508, 322], [446, 322], [432, 402], [486, 402]]); ctx.fill(); ctx.fillStyle = INKT; poly(ctx, s > 0 ? [[120, 322], [150, 322], [168, 402], [138, 402]] : [[490, 322], [462, 322], [446, 402], [474, 402]]); ctx.fill(); }
    // Rook en vuur bij de doelen
    for (const [x, y, r, z] of [[218, 176, 27, 1], [398, 178, 27, 2.2], [226, 470, 26, 3.1], [382, 470, 26, 4.4], [104, 596, 27, 5.3], [494, 594, 27, 6.1], [302, 566, 22, 7.7]]) knal(ctx, x, y, r, z);
    // Twee banen met bonuspijlen, samen naar het midden
    strook(ctx, [[84, 372], [122, 474], [262, 890]], 56); strook(ctx, [[534, 352], [482, 474], [304, 890]], 56);
    ctx.lineCap = "round"; for (const [ax, ay, bx, by] of [[239, 821, 137, 521], [325, 821, 455, 521]]) for (let i = 0; i < 6; i++) { const t = (i + 0.52) / 6, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, l = Math.hypot(bx - ax, by - ay), u = (by - ay) / l, v = -(bx - ax) / l; for (const [d, k] of [[-19, WIT], [19, WIT], [-15, ROOD], [15, ROOD]] as const) { ctx.strokeStyle = k; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x + u * d, y + v * d - 6); ctx.lineTo(x + u * d, y + v * d + 8); ctx.stroke(); } }
    // Radar
    for (const [r, k] of [[55, INKT], [52, ROOD], [38, INKT]] as const) disc(ctx, 301, 676, r, k);
    ctx.strokeStyle = INKT; ctx.lineWidth = 2; ctx.lineCap = "butt"; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.beginPath(); ctx.moveTo(301 + x * 36, 676 + y * 36); ctx.lineTo(301 + x * 60, 676 + y * 60); ctx.stroke(); }
    // Twee donkere jagers in de lucht
    op(ctx, 240, 640, 0.27, 0.95, () => jet(ctx, "#2a303b", "#4a5361", 5)); op(ctx, 360, 610, 0.25, -0.7, () => jet(ctx, "#2a303b", "#4a5361", 5));
    // Helmen naast het zwaailicht
    helm(ctx, 203, 350, 1, "#e9edf2", ROOD); helm(ctx, 407, 350, -1, "#1b1f28", ROOD);
    // Onderin: raketten langs de driehoeken en een grote jager op het vliegdek
    raket(ctx, 118, 738, 0.8, 1, -0.2); raket(ctx, 450, 738, 0.8, -1, -0.2);
    ctx.fillStyle = ROOD; poly(ctx, [[60, 884], [186, 966], [230, 1010], [338, 1010], [382, 966], [508, 884], [508, 1010], [60, 1010]]); ctx.fill();
    for (const s of [1, -1]) { ctx.save(); ctx.translate(284, 0); ctx.scale(s, 1);
      poly(ctx, [[34, 880], [84, 846], [214, 912], [214, 940], [128, 936], [60, 985], [20, 985]]); vul(ctx, GEEL, INKT, 4); poly(ctx, [[96, 868], [150, 896], [150, 930], [112, 930], [84, 920]]); vul(ctx, "#ff9d1c");
      ctx.restore(); }
    poly(ctx, [[284, 822], [304, 876], [322, 850], [336, 884], [354, 860], [364, 896], [384, 876], [372, 950], [330, 976], [238, 976], [196, 950], [184, 876], [204, 896], [214, 860], [232, 884], [246, 850], [264, 876]]); vul(ctx, INKT, ROOD, 4);
    ctx.save(); ctx.clip(); ctx.strokeStyle = alpha(GEEL, 0.5); ctx.lineWidth = 1.2; for (let i = 0; i < 22; i++) { ctx.beginPath(); ctx.moveTo(180 + i * 10, 820); ctx.lineTo(180 + i * 10, 980); ctx.moveTo(180, 822 + i * 10); ctx.lineTo(390, 822 + i * 10); ctx.stroke(); } ctx.restore();
    for (const s of [1, -1]) { disc(ctx, 284 + s * 50, 966, 21, ROOD); disc(ctx, 284 + s * 50, 966, 17, INKT); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ctx.strokeStyle = GEEL; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(284 + s * 50 + Math.cos(a) * 9, 966 + Math.sin(a) * 9); ctx.lineTo(284 + s * 50 + Math.cos(a) * 15, 966 + Math.sin(a) * 15); ctx.stroke(); } }
    ctx.beginPath(); ctx.moveTo(268, 842); ctx.bezierCurveTo(266, 790, 276, 776, 284, 768); ctx.bezierCurveTo(292, 776, 302, 790, 300, 842); ctx.closePath(); vul(ctx, GEEL, INKT, 3.5); ctx.save(); ctx.clip(); ctx.fillStyle = WIT; ctx.fillRect(260, 760, 48, 46); ctx.fillStyle = GRIJS; ctx.fillRect(260, 806, 48, 5); ctx.restore();
    // Ondergrond van de spitse en ronde lampen
    for (const [x, y, a, k] of [[232, 246, -1], [257, 221, -0.75], [272, 194, -0.6], [347, 196, 0.6], [368, 222, 0.75], [386, 250, 1], [137, 268, -0.12, GEEL], [474, 292, 0.2, GEEL], [494, 246, 0.2, GEEL], [102, 420, -0.36], [121, 468, -0.34], [489, 484, 0.36], [506, 436, 0.36], [531, 364, 0.2], [207, 492, 0.7], [224, 518, 0.75], [232, 550, 0.6], [376, 550, -0.6], [386, 518, -0.75], [402, 492, -0.7], [301, 600, 0], [279, 616, -0.3], [323, 616, 0.3], [124, 682, -0.45], [119, 640, -0.45], [115, 598, -0.45], [477, 612, 0.45], [470, 656, 0.45], [462, 700, 0.45], [41, 838, 0]] as [number, number, number, string?][]) lijst(ctx, x, y, a, k);
    for (const [x, y] of [[208, 916], [226, 884], [257, 896], [284, 870], [311, 896], [342, 884], [360, 916]]) lijst(ctx, x, y, (x - 284) * 0.0068, ROOD, 13);
    for (const [x, y, r, k] of [[307, 230, 18, ROOD], [281, 269, 18, ROOD], [333, 269, 18, ROOD], [284, 936, 20, ROOD], [284, 1000, 19, BLAUW], [83, 770, 15, INKT], [485, 770, 15, INKT], [41, 800, 15, INKT], [527, 800, 15, INKT]] as const) { disc(ctx, x, y, r + 2, INKT); disc(ctx, x, y, r, k); disc(ctx, x, y, r - 3, INKT); }
    // Rode baan van Rescue, achter TOM langs
    ctx.fillStyle = ROOD; poly(ctx, [[24, 528], [58, 480], [58, 770], [58, 878], [24, 860]]); ctx.fill(); ctx.strokeStyle = GEEL; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(53, 500); ctx.lineTo(53, 780); ctx.stroke(); ctx.fillStyle = ROOD; ctx.fillRect(510, 772, 34, 108);
    for (const [x, y] of [[41, 800], [527, 800]]) { disc(ctx, x, y, 16, INKT); } lijst(ctx, 41, 838, 0, GEEL);
    naam(ctx, "FLYBY", 160, 352, 11, WIT, INKT, 1.35); naam(ctx, "FLYBY", 452, 352, 11, WIT, INKT, -1.35);
    naam(ctx, "HOT STREAK", 307, 206, 10, WIT, INKT); naam(ctx, "RESCUE", 41, 745, 10, WIT, INKT, -Math.PI / 2);
  },
  platen(ctx) {
    ctx.translate(0, -9);
    plaat(ctx, EILAND); plaat(ctx, V); plaat(ctx, BANK_L); plaat(ctx, BANK_R);
    ctx.save(); poly(ctx, EILAND); ctx.clip(); knal(ctx, 398, 124, 19, 9.2); op(ctx, 285, 112, 0.33, -1.15, () => jet(ctx, "#c3ccd6", ROOD, 5)); op(ctx, 448, 158, 0.3, -2, () => jet(ctx, "#c3ccd6", ROOD, 5)); ctx.restore();
    ctx.save(); poly(ctx, V); ctx.clip(); knal(ctx, 303, 474, 27, 8.4); poly(ctx, [[268, 512], [340, 512], [334, 540], [274, 540]]); ctx.fillStyle = INKT; ctx.fill(); ctx.restore();
  },
  stijl: { paal: "glas:#e0301e", rubber: "dof:#b3201a", zijkant: "plastic:#0c0e13", hoog: 1.25, gloed: "#ff4a30", rail: "StaalDof" },
});
export const VORMEN = { EILAND, V, BANK_L, BANK_R };
