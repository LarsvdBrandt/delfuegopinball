import { alpha, type Ctx, disc, ei, maakKunst, naam, op, poly, ruis, type Stijl, vul } from "../kunst";
import { KOP, RAD } from "./tafel";

type P = readonly (readonly [number, number])[];
const INKT = "#0b0b14", ZWART = "#08080f", GRIJS = "#8b9099", LICHT = "#b9bec6", DONKER = "#5b606b", BLAUW = "#2f8fd0", DIEPBLAUW = "#14206e", HEMEL = "#8fd0f0", WIT = "#f2f1ec", CREME = "#f3e6c8", ROOD = "#e0261c", GEEL = "#f6c62a", ORANJE = "#f07a1c", TEAL = "#1f9a8c";
const TAU = Math.PI * 2, KLEUR = [ROOD, "#1f9c34", "#c4680e", "#1c2cc8", "#b89a12", "#8a1ea8"], spiegel = (p: P): P => p.map(([x, y]) => [570 - x, y] as const);
const lijn = (ctx: Ctx, p: P, k: string, b: number) => { ctx.strokeStyle = k; ctx.lineWidth = b; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const vlak = (ctx: Ctx, p: P, k: string, l = INKT, d = 3) => { poly(ctx, p); vul(ctx, k, l, d); };

/** Hartje van 2 breed om 0,0. */
function hart(ctx: Ctx, x: number, y: number, s: number, kleur: string, lijnkleur: string, dik: number) {
  op(ctx, x, y, s, 0, () => { ctx.beginPath(); ctx.moveTo(0, 0.95); ctx.bezierCurveTo(-0.55, 0.45, -1, 0.1, -1, -0.32); ctx.bezierCurveTo(-1, -0.95, -0.2, -0.98, 0, -0.42); ctx.bezierCurveTo(0.2, -0.98, 1, -0.95, 1, -0.32); ctx.bezierCurveTo(1, 0.1, 0.55, 0.45, 0, 0.95); ctx.closePath(); vul(ctx, kleur, lijnkleur, dik / s); });
}
/** Taartpunt van het rad, met een donkere schuine rand en een blauw randje buiten. */
function punt(ctx: Ctx, a: number, r0: number, r1: number, half: number, kleur: string) {
  const vak = (d: number, van: number, tot: number) => { ctx.beginPath(); ctx.arc(RAD[0], RAD[1], tot, a - half + d, a + half - d); ctx.arc(RAD[0], RAD[1], van, a + half - d, a - half + d, true); ctx.closePath(); };
  vak(0, r0, r1); vul(ctx, INKT, INKT, 2); vak(0.07, r0 + 2, r1 - 7); vul(ctx, kleur); vak(0.06, r1 - 5.5, r1 - 1.5); vul(ctx, HEMEL);
}
/** Spaceshuttle van boven, neus omhoog, 100 lang. */
function shuttle(ctx: Ctx) {
  for (const [x, l] of [[-9, 58], [0, 74], [9, 58]] as const) { poly(ctx, [[x - 7, 44], [x + 7, 44], [x, 44 + l]]); vul(ctx, ROOD); poly(ctx, [[x - 4.5, 44], [x + 4.5, 44], [x, 44 + l * 0.72]]); vul(ctx, GEEL); }
  vlak(ctx, [[-8, 4], [-30, 34], [-30, 44], [30, 44], [30, 34], [8, 4]], WIT, INKT, 3); vlak(ctx, [[-27, 37], [-27, 44], [-12, 44], [-12, 40]], BLAUW, INKT, 2); vlak(ctx, [[27, 37], [27, 44], [12, 44], [12, 40]], BLAUW, INKT, 2);
  ctx.beginPath(); ctx.moveTo(-10, 46); ctx.lineTo(-10, -30); ctx.bezierCurveTo(-10, -44, -4, -52, 0, -54); ctx.bezierCurveTo(4, -52, 10, -44, 10, -30); ctx.lineTo(10, 46); ctx.closePath(); vul(ctx, WIT, INKT, 3);
  ctx.beginPath(); ctx.moveTo(-8, -34); ctx.bezierCurveTo(-5, -46, 5, -46, 8, -34); ctx.closePath(); vul(ctx, INKT); lijn(ctx, [[0, -24], [0, 40]], LICHT, 3); vlak(ctx, [[-3, 22], [3, 22], [3, 50], [-3, 50]], BLAUW, INKT, 1.5);
}
/** Rode raket met witte zijtanks, 110 hoog. */
function raket(ctx: Ctx) {
  for (const s of [-1, 1]) { vlak(ctx, [[s * 14, 46], [s * 14, -6], [s * 19, -20], [s * 24, -6], [s * 24, 46]], WIT, INKT, 2.5); for (const y of [4, 18, 32]) lijn(ctx, [[s * 14, y], [s * 24, y]], INKT, 1.5); poly(ctx, [[s * 14, 48], [s * 24, 48], [s * 19, 66]]); vul(ctx, ORANJE); }
  ctx.beginPath(); ctx.moveTo(-14, 48); ctx.lineTo(-14, -22); ctx.bezierCurveTo(-13, -42, -5, -54, 0, -58); ctx.bezierCurveTo(5, -54, 13, -42, 14, -22); ctx.lineTo(14, 48); ctx.closePath(); vul(ctx, ROOD, INKT, 3); poly(ctx, [[-9, 50], [9, 50], [0, 78]]); vul(ctx, GEEL);
}
/** Ringen van een schotel, zoals onder de twee lussen. */
const schotel = (ctx: Ctx, x: number, y: number) => { for (const [r, k] of [[70, DONKER], [63, GRIJS], [54, BLAUW], [46, GRIJS], [37, GEEL], [30, GRIJS], [20, BLAUW], [12, WIT]] as const) { disc(ctx, x, y, r + 1.6, INKT); disc(ctx, x, y, r, k); } };

/** De romp van de machine, van de torens tot onder het rad. */
const ROMP: P = [[196, 508], [240, 497], [330, 497], [376, 509], [392, 548], [380, 640], [398, 664], [432, 760], [448, 800], [500, 960], [330, 960], [240, 960], [68, 960], [122, 800], [138, 760], [170, 664], [188, 640], [178, 548]];
export const VORMEN: Record<string, P> = {
  LINKS: [[126, 384], [152, 388], [170, 404], [175, 428], [179, 492], [172, 504], [160, 494], [154, 452]],
  MIDDEN: [[312, 402], [344, 396], [345, 428], [345, 480], [327, 505], [309, 481], [306, 440]],
  RECHTS: [[402, 420], [414, 398], [440, 388], [446, 440], [446, 560], [426, 559], [401, 533]],
  HOEK: [[24, 600], [52, 637], [71, 673], [71, 711], [48, 737], [24, 750]],
};

/** De kop: gladde metalen platen met twee ronde ogen en een ronde mond. De lampjes liggen in de ogen en de mond. */
function gezicht(ctx: Ctx) {
  const [x, y] = KOP, m = x - 3; ctx.save(); ctx.beginPath(); ctx.roundRect(178, 150, 164, 196, 20); vul(ctx, ZWART); ctx.clip();
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) lijn(ctx, [[m + s * 78, 190 + i * 19], [m + s * 60, 186 + i * 19]], i % 2 ? "#3a3f4c" : DIEPBLAUW, 7);
  const half: P = [[0, 158], [38, 160], [58, 182], [62, 214], [56, 250], [44, 282], [28, 306], [18, 316], [0, 318]], om = [...half.map(([u, v]) => [m + u, v] as const), ...half.slice(1, -1).map(([u, v]) => [m - u, v] as const).reverse()];
  vlak(ctx, om, "#aeb6c4", INKT, 5); ctx.save(); poly(ctx, om); ctx.clip();
  const g = ctx.createLinearGradient(m - 62, 0, m + 62, 0); g.addColorStop(0, "#5f6d86"); g.addColorStop(0.3, "#e9eef6"); g.addColorStop(0.5, "#f8fbff"); g.addColorStop(0.7, "#e9eef6"); g.addColorStop(1, "#5f6d86"); ctx.fillStyle = g; ctx.fillRect(m - 70, 150, 140, 180);
  for (const s of [-1, 1]) { vlak(ctx, [[m + s * 64, 236], [m + s * 34, 244], [m + s * 20, 300], [m + s * 28, 330], [m + s * 70, 320]], "#9fc3dc", "#5f6d86", 2); vlak(ctx, [[m, 176], [m + s * 12, 186], [m + s * 58, 176], [m + s * 58, 190], [m + s * 14, 198], [m, 192]], "#7f8ca6", INKT, 2); }
  ctx.restore(); lijn(ctx, [[m, 162], [m, 190]], "#5f6d86", 2); lijn(ctx, [[m - 26, 292], [m, 298], [m + 26, 292]], "#5f6d86", 2.5);
  vlak(ctx, [[m - 5, 204], [m + 5, 204], [m + 9, 242], [m - 9, 242]], "#dfe6f0", "#7f8ca6", 2);
  for (const s of [-1, 1]) { disc(ctx, m + s * 31, 212, 22, INKT); disc(ctx, m + s * 31, 212, 19.5, "#c9d2e0"); disc(ctx, m + s * 31, 212, 16.5, INKT); for (const [u, v] of [[45, 258], [38, 276], [50, 168]]) { disc(ctx, m + s * u, v, 3.6, INKT); disc(ctx, m + s * u, v, 2.4, WIT); } }
  disc(ctx, m, 272, 23, INKT); disc(ctx, m, 272, 20.5, ROOD); disc(ctx, m, 272, 17, INKT); ctx.restore();
}

const oog = "M3 12c5-7.5 13-7.5 18 0c-5 7.5-13 7.5-18 0zM12 9.200a2.800 2.800 0 1 0 .010 0z", ster = "M12 3l2.700 6l6.300.700l-4.700 4.300l1.300 6.500l-5.600-3.300l-5.600 3.300l1.300-6.500l-4.700-4.300l6.300-.700z", plus = "M12 4a8 8 0 1 0 .010 0zM12 8.500v7M8.500 12h7";
export const kunst = maakKunst({
  naam: "BRIDE OF PIN-BOT",
  palet: { veld: [ZWART, ZWART, ZWART], rand: "#15161f", streep: [ORANJE, ROOD], een: "#dfe3ea", twee: BLAUW, licht: WIT, inkt: INKT, flipper: "#f4f1e8", band: "#1a1a22", doel: "#35c24e", bumper: [ROOD, "#8c1210"], helling: "228,238,255" },
  icons: {
    shuttle: "M12 2.500c3 3 3.700 7 3.700 12h-7.400c0-5 .700-9 3.700-12zM8.300 11l-4 5v3.500l4-2.500M15.700 11l4 5v3.500l-4-2.500M10.300 17.500v4M13.700 17.500v4", mond: "M7 9h10M6 12h12M7 15h10", "oog-1": oog, "oog-2": oog,
    "klein-1": "M5 17l-2-10l5 4l4-7l4 7l5-4l-2 10zM5 20.500h14", "klein-4": plus, "klein-6": ster, "extra-1": plus, "extra-2": plus, "extra-3": plus, "extra-4": plus,
  },
  veld(ctx) {
    // Heelal met gekleurde spikkels
    for (let i = 0; i < 900; i++) { const x = 22 + ruis(i) * 524, y = 30 + ruis(i + 1000) * 1060; disc(ctx, x, y, 0.7 + ruis(i + 2000) * 1.5, alpha([WIT, "#ff6a3a", "#ffd23a", "#7fc4ff", "#ff5a9a", WIT][i % 6], 0.45 + ruis(i + 3000) * 0.5)); }
    // Hok van de bumpers: rode en zwarte machinedelen
    ctx.save(); poly(ctx, [[400, 40], [546, 40], [590, 240], [546, 268], [504, 312], [446, 312], [412, 284], [400, 262]]); ctx.clip(); ctx.fillStyle = "#14080c"; ctx.fillRect(395, 20, 200, 300);
    for (const [x, y, r] of [[436, 188, 34], [512, 168, 34], [484, 246, 36]] as const) { disc(ctx, x, y, r, "#c01f16"); disc(ctx, x, y, r - 5, "#4a0c0a"); } for (const [a, b, c, d, k] of [[404, 118, 70, 16, "#2a4d9a"], [404, 142, 40, 9, HEMEL], [530, 200, 40, 14, "#c01f16"], [404, 226, 44, 12, "#c01f16"], [470, 116, 60, 14, "#c01f16"], [520, 222, 40, 9, "#2a4d9a"]] as const) { ctx.beginPath(); ctx.roundRect(a, b, c, d, 4); vul(ctx, k, INKT, 2.5); }
    lijn(ctx, [[418, 290], [450, 270], [520, 280], [548, 250]], "#6a1210", 5); for (let i = 0; i < 26; i++) lijn(ctx, [[404 + ruis(i + 40) * 140, 120 + ruis(i + 80) * 180], [404 + ruis(i + 40) * 140 + 16, 120 + ruis(i + 80) * 180 + (i % 2 ? 0 : 12)]], i % 3 ? "#7a1612" : "#2a4d9a", 3); ctx.restore();
    // Schotels onder de twee lussen
    ctx.save(); poly(ctx, [[176, 380], [240, 340], [250, 494], [196, 510], [172, 506], [178, 480]]); ctx.clip(); schotel(ctx, 212, 446); ctx.restore(); ctx.save(); poly(ctx, [[346, 340], [402, 340], [404, 540], [376, 512], [330, 508], [346, 480]]); ctx.clip(); schotel(ctx, 374, 446); ctx.restore();
    // Shuttle onder de linker helling, raket ervoor, capsule in de zijbaan
    op(ctx, 122, 452, 0.86, -0.24, () => shuttle(ctx)); op(ctx, 166, 646, 0.72, -0.1, () => raket(ctx));
    vlak(ctx, [[20, 636], [40, 536], [62, 536], [82, 636], [70, 652], [32, 652]], WIT, INKT, 3); vlak(ctx, [[37, 552], [65, 552], [67, 562], [35, 562]], BLAUW, INKT, 2); vlak(ctx, [[27, 600], [75, 600], [79, 620], [23, 620]], BLAUW, INKT, 2); poly(ctx, [[36, 654], [66, 654], [51, 684]]); vul(ctx, ORANJE);
    // Zilveren romp, met twee torens vol vensters
    vlak(ctx, ROMP, GRIJS, INKT, 5); ctx.save(); poly(ctx, ROMP); ctx.clip(); const g = ctx.createLinearGradient(120, 0, 450, 0); for (const [a, k] of [[0, "#5f646e"], [0.3, "#a4a9b2"], [0.5, "#c4c8ce"], [0.7, "#a4a9b2"], [1, "#5f646e"]] as const) g.addColorStop(a, k); ctx.fillStyle = g; ctx.fillRect(60, 490, 460, 480);
    vlak(ctx, [[250, 496], [320, 496], [336, 650], [234, 650]], LICHT, DONKER, 2); ctx.restore();
    for (const s of [0, 1]) {
      const z = (p: P) => (s ? spiegel(p) : p);
      vlak(ctx, z([[186, 536], [182, 552], [194, 642], [206, 640]]), DONKER, INKT, 2);
      for (const [y, x] of [[554, 221], [583, 223], [612, 224]] as const) { const X = s ? 570 - x + (y - 583) * -0.18 : x, b = s ? -1 : 1; vlak(ctx, [[X - 20, y - 11], [X + 20, y - 13], [X + 20, y + 10], [X - 20, y + 12]], INKT, INKT, 3); ctx.fillStyle = BLAUW; ctx.fillRect(X - 19, y - 12, 38, 4.5); vlak(ctx, [[X - b * 25, y - 10], [X - b * 35, y - 9], [X - b * 33, y + 11], [X - b * 25, y + 11]], DIEPBLAUW, INKT, 2); disc(ctx, X - b * 29.5, y - 3, 3, [ROOD, GEEL, HEMEL][(y - 554) / 29 | 0]); }
      vlak(ctx, z([[194, 511], [242, 500], [244, 534], [198, 541]]), INKT, INKT, 3); vlak(ctx, z([[196, 511], [240, 501], [240, 508], [197, 518]]), BLAUW, INKT, 1.5);
      vlak(ctx, z([[186, 648], [240, 632], [246, 646], [196, 664]]), BLAUW, INKT, 3); vlak(ctx, z([[184, 640], [238, 625], [241, 632], [188, 648]]), HEMEL, INKT, 2);
      // Onderbouw: witte platen, blauwe balk en een motor met rode en gele ringen
      vlak(ctx, z([[132, 800], [172, 846], [184, 1060], [60, 1060], [96, 880]]), WIT, INKT, 4); vlak(ctx, z([[172, 846], [190, 850], [196, 1060], [182, 1060]]), BLAUW, INKT, 3); vlak(ctx, z([[196, 868], [246, 884], [252, 902], [198, 902]]), DONKER, INKT, 3);
      for (let i = 0; i < 9; i++) { ctx.beginPath(); const X = s ? 570 - 222 : 222; ctx.roundRect(X - 25 - (i % 2) * 3, 902 + i * 16, 50 + (i % 2) * 6, 16, 4); vul(ctx, [ROOD, GEEL, ORANJE][i % 3], INKT, 2.5); ctx.fillStyle = alpha(WIT, 0.35); ctx.fillRect(X - 14, 904 + i * 16, 9, 12); }
    }
    // Hartslag: hartjes die groter worden
    for (const [y, s, k, r] of [[504, 13, "#17351f", HEMEL], [534, 16.5, "#17351f", LICHT], [570, 21, DIEPBLAUW, LICHT], [616, 37, "#5a1010", LICHT]] as const) { hart(ctx, 288, y + 3, s + 3, INKT, INKT, 3); hart(ctx, 285, y + (s > 30 ? -1 : 0), s, k, r, s > 30 ? 5 : 3.5); }
    // Het rad met twee ringen
    disc(ctx, RAD[0], RAD[1], 121, INKT); disc(ctx, RAD[0], RAD[1], 117, GRIJS); disc(ctx, RAD[0], RAD[1], 104, INKT); disc(ctx, RAD[0], RAD[1], 102, LICHT); disc(ctx, RAD[0], RAD[1], 99, GRIJS);
    for (let i = 0; i < 6; i++) { const a = -TAU / 4 + (i * TAU) / 6; punt(ctx, a, 64, 99, 0.36, KLEUR[i]); }
    disc(ctx, RAD[0], RAD[1], 64, INKT); disc(ctx, RAD[0], RAD[1], 62, LICHT); disc(ctx, RAD[0], RAD[1], 59, GRIJS); for (let i = 0; i < 6; i++) punt(ctx, -TAU / 4 + (i * TAU) / 6, 26, 60, 0.4, KLEUR[i]);
    disc(ctx, RAD[0], RAD[1], 26, INKT); disc(ctx, RAD[0], RAD[1], 24, HEMEL); disc(ctx, RAD[0], RAD[1], 20, INKT); disc(ctx, RAD[0], RAD[1], 18, "#a3150f"); for (let i = 0; i < 4; i++) op(ctx, RAD[0], RAD[1], 1, (i * TAU) / 4 + 0.4, () => { ctx.beginPath(); ctx.moveTo(4, -3); ctx.quadraticCurveTo(13, -9, 14, 2); ctx.quadraticCurveTo(9, -2, 4, 3); ctx.closePath(); vul(ctx, GEEL); });
    for (let i = 0; i < 6; i++) { const a = -TAU / 3 + (i * TAU) / 6 + 0.0; for (const [r, q] of [[111, 6.5], [66, 4]] as const) { const X = RAD[0] + Math.cos(a) * r, Y = RAD[1] + Math.sin(a) * r; disc(ctx, X, Y, q + 2, INKT); disc(ctx, X, Y, q, LICHT); disc(ctx, X, Y, q * 0.55, BLAUW); } }
    // Onder het rad: een geribde hals naar beneden
    vlak(ctx, [[204, 866], [356, 866], [330, 906], [300, 930], [260, 930], [230, 906]], GRIJS, INKT, 4); for (const [y, b] of [[909, 44], [917, 34], [925, 23]] as const) lijn(ctx, [[280 - b, y], [280 + b, y]], INKT, 3); vlak(ctx, [[196, 878], [364, 878], [360, 906], [200, 906]], INKT, INKT, 2); naam(ctx, "BONUS", 280, 868, 11, ROOD, WIT);
    // Zwarte baan met een vertrekkende raket
    vlak(ctx, [[254, 934], [306, 934], [330, 1100], [230, 1100]], ZWART, INKT, 3); for (let i = 0; i < 40; i++) disc(ctx, 242 + ruis(i + 7) * 78, 960 + ruis(i + 70) * 100, 1.2, WIT); op(ctx, 281, 1002, 0.62, 0, () => raket(ctx)); disc(ctx, 284, 936, 17, INKT);
    // Zuil met ringen voor de jets, met een groene voet
    for (const [x, y] of [[401, 648], [406, 622], [410, 596], [413, 570]]) { ei(ctx, x, y, 17, 12); vul(ctx, INKT, INKT, 3); } for (const [x, y] of [[414, 556], [411, 583], [408, 609], [404, 635], [400, 662]]) { ei(ctx, x, y, 21, 5.5); vul(ctx, BLAUW, INKT, 2.5); ei(ctx, x, y - 1.8, 18, 3); vul(ctx, HEMEL); }
    // Ruiten tussen de twee strengen rechts
    const ruit = (y: number, k: string, teken: () => void) => { ctx.beginPath(); ctx.moveTo(490, y - 46); ctx.quadraticCurveTo(516, y - 20, 518, y); ctx.quadraticCurveTo(516, y + 20, 490, y + 46); ctx.quadraticCurveTo(464, y + 20, 462, y); ctx.quadraticCurveTo(464, y - 20, 490, y - 46); ctx.closePath(); vul(ctx, k, INKT, 4); op(ctx, 490, y, 1, 0, teken); };
    ruit(524, TEAL, () => vlak(ctx, [[4, -28], [-14, 2], [-3, 2], [-8, 28], [14, -6], [3, -6], [10, -28]], GEEL, INKT, 3)); ruit(632, ORANJE, () => { ctx.beginPath(); ctx.moveTo(0, -26); ctx.bezierCurveTo(20, 2, 18, 22, 0, 22); ctx.bezierCurveTo(-18, 22, -20, 2, 0, -26); ctx.closePath(); vul(ctx, HEMEL, INKT, 3); }); ruit(740, CREME, () => { ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = i % 4 < 2 ? 19 : 13; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); vul(ctx, ROOD, INKT, 3); disc(ctx, 0, 0, 6, INKT); });
    // Kantlijnen onderin en rode rondjes voor de extra ballen
    for (const x of [41, 83, 485, 527]) { disc(ctx, x, 798, 15, INKT); disc(ctx, x, 798, 13.5, LICHT); } for (const [x, y] of [[108, 698], [407, 676], [415, 702]]) disc(ctx, x, y, 12, INKT);
    for (const x of [41, 527]) { ctx.beginPath(); ctx.roundRect(x - 6, 830, 12, 52, 6); vul(ctx, CREME, INKT, 3); }
    gezicht(ctx);
  },
  platen(ctx) {
    ctx.translate(0, -9);
    // Romige platen met een blauwe band en een rood-gele punt
    for (const [k, p] of Object.entries(VORMEN)) {
      poly(ctx, p); ctx.save(); ctx.clip(); ctx.fillStyle = k === "HOEK" ? "#16203a" : CREME; ctx.fillRect(0, 300, 600, 500);
      if (k === "LINKS" || k === "MIDDEN") { const y = k === "LINKS" ? 440 : 420; for (const [d, h, c] of [[0, 9, WIT], [9, 10, BLAUW], [19, 5, WIT], [24, 14, GEEL], [38, 12, ORANJE], [50, 60, ROOD]] as const) { ctx.fillStyle = c; ctx.fillRect(80, y + d, 340, h); ctx.fillStyle = INKT; ctx.fillRect(80, y + d, 340, 1.6); } }
      if (k === "HOEK") { for (let i = 0; i < 40; i++) disc(ctx, 24 + ruis(i + 11) * 50, 600 + ruis(i + 90) * 150, 1.4, [WIT, GEEL, "#ff6a3a"][i % 3]); }
      if (k === "RECHTS") { ctx.fillStyle = BLAUW; ctx.fillRect(390, 546, 70, 6); }
      ctx.restore(); poly(ctx, p); ctx.strokeStyle = INKT; ctx.lineWidth = 4.5; ctx.stroke();
    }
    for (const s of [1, -1]) op(ctx, 284 - s * 151, 846, 0.24, s * -0.5, () => raket(ctx));
  },
  borden: [["100K", 452, 27, 44, 19, ROOD, "#ffffff"], ["200K", 498, 27, 44, 19, GEEL, INKT], ["300K", 544, 27, 44, 19, HEMEL, INKT]],
  dop(ctx, r, aan) {
    op(ctx, 0, 0, r / 30, 0, () => { disc(ctx, 0, 0, 27, "#5a0c0a"); disc(ctx, 0, 0, 24, ROOD); for (let i = 0; i < 12; i++) op(ctx, 0, 0, 1, (i / 12) * TAU, () => { poly(ctx, [[-2.6, -22], [2.6, -22], [1.2, -11], [-1.2, -11]]); ctx.fillStyle = aan ? "#ffd0a0" : "#ff7a5a"; ctx.fill(); }); disc(ctx, 0, 0, 10, "#5a0c0a"); disc(ctx, 0, 0, 7.5, aan ? "#fff0b8" : WIT); });
  },
  stijl: { paal: "glas:#3a6ae0", bumper: "glas:#ff2a1c", zijkant: "plastic:#23252f", hoog: 1.3, gloed: "#ff5a30", warm: "#fff0dc", rail: "StaalDof", pijl: "#ffffff40" } as Stijl & { pijl: string },
});
