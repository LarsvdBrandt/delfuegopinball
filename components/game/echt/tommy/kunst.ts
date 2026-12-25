import { alpha, type Ctx, disc, maakKunst, naam, op, poly, ruis, stralen, vul } from "../kunst";

const INKT = "#121016", BLAUW = "#262f8f", DIEP = "#1a2068", GEEL = "#ffd21f", ROOD = "#d92a22", WIT = "#f6f3ea", ORANJE = "#f08a1c", LILA = "#b7a5e2", LUCHT = "#56bfe0";
type P = readonly [number, number];
const lijn = (ctx: Ctx, p: readonly P[], kleur: string, dik: number) => { ctx.lineCap = "butt"; ctx.lineJoin = "miter"; ctx.strokeStyle = kleur; ctx.lineWidth = dik; poly(ctx, p, false); ctx.stroke(); };
/** Een baan rood met wit, zoals op een vlag. */
const baanlijn = (ctx: Ctx, p: readonly P[], dik: number) => { lijn(ctx, p, WIT, dik); lijn(ctx, p, ROOD, dik * 0.52); };
/** Ster met puntige stralen. */
const zon = (ctx: Ctx, x: number, y: number, r: number, binnen: number, n: number, kleur: string, draai = 0) => { poly(ctx, Array.from({ length: n * 2 }, (_, i) => { const a = draai + (i * Math.PI) / n, q = i % 2 ? binnen : r * (0.86 + 0.14 * ruis(i)); return [x + Math.cos(a) * q, y + Math.sin(a) * q] as P; })); ctx.fillStyle = kleur; ctx.fill(); };

/** Zilveren flipperbal met een glans. */
export function zilver(ctx: Ctx, x: number, y: number, r: number) {
  disc(ctx, x, y, r + 2.5, INKT);
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
  for (const [s, c] of [[0, "#ffffff"], [0.3, "#dfe5ee"], [0.62, "#8e99ab"], [0.85, "#4b5468"], [1, "#a9b4c6"]] as const) g.addColorStop(s, c);
  disc(ctx, x, y, r, "#8e99ab"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}

const FLAG_B = 189, FLAG_H = 155;
/** De scheve vlag: het hart van de kast. */
function vlag(ctx: Ctx) {
  ctx.save(); ctx.transform(184 / FLAG_B, -42 / FLAG_B, 39 / FLAG_H, 150 / FLAG_H, 113, 648);
  ctx.beginPath(); ctx.rect(-6, -6, FLAG_B + 12, FLAG_H + 12); vul(ctx, INKT, GEEL, 3);
  ctx.beginPath(); ctx.rect(0, 0, FLAG_B, FLAG_H); ctx.clip(); ctx.fillStyle = BLAUW; ctx.fillRect(0, 0, FLAG_B, FLAG_H);
  for (const [k, d] of [[WIT, 40], [ROOD, 27]] as const) { lijn(ctx, [[0, 0], [FLAG_B, FLAG_H]], k, d); lijn(ctx, [[FLAG_B, 0], [0, FLAG_H]], k, d); }
  for (const [k, d] of [[WIT, 47], [ROOD, 34]] as const) { lijn(ctx, [[FLAG_B / 2, 0], [FLAG_B / 2, FLAG_H]], k, d); lijn(ctx, [[0, FLAG_H / 2], [FLAG_B, FLAG_H / 2]], k, d); }
  ctx.restore();
}
/** Kaartje van de eilanden, sterk vereenvoudigd. */
function eilanden(ctx: Ctx) {
  const vorm = (p: readonly P[], x: number, y: number, b: number, h: number) => { poly(ctx, p.map(([u, v]) => [x + u * b, y + v * h] as P)); ctx.lineJoin = "round"; vul(ctx, LILA, LUCHT, 5); poly(ctx, p.map(([u, v]) => [x + u * b, y + v * h] as P)); ctx.fillStyle = LILA; ctx.fill(); };
  vorm([[0.35, 0], [0.58, 0.02], [0.46, 0.1], [0.7, 0.13], [0.58, 0.27], [0.5, 0.31], [0.64, 0.4], [0.74, 0.52], [0.84, 0.6], [1, 0.68], [0.92, 0.8], [0.98, 0.86], [0.7, 0.92], [0.5, 0.92], [0.26, 1], [0.46, 0.85], [0.28, 0.82], [0.28, 0.74], [0.44, 0.7], [0.36, 0.6], [0.48, 0.55], [0.42, 0.42], [0.28, 0.42], [0.24, 0.35], [0.3, 0.25], [0.12, 0.2], [0.2, 0.08]], 136, 494, 88, 116);
  vorm([[0.5, 0], [0.85, 0.1], [0.95, 0.32], [0.85, 0.6], [0.8, 0.88], [0.4, 1], [0, 0.9], [0.15, 0.7], [0.05, 0.5], [0.2, 0.4], [0.1, 0.25], [0.4, 0.15]], 98, 536, 44, 56);
}
/** Een scooter vol spiegeltjes. */
function scooter(ctx: Ctx, x: number, y: number, s: number) {
  op(ctx, x, y, s, -0.1, () => {
    ctx.lineCap = ctx.lineJoin = "round";
    for (const w of [-34, 32]) { disc(ctx, w, 16, 12, INKT); disc(ctx, w, 16, 6.5, "#c9ced8"); disc(ctx, w, 16, 2.5, INKT); }
    const rom = () => { ctx.beginPath(); ctx.moveTo(-50, 8); ctx.bezierCurveTo(-52, -14, -30, -20, -12, -16); ctx.lineTo(-6, 4); ctx.lineTo(12, 5); ctx.lineTo(24, -26); ctx.lineTo(31, -24); ctx.bezierCurveTo(30, -8, 34, 0, 44, 6); ctx.lineTo(40, 11); ctx.lineTo(24, 9); ctx.lineTo(16, 14); ctx.lineTo(-20, 15); ctx.bezierCurveTo(-26, 4, -42, 4, -50, 8); ctx.closePath(); };
    rom(); vul(ctx, ROOD, INKT, 4); ctx.beginPath(); ctx.roundRect(-46, -25, 38, 8, 4); vul(ctx, INKT); lijn(ctx, [[-40, 0], [-18, -3]], WIT, 3);
    lijn(ctx, [[20, -29], [36, -31]], INKT, 5); disc(ctx, 34, -22, 5, GEEL);
    for (const [a, b] of [[10, -44], [22, -50], [36, -50], [47, -43]] as P[]) { lijn(ctx, [[27, -29], [a, b]], "#c9ced8", 2); disc(ctx, a, b, 5, INKT); disc(ctx, a, b, 3.6, "#e9eef6"); }
  });
}

export const kunst = maakKunst({
  naam: "TOMMY",
  palet: { veld: [DIEP, BLAUW, INKT], rand: "#15141a", streep: [GEEL, ROOD], een: ORANJE, twee: GEEL, licht: WIT, inkt: INKT, flipper: GEEL, band: ROOD, bumper: ["#6e1626", GEEL], doel: "#fff6d8", helling: "235,242,255" },
  icons: {
    "u-kerst": "M12 3.5 7 10h3l-4.5 6.5h13L14 10h3zM12 16.5V21", "u-kevin": "M12 4.5a7.5 7.5 0 1 0 .01 0M12 9.5a2.5 2.5 0 1 0 .01 0", "u-kamp": "M3 19.5 12 5l9 14.5zM12 12l-4 7.5M12 12l4 7.5", "u-extra": "M12 5v14M5 12h14",
    "u-fiddle": "M9 17.5V6l10-2v11M9 17.5a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0M19 15a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0", "u-smash": "M12 3c4 0 6.5 4 6.5 9S16 21 12 21s-6.5-4-6.5-9S8 3 12 3M12.5 3 10 9l4 3.5-3.5 5", "u-walker": "M12 3v17M3 12.5 12 9l9 3.5M8.5 20l3.5-1.5 3.5 1.5",
    "u-zilver": "M12 4a8 8 0 1 0 .01 0M8.5 11a4 4 0 0 1 3.5-3.5", "u-dokter": "M9.5 4h5v5.5h5.5v5h-5.5v5.5h-5v-5.5H4v-5h5.5z", "u-scoring": "M13.5 3 6 13.5h5l-1 7.5 8-11h-5.5z", "u-acid": "M4.5 18.5h15L21 8l-5 4-4-7-4 7-5-4z", "u-sally": "M12 12 4.5 7v10zM12 12l7.5-5v10z",
    "u-wizard": "M12 3l5.5 14h-11zM3.500 18.5c5 2 12 2 17 0", tijd: "M12 4a8 8 0 1 0 .01 0M12 8v4.5l3 2", "genius-l": "M9 18h6M10 21h4M8 14.5a6 6 0 1 1 8 0V16H8z",
  },
  veld(ctx) {
    // Blauw veld met gele stralen achter de bumpers, en de rood-witte banen langs de zijkant
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 600, 470); ctx.clip(); stralen(ctx, 322, 186, 520, 20, alpha("#3f55c9", 0.42), 0.08); ctx.restore();
    zon(ctx, 322, 184, 150, 104, 26, alpha(GEEL, 0.92)); disc(ctx, 322, 184, 96, ORANJE); disc(ctx, 322, 184, 88, "#b3361f"); disc(ctx, 322, 184, 66, "#8f2318");
    baanlijn(ctx, [[48, 0], [48, 356], [96, 446], [166, 700]], 30); baanlijn(ctx, [[534, 0], [534, 268], [492, 500], [404, 720]], 30);
    // De bundel van een schijnwerper, met de eilanden en de scooter
    poly(ctx, [[84, 506], [372, 492], [372, 540], [84, 520]]); ctx.fillStyle = alpha(GEEL, 0.9); ctx.fill();
    eilanden(ctx);
    // Het zwarte deel, met vonken
    poly(ctx, [[0, 668], [106, 634], [302, 590], [398, 604], [600, 690], [600, 1100], [0, 1100]]); ctx.fillStyle = INKT; ctx.fill();
    lijn(ctx, [[0, 668], [106, 634], [302, 590], [398, 604], [600, 690]], GEEL, 4);
    ctx.save(); ctx.beginPath(); ctx.rect(330, 612, 200, 240); ctx.clip();
    for (let i = 0; i < 44; i++) { const a = ruis(i) * 6.28, r = 54 + ruis(i + 90) * 92, l = 5 + ruis(i + 40) * 9; lijn(ctx, [[418 + Math.cos(a) * r, 704 + Math.sin(a) * r], [418 + Math.cos(a) * (r + l), 704 + Math.sin(a) * (r + l)]], GEEL, 2.4); }
    ctx.restore();
    zon(ctx, 418, 704, 66, 42, 18, GEEL); zilver(ctx, 418, 704, 33); zon(ctx, 407, 690, 11, 2.4, 4, "#ffffff");
    zon(ctx, 224, 702, 158, 112, 34, GEEL, 0.05); vlag(ctx);
    // Onderin de grote zon met Shoot Again
    disc(ctx, 337, 908, 116, INKT); disc(ctx, 337, 908, 110, GEEL); zon(ctx, 336, 886, 62, 42, 18, INKT); zon(ctx, 336, 886, 56, 40, 18, ROOD); disc(ctx, 336, 886, 36, ORANJE); disc(ctx, 336, 886, 27, "#7a1712");
    for (const s of [1, -1]) { ctx.save(); ctx.translate(284, 0); ctx.scale(s, 1); ctx.translate(-284, 0); poly(ctx, [[60, 748], [106, 748], [106, 910], [60, 880]]); ctx.fillStyle = "#2a2f86"; ctx.fill(); ctx.clip(); for (const [x, b, c] of [[64, 5, WIT], [70, 5, ROOD], [91, 5, ROOD], [97, 5, WIT]] as const) { ctx.fillStyle = c; ctx.fillRect(x, 740, b, 180); } ctx.restore(); }
    scooter(ctx, 272, 492, 0.72);
    for (const [t, x, y, m, c] of [["MORE TIME", 306, 562, 11, WIT], ["JACKPOT", 168, 479, 11, WIT], ["SKILL", 440, 136, 12, WIT]] as const) naam(ctx, t, x, y, m, c, INKT);
  },
  dop(ctx, r) { zon(ctx, 0, 0, r * 0.52, r * 0.36, 12, GEEL); zilver(ctx, 0, 0, r * 0.3); },
  stijl: { paal: "glas:#ffd23a", bumper: "glas:#c0243a", zijkant: "plastic:#141318", rubber: "ZwartRubber", hoog: 1.3, gloed: "#ffb060", warm: "#fff0d0" },
});

// Buitenbanen in geel met rode vlammen, net als op de echte kast
const veld = kunst.art.field;
kunst.art.field = (ctx, logo) => {
  veld(ctx, logo);
  for (const s of [1, -1]) {
    ctx.save(); ctx.translate(284, 0); ctx.scale(s, 1); ctx.translate(-284, 0);
    poly(ctx, [[22, 752], [60, 772], [60, 880], [186, 962], [186, 992], [22, 992]]); vul(ctx, GEEL, INKT, 3); poly(ctx, [[23, 754], [58, 773], [58, 881], [184, 963], [184, 992], [23, 992]]); ctx.clip();
    ctx.fillStyle = ROOD; ctx.fillRect(22, 740, 6, 260); lijn(ctx, [[57, 760], [57, 882], [200, 975]], ROOD, 7);
    for (let i = 0; i < 9; i++) { const x = 24 + i * 19, h = 20 + (i % 3) * 9; ctx.fillStyle = i % 2 ? ORANJE : ROOD; ctx.beginPath(); ctx.moveTo(x, 996); ctx.bezierCurveTo(x - 4, 996 - h * 0.6, x + 12, 996 - h * 0.6, x + 8, 996 - h); ctx.bezierCurveTo(x + 24, 996 - h * 0.7, x + 24, 996 - h * 0.3, x + 20, 996); ctx.fill(); }
    ctx.restore();
    naam(ctx, s > 0 ? "PINBALL" : "WIZARD", 284 - s * 176, 938, 21, INKT, GEEL, s * 0.577);
  }
};

// De echte kast heeft op de plaat onderin twee gele driehoeken met vlammen
const plaat = kunst.art.apron!;
kunst.art.apron = (ctx, logo) => {
  plaat(ctx, logo);
  for (const s of [1, -1]) {
    ctx.save(); ctx.translate(284, 0); ctx.scale(s, 1); ctx.translate(-284, 0);
    poly(ctx, [[29, 1024], [56, 1026], [152, 1062], [29, 1062]]); vul(ctx, GEEL, ROOD, 3);
    ctx.fillStyle = ORANJE; for (let i = 0; i < 7; i++) { const x = 34 + i * 16; ctx.beginPath(); ctx.moveTo(x, 1061); ctx.quadraticCurveTo(x + 2, 1050, x + 8, 1048 - (i % 2) * 4 + i); ctx.quadraticCurveTo(x + 9, 1056, x + 15, 1061); ctx.fill(); }
    ctx.restore();
  }
};
