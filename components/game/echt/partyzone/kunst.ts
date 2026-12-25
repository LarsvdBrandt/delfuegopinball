import { alpha, type Ctx, disc, ei, maakKunst, naam, op, poly, ruis, type Stijl, vul } from "../kunst";
import { BAANTJE, METER, PLAAT_, SCHIJF } from "./tafel";

type P = readonly (readonly [number, number])[];
const INKT = "#1a0c22", ROZE = "#f0459a", GEEL = "#ffce1c", ORANJE = "#f7761a", ROOD = "#e2231c", WIT = "#fff6e4", PAARS = "#6a2fc4", LILA = "#8f86d8", BLAUW = "#2b3fae", CYAAN = "#18b8a4", GROEN = "#2f9c4c", BRUIN = "#7a1f3a", TAU = Math.PI * 2;
const lijn = (ctx: Ctx, p: P, k: string, b: number, kap: CanvasLineCap = "round") => { ctx.strokeStyle = k; ctx.lineWidth = b; ctx.lineJoin = "round"; ctx.lineCap = kap; ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const vlak = (ctx: Ctx, p: P, k: string, l = INKT, d = 3) => { poly(ctx, p); vul(ctx, k, l, d); };
const doos = (ctx: Ctx, x: number, y: number, b: number, h: number, r: number, k: string, l = INKT, d = 3) => { ctx.beginPath(); ctx.roundRect(x - b / 2, y - h / 2, b, h, r); vul(ctx, k, l, d); };
/** Rand met tanden of bobbels rond een punt. */
const krans = (ctx: Ctx, x: number, y: number, r: number, n: number, diep: number, k: string, l = INKT, d = 3) => { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU, q = i % 2 ? r - diep : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); vul(ctx, k, l, d); };
const wolk = (ctx: Ctx, x: number, y: number, r: number) => { for (const [d, k] of [[3, INKT], [0, WIT]] as const) for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; disc(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.36 + d, k); } };
const ster = (ctx: Ctx, x: number, y: number, r: number, k: string, draai = 0) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - TAU / 4 + draai, q = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); vul(ctx, k, INKT, 2); };
/** Dansende schoen: zool en hak. */
const schoen = (ctx: Ctx, x: number, y: number, hoek: number, s = 1) => op(ctx, x, y, s, hoek, () => { ei(ctx, 0, -7, 6.5, 11); vul(ctx, GEEL, INKT, 2); ei(ctx, 0, 11, 4.6, 5); vul(ctx, GEEL, INKT, 2); });

/** De feestraket, neus omhoog, 150 lang. */
function raket(ctx: Ctx) {
  for (const [b, h, c] of [[17, 62, GEEL], [10, 46, ORANJE]] as const) { poly(ctx, [[-b, 48], [b, 48], [b * 0.5, 48 + h * 0.6], [0, 48 + h], [-b * 0.5, 48 + h * 0.6]]); vul(ctx, c, c === GEEL ? INKT : undefined, 2.5); }
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 17, 8); ctx.bezierCurveTo(s * 34, 18, s * 42, 40, s * 40, 62); ctx.lineTo(s * 14, 48); ctx.closePath(); vul(ctx, GROEN, INKT, 3); }
  ctx.beginPath(); ctx.moveTo(0, -76); ctx.bezierCurveTo(20, -50, 25, -20, 23, 10); ctx.bezierCurveTo(21, 32, 16, 44, 13, 52); ctx.lineTo(-13, 52); ctx.bezierCurveTo(-16, 44, -21, 32, -23, 10); ctx.bezierCurveTo(-25, -20, -20, -50, 0, -76); ctx.closePath(); vul(ctx, ROOD, INKT, 4);
  ctx.beginPath(); ctx.moveTo(-3, -60); ctx.bezierCurveTo(-16, -40, -18, -10, -15, 14); ctx.lineTo(-9, 12); ctx.bezierCurveTo(-12, -10, -10, -36, -3, -60); ctx.closePath(); vul(ctx, alpha(WIT, 0.45));
  for (const [y, r] of [[-26, 9], [0, 7]] as const) { disc(ctx, 0, y, r + 3, INKT); disc(ctx, 0, y, r + 1, GEEL); disc(ctx, 0, y, r - 2, "#9fe4ff"); } lijn(ctx, [[-20, 26], [20, 26]], GEEL, 4, "butt");
}
/** Toegangskaartje van het huisje met een plaatje erboven. */
const kaartje = (ctx: Ctx, x: number, y: number, k: string, teken: () => void) => { op(ctx, x, y - 27, 1, 0, teken); op(ctx, x, y, 1, 0.12, () => { doos(ctx, 0, 0, 66, 30, 3, INKT, INKT, 2); doos(ctx, 0, 0, 50, 26, 2, k, INKT, 1); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { ctx.fillStyle = k; ctx.fillRect(s * 29 - 2, -11 + i * 6.4, 4, 3); } }); };

export const VORMEN: Record<string, P> = {
  LINKS: [[24, 446], [80, 438], [84, 484], [96, 532], [90, 602], [79, 676], [58, 714], [24, 730]],
  BOVEN: [[544, 333], [507, 350], [464, 428], [494, 460], [518, 491], [531, 530], [544, 530]],
  ONDER: [[544, 578], [531, 574], [521, 613], [480, 704], [499, 730], [544, 737]],
  EILAND: [[452, 486], [463, 495], [483, 517], [489, 548], [477, 583], [456, 606]],
  HA: [[434, 188], [449, 167], [471, 181], [482, 217], [476, 261], [455, 319], [440, 333], [436, 322]],
};
const ZAAG = (x: number, y: number, r: number): P => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * TAU, q = i % 2 ? r * 0.72 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q] as const; });
const REIS = ["ROOF", "CLOUDS", "MOON", "MARS", "SATURN", "STARS", "ZONE X"];
const noot = "M9.500 17.500a3 2.400 0 1 1 -.010-.100V5l9.500-2v12a3 2.400 0 1 1 -.010-.100V7";

export const kunst = maakKunst({
  naam: "THE PARTY ZONE",
  palet: { veld: ["#4a2fae", "#d9a520", "#f0521a"], rand: "#3a1f8c", streep: [GEEL, ROZE], een: ROZE, twee: GEEL, licht: WIT, inkt: INKT, flipper: "#1c1a1e", band: GEEL, doel: "#35b05a", bumper: [GEEL, "#c98f00"], helling: "240,240,255" },
  icons: { noot, extra: "M12 4a8 8 0 1 0 .010 0zM12 8.500v7M8.500 12h7", vloer: "M12 5a7.500 7.500 0 1 0 .010 0zM5 10h14M5 15h14M12 5c-4 4-4 11 0 15M12 5c4 4 4 11 0 15M12 5V2", grap: "M12 3a3.500 3.500 0 0 1 3.500 3.500v5a3.500 3.500 0 0 1-7 0v-5A3.500 3.500 0 0 1 12 3zM5.500 11c0 9 13 9 13 0M12 18v3.500M8.500 21.500h7", "vraag-1": noot, "vraag-2": noot },
  veld(ctx) {
    // Paars en roze bovenin, een grijs middenstuk, en van geel naar oranje onderin
    const g = ctx.createLinearGradient(0, 30, 0, 1000); for (const [a, k] of [[0, "#33209a"], [0.2, "#4b38b4"], [0.36, "#9a94c4"], [0.46, "#c9bfa8"], [0.56, "#e5b52a"], [0.74, "#efa51c"], [0.88, "#f46a1a"], [1, "#ea431a"]] as const) g.addColorStop(a, k); ctx.fillStyle = g; ctx.fillRect(0, 0, 600, 1100);
    const roze = ctx.createLinearGradient(20, 60, 200, 300); roze.addColorStop(0, "#b8208c"); roze.addColorStop(0.6, "#f0509e"); roze.addColorStop(1, "#ff9ac8"); poly(ctx, [[0, 0], [200, 0], [187, 134], [166, 178], [170, 244], [200, 312], [150, 420], [0, 440]]); ctx.fillStyle = roze; ctx.fill();
    for (const [x, y, r] of [[60, 120, 12], [150, 56, 9], [240, 50, 7], [392, 60, 10], [520, 120, 11], [556, 190, 9], [560, 250, 7]] as const) ster(ctx, x, y, r, x < 200 ? GEEL : WIT, x);
    // Oranje zijkanten in het midden
    poly(ctx, [[0, 430], [150, 420], [196, 500], [160, 640], [150, 720], [22, 760], [0, 760]]); vul(ctx, ORANJE, INKT, 4); poly(ctx, [[600, 320], [470, 336], [430, 480], [438, 612], [506, 740], [600, 760]]); vul(ctx, ORANJE, INKT, 4);
    // De dansbaan met voetstappen
    poly(ctx, [[166, 404], [212, 404], [207, 344], [198, 312], [170, 246], [164, 180], [186, 136], [186, 60], [140, 76], [112, 130], [108, 180], [118, 240], [140, 310], [158, 372]]); vul(ctx, "#5a4cc4", INKT, 4); for (const [x, y, a] of [[176, 366, -0.3], [194, 348, -0.3], [152, 306, -0.4], [172, 288, -0.4], [131, 240, -0.2], [150, 222, -0.2], [126, 176, 0.05], [145, 160, 0.1], [142, 116, 0.6], [163, 108, 0.8]] as const) schoen(ctx, x, y, a, 0.82);
    // Podium onder de bumpers: rood, met planeten
    ctx.beginPath(); ctx.arc(266, 214, 92, 0, TAU); vul(ctx, INKT, INKT, 6); ctx.beginPath(); ctx.arc(266, 214, 88, 0, TAU); vul(ctx, BRUIN); ctx.beginPath(); ctx.arc(266, 218, 66, 0, TAU); vul(ctx, ROOD, INKT, 4); for (const [x, y, r, k] of [[214, 250, 9, GEEL], [316, 252, 9, CYAAN], [266, 146, 7, GEEL], [230, 150, 4, WIT], [302, 150, 4, WIT]] as const) { disc(ctx, x, y, r + 2, INKT); disc(ctx, x, y, r, k); }
    op(ctx, 266, 226, 1, -0.3, () => { ei(ctx, 0, 0, 40, 11); ctx.strokeStyle = GEEL; ctx.lineWidth = 6; ctx.stroke(); disc(ctx, 0, 0, 22, INKT); disc(ctx, 0, 0, 19, ORANJE); ctx.beginPath(); ctx.ellipse(0, 0, 40, 11, 0, 0.1, Math.PI - 0.1); ctx.stroke(); });
    // B-O-P met lampjes ertussen
    doos(ctx, 266, 112, 172, 54, 8, "#2a1670", INKT, 4); for (const x of BAANTJE) { ctx.beginPath(); ctx.roundRect(x - 5, 96, 10, 36, 5); vul(ctx, INKT, GEEL, 2); disc(ctx, x, 68, 17, INKT); disc(ctx, x, 68, 15, WIT); }
    // Gele pijl naar het schuine baantje
    poly(ctx, [[402, 52], [384, 100], [398, 104], [364, 150], [350, 104], [364, 104], [372, 50]]); vul(ctx, GEEL, INKT, 3.5); disc(ctx, 372, 84, 16, INKT);
    // De baan van de komiek: geel, met tekstballonnen
    poly(ctx, [[336, 420], [360, 300], [386, 176], [388, 118], [434, 98], [430, 180], [424, 320], [420, 420]]); vul(ctx, "#e8b92a", INKT, 4); lijn(ctx, [[360, 402], [386, 240]], ORANJE, 6);
    disc(ctx, 378, 226, 18, INKT); disc(ctx, 378, 226, 15.5, WIT); for (const [x, y] of [[406, 246], [406, 276], [406, 306]]) { op(ctx, x, y, 1, 0, () => { poly(ctx, [[6, 10], [19, 17], [14, 5]]); vul(ctx, WIT, INKT, 2.5); disc(ctx, 0, 0, 15.5, INKT); disc(ctx, 0, 0, 13, PAARS); }); }
    // De baan van het huisje, geel om de achterkant heen
    lijn(ctx, [[470, 380], [494, 316], [508, 262], [508, 206], [488, 158], [452, 128], [426, 120]], INKT, 50); lijn(ctx, [[470, 380], [494, 316], [508, 262], [508, 206], [488, 158], [452, 128], [426, 120]], GEEL, 42); lijn(ctx, [[498, 330], [522, 262], [520, 200], [500, 152], [458, 116]], alpha(WIT, 0.7), 5);
    // Grijs middenstuk met de dj
    poly(ctx, [[196, 404], [330, 404], [334, 470], [288, 560], [265, 640], [242, 560], [196, 470]]); vul(ctx, ORANJE, INKT, 4); lijn(ctx, [[204, 470], [265, 620], [326, 470]], GEEL, 3); for (const [x, y] of [[216, 456], [316, 456]]) krans(ctx, x, y, 17, 12, 4, GEEL, INKT, 2.5);
    disc(ctx, PLAAT_[0], PLAAT_[1], 49, INKT); for (let r = 45; r > 24; r -= 4) { disc(ctx, PLAAT_[0], PLAAT_[1], r, r % 8 === 5 ? "#38303e" : "#15101a"); } for (const a of [0.5, 0.5 + Math.PI]) { ctx.beginPath(); ctx.moveTo(PLAAT_[0], PLAAT_[1]); ctx.arc(PLAAT_[0], PLAAT_[1], 46, a, a + 0.5); ctx.closePath(); ctx.fillStyle = alpha(GEEL, 0.35); ctx.fill(); } disc(ctx, PLAAT_[0], PLAAT_[1], 26, GROEN); disc(ctx, PLAAT_[0], PLAAT_[1], 18, INKT);
    naam(ctx, "REQUEST", 214, 484, 12, "#6ff0b0", INKT, 0.75); naam(ctx, "TIME", 317, 484, 12, "#6ff0b0", INKT, -0.8); doos(ctx, 265, 466, 27, 14, 4, INKT, INKT, 1);
    krans(ctx, 265, 566, 34, 16, 6, ROOD, INKT, 3); doos(ctx, 265, 566, 50, 24, 4, INKT, GEEL, 2);
    // Kaartjes van de drie gasten
    kaartje(ctx, 430, 386, GEEL, () => { disc(ctx, 0, 2, 8.5, BRUIN); for (const [x, y] of [[-10, -6], [-4, -12], [4, -12], [10, -6]]) disc(ctx, x, y, 4, BRUIN); }); kaartje(ctx, 394, 446, "#54cc74", () => { for (const x of [-9, 0, 9]) { poly(ctx, [[x - 4, -14], [x + 4, -14], [x - 2, 8]]); vul(ctx, GROEN, INKT, 2); } }); kaartje(ctx, 362, 510, GEEL, () => { for (const s of [-1, 1]) doos(ctx, s * 10, -2, 17, 12, 4, INKT, INKT, 1); lijn(ctx, [[-24, -6], [24, -6]], INKT, 3); });
    doos(ctx, 436, 422, 36, 18, 4, INKT, ROZE, 2); doos(ctx, 366, 326, 40, 20, 4, INKT, CYAAN, 2);
    // Links: extra ball, het eetbord en vijf lampen op een groene strook
    krans(ctx, 166, 488, 27, 14, 4, PAARS, INKT, 3); disc(ctx, 166, 488, 19.5, GEEL); disc(ctx, 166, 488, 16, INKT); doos(ctx, 116, 520, 34, 16, 4, INKT, CYAAN, 2);
    vlak(ctx, [[104, 532], [142, 526], [150, 600], [134, 690], [92, 690]], CYAAN, INKT, 4); for (const [x, y] of [[115, 668], [119, 638], [123, 608], [126, 577], [129, 546]]) krans(ctx, x, y, 16, 14, 3.5, GEEL, INKT, 2.5);
    // De getekende raket boven de meter
    vlak(ctx, [[150, 520], [186, 506], [236, 626], [168, 652]], LILA, INKT, 4); op(ctx, 180, 582, 0.72, -0.28, () => raket(ctx)); krans(ctx, 206, 546, 31, 18, 6, WIT, INKT, 3);
    // De Rock-It meter: schuine ladder met zeven wolken
    const as = (t: number): [number, number] => [205 + 87 * t, 667 + 241 * t], n = [0.94, -0.34], zij = (t: number, d: number): [number, number] => { const [x, y] = as(t); return [x + n[0] * d, y + n[1] * d]; };
    for (const [d0, d1, k] of [[58, 40, INKT], [54, 37, GROEN], [48, 33, ORANJE], [42, 29, ROOD], [36, 25, PAARS]] as const) { poly(ctx, [zij(-0.13, -d0), zij(-0.13, d0), zij(1.06, d1), zij(1.06, -d1)]); ctx.fillStyle = k; ctx.fill(); }
    for (let i = 0; i < 9; i++) lijn(ctx, [zij(-0.08 + i * 0.135, -31 + i * 1.2), zij(-0.08 + i * 0.135, 31 - i * 1.2)], LILA, 13 - i * 0.7, "butt");
    vlak(ctx, [zij(-0.13, -64), zij(-0.13, 64), zij(-0.2, 64), zij(-0.2, -64)], GEEL, INKT, 3.5); naam(ctx, "FUEL", ...as(-0.165), 14, INKT, GEEL, -0.35);
    METER.forEach(([x, y, r], i) => {
      const s = r / 21, b = 58 * (0.55 + s * 0.45), h = 21 * (0.55 + s * 0.45);
      op(ctx, x, y, 1, -0.2, () => { vlak(ctx, [[-r * 0.6, -h / 2], [-r - b, -h / 2 - 2], [-r - b + 7, h / 2 + 2], [-r * 0.6, h / 2]], WIT, INKT, 3); vlak(ctx, [[r * 0.6, -h / 2], [r + b * 0.94, -h / 2 - 2], [r + b * 0.94 - 5, h / 2 + 2], [r * 0.6, h / 2]], i > 5 ? GEEL : WIT, INKT, 3); naam(ctx, `${i + 1}`, -r - b * 0.72, 0.5, 21 * (0.55 + s * 0.45), ROOD, WIT); naam(ctx, "MIL", -r - b * 0.37, 1, 11.5 * (0.6 + s * 0.4), INKT, WIT); naam(ctx, REIS[i], r + b * 0.48, 0.5, 10.5 * (0.6 + s * 0.4), INKT, i > 5 ? GEEL : WIT); });
      wolk(ctx, x, y, r + 1); disc(ctx, x, y, r + 2.5, INKT);
    });
    op(ctx, 306, 950, 1, -0.2, () => { vlak(ctx, [[-62, -24], [0, -14], [62, -24], [62, 24], [0, 14], [-62, 24]], GEEL, INKT, 5); vlak(ctx, [[-55, -16], [0, -8.5], [55, -16], [55, 16], [0, 8.500], [-55, 16]], INKT, INKT, 1); naam(ctx, "ROCK-IT METER", 0, 1, 14, GEEL, INKT); });
    // Bonus: bubbels uit een fles
    for (let i = 0; i < 30; i++) { const t = ruis(i + 5), x = 341 - t * 20 + (ruis(i + 60) - 0.5) * (22 + t * 36), y = 800 - t * 146, r = 3 + ruis(i + 90) * 5.5; disc(ctx, x, y, r + 1.6, INKT); disc(ctx, x, y, r, i % 3 ? "#ffc2dc" : WIT); disc(ctx, x - r * 0.3, y - r * 0.3, r * 0.3, WIT); } [[341, 778, 13], [337, 750, 15], [331, 717, 17], [324, 680, 19.5]].forEach(([x, y, r]) => disc(ctx, x, y, r, INKT));
    op(ctx, 350, 846, 1, 0.06, () => { ctx.beginPath(); ctx.moveTo(-7, -44); ctx.lineTo(7, -44); ctx.lineTo(8, -20); ctx.bezierCurveTo(20, -10, 19, 0, 19, 8); ctx.lineTo(19, 40); ctx.lineTo(-19, 40); ctx.lineTo(-19, 8); ctx.bezierCurveTo(-19, 0, -20, -10, -8, -20); ctx.closePath(); vul(ctx, "#d3264e", INKT, 4); doos(ctx, 0, 18, 34, 28, 2, GEEL, INKT, 2.5); naam(ctx, "POP", 0, 19, 15, ROOD, GEEL); doos(ctx, 0, -43, 18, 7, 2, WIT, INKT, 2.5); });
    // De schijf met vier woorden, en dezelfde vormen naast hun doel
    disc(ctx, SCHIJF[0], SCHIJF[1], 53, INKT); disc(ctx, SCHIJF[0], SCHIJF[1], 50, "#a9d4f0"); ctx.strokeStyle = ROOD; ctx.lineWidth = 6; ctx.beginPath(); for (let a = 0; a < 22; a += 0.15) { const r = 2 + a * 2.05; ctx.lineTo(SCHIJF[0] + Math.cos(a) * r, SCHIJF[1] + Math.sin(a) * r); } ctx.stroke(); for (const [x, y, r] of [[316, 556, 7], [412, 636, 7], [334, 548, 5], [402, 650, 5]] as const) ster(ctx, x, y, r, ORANJE, y);
    for (const [x, y, k] of [[424, 500, ORANJE], [425, 530, GROEN], [423, 558, GEEL], [422, 588, BLAUW]] as const) { if (k === ORANJE) vlak(ctx, [[x, y - 17], [x + 16, y + 12], [x - 16, y + 12]], k, INKT, 2.5); else if (k === GEEL) { disc(ctx, x, y, 15.5, INKT); disc(ctx, x, y, 13.5, k); } else doos(ctx, x, y, 28, 20, 2, k, INKT, 2.5); }
    // De weg naar de Payoff baan: special, tien keer, bumpers en vijf miljoen
    const weg: P = [[372, 762], [388, 720], [470, 576], [496, 520], [530, 540], [512, 616], [446, 732], [420, 770]]; vlak(ctx, weg, PAARS, INKT, 4); disc(ctx, 396, 748, 36, INKT); disc(ctx, 396, 748, 33, ROZE); disc(ctx, 396, 748, 25, "#8c1a4a"); vlak(ctx, [[406, 676], [446, 692], [452, 730], [398, 704]], GROEN, INKT, 3); op(ctx, 455, 652, 1, 0.5, () => doos(ctx, 0, 0, 54, 40, 3, ORANJE, INKT, 3)); naam(ctx, "1 MILLION", 462, 672, 9.5, INKT, ORANJE, 0.3); vlak(ctx, [[482, 632], [502, 590], [492, 584], [522, 546], [528, 590], [516, 590], [500, 640]], ORANJE, INKT, 3);
    // Links en rechts onderin
    disc(ctx, 212, 910, 27, INKT); disc(ctx, 212, 910, 24.5, ROOD); disc(ctx, 212, 910, 18.5, INKT); for (const x of [41, 527]) { disc(ctx, x, 776, 15, INKT); ctx.beginPath(); ctx.roundRect(x - 6, 806, 12, 60, 6); vul(ctx, "#d9a860", INKT, 3); }
    for (const x of [83, 485]) { ctx.beginPath(); ctx.roundRect(x - 6, 806, 12, 60, 6); vul(ctx, "#d9a860", INKT, 3); }
    krans(ctx, 284, 1004, 25, 20, 3, GEEL, INKT, 3); disc(ctx, 284, 1004, 18, INKT);
  },
  borden: [["DOOR PRIZE", 438, 66, 74, 17, GEEL, INKT, 0.44]],
  platen(ctx) {
    ctx.translate(0, -9);
    for (const [k, p] of Object.entries(VORMEN)) {
      poly(ctx, p); ctx.save(); ctx.clip(); const g = ctx.createLinearGradient(0, k === "LINKS" ? 440 : k === "BOVEN" ? 340 : 580, 0, k === "BOVEN" ? 530 : 734); g.addColorStop(0, k === "EILAND" ? WIT : k === "HA" ? "#ffb4d8" : ORANJE); g.addColorStop(1, k === "EILAND" ? "#ffc2dc" : k === "HA" ? "#ffb4d8" : GEEL); ctx.fillStyle = g; ctx.fillRect(0, 150, 600, 600);
      if (k === "LINKS") { vlak(ctx, ZAAG(56, 500, 36), WIT, INKT, 3); naam(ctx, "ZOOM!", 56, 501, 17, ROOD, GEEL, -0.6); naam(ctx, "EAT", 50, 676, 17, INKT, GEEL); naam(ctx, "DRINK", 58, 640, 17, ROOD, GEEL); naam(ctx, "MERRY", 60, 604, 17, INKT, GEEL); }
      if (k === "BOVEN") { vlak(ctx, [[520, 356], [530, 374], [524, 374], [524, 392], [516, 392], [516, 374], [510, 374]], ROZE, WIT, 2.5); naam(ctx, "3 GUESTS", 509, 411, 12, INKT, GEEL); naam(ctx, "START", 511, 426, 12, INKT, GEEL); naam(ctx, "THE PARTY", 514, 440, 9.5, INKT, GEEL); }
      if (k === "ONDER") { krans(ctx, 518, 690, 26, 14, 8, WIT, INKT, 3); ctx.strokeStyle = ROOD; ctx.lineWidth = 3.5; ctx.beginPath(); for (let a = 0; a < 15; a += 0.2) ctx.lineTo(518 + Math.cos(a) * a, 690 + Math.sin(a) * a); ctx.stroke(); ster(ctx, 528, 640, 8, ROOD); }
      if (k === "HA") { vlak(ctx, ZAAG(457, 236, 26), GEEL, INKT, 3); naam(ctx, "HA!", 457, 237, 17, ROOD, WIT, 0.1); }
      if (k === "EILAND") naam(ctx, "PAYOFF", 471, 548, 11, PAARS, WIT, -Math.PI / 2);
      ctx.restore(); poly(ctx, p); ctx.strokeStyle = INKT; ctx.lineWidth = 4.5; ctx.stroke();
    }
  },
  // Gele doppen met een zwarte plaat erop
  dop(ctx, r, aan) { op(ctx, 0, 0, r / 30, 0, () => { disc(ctx, 0, 0, 27, "#b57f00"); disc(ctx, 0, 0, 24.5, aan ? "#fff0a0" : GEEL); for (let i = 0; i < 20; i++) op(ctx, 0, 0, 1, (i / 20) * TAU, () => { ctx.fillStyle = "#d99c00"; ctx.fillRect(-1, -24, 2, 6); }); ster(ctx, 0, 0, 14, aan ? WIT : ROOD); }); },
  stijl: { paal: "glas:#ff8a1a", bumper: "glas:#ffb000", zijkant: "plastic:#2a1660", hoog: 1.15, gloed: "#ffd24a", warm: "#ffe2c0", pijl: "#ffffff30" } as Stijl & { pijl: string },
});
