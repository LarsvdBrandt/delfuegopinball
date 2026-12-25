import { alpha, type Ctx, disc, ei, maakKunst, op, poly, vul } from "../kunst";

type P = [number, number];
const GEEL = "#ffcb2b", ORANJE = "#f2901c", ROOD = "#df2b22", BLAUW = "#2b56c4", LUCHT = "#3f9bdc", TEAL = "#27a39c", INKT = "#121a4d", WIT = "#fff8e8", ZWART = "#15141c", HOUT = "#c98a45";

const lijn = (ctx: Ctx, p: P[], breed: number, kleur: string) => { ctx.lineCap = ctx.lineJoin = "round"; ctx.lineWidth = breed; ctx.strokeStyle = kleur; ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const vlak = (ctx: Ctx, p: P[], kleur: string, dik = 4) => { poly(ctx, p); vul(ctx, kleur, INKT, dik); };
/** Stripboekster: een ster met `n` punten, of een knal als het er veel zijn. */
function ster(ctx: Ctx, x: number, y: number, r: number, kleur: string, { n = 5, binnen = 0.46, hoek = 0, plat = 1, dik = 3 } = {}) {
  poly(ctx, Array.from({ length: n * 2 }, (_, i): P => { const a = hoek - Math.PI / 2 + (i * Math.PI) / n, d = i % 2 ? r * binnen : r; return [x + Math.cos(a) * d, y + Math.sin(a) * d * plat]; }));
  vul(ctx, kleur, INKT, dik);
}
/** Rasterstippen, zoals in een oud stripboek. */
function raster(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, stap: number, r: number, kleur: string) {
  for (let y = y0, j = 0; y < y1; y += stap / 2, j++) for (let x = x0 + (j % 2) * (stap / 2); x < x1; x += stap) disc(ctx, x, y, r, kleur);
}
/** Strook met stippen, onder een rij letters. */
function strook(ctx: Ctx, x: number, y: number, b: number, h: number) {
  ctx.beginPath(); ctx.roundRect(x, y, b, h, 7); vul(ctx, ROOD, INKT, 4);
  ctx.save(); ctx.clip(); raster(ctx, x, y, x + b, y + h, 7, 1.5, GEEL); ctx.restore();
}
/** Grote pijl met een lange staart. De kop staat om 0,0 en wijst omhoog. */
function schotpijl(ctx: Ctx, staart: number) {
  vlak(ctx, [[-9, 10], [9, 10], [13, staart], [0, staart - 9], [-13, staart]], GEEL);
  vlak(ctx, [[0, -40], [35, 22], [-35, 22]], ROOD); vlak(ctx, [[0, -31], [27, 17], [-27, 17]], GEEL, 2);
}
/** Houten muizenval met een beugel, 52 breed. */
function val(ctx: Ctx) {
  ctx.beginPath(); ctx.roundRect(-24, -34, 48, 68, 4); vul(ctx, HOUT, INKT, 3);
  ctx.beginPath(); ctx.roundRect(-18, -28, 36, 30, 4); ctx.strokeStyle = INKT; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = "#e4e8f0"; ctx.lineWidth = 3; ctx.stroke();
  lijn(ctx, [[-20, 2], [20, 2]], 7, INKT); lijn(ctx, [[-20, 2], [20, 2]], 4, "#aab2c4");
}
/** Punt kaas van opzij, twee keer b breed. */
function kaas(ctx: Ctx, b: number, h: number) {
  vlak(ctx, [[-b, h * 0.5], [b * 0.9, -h * 0.5], [b, h * 0.1], [b, h * 0.62], [-b, h * 0.62]], GEEL); vlak(ctx, [[-b, h * 0.5], [b * 0.9, -h * 0.5], [b, h * 0.1]], "#ffe27a", 3);
  for (const [x, y, r] of [[-0.35, 0.47, 0.09], [0.2, 0.42, 0.13], [0.7, 0.36, 0.12]]) disc(ctx, b * x, h * y, b * r, ORANJE);
}

export const kunst = maakKunst({
  naam: "MOUSIN' AROUND",
  palet: { veld: ["#3b2a92", "#2c49b4", "#22348f"], rand: "#b01f1c", streep: [GEEL, ROOD], een: GEEL, twee: ROOD, licht: WIT, inkt: INKT, flipper: "#ffd23a", band: ROOD, bumper: ["#d95c00", GEEL], doel: GEEL, helling: "235,242,250" },
  icons: { vallen: "M3 6h18v12H3zM11 6v12M11 8.5h7v7h-7M5.5 12h3" },
  veld(ctx) {
    // Blauw met een raster en een paar sterren
    ctx.save(); ctx.globalAlpha = 0.22; raster(ctx, 22, 30, 546, 560, 15, 2.4, LUCHT); ctx.restore();
    for (const [x, y, r, a] of [[196, 420, 13, 0.2], [300, 292, 10, 0]]) ster(ctx, x, y, r, GEEL, { hoek: a });
    // De pijl met MILLION, langs de boog
    const boog = (a: number, d = 0): P => { const h = (a * Math.PI) / 180; return [304 + (246 + d) * Math.cos(h), 250 + (189 + d) * Math.sin(h)]; }, band = Array.from({ length: 16 }, (_, i) => 279 + i * 5);
    vlak(ctx, [...band.map((a) => boog(a, 19)), ...[...band].reverse().map((a) => boog(a, -19)), boog(279, -31), boog(271), boog(279, 31)], GEEL);
    // Geblokte vloer in perspectief
    const rij = [884, 902, 925, 954, 990, 1036, 1100], x = (k: number, y: number) => 284 + k * (30 + (y - 884) * 0.2);
    ctx.fillStyle = ZWART; ctx.fillRect(0, 884, 600, 220); ctx.fillStyle = "#f3f0e8";
    for (let j = 0; j < 6; j++) for (let k = -10; k < 10; k++) if ((j + k) % 2) { poly(ctx, [[x(k, rij[j]), rij[j]], [x(k + 1, rij[j]), rij[j]], [x(k + 1, rij[j + 1]), rij[j + 1]], [x(k, rij[j + 1]), rij[j + 1]]]); ctx.fill(); }
    // Links geel, rechts blauw, met een donkerder strook naar de zijkant
    for (const [s, a, b] of [[1, GEEL, ORANJE], [-1, LUCHT, BLAUW]] as const) {
      const q = (p: P[]): P[] => p.map(([u, v]) => [284 + (u - 284) * s, v]);
      vlak(ctx, q([[106, 740], [160, 710], [230, 776], [246, 920], [206, 944], [106, 880]]), a); vlak(ctx, q([[10, 752], [106, 740], [106, 880], [180, 950], [10, 900]]), b);
    }
    // Stripplaatje: het muizengat, met twee ogen in het donker
    ctx.beginPath(); ctx.rect(168, 618, 226, 184); vul(ctx, WIT, INKT, 5); ctx.save(); ctx.beginPath(); ctx.rect(175, 625, 212, 170); ctx.clip();
    ctx.fillStyle = GEEL; ctx.fillRect(168, 606, 226, 200); raster(ctx, 175, 613, 394, 750, 10, 2.5, ORANJE);
    ctx.fillStyle = TEAL; ctx.fillRect(168, 748, 226, 60); lijn(ctx, [[160, 748], [400, 748]], 4, INKT);
    ctx.fillStyle = WIT; ctx.fillRect(168, 724, 226, 22); lijn(ctx, [[160, 723], [400, 723]], 4, INKT);
    ctx.beginPath(); ctx.moveTo(187, 750); ctx.lineTo(187, 692); ctx.arc(222, 692, 35, Math.PI, 0); ctx.lineTo(257, 750); ctx.closePath(); vul(ctx, ZWART, ROOD, 6);
    for (const u of [209, 235]) { ei(ctx, u, 700, 9.5, 12); vul(ctx, WIT); disc(ctx, u + 3, 703, 4.6, ZWART); }
    ctx.restore();
    ster(ctx, 329, 661, 50, WIT, { n: 14, binnen: 0.72 }); disc(ctx, 329, 661, 29, INKT);
    disc(ctx, 362, 738, 21, INKT);
    // De kaas, met CHEESE eromheen
    disc(ctx, 281, 836, 101, INKT); disc(ctx, 281, 836, 96, TEAL); ctx.save(); ctx.beginPath(); ctx.arc(281, 836, 96, 0, 7); ctx.clip(); ctx.globalAlpha = 0.35; raster(ctx, 170, 730, 392, 945, 13, 3, "#8fe0d6"); ctx.restore();
    op(ctx, 281, 832, 1, 0, () => kaas(ctx, 38, 52));
    // Vaantjes met de bonus
    ctx.save(); ctx.font = `800 12px ${getComputedStyle(document.body).fontFamily}`; ctx.fontStretch = "condensed"; ctx.textAlign = "center";
    for (const s of [1, -1]) op(ctx, 284 - 126 * s, 752, 1, 0.12 * s, () => { vlak(ctx, [[-23, 14], [23, 14], [23, 50], [0, 41], [-23, 50]], ROOD, 3); disc(ctx, 0, 0, 20, INKT); ctx.fillStyle = WIT; ctx.fillText("BONUS", 0, 34); });
    ctx.restore();
    // Knal onder het luik, en strepen onder de letters
    ster(ctx, 279, 562, 64, WIT, { n: 13, binnen: 0.72, plat: 0.4 });
    strook(ctx, 116, 560, 36, 156); strook(ctx, 376, 474, 36, 130);
    // Pijlen naar de hellingen, de lus en de steeg
    op(ctx, 152, 443, 1, -0.23, () => schotpijl(ctx, 132)); op(ctx, 374, 440, 0.94, 0.18, () => schotpijl(ctx, 132));
    op(ctx, 108, 488, 0.7, -0.42, () => schotpijl(ctx, 70)); op(ctx, 427, 660, 0.76, 0.4, () => schotpijl(ctx, 78));
    // Een val onder allebei de gaten
    op(ctx, 51, 306, 1, 0, () => val(ctx)); op(ctx, 478, 526, 0.86, 0.36, () => val(ctx));
    // De muizenval tussen de flippers
    vlak(ctx, [[226, 926], [340, 926], [354, 1034], [212, 1034]], HOUT); for (const v of [950, 976, 1004]) lijn(ctx, [[222, v], [344, v + 2]], 2, alpha("#7a4a1e", 0.55));
    ctx.beginPath(); ctx.roundRect(222, 944, 122, 66, 9); ctx.strokeStyle = INKT; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = "#dfe4ee"; ctx.lineWidth = 5; ctx.stroke();
    for (let i = 0; i < 13; i++) { ei(ctx, 235 + i * 8, 945, 3.4, 9, 0.3); vul(ctx, "#aab2c4", INKT, 2); }
    lijn(ctx, [[283, 938], [283, 970]], 8, INKT); lijn(ctx, [[283, 938], [283, 970]], 4, "#dfe4ee"); disc(ctx, 283, 985, 26, INKT); disc(ctx, 283, 985, 23, ROOD);
  },
  platen(ctx) {
    // De rand: rood met sterren
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 600, 250); ctx.ellipse(304, 250, 286, 229, 0, 0, Math.PI * 2); ctx.clip("evenodd");
    ctx.fillStyle = ROOD; ctx.fillRect(0, 0, 600, 250);
    for (const [u, v, r, a] of [[30, 62, 17, 0.2], [78, 30, 12, -0.2], [20, 132, 12, -0.2], [568, 70, 17, -0.2], [522, 30, 12, 0.2], [586, 140, 11, 0.2]]) ster(ctx, u, v, r, GEEL, { hoek: a });
    for (const [b, c] of [[17, INKT], [10, GEEL]] as const) { ctx.strokeStyle = c; ctx.lineWidth = b; ctx.beginPath(); ctx.ellipse(304, 250, 291, 234, 0, Math.PI, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
    // Rode platen links en rechts, en op de driehoeken
    ctx.fillStyle = ROOD; ctx.fillRect(18, 470, 92, 270); ctx.fillStyle = INKT; ctx.fillRect(46, 470, 19, 270); ctx.fillStyle = GEEL; ctx.fillRect(92, 470, 14, 270);
    for (const [u, v, r] of [[78, 560, 9], [78, 618, 11], [78, 676, 9], [34, 540, 8], [34, 600, 8], [34, 660, 8]]) ster(ctx, u, v, r, GEEL, { hoek: 0.2, dik: 2 }); for (let v = 520; v < 720; v += 32) ster(ctx, 55.5, v, 6.5, ROOD, { dik: 0.1 });
    ctx.fillStyle = ROOD; ctx.fillRect(408, 300, 140, 360); vlak(ctx, [[446, 372], [462, 396], [454, 402], [476, 440], [446, 412], [453, 405], [436, 384]], GEEL, 3);
    for (const [u, v, r] of [[438, 470, 12], [434, 516, 8], [522, 600, 11], [500, 612, 7]]) ster(ctx, u, v, r, GEEL, { hoek: -0.2, dik: 2.5 });
    for (const s of [1, -1]) { ctx.save(); ctx.translate(284, -9); ctx.scale(s, 1); ctx.translate(-284, 0); vlak(ctx, [[110, 801], [110, 859], [150, 886]], ROOD, 3); ster(ctx, 121, 846, 9, GEEL, { hoek: 0.3, dik: 2 }); ctx.restore(); }
  },
  dop(ctx, r, aan) {
    // Oranje geslepen kap: twee kringen streepjes
    disc(ctx, 0, 0, r - 7, aan ? "#ef6f00" : "#d95c00");
    const n = 16; ctx.lineCap = "round";
    for (const [d, b] of [[r - 11, 3.4], [r - 17, 2.6]]) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; ctx.strokeStyle = "#ffd97a"; ctx.lineWidth = b; ctx.beginPath(); ctx.moveTo(Math.cos(a) * d, Math.sin(a) * d); ctx.lineTo(Math.cos(a) * (d + 2.4), Math.sin(a) * (d + 2.4)); ctx.stroke(); }
    disc(ctx, 0, 0, r * 0.2, "#ffd97a");
  },
  stijl: { paal: "glas:#ffd02e", bumper: "glas:#ff6a00", zijkant: "plastic:#8f1a18", hoog: 1.2, gloed: "#ff8420", gi: [[273, 200, 0.6], [319, 200, 0.6], [365, 200, 0.6], [470, 330, 0.5, 40], [110, 240, 0.4, 60]] },
});
