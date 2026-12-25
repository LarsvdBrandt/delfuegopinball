import { alpha, type Ctx, disc, maakKunst, naam, op, poly, vul } from "../kunst";
import { RIVIER, VIJVER } from "./tafel";

const OKER = "#e3ad2e", OKER2 = "#f2c84c", KLIF = "#b06a22", KLIF2 = "#7d4513", TURK = "#43b3c6", TURK2 = "#7fd6de", SCHUIM = "#f6fbfa", DIEP = "#1b3fb4", DIEP2 = "#12297c", ROOD = "#d8321f", GEEL = "#ffd21f", ORANJE = "#f07a1c", BOS = "#1f5a3c", BOS2 = "#2f7f50", INKT = "#0c1a3a";
type P = readonly [number, number];

/** Een vloeiende lijn door de punten. */
function stroom(ctx: Ctx, p: readonly P[]) {
  ctx.beginPath(); ctx.moveTo(...(p[0] as [number, number]));
  for (let i = 1; i < p.length - 1; i++) ctx.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
  ctx.lineTo(...(p.at(-1) as [number, number]));
}
const lijn = (ctx: Ctx, kleur: string, dik: number) => { ctx.strokeStyle = kleur; ctx.lineWidth = dik; ctx.lineCap = ctx.lineJoin = "round"; ctx.stroke(); };
/** Een bruine rotswand onder een rand, met barsten. */
function klif(ctx: Ctx, p: readonly P[], h: number) {
  ctx.beginPath(); p.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x, y)); [...p].reverse().forEach(([x, y], i) => { const t = i / (p.length - 1); ctx.lineTo(x, y + h * (0.55 + 0.45 * Math.sin(Math.PI * t)) + (i % 2) * 4); }); ctx.closePath(); vul(ctx, KLIF, INKT, 3.5);
  ctx.save(); ctx.clip();
  for (let i = 0; i < p.length - 1; i++) { const [[x0, y0], [x1, y1]] = [p[i], p[i + 1]], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 13)); for (let k = 0; k < n; k++) { const x = x0 + ((x1 - x0) * k) / n, y = y0 + ((y1 - y0) * k) / n; poly(ctx, [[x, y], [x + 5, y], [x + 3, y + h * 0.8], [x + 1, y + h * 0.5]]); ctx.fillStyle = (i + k) % 2 ? KLIF2 : "#d08a34"; ctx.fill(); } }
  ctx.restore();
  ctx.beginPath(); p.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x, y)); lijn(ctx, INKT, 3.5);
}
/** Den van drie lagen, van voren. */
function den(ctx: Ctx, x: number, y: number, k: number, kleur = BOS) {
  op(ctx, x, y, k, 0, () => { for (const [y0, b, h] of [[6, 30, 38], [-18, 24, 34], [-40, 17, 32]]) { poly(ctx, [[-b, y0], [0, y0 - h], [b, y0]]); vul(ctx, kleur, INKT, 4); poly(ctx, [[-b * 0.72, y0 - 4], [-2, y0 - h + 9], [-b * 0.1, y0 - 4]]); vul(ctx, alpha("#ffffff", 0.16)); } });
}
/** Grote voetstap, tenen naar boven. */
export function voetstap(ctx: Ctx, kleur: string, rand?: string) {
  const deel = (vorm: () => void) => { ctx.beginPath(); vorm(); vul(ctx, kleur, rand, 5); };
  deel(() => { ctx.moveTo(-15, 40); ctx.bezierCurveTo(-20, 16, -27, 4, -24, -14); ctx.bezierCurveTo(-20, -30, 20, -32, 25, -14); ctx.bezierCurveTo(29, 6, 14, 16, 15, 40); ctx.bezierCurveTo(12, 56, -11, 56, -15, 40); });
  for (const [x, y, r] of [[-21, -34, 8.5], [-7, -42, 7.5], [7, -42, 6.6], [18, -36, 5.8], [27, -27, 5]]) deel(() => ctx.ellipse(x, y, r * 0.88, r, x * 0.01, 0, 7));
}
const golf = (ctx: Ctx, x: number, y: number, b: number, dik = 3, kleur = SCHUIM) => { ctx.beginPath(); ctx.moveTo(x - b, y); ctx.quadraticCurveTo(x - b / 2, y - b * 0.42, x, y); ctx.quadraticCurveTo(x + b / 2, y + b * 0.42, x + b, y); lijn(ctx, kleur, dik); };
/** Spat schuim: een ster om een lampje heen. */
function spat(ctx: Ctx, x: number, y: number, r: number, hoek: number, kleur: string) {
  const n = 11; op(ctx, x, y, 1, hoek, () => { poly(ctx, Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r * 0.74 : r * (1.02 + 0.16 * ((i * 7) % 3)); return [Math.cos(a) * q, Math.sin(a) * q * 1.12] as P; })); vul(ctx, kleur, INKT, 3); });
}
/** Geel bordje met de naam van een schot. */
function plank(ctx: Ctx, t: string, x: number, y: number, b: number, hoek = 0) {
  op(ctx, x, y, 1, hoek, () => { poly(ctx, [[-b / 2, -6], [b / 2, -7], [b / 2 - 2, 7], [-b / 2 + 2, 6]]); vul(ctx, GEEL, INKT, 2.5); });
  naam(ctx, t, x, y + 0.5, 8.6, "#a11d10", GEEL, hoek);
}
const stap = "M9.500 21C8 17 6.500 14.500 7 11.500c.6-3 9.400-3 10 0 .5 3-1.500 5.500-2.500 9.500-1 1.500-4 1.500-5 0ZM6 7v.1M10 4.500v.1M14 4.500v.1M18 7v.1";

export const kunst = maakKunst({
  naam: "WHITE WATER",
  palet: { veld: [TURK, OKER, DIEP], rand: "#9a5a20", streep: [GEEL, TURK], een: DIEP, twee: SCHUIM, licht: SCHUIM, inkt: INKT, flipper: "#f4f6f8", band: "#2a56d8", bumper: ["#c9792c", GEEL], doel: "#f4fbff", helling: "200,230,240" },
  icons: {
    "k-uitdaging": "M8 6a4.500 4.500 0 1 0 .1 0M16.500 10a4.500 4.500 0 1 0 .1 0", "k-man": "M12 4.500a7.500 7.500 0 1 0 .1 0M12 9a3 3 0 1 0 .1 0M6.700 6.700l3.200 3.200M17.300 6.700l-3.200 3.200M6.700 17.300l3.200-3.200M17.300 17.300l-3.200-3.200",
    "k-extra": "M12 4a8 8 0 1 0 .1 0M12 8.500v7M8.500 12h7", "k-vlot": "M7 7h10a5 5 0 0 1 0 10H7A5 5 0 0 1 7 7ZM9 7v10M15 7v10", "k-geest": "M9 9a3 3 0 1 1 4.500 2.600c-1 .7-1.500 1.200-1.500 2.400M12 17.500v.2", "k-vijf": "M15.500 5H9.500L9 11c4-1.500 7 .5 7 3.700 0 4.200-5 5.300-8 2.800",
    "g-lamp": "M8 3.500h8l-1.500 5.500h-5ZM9.500 9h5v11h-5ZM12 12.500v2", "g-kaart": "M3.500 6.500 9 4.500l6 2 5.500-2v13L15 19.500l-6-2-5.500 2ZM9 4.500v13M15 6.500v13", "g-sleutel": "M8 8.500a4 4 0 1 0 .1 0M12 12.500h9M18 12.500v3.500M15 12.500v2.500",
    "voet-1": stap, "voet-2": stap,
  },
  veld(ctx) {
    // Bovenin: helder water, met witte draaikolken
    ctx.fillStyle = TURK; ctx.fillRect(0, 0, 600, 640);
    for (const [x, y, b, d] of [[60, 150, 22, 5], [48, 250, 18, 4], [66, 330, 20, 4], [118, 420, 9, 3], [300, 60, 26, 5], [420, 60, 22, 5], [520, 180, 20, 5], [518, 300, 16, 4], [200, 60, 20, 4], [312, 300, 13, 4], [310, 350, 11, 3], [430, 430, 18, 4], [500, 520, 18, 4], [380, 500, 14, 4]] as const) golf(ctx, x, y, b, d, TURK2);
    for (const [x, y] of [[140, 520], [160, 545], [180, 590]] as const) { golf(ctx, x + 10, y - 14, 12, 3); }
    // De canyon: gele hoogvlakte met bruine wanden
    poly(ctx, [[0, 440], [84, 436], [104, 470], [112, 520], [146, 552], [168, 598], [186, 640], [176, 690], [204, 640], [246, 616], [292, 604], [300, 560], [296, 524], [310, 486], [338, 470], [600, 440], [600, 1100], [0, 1100]]); vul(ctx, OKER, INKT, 5);
    ctx.fillStyle = OKER2; for (const p of [[[110, 540], [140, 562], [160, 610], [150, 660], [118, 620]], [[310, 500], [334, 486], [344, 560], [318, 580]], [[232, 632], [292, 618], [324, 640], [262, 652]], [[250, 740], [292, 726], [306, 734], [262, 756]], [[356, 800], [400, 780], [384, 850], [352, 880]], [[250, 820], [306, 800], [318, 806], [262, 836]]] as const) { poly(ctx, p); ctx.fill(); }
    // Wit water rechts, van de rivier naar de bumpers
    const kolk: P[] = [[352, 772], ...[...VIJVER].reverse(), [452, 570], [474, 510], [500, 420], [522, 330], [526, 270]];
    stroom(ctx, kolk); lijn(ctx, INKT, 66); stroom(ctx, kolk); lijn(ctx, "#8fcfc9", 59); stroom(ctx, kolk); lijn(ctx, "#cfeae2", 38);
    for (const [x, y, b] of [[386, 712, 9], [382, 664, 8], [330, 728, 8], [430, 654, 8], [456, 612, 9], [372, 748, 8]] as const) golf(ctx, x, y, b, 3, "#5fb2b0");
    // De rivier die langs alle vlotten kronkelt
    const pad: P[] = [[322, 440], [312, 486], [292, 520], [266, 548], [238, 572], [212, 606], [204, 640], [246, 656], [287, 667], [318, 688], [300, 708], [266, 715], [232, 724], [218, 752], [226, 780], [246, 783], [276, 778], [307, 752], [338, 748], [352, 776], [343, 810], [318, 838], [292, 850], [260, 862], [262, 900]];
    for (const [p, h] of [[[[196, 640], [226, 664], [262, 676], [292, 690], [306, 706]], 26], [[[210, 756], [220, 786], [246, 800], [280, 796], [312, 772]], 30], [[[330, 836], [300, 860], [276, 868]], 22], [[[236, 574], [268, 580], [296, 566], [300, 540]], 26], [[[238, 726], [266, 732], [300, 726]], 20], [[[360, 776], [362, 812], [346, 838]], 26], [[[108, 520], [146, 556], [166, 600]], 26]] as const) klif(ctx, p, h);
    stroom(ctx, pad); lijn(ctx, INKT, 40); stroom(ctx, pad); lijn(ctx, SCHUIM, 34); stroom(ctx, pad); lijn(ctx, TURK, 24); stroom(ctx, pad); lijn(ctx, TURK2, 9);
    for (const [x, y, b] of [[298, 512, 7], [204, 634, 6], [312, 694, 7], [218, 748, 6], [350, 782, 7], [296, 848, 7], [276, 778, 6]] as const) golf(ctx, x, y, b, 2.6);
    for (const [x, y, k] of [[118, 536, 0.46], [142, 548, 0.36], [342, 588, 0.4], [326, 600, 0.34], [366, 768, 0.36], [174, 668, 0.34]]) den(ctx, x, y, k, k > 0.38 ? BOS : BOS2);
    // Onderin: diepblauw water met spatten, en een gekartelde rand
    const kartel = (s: number) => { const x = (q: number) => 284 + (q - 284) * s, rand: P[] = Array.from({ length: 9 }, (_, i) => [x(176 + i * 3 + (i % 2) * 9), 742 + i * 24] as P); poly(ctx, [[x(-20), 742], ...rand, [x(196), 960], [x(-20), 990]]); vul(ctx, DIEP, SCHUIM, 7); poly(ctx, [[x(-20), 742], ...rand, [x(196), 960], [x(-20), 990]]); vul(ctx, DIEP, TURK, 3); };
    kartel(1); kartel(-1);
    ctx.fillStyle = SCHUIM; for (let i = 0; i < 44; i++) { const s = i % 2 ? 1 : -1, x = 284 + s * (118 + ((i * 37) % 130)), y = 762 + ((i * 53) % 176); op(ctx, x, y, 0.6 + ((i * 7) % 5) * 0.14, s * 0.4, () => { ctx.beginPath(); ctx.moveTo(0, -7); ctx.quadraticCurveTo(5, 1, 0, 5); ctx.quadraticCurveTo(-5, 1, 0, -7); ctx.fill(); }); }
    // Schuim en het rode vlot voor de flippers
    ctx.beginPath(); ctx.moveTo(150, 1010); for (let i = 0; i <= 12; i++) { const x = 150 + i * 22.4, y = 924 - 34 * Math.sin((i / 12) * Math.PI); ctx.quadraticCurveTo(x - 17, y - 26, x, y - (i % 2) * 5); } ctx.lineTo(420, 1010); ctx.closePath(); vul(ctx, SCHUIM, INKT, 4);
    const vlot = (d: number, kleur: string, rand?: string) => { ctx.beginPath(); ctx.ellipse(284, 1052, 168 - d, 142 - d, 0, Math.PI, Math.PI * 2); ctx.closePath(); vul(ctx, kleur, rand, 5); };
    vlot(0, ROOD, INKT); vlot(17, GEEL); vlot(25, ROOD, INKT); vlot(46, "#5a1712", INKT); poly(ctx, [[176, 1010], [392, 1010], [392, 1022], [176, 1022]]); vul(ctx, GEEL, INKT, 3);
    for (const s of [-1, 1]) op(ctx, 284 + s * 74, 930, 1, s * 0.62, () => { ctx.fillStyle = INKT; ctx.fillRect(-4.5, -32, 9, 92); ctx.fillStyle = "#e0b06a"; ctx.fillRect(-2.5, -30, 5, 88); ctx.beginPath(); ctx.roundRect(-9, -58, 18, 34, 7); vul(ctx, ORANJE, INKT, 3); });
    disc(ctx, 284, 1000, 22, INKT); disc(ctx, 284, 1000, 19, ROOD);
    // Zuil met RIVER, en ernaast de zes klassen
    op(ctx, 135, 612, 1, 0.055, () => { poly(ctx, [[-20, -76], [0, -90], [20, -76], [18, 74], [0, 86], [-18, 74]]); vul(ctx, INKT, ORANJE, 4); });
    ctx.beginPath(); ctx.moveTo(210, 772); ctx.lineTo(227, 918); lijn(ctx, INKT, 27); ctx.beginPath(); ctx.moveTo(210, 772); ctx.lineTo(227, 918); lijn(ctx, DIEP2, 21);
    // Gouden plank bij de mijn
    poly(ctx, [[134, 690], [228, 700], [226, 732], [132, 724]]); vul(ctx, "#6d3f16", INKT, 4);
    // De naambordjes bij de schoten
    for (const [x, y, a] of [[122, 474, -0.46], [161, 448, -0.12], [239, 451, 0], [312, 440, 0], [396, 692, 0.42]] as const) spat(ctx, x, y, 20, a, "#a4581c");
    plank(ctx, "BOULDER GARDEN", 122, 503, 72, -0.05); plank(ctx, "SPINE CHILLER", 172, 476, 62, -0.05); plank(ctx, "NO WAY OUT", 239, 477, 54, 0); plank(ctx, "DISASTER DROP", 302, 467, 62, 0.04); plank(ctx, "BOOMERANG", 408, 717, 50, 0.1);
    naam(ctx, "WET WILLIE'S", 242, 524, 9, SCHUIM, INKT); naam(ctx, "GOLD RUSH", 180, 727, 8.5, GEEL, INKT, 0.1); naam(ctx, "CLASS", 209, 768, 8.5, SCHUIM, INKT); naam(ctx, "EXTRA BALL", 408, 771, 8.5, SCHUIM, INKT); naam(ctx, "MILLIONS", 186, 531, 8, SCHUIM, INKT);
  },
  dop(ctx, r) { op(ctx, 0, 0, r / 23, 0, () => { poly(ctx, [[-14, 7], [-11, -6], [-1, -13], [10, -9], [14, 2], [9, 11], [-5, 13]]); vul(ctx, "#e09a42", INKT, 2.5); poly(ctx, [[-11, -6], [-1, -13], [10, -9], [1, -1], [-6, 0]]); vul(ctx, alpha("#ffffff", 0.4)); }); },
  stijl: { paal: "glas:#ffb52e", bumper: "glas:#ff9a3a", zijkant: "plastic:#12245c", hoog: 1.2, gloed: "#ffb04a", gi: [[312, 330, 0.4, 40], [239, 390, 0.35, 40], [100, 300, 0.5, 40]] },
});
