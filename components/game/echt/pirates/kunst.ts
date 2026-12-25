import { alpha, type Ctx, disc, ei, maakKunst, mix, naam, op, poly, ruis, vul } from "../kunst";
import { schipBeeld } from "./schip";
import { KOMPAS } from "./indeling";

const INKT = "#1d0f08", PERK = "#f0b93a", GOUD = "#ffd66b", ROOD = "#a11a14", WIT = "#fff3d6", BLAUW = "#0f3a86", HOUT = "#8a5a2c";
type P = [number, number];

/** De kaart van perkament: van links boven met de klok mee, met happen uit de rand. */
const KAART: P[] = [[98, 556], [150, 548], [214, 554], [284, 546], [352, 554], [420, 548], [474, 558], [482, 604], [470, 656], [482, 712], [472, 760], [486, 812], [480, 1010], [88, 1010], [82, 812], [96, 762], [86, 706], [100, 652], [88, 602]];
const rand = (ctx: Ctx, p: P[]) => { // rafelig, maar elke keer hetzelfde
  ctx.beginPath();
  p.forEach(([x, y], i) => { const [a, b] = p[(i + 1) % p.length], n = Math.max(2, Math.round(Math.hypot(a - x, b - y) / 11)); for (let j = 0; j < n; j++) { const t = j / n, d = (ruis(i * 31 + j) - 0.5) * 7, px = x + (a - x) * t + d, py = y + (b - y) * t + (ruis(i * 17 + j + 9) - 0.5) * 7; if (i + j) ctx.lineTo(px, py); else ctx.moveTo(px, py); } });
  ctx.closePath();
};
/** Doodskop met gekruiste botten, ongeveer 60 hoog. */
export function doodskop(ctx: Ctx, bot = WIT, lijn = INKT) {
  ctx.lineCap = "round";
  for (const [b, c] of [[12, lijn], [7, bot]] as const) for (const s of [-1, 1]) { ctx.strokeStyle = c; ctx.lineWidth = b; ctx.beginPath(); ctx.moveTo(-27 * s, 2); ctx.lineTo(27 * s, 30); ctx.stroke(); for (const [x, y] of [[-29, -2], [-31, 5], [29, 27], [27, 34]]) disc(ctx, x * s, y, b * 0.55, c); }
  ctx.beginPath(); ctx.moveTo(-19, 2); ctx.bezierCurveTo(-26, -34, 26, -34, 19, 2); ctx.quadraticCurveTo(18, 9, 11, 10); ctx.lineTo(11, 19); ctx.lineTo(-11, 19); ctx.lineTo(-11, 10); ctx.quadraticCurveTo(-18, 9, -19, 2); ctx.closePath(); vul(ctx, bot, lijn, 3.4);
  ctx.fillStyle = lijn; for (const s of [-1, 1]) { ei(ctx, 8 * s, -4, 5.4, 6.4, 0.2 * s); ctx.fill(); } poly(ctx, [[0, 3], [3.4, 9], [-3.4, 9]]); ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = lijn; for (const x of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(x, 13); ctx.lineTo(x, 19); ctx.stroke(); }
}
/** Plankje met tekst onder een lampje. */
function plank(ctx: Ctx, t: string, x: number, y: number, b: number, kleur: string, letter = INKT) {
  poly(ctx, [[x - b / 2, y - 6], [x + b / 2, y - 7], [x + b / 2 - 1.5, y + 6.5], [x - b / 2 + 1, y + 7]]); vul(ctx, kleur, INKT, 2);
  naam(ctx, t, x, y + 0.6, 8.6, letter, kleur);
}
/** Een arm van het zeemonster, die uit het water krult. */
function arm(ctx: Ctx, kleur: string, dik: number, p: P[]) {
  ctx.lineCap = "round"; const n = 26;
  for (const [d, c] of [[4, INKT], [0, kleur]] as const) for (let i = 0; i <= n; i++) { const t = i / n, q = (k: 0 | 1) => (1 - t) ** 3 * p[0][k] + 3 * (1 - t) ** 2 * t * p[1][k] + 3 * (1 - t) * t * t * p[2][k] + t ** 3 * p[3][k]; disc(ctx, q(0), q(1), dik * (1 - t * 0.78) + d / 2, c); }
}
const golf = (ctx: Ctx, y: number, van: number, tot: number, kleur: string, dik = 3) => { ctx.strokeStyle = kleur; ctx.lineWidth = dik; ctx.lineCap = "round"; ctx.beginPath(); for (let x = van; x < tot; x += 26) { ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 6.5, y - 8, x + 13, y); ctx.quadraticCurveTo(x + 19, y + 5, x + 24, y - 1); } ctx.stroke(); };
/** Vuursteenpistool, wijst naar rechts. */
function pistool(ctx: Ctx) {
  ctx.beginPath(); ctx.moveTo(-40, 20); ctx.quadraticCurveTo(-34, 2, -14, -5); ctx.lineTo(26, -5); ctx.lineTo(26, 3); ctx.lineTo(-6, 5); ctx.quadraticCurveTo(-24, 10, -30, 25); ctx.closePath(); vul(ctx, "#7a4320", INKT, 2.6);
  ctx.beginPath(); ctx.rect(-10, -9, 56, 6.5); vul(ctx, "#c8ccd2", INKT, 2.4); ctx.beginPath(); ctx.rect(42, -10.5, 5, 9.5); vul(ctx, GOUD, INKT, 2); ctx.beginPath(); ctx.rect(-14, -14, 9, 8); vul(ctx, GOUD, INKT, 2);
}
const munt = (ctx: Ctx, x: number, y: number, r: number, kleur = GOUD) => { disc(ctx, x, y, r, INKT); disc(ctx, x, y, r - 1.8, kleur); disc(ctx, x, y, r - 4.2, mix(kleur, "#8a5a10", 0.35)); disc(ctx, x, y, r - 5.4, kleur); };

export const kunst = maakKunst({
  naam: "PIRATES",
  palet: { veld: ["#0a1f52", "#1650a8", "#0f3a86"], rand: "#0c1a38", streep: [GOUD, ROOD], een: "#1f4a5e", twee: "#a9c9cf", licht: WIT, inkt: INKT, flipper: "#d5d9dc", band: "#17181b", bumper: ["#c00d0d", "#e01a14"], doel: "#23a558", helling: "208,220,232" },
  veld(ctx) {
    // Nacht op zee: maan achter de schijf, sterren, en water dat naar onder lichter wordt
    const zee = ctx.createLinearGradient(0, 0, 0, 1000); zee.addColorStop(0, "#081a45"); zee.addColorStop(0.3, "#0f3a86"); zee.addColorStop(0.55, "#1c66c4"); zee.addColorStop(1, "#1c74cf"); ctx.fillStyle = zee; ctx.fillRect(0, 0, 600, 1100);
    disc(ctx, 246, 96, 48, alpha("#fff0c0", 0.16)); disc(ctx, 246, 96, 36, "#ffeebc"); disc(ctx, 234, 88, 7, alpha("#d8b870", 0.5)); disc(ctx, 256, 108, 5, alpha("#d8b870", 0.5));
    for (let i = 0; i < 34; i++) disc(ctx, 26 + ruis(i) * 300, 30 + ruis(i + 60) * 200, 0.8 + ruis(i + 120) * 1.2, alpha("#eaf4ff", 0.7));
    for (let i = 0; i < 11; i++) golf(ctx, 300 + i * 25, 22 + (i % 2) * 13, 546, alpha(i % 3 ? "#5fb0f2" : "#0b2f74", 0.5), 3);
    for (let i = 0; i < 13; i++) { golf(ctx, 596 + i * 26, 24, 92, alpha("#8fd0ff", 0.55), 3); golf(ctx, 596 + i * 26, 484, 546, alpha("#8fd0ff", 0.55), 3); }
    // Het stenen plein rechtsboven, met de naam bij het gat
    ctx.save(); poly(ctx, [[332, 20], [600, 20], [600, 232], [546, 268], [520, 206], [360, 206], [350, 113], [324, 64]]); vul(ctx, "#84705c", INKT, 5); ctx.clip();
    for (let r = 0; r < 16; r++) for (let i = -1; i < 11; i++) { const b = 27, x = 320 + i * b + (r % 2) * 13, y = 22 + r * 14; ctx.beginPath(); ctx.roundRect(x + 1.2, y + 1.2, b - 2.4, 11.6, 3); ctx.fillStyle = mix("#a08a70", ruis(r * 13 + i) > 0.5 ? "#6d5a49" : "#bda588", 0.2 + ruis(r * 7 + i * 3) * 0.5); ctx.fill(); }
    ctx.restore();
    disc(ctx, 440, 96, 25, alpha(INKT, 0.55));
    // De bumpers liggen in een krater van rood licht
    const gl = ctx.createRadialGradient(446, 288, 20, 446, 288, 118); gl.addColorStop(0, alpha("#e23b1c", 0.95)); gl.addColorStop(0.6, alpha("#a81c18", 0.6)); gl.addColorStop(1, alpha("#a81c18", 0)); ctx.fillStyle = gl; ctx.fillRect(320, 206, 226, 200);
    // Het fort onder de helling, en licht onder de pijlen
    poly(ctx, [[136, 496], [136, 446], [142, 446], [142, 438], [149, 438], [149, 446], [157, 446], [157, 438], [165, 438], [165, 446], [173, 446], [173, 438], [180, 438], [180, 446], [186, 446], [186, 496]]); vul(ctx, "#5f8fc4", INKT, 3);
    for (const [x, y, k] of [[230, 432, ROOD], [288, 432, ROOD]] as const) { poly(ctx, [[x, y - 50], [x + 21, y + 26], [x, y + 18], [x - 21, y + 26]]); vul(ctx, k, INKT, 3); }
    // De kaart
    ctx.save(); ctx.translate(0, 5); rand(ctx, KAART); vul(ctx, alpha(INKT, 0.45)); ctx.restore();
    rand(ctx, KAART); const k = ctx.createLinearGradient(0, 548, 0, 1000); k.addColorStop(0, "#d99524"); k.addColorStop(0.3, PERK); k.addColorStop(0.75, "#ffd34d"); k.addColorStop(1, "#ffe27a"); vul(ctx, k as unknown as string);
    ctx.save(); rand(ctx, KAART); ctx.clip(); for (const [b, c] of [[44, alpha("#c2641a", 0.4)], [26, alpha("#8a3a10", 0.55)], [11, "#4a1c08"]] as const) { ctx.strokeStyle = c; ctx.lineWidth = b; rand(ctx, KAART); ctx.stroke(); }
    ctx.strokeStyle = alpha("#9a6412", 0.4); ctx.lineWidth = 1.2; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(80, 600 + i * 58); ctx.quadraticCurveTo(284, 580 + i * 62, 490, 604 + i * 57); ctx.stroke(); ctx.beginPath(); ctx.moveTo(110 + i * 50, 545); ctx.quadraticCurveTo(100 + i * 53, 780, 92 + i * 56, 1010); ctx.stroke(); }
    ctx.fillStyle = alpha("#c9882a", 0.55); ctx.beginPath(); ctx.moveTo(392, 716); ctx.bezierCurveTo(420, 700, 462, 712, 464, 736); ctx.bezierCurveTo(466, 760, 430, 764, 414, 752); ctx.bezierCurveTo(396, 748, 380, 730, 392, 716); ctx.fill();
    ctx.restore();
    // Monsterarmen op de kaart, en een kruis bij de schat
    const T = "#8f3b22"; arm(ctx, T, 7, [[140, 748], [118, 712], [150, 690], [132, 676]]); arm(ctx, T, 8, [[166, 750], [186, 712], [150, 700], [170, 672]]); arm(ctx, T, 6, [[190, 748], [214, 726], [190, 706], [206, 690]]); golf(ctx, 752, 122, 208, "#2f6fae", 4);
    ctx.lineCap = "round"; for (const [b, c] of [[8, INKT], [4.6, "#d8281c"]] as const) { ctx.strokeStyle = c; ctx.lineWidth = b; ctx.beginPath(); ctx.moveTo(424, 726); ctx.lineTo(440, 742); ctx.moveTo(440, 726); ctx.lineTo(424, 742); ctx.stroke(); }
    // Drie rijen plankjes onder de schoten
    [["PORT ROYAL", 170, 541], ["LOCK", 170, 577], ["MULTIBALL", 170, 613]].forEach(([t, x, y]) => plank(ctx, t as string, x as number, y as number, 50, "#9cc3dc"));
    [["JACKPOT", 500], ["SHIP 1", 537], ["SHIP 2", 574], ["SHIP 3", 611], ["SHIP 4", 648], ["DAVY JONES", 687]].forEach(([t, y], i) => plank(ctx, t as string, 230, y as number, i > 4 ? 50 : 42, i && i < 5 ? GOUD : WIT));
    [["JACKPOT", 500], ["EXTRA", 537], ["DICE", 574], ["COMPASS", 611]].forEach(([t, y], i) => plank(ctx, t as string, 276, y as number, 42, i ? "#e8702a" : WIT));
    // De sleutel onder KEY, en het hart op planken
    op(ctx, 396, 612, 1, 0.345, () => { ctx.lineCap = "round"; for (const [b, c] of [[13, INKT], [8, "#c9952e"]] as const) { ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = b; ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(62, 0); ctx.moveTo(48, 0); ctx.lineTo(48, 14); ctx.moveTo(60, 0); ctx.lineTo(60, 12); ctx.stroke(); } for (const y of [-7, 7]) { disc(ctx, -38, y, 9, INKT); disc(ctx, -38, y, 6.6, "#c9952e"); disc(ctx, -38, y, 3, INKT); } });
    for (const [y, b] of [[656, 98], [684, 88]]) { poly(ctx, [[394 - b / 2, y - 13], [394 + b / 2, y - 14], [394 + b / 2 - 2, y + 13], [394 - b / 2 + 2, y + 14]]); vul(ctx, HOUT, INKT, 3); ctx.strokeStyle = alpha("#c98a4a", 0.6); ctx.lineWidth = 1.4; for (const d of [-7, 7]) { ctx.beginPath(); ctx.moveTo(394 - b / 2 + 4, y + d); ctx.lineTo(394 + b / 2 - 5, y + d); ctx.stroke(); } }
    // Twee munten met bonusschat
    for (const [x, y] of [[122, 628], [463, 628]]) { disc(ctx, x, y, 25, INKT); disc(ctx, x, y, 23, ROOD); disc(ctx, x, y, 18, GOUD); for (let i = 0; i < 16; i++) disc(ctx, x + Math.cos(i * 0.3927) * 20.6, y + Math.sin(i * 0.3927) * 20.6, 1.5, GOUD); }
    // Het kompas
    const { x: X, y: Y } = KOMPAS, naald = (a: number, l: number, b: number, licht: string, donker: string) => op(ctx, X, Y, 1, a, () => { poly(ctx, [[0, -l], [b, -24], [0, 0]]); vul(ctx, donker); poly(ctx, [[0, -l], [-b, -24], [0, 0]]); vul(ctx, licht); poly(ctx, [[0, -l], [b, -24], [0, 0], [-b, -24]]); ctx.lineWidth = 2.2; ctx.strokeStyle = INKT; ctx.stroke(); });
    disc(ctx, X, Y, 72, INKT); disc(ctx, X, Y, 69.5, "#c98a1e"); disc(ctx, X, Y, 60, INKT); disc(ctx, X, Y, 58, "#f7dc92");
    for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, r = i % 4 ? 63 : 61; ctx.strokeStyle = INKT; ctx.lineWidth = i % 4 ? 1.2 : 2.4; ctx.beginPath(); ctx.moveTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); ctx.lineTo(X + Math.cos(a) * 68, Y + Math.sin(a) * 68); ctx.stroke(); }
    for (let i = 0; i < 8; i++) naald(Math.PI / 8 + (i * Math.PI) / 4, 84, 9, "#f2c45a", "#b57a1c"); for (let i = 0; i < 4; i++) naald(Math.PI / 4 + (i * Math.PI) / 2, 96, 14, "#ffe08a", "#c98a1e"); for (let i = 0; i < 4; i++) naald((i * Math.PI) / 2, 110, 17, "#c42a1c", "#7a120e");
    [["N", 0, -119], ["E", 119, 0], ["S", 0, 101], ["W", -119, 0]].forEach(([t, x, y]) => t !== "S" && naam(ctx, t as string, X + (x as number), Y + (y as number), 22, ROOD, WIT));
    // Vlaggetjes met de acht opdrachten naast hun lampje
    disc(ctx, X, Y, 32, INKT); disc(ctx, X, Y, 29.5, BLAUW); op(ctx, X, Y - 3, 0.74, 0, () => doodskop(ctx));
    [["SHIP SUNK", 212, 722], ["SWORD FIGHT", 356, 722], ["DAVY JONES", 392, 762], ["HEART SUPER", 392, 826], ["PIRATES", 352, 872], ["PORT ROYAL", 216, 872], ["KRAKEN", 178, 826], ["MONKEY", 178, 762]].forEach(([t, x, y]) => plank(ctx, t as string, x as number, y as number, 54, WIT));
    // Lint, munten en pistolen tussen de flippers
    poly(ctx, [[204, 906], [222, 900], [222, 926], [204, 932], [212, 919]]); vul(ctx, "#c9952e", INKT, 2.6); poly(ctx, [[364, 906], [346, 900], [346, 926], [364, 932], [356, 919]]); vul(ctx, "#c9952e", INKT, 2.6);
    ctx.beginPath(); ctx.roundRect(218, 897, 132, 34, 6); vul(ctx, WIT, INKT, 3);
    for (const [x, y, r] of [[222, 984, 11], [346, 984, 11], [236, 972, 10], [332, 972, 10], [204, 990, 9], [364, 990, 9], [252, 990, 11], [316, 990, 11], [268, 1000, 12], [300, 1000, 12], [284, 988, 10]]) munt(ctx, x, y, r, r > 10 ? GOUD : "#f0a93a");
    op(ctx, 238, 958, 0.92, 0.32, () => pistool(ctx)); op(ctx, 330, 958, -0.92, -0.32, () => pistool(ctx)); disc(ctx, 284, 956, 19, INKT);
  },
  // Stuurwiel op de rode bumpers
  dop(ctx, r, aan) {
    disc(ctx, 0, 0, r - 3.4, aan ? "#ff4a30" : "#d3201b"); disc(ctx, 0, 0, r - 6.4, aan ? "#f01a0c" : "#b30d0b"); const c = aan ? "#8a0503" : "#5c0505"; ctx.strokeStyle = c; ctx.lineCap = "round"; ctx.lineWidth = r * 0.11; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74); ctx.stroke(); }
    ctx.lineWidth = r * 0.13; ctx.beginPath(); ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2); ctx.stroke(); disc(ctx, 0, 0, r * 0.17, c); ei(ctx, -r * 0.3, -r * 0.42, r * 0.22, r * 0.1, -0.6); vul(ctx, alpha("#ffffff", 0.5));
  },
  stijl: { paal: "glas:#2f7fe0", rubber: "ZwartRubber", bumper: "glas:#ff3a28", zijkant: "plastic:#0c1a38", hoog: 1.3, gloed: "#ff8a4a", warm: "#ffd9a0" },
  drie: schipBeeld(),
});
