import { alpha, type Ctx, disc, ei, maakKunst, naam, op, poly, vul } from "../kunst";
import { HUT, LINKS, RECHTS } from "./indeling";

const INKT = "#10152e", ZAND = "#f0c766", ZON = "#ffcf2e", ROOD = "#e8321f", WIT = "#fff6dd", BLAD = "#35a83f", DONKER = "#167038", ZEE = "#46b4ee", DIEP = "#1f7fc4", HOUT = "#a8642c", LAVA = "#ff7a1f", PAARS = "#35348c", ORANJE = "#f6921e", STRO = "#d6a02c";

/** Groot palmblad, voet op 0,0 en ongeveer 100 lang, met inkepingen. */
function blad(ctx: Ctx, kleur: string, lang = 100) {
  const n = 6, rand: [number, number][] = [[0, 0]];
  for (const s of [-1, 1]) for (let k = 0; k <= n; k++) { const i = s < 0 ? k : n - k, t = i / n, b = Math.sin(Math.PI * (0.12 + t * 0.86)) * 24; rand.push([lang * (0.12 + t * 0.86), s * b]); if (k < n) rand.push([lang * (0.12 + ((i + (s < 0 ? 0.75 : -0.35)) / n) * 0.86), s * b * 0.5]); }
  poly(ctx, rand); vul(ctx, kleur, INKT, 3.5);
  ctx.strokeStyle = alpha("#e6ff9a", 0.6); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(lang * 0.88, 0); ctx.stroke();
}
const bos = (ctx: Ctx, x: number, y: number, maat: number, hoeken: number[]) => hoeken.forEach((h, i) => op(ctx, x, y, maat, h, () => blad(ctx, i % 2 ? BLAD : DONKER, 112)));
export { blad, BLAD, DONKER, INKT, palm, touw, WIT, ZON };
/** Palm met een kromme stam, voet op 0,0, ongeveer 90 hoog. */
function palm(ctx: Ctx, stam = HOUT) {
  ctx.lineCap = "round";
  for (const [b, c] of [[13, INKT], [7, stam]] as const) { ctx.strokeStyle = c; ctx.lineWidth = b; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-4, -44, 14, -76); ctx.stroke(); }
  for (const [h, k] of [[-2.9, DONKER], [0.25, DONKER], [-2.2, BLAD], [-0.4, BLAD], [-1.3, BLAD]] as const) op(ctx, 14, -78, 0.46, h, () => blad(ctx, k, 108));
  disc(ctx, 9, -70, 6, INKT); disc(ctx, 9, -70, 4, HOUT); disc(ctx, 20, -70, 6, INKT); disc(ctx, 20, -70, 4, HOUT);
}
function schildpad(ctx: Ctx) {
  for (const [x, y, h] of [[-30, 20, 0.7], [30, 20, -0.7], [-32, -18, -0.7], [32, -18, 0.7]]) { ei(ctx, x, y, 17, 9, h); vul(ctx, "#8fcf6a", INKT, 4); }
  ei(ctx, 0, -42, 12, 14); vul(ctx, "#8fcf6a", INKT, 4); disc(ctx, -5, -46, 2.2, INKT); disc(ctx, 5, -46, 2.2, INKT);
  ei(ctx, 0, 0, 32, 36); vul(ctx, "#3f9a52", INKT, 5);
  ctx.strokeStyle = alpha(INKT, 0.7); ctx.lineWidth = 3.5; poly(ctx, [[0, -18], [16, -8], [16, 10], [0, 20], [-16, 10], [-16, -8]]); ctx.fillStyle = "#6cbf5c"; ctx.fill(); ctx.stroke();
  for (const [x, y, a, b] of [[0, -18, 0, -34], [16, -8, 28, -15], [16, 10, 28, 17], [0, 20, 0, 35], [-16, 10, -28, 17], [-16, -8, -28, -15]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(a, b); ctx.stroke(); }
}
function touw(ctx: Ctx) {
  for (const [y, r] of [[12, 38], [0, 34], [-12, 30]] as const) { ei(ctx, 0, y, r, r * 0.5); ctx.lineWidth = 17; ctx.strokeStyle = INKT; ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = "#dfb56a"; ctx.stroke(); ctx.setLineDash([3, 7]); ctx.lineWidth = 10; ctx.strokeStyle = alpha("#a8762f", 0.8); ctx.stroke(); ctx.setLineDash([]); }
}
function boot(ctx: Ctx) {
  ctx.beginPath(); ctx.moveTo(-46, -4); ctx.quadraticCurveTo(-36, 24, -20, 24); ctx.lineTo(24, 24); ctx.quadraticCurveTo(42, 20, 48, -8); ctx.closePath(); vul(ctx, WIT, INKT, 5);
  ctx.fillStyle = ROOD; ctx.beginPath(); ctx.moveTo(-42, 5); ctx.lineTo(45, 3); ctx.lineTo(41, 12); ctx.lineTo(-38, 13); ctx.fill();
  poly(ctx, [[-22, -5], [-22, -26], [10, -26], [16, -5]]); vul(ctx, "#cfeef0", INKT, 5); ctx.beginPath(); ctx.moveTo(-6, -26); ctx.lineTo(-6, -5); ctx.stroke();
}
const golf = (ctx: Ctx, x: number, y: number, b: number, k = 0.6) => { ctx.strokeStyle = alpha("#d9fbf6", k); ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + b / 4, y - 9, x + b / 2, y); ctx.quadraticCurveTo(x + (3 * b) / 4, y + 9, x + b, y); ctx.stroke(); };

/** Dik gedraaid touw langs een lijn. */
function koord(ctx: Ctx, p: readonly (readonly [number, number])[], dik = 9) {
  const lijn = () => { ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (const [x, y] of p.slice(1)) ctx.lineTo(x, y); };
  ctx.lineCap = "round"; ctx.lineJoin = "round"; lijn(); ctx.strokeStyle = INKT; ctx.lineWidth = dik + 5; ctx.stroke(); lijn(); ctx.strokeStyle = "#f4ead2"; ctx.lineWidth = dik; ctx.stroke();
  ctx.lineCap = "butt"; ctx.setLineDash([2.5, 6]); lijn(); ctx.strokeStyle = alpha("#8a7650", 0.85); ctx.lineWidth = dik; ctx.stroke(); ctx.setLineDash([]);
}
/** Zachte vorm door punten heen. */
function zacht(ctx: Ctx, p: readonly (readonly [number, number])[], k = 0.5) {
  const n = p.length, m = (a: readonly [number, number], b: readonly [number, number], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] as const;
  ctx.beginPath(); const s = m(p[n - 1], p[0], 1 - k / 2); ctx.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const q = m(p[i], p[(i + 1) % n], k / 2), r = m(p[i], p[(i + 1) % n], 1 - k / 2); ctx.quadraticCurveTo(p[i][0], p[i][1], q[0], q[1]); ctx.lineTo(r[0], r[1]); }
  ctx.closePath();
}
const wolk = (ctx: Ctx, l: readonly (readonly [number, number, number])[], kleur: string) => { for (const [x, y, r] of l) disc(ctx, x, y, r + 3.5, INKT); for (const [x, y, r] of l) disc(ctx, x, y, r, kleur); };

/** Perkament met het recept: zeven ingrediënten, en dan de vulkaan. */
function recept(ctx: Ctx) {
  const vorm = () => { ctx.beginPath(); ctx.moveTo(226, 622); ctx.bezierCurveTo(244, 606, 262, 628, 288, 620); ctx.bezierCurveTo(318, 612, 344, 600, 372, 618); ctx.bezierCurveTo(384, 628, 372, 660, 376, 690); ctx.bezierCurveTo(380, 726, 392, 756, 384, 778); ctx.bezierCurveTo(350, 792, 312, 776, 284, 786); ctx.bezierCurveTo(256, 796, 232, 780, 212, 784); ctx.bezierCurveTo(222, 748, 216, 716, 222, 690); ctx.bezierCurveTo(228, 664, 210, 640, 226, 622); ctx.closePath(); };
  ctx.save(); ctx.translate(5, 7); vorm(); ctx.fillStyle = alpha(INKT, 0.35); ctx.fill(); ctx.restore();
  const g = ctx.createLinearGradient(0, 606, 0, 790); g.addColorStop(0, "#d9a531"); g.addColorStop(0.55, "#edc55e"); g.addColorStop(1, "#fbe6a4"); vorm(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INKT; ctx.lineWidth = 4.5; ctx.lineJoin = "round"; ctx.stroke();
  for (const [x, y, s] of [[226, 622, 1], [372, 618, -1]] as const) { ctx.beginPath(); ctx.moveTo(x - 6 * s, y + 8); ctx.quadraticCurveTo(x + 12 * s, y - 20, x + 26 * s, y - 4); ctx.quadraticCurveTo(x + 14 * s, y + 2, x + 13 * s, y + 13); ctx.quadraticCurveTo(x + 2 * s, y + 2, x - 6 * s, y + 8); vul(ctx, WIT, INKT, 3.5); }
  ctx.strokeStyle = "#6b4413"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
  const plus = (x: number, y: number) => { ctx.beginPath(); ctx.moveTo(x - 4.5, y); ctx.lineTo(x + 4.5, y); ctx.moveTo(x, y - 4.5); ctx.lineTo(x, y + 4.5); ctx.stroke(); };
  plus(275.5, 656); plus(322, 669); plus(275.5, 696); plus(270, 739);
  ctx.beginPath(); ctx.moveTo(312, 746); ctx.lineTo(323, 746); ctx.moveTo(312, 753); ctx.lineTo(323, 753); ctx.stroke();
  // Het antwoord: de vulkaan
  op(ctx, 349, 758, 0.94, 0, () => { ctx.fillStyle = alpha("#7a4a9a", 0.55); for (const [x, y, r] of [[2, -27, 6], [8, -35, 8], [-2, -40, 6.5]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.beginPath(); ctx.moveTo(-24, 12); ctx.quadraticCurveTo(-9, 2, -7, -20); ctx.lineTo(7, -20); ctx.quadraticCurveTo(9, 2, 24, 12); ctx.closePath(); vul(ctx, "#8a4a3a", INKT, 3.5); ctx.strokeStyle = LAVA; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(7, -8, 0, 1); ctx.stroke(); ei(ctx, 0, -20, 7.5, 2.8); vul(ctx, LAVA, INKT, 2.5); });
}
function kist(ctx: Ctx) {
  ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(-34, -14); ctx.lineTo(-28, -34); ctx.lineTo(28, -34); ctx.lineTo(34, -14); ctx.closePath(); vul(ctx, HOUT, INKT, 4.5); for (const x of [-17, 17]) { poly(ctx, [[x - 3, -34], [x + 3, -34], [x * 1.18 + 3, -14], [x * 1.18 - 3, -14]]); ctx.fillStyle = ZON; ctx.fill(); }
  poly(ctx, [[-31, -14], [31, -14], [28, 12], [-28, 12]]); vul(ctx, "#ffb21e", INKT, 4.5);
  ctx.fillStyle = "#ffe58a"; for (const [x, y] of [[-24, 6], [-24, -7], [24, 6], [24, -7], [-14, 9], [14, 9]]) disc(ctx, x, y, 3.2, "#fff0a8");
  poly(ctx, [[-31, 12], [31, 12], [28, 36], [-28, 36]]); vul(ctx, "#8f4f1f", INKT, 4.5); for (const x of [-20, 20]) { ctx.fillStyle = ZON; ctx.fillRect(x - 3, 14, 6, 20); } ctx.fillStyle = ZON; ctx.fillRect(-28, 11, 56, 4.5); disc(ctx, 0, 23, 6.5, INKT); disc(ctx, 0, 23, 4.5, ZON); disc(ctx, 0, 23, 1.8, INKT);
}
function stuurwiel(ctx: Ctx, r: number) {
  ctx.lineCap = "round"; for (const [b, c] of [[8, INKT], [4, "#c98a3c"]] as const) { ctx.strokeStyle = c; ctx.lineWidth = b; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 11, Math.sin(a) * 11); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); } }
  for (const [b, c] of [[9.5, INKT], [5.5, "#c98a3c"]] as const) { ctx.strokeStyle = c; ctx.lineWidth = b; ctx.beginPath(); ctx.arc(0, 0, r - 7, 0, 7); ctx.stroke(); }
}
const spiegel = (ctx: Ctx, teken: (s: number) => void) => { for (const s of [1, -1]) { ctx.save(); ctx.translate(284, 0); ctx.scale(s, 1); ctx.translate(-284, 0); teken(s); ctx.restore(); } };

export const kunst = maakKunst({
  naam: "GILLIGAN'S ISLAND",
  palet: { veld: [PAARS, ZEE, ORANJE], rand: "#1a2358", streep: [ZON, ORANJE], een: "#ff9a24", twee: "#2f9a45", licht: WIT, inkt: INKT, flipper: "#ffe21f", band: "#c8203a", bumper: ["#d3130b", "#8f0a06"], doel: "#fff3cf", helling: "205,235,255" },
  icons: {
    "spul-ananas": "M12 9.500c4 0 5 3 5 5.500 0 3.500-2 6.500-5 6.500s-5-3-5-6.500c0-2.500 1-5.500 5-5.500ZM12 9.500V3M12 8 7.500 4M12 8l4.500-4M8.500 13l6.500 6M15.500 13 9 19", "spul-schelp": "M12 20.500 4 11c0-4 4-7 8-7s8 3 8 7ZM12 20V4M12 20 8 5M12 20l4-15", "spul-touw": "M5 8c0-2.200 3-4 7-4s7 1.800 7 4-3 4-7 4-7-1.800-7-4ZM5 8v8c0 2.200 3 4 7 4s7-1.800 7-4V8M5 12c0 2.200 3 4 7 4s7-1.800 7-4",
    "spul-ei": "M9 5c3 0 5 5 5 8.500a5 5 0 0 1-10 0C4 10 6 5 9 5ZM16 8.500c2.500 1 4.500 4 4.500 6.500a4.500 4.500 0 0 1-5 4.500", "spul-kop": "M6 5c4-2 8-2 12 0 1.500 7-1 15-6 16-5-1-7.500-9-6-16ZM8.500 10h2M13.500 10h2M9.500 15.500h5", "spul-banaan": "M5 3.500c0 9 5 15 15 15.500-1 2-4 3-7 2.500C7 20.500 2.500 12 5 3.500Z", "spul-kokos": "M12 4a8 8 0 1 0 .1 0M9.500 9.500v.2M14.500 9.500v.2M12 13v.2",
    "top-1": "M12 20V5M6 11l6-6 6 6", "duw-3": "M4 11h16v9H4ZM12 11v9M3 7h18v4H3ZM12 7C6 7 7 1.500 12 6c5-4.500 6 1 0 1", "lamp-banaan": "M5 3.500c0 9 5 15 15 15.500-1 2-4 3-7 2.500C7 20.500 2.500 12 5 3.500Z", "ei-1": "M12 4c3.500 0 6 5.500 6 9.500a6 6 0 0 1-12 0C6 9.500 8.500 4 12 4Z", "ei-2": "M12 4c3.500 0 6 5.500 6 9.500a6 6 0 0 1-12 0C6 9.500 8.500 4 12 4Z", "ei-3": "M12 4c3.500 0 6 5.500 6 9.500a6 6 0 0 1-12 0C6 9.500 8.500 4 12 4Z", "duw-5": "M12 4a8 8 0 1 0 .1 0M12 8.500v7M8.500 12h7",
  },
  veld(ctx) {
    // Het water van de lagune
    const w = ctx.createLinearGradient(0, 280, 0, 800); w.addColorStop(0, "#5cc4f6"); w.addColorStop(1, "#2f9fe4"); ctx.fillStyle = w; ctx.fillRect(0, 0, 600, 1100);
    // Rechtsboven paars rond het gat en de bumpers, met het water van de rechter baan eronderlangs
    zacht(ctx, [[290, -20], [620, -20], [620, 330], [540, 300], [500, 236], [440, 214], [380, 206], [330, 196], [300, 120]]); vul(ctx, PAARS, INKT, 5);
    for (const [x, y] of [[437, 128]]) { disc(ctx, x, y, 44, INKT); disc(ctx, x, y, 40, ORANJE); disc(ctx, x, y, 29, INKT); disc(ctx, x, y, 26, ZAND); }
    ctx.strokeStyle = alpha(ZON, 0.9); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(437, 128, 68, -2.75, -0.4); ctx.stroke();
    bos(ctx, 306, 150, 0.62, [-0.5, 0.95, 0.2]);
    for (const [x, y] of [[492, 195], [500, 292], [390, 248]]) { disc(ctx, x, y, 40, INKT); disc(ctx, x, y, 36, "#ffb21e"); }
    for (const [x, y, b] of [[330, 262, 30], [440, 262, 30], [500, 372, 26], [505, 452, 28]]) golf(ctx, x, y, b, 0.8);
    // Links: het bos, en het pad van stro waar de eieren liggen
    ctx.fillStyle = "#12522f"; poly(ctx, [[0, 0], [304, 0], [304, 95], [312, 180], [315, 262], [282, 290], [272, 440], [262, 457], [0, 457]]); ctx.fill();
    const pad = [[70, 250], [110, 262], [135, 336], [150, 392], [168, 446], [206, 470], [214, 500], [186, 516], [150, 522], [128, 516], [110, 450], [84, 335]] as const;
    zacht(ctx, pad, 0.4); vul(ctx, STRO, INKT, 4.5); for (const [x, y] of [[148, 496], [133, 454], [118, 412]]) { disc(ctx, x, y, 17, alpha("#8a5a14", 0.75)); ctx.strokeStyle = "#f3cf6a"; ctx.lineWidth = 2.5; for (const [a, b] of [[0.2, 1.6], [2.2, 3.6], [4.2, 5.6]]) { ctx.beginPath(); ctx.arc(x, y, 14.5, a, b); ctx.stroke(); } }
    bos(ctx, 6, 300, 1, [-0.7, 0.8, 0.1]);
    // De geul met zes letters
    poly(ctx, [[284, 322], [274, 440], [264, 470], [366, 470], [351, 424], [344, 322]]); ctx.fillStyle = "#6fd0fb"; ctx.fill(); ctx.strokeStyle = alpha("#ffffff", 0.75); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(292, 330); ctx.lineTo(284, 444); ctx.moveTo(334, 330); ctx.lineTo(341, 444); ctx.stroke();
    // Groene oevers onder de platen
    for (const v of [LINKS, RECHTS, HUT]) { zacht(ctx, v, 0.3); ctx.strokeStyle = "#8ee04a"; ctx.lineWidth = 20; ctx.lineJoin = "round"; ctx.stroke(); ctx.fillStyle = "#1c7a3c"; ctx.fill(); }

    // Onder: oranje avondlucht, met paars rond de driehoeken
    ctx.beginPath(); ctx.moveTo(0, 706); ctx.lineTo(40, 712); ctx.lineTo(120, 776); ctx.quadraticCurveTo(284, 800, 448, 776); ctx.lineTo(528, 740); ctx.lineTo(600, 730); ctx.lineTo(600, 1100); ctx.lineTo(0, 1100); ctx.closePath(); const o = ctx.createLinearGradient(0, 720, 0, 960); o.addColorStop(0, "#f07f16"); o.addColorStop(1, "#ffb13b"); ctx.fillStyle = o; ctx.fill();
    spiegel(ctx, (s) => { zacht(ctx, s > 0 ? [[68, 700], [120, 650], [176, 880], [168, 916], [112, 884], [62, 858]] : [[68, 762], [98, 716], [130, 740], [176, 880], [168, 916], [112, 884], [62, 858]], 0.35); vul(ctx, WIT, INKT, 9); ctx.lineWidth = 6; ctx.strokeStyle = WIT; ctx.stroke(); ctx.fillStyle = PAARS; ctx.fill(); });
    // Wolken, het donkere eiland en de zee onderaan
    ctx.save(); ctx.beginPath(); ctx.rect(150, 780, 270, 330); ctx.clip();
    wolk(ctx, [[176, 930, 17], [200, 920, 20], [226, 930, 15]], "#d9d6e4"); wolk(ctx, [[392, 930, 17], [368, 920, 20], [342, 930, 15]], "#d9d6e4");
    ctx.fillStyle = "#ff9f2e"; ctx.fillRect(150, 940, 270, 16); ctx.restore();
    ctx.fillStyle = DIEP; ctx.beginPath(); ctx.moveTo(0, 952); ctx.lineTo(600, 952); ctx.lineTo(600, 1100); ctx.lineTo(0, 1100); ctx.fill();
    ctx.beginPath(); ctx.moveTo(186, 958); ctx.quadraticCurveTo(240, 930, 284, 902); ctx.quadraticCurveTo(328, 930, 382, 958); ctx.closePath(); ctx.fillStyle = "#1d2140"; ctx.fill();
    for (const [x, y, m] of [[214, 953, 0.24], [234, 943, 0.3], [334, 943, -0.3], [354, 953, -0.24]]) op(ctx, x, y, m, 0, () => { ctx.strokeStyle = "#1d2140"; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-4, -44, 14, -76); ctx.stroke(); for (const h of [-2.9, 0.25, -2.2, -0.4]) { ctx.save(); ctx.translate(14, -78); ctx.rotate(h); ei(ctx, 24, 0, 27, 8); ctx.fillStyle = "#1d2140"; ctx.fill(); ctx.restore(); } });
    for (const [x, y, b] of [[222, 972, 26], [322, 972, 26], [206, 996, 24], [338, 996, 24], [250, 1012, 22], [300, 1012, 22]]) golf(ctx, x, y, b, 0.75);

    // Rook van de vulkaan onder de helling, en het lint naar de ketel
    wolk(ctx, [[232, 478, 15], [246, 494, 18], [224, 506, 19], [254, 524, 22], [216, 536, 21], [232, 556, 30], [272, 552, 21], [212, 576, 21], [246, 592, 28], [284, 584, 22], [224, 606, 20]], "#c9ccd8"); disc(ctx, 240, 556, 25, "#ffb21e");
    poly(ctx, [[372, 426], [388, 462], [374, 466], [352, 530], [340, 616], [326, 584], [306, 612], [318, 524], [342, 454], [330, 449]]); ctx.lineJoin = "round"; vul(ctx, LAVA, INKT, 5);
    // Ananassen met een kroon, kokosnoten en een banaan bij hun doelen
    for (const [x, y, h] of [[164, 566, 0.08], [158, 597, 0.12], [151, 628, 0.2]]) op(ctx, x, y, 1, h, () => { for (const a of [-0.55, 0, 0.55]) { ctx.save(); ctx.translate(14, 0); ctx.rotate(a); poly(ctx, [[0, -5], [19, 0], [0, 5]]); vul(ctx, BLAD, INKT, 3); ctx.restore(); } ei(ctx, 0, 0, 18, 14.5); vul(ctx, "#e0a320", INKT, 3.5); });
    for (const [x, y] of [[385, 490], [399, 520], [413, 550]]) { disc(ctx, x, y, 17, INKT); disc(ctx, x, y, 14.5, HOUT); }
    disc(ctx, 191, 490, 17, INKT); disc(ctx, 191, 490, 14.5, "#7cc242");
    // Touwen langs het perkament, en een lasso bij de rechter baan
    koord(ctx, [[196, 512], [214, 600], [222, 640]], 6); koord(ctx, [[424, 574], [388, 650]], 6);
    ctx.save(); ctx.translate(450, 636); ctx.rotate(0.25); for (const [b, c] of [[13, INKT], [8, "#f4ead2"]] as const) { ctx.strokeStyle = c; ctx.lineWidth = b; ei(ctx, 0, 18, 22, 15); ctx.stroke(); ei(ctx, 2, -20, 24, 28); ctx.stroke(); } ctx.setLineDash([2.5, 6]); ctx.strokeStyle = alpha("#8a7650", 0.85); ctx.lineWidth = 8; ei(ctx, 0, 18, 22, 15); ctx.stroke(); ei(ctx, 2, -20, 24, 28); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    op(ctx, 172, 716, 0.72, -0.3, () => schildpad(ctx)); op(ctx, 424, 742, 0.72, 0.05, () => boot(ctx)); golf(ctx, 398, 768, 52, 0.9); golf(ctx, 142, 668, 30, 0.8); golf(ctx, 402, 690, 28, 0.8);
    recept(ctx);

    // Palmbladeren achter de vijf groene lampen, de schatkist en het stuurwiel
    for (const [h, k, l] of [[-2.95, DONKER, 106], [-0.19, DONKER, 106], [-2.62, BLAD, 116], [-0.52, BLAD, 116], [-2.25, DONKER, 122], [-0.89, DONKER, 122], [-1.9, BLAD, 126], [-1.24, BLAD, 126], [-1.57, DONKER, 124]] as const) op(ctx, 284, 900, 1, h, () => blad(ctx, k, l));
    op(ctx, 284, 925, 0.98, 0, () => kist(ctx)); op(ctx, 284, 989, 1, 0, () => stuurwiel(ctx, 25));
    // Wat de duwer waard is, en de reddingsboei rechts
    zacht(ctx, [[28, 726], [58, 722], [56, 850], [27, 850]], 0.5); vul(ctx, INKT, ZON, 3);
    disc(ctx, 527, 792, 19, INKT); disc(ctx, 527, 792, 16.5, WIT); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(527, 792, 14, i * 1.571 - 0.35, i * 1.571 + 0.35); ctx.strokeStyle = ROOD; ctx.lineWidth = 5; ctx.stroke(); }
  },
  dop(ctx, r, aan) { disc(ctx, 0, 0, r * 0.36, aan ? "#ffb08a" : "#f0483a"); },
  stijl: { paal: "glas:#ffd23a", bumper: "glas:#d8100a", zijkant: "plastic:#1b2357", hoog: 1.25, gloed: "#ff4a2a" },
});
