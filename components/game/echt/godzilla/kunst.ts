// Godzilla in onze eigen tekening: een brandende havenstad, links de zee, in het midden het scherm van de schotels en onderin een reuzenhagedis met een kraag van onszelf.
import { alpha, type Ctx, disc, ei, maakKunst, naam, op, poly, ruis, stralen, vul } from "../kunst";
import { BOCHT } from "./indeling";

const INKT = "#170d18", ROOD = "#d6321f", GEEL = "#ffd02e", WIT = "#fff8ea", ZEE = "#127c94", ZEE2 = "#25a3b8", STAAL = "#8c9fb3", STAAL2 = "#b7c6d4", NACHT = "#16244f", NACHT2 = "#22387a", RAND = "#7fb0dc", ZAND = "#f2ab2c", GROEN = "#3b9a4a", GROEN2 = "#7ccb62", ORANJE = "#ff8b22";
type P = readonly (readonly [number, number])[];
const vlak = (ctx: Ctx, p: P, kleur: string, dik = 4) => { poly(ctx, p as [number, number][]); vul(ctx, kleur, INKT, dik); };
const lijn = (ctx: Ctx, p: P, kleur: string, b: number) => { ctx.strokeStyle = kleur; ctx.lineWidth = b; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };

/** Schotel van opzij, ongeveer 100 breed. */
export function schotel(ctx: Ctx) {
  ei(ctx, 0, -9, 21, 17); vul(ctx, "#8fe0ff", INKT, 4);
  ei(ctx, 0, 0, 50, 15); vul(ctx, STAAL2, INKT, 4);
  ei(ctx, 0, -4, 34, 7); ctx.fillStyle = alpha("#ffffff", 0.45); ctx.fill();
  for (const i of [-2, 2]) disc(ctx, i * 18, 1.6, 3.4, GEEL);
}
/** Tank van opzij, ongeveer 70 breed, loop naar rechts. */
function tank(ctx: Ctx, kleur = "#5e7a3a") {
  lijn(ctx, [[10, -20], [46, -28]], INKT, 11); lijn(ctx, [[10, -20], [46, -28]], kleur, 5);
  ctx.beginPath(); ctx.roundRect(-20, -30, 38, 18, 7); vul(ctx, kleur, INKT, 4);
  ctx.beginPath(); ctx.roundRect(-36, -15, 72, 13, 4); vul(ctx, kleur, INKT, 4);
  ctx.beginPath(); ctx.roundRect(-38, -4, 76, 17, 8.5); vul(ctx, "#33303a", INKT, 4);
  for (let i = -2; i <= 2; i++) disc(ctx, i * 14, 4.5, 4.6, STAAL2);
}
/** Hoogspanningsmast, voet op 0,0, ongeveer 90 hoog. */
function mast(ctx: Ctx, kleur = "#a9e4ff") {
  const p: P[] = [[[-17, 0], [-5, -62], [0, -92], [5, -62], [17, 0]], [[-29, -58], [29, -58]], [[-22, -76], [22, -76]], [[-14, -18], [9, -38], [-6, -58]], [[14, -18], [-9, -38], [6, -58]], [[-14, -18], [14, -18]]];
  for (const [b, c] of [[8, INKT], [3.6, kleur]] as const) for (const q of p) lijn(ctx, q, c, b);
  for (const [x, y] of [[-29, -58], [29, -58], [-22, -76], [22, -76]]) { lijn(ctx, [[x, y], [x, y + 8]], INKT, 5); disc(ctx, x, y + 9, 3.4, GEEL); }
}
/** Flat met brandende ramen; `gat` hapt een hoek uit het dak. */
function flat(ctx: Ctx, b: number, h: number, kleur: string, raam: string, gat = 0) {
  vlak(ctx, [[-b / 2, 0], [-b / 2, -h + gat], [-b / 6, -h + gat * 0.3], [b / 8, -h + gat * 0.8], [b / 2, -h], [b / 2, 0]], kleur);
  ctx.fillStyle = raam; for (let y = -h + 12 + gat; y < -8; y += 12) for (let i = 0; i < 3; i++) if (ruis(i * 7 + y) > 0.2) ctx.fillRect(-b / 2 + b * (0.15 + i * 0.27), y, b * 0.16, 6);
}
const bliksem: P = [[14, -60], [-20, 4], [-3, 4], [-16, 58], [24, -14], [5, -14], [22, -60]];

/** De reuzenhagedis van onszelf: van opzij, brullend, met een gekartelde kraag. Keel op 0,0, ongeveer 200 breed. */
function hagedis(ctx: Ctx) {
  for (const [b, c] of [[40, INKT], [31, GROEN]] as const) { ctx.strokeStyle = c; ctx.lineWidth = b; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-50, 134); ctx.bezierCurveTo(-116, 138, -128, 96, -100, 70); ctx.stroke(); }
  // Lijf met lichte buik
  ctx.beginPath(); ctx.moveTo(-30, -30); ctx.bezierCurveTo(-66, 0, -82, 50, -76, 100); ctx.lineTo(-70, 180); ctx.lineTo(66, 180); ctx.bezierCurveTo(76, 110, 70, 50, 24, -8); ctx.closePath(); vul(ctx, GROEN, INKT, 5);
  ctx.save(); ctx.beginPath(); ctx.moveTo(22, -8); ctx.bezierCurveTo(70, 50, 76, 110, 66, 180); ctx.lineTo(16, 180); ctx.bezierCurveTo(28, 110, 22, 50, -2, 6); ctx.closePath(); vul(ctx, "#f1e48c", INKT, 3.5); ctx.clip();
  for (let y = 24; y < 180; y += 18) lijn(ctx, [[-6, y], [40, y + 3], [84, y - 8]], alpha("#a3933a", 0.9), 3); ctx.restore();
  // Kraag achter de kop
  const C = [-4, -42], n = 9, van = 1.25, stap = 3.95 / n, op2 = (r: number, i: number): [number, number] => [C[0] + Math.cos(van + i * stap) * r, C[1] + Math.sin(van + i * stap) * r];
  const kraag = (r: number, kleur: string, dik: number) => { ctx.beginPath(); ctx.moveTo(C[0], C[1]); for (let i = 0; i <= n; i++) { const [x, y] = op2(r, i); if (!i) ctx.lineTo(x, y); else { const [cx, cy] = op2(r * 0.8, i - 0.5); ctx.quadraticCurveTo(cx, cy, x, y); } } ctx.closePath(); vul(ctx, kleur, dik ? INKT : undefined, dik); };
  kraag(86, "#ffb52b", 5); kraag(68, ORANJE, 0); kraag(50, ROOD, 0);
  for (let i = 1; i < n; i++) lijn(ctx, [op2(26, i), op2(80, i)], alpha(INKT, 0.8), 2.6);
  // Bek, dan de kop met boven- en onderkaak
  vlak(ctx, [[14, -40], [82, -46], [70, -10], [16, -18]], "#8e1428", 3); ei(ctx, 44, -19, 21, 6, 0.3); vul(ctx, "#ff7a72", INKT, 2.5);
  for (const [x, y] of [[38, -42], [51, -43.5], [64, -45], [77, -47]]) vlak(ctx, [[x - 5, y - 2], [x + 5, y - 2.6], [x + 1, y + 9]], WIT, 2.2);
  for (const [x, y] of [[42, -16], [54, -12], [65, -9]]) vlak(ctx, [[x - 4.5, y], [x + 4.5, y + 2], [x + 1.5, y - 9]], WIT, 2.2);
  ctx.beginPath(); ctx.moveTo(-24, -64); ctx.bezierCurveTo(-14, -86, 10, -92, 27, -82); ctx.bezierCurveTo(40, -76, 72, -80, 86, -66); ctx.bezierCurveTo(94, -58, 92, -46, 82, -45); ctx.bezierCurveTo(62, -44, 40, -44, 24, -39); ctx.quadraticCurveTo(15, -34, 24, -27);
  ctx.bezierCurveTo(40, -20, 56, -12, 72, -9); ctx.bezierCurveTo(78, 0, 68, 9, 56, 7); ctx.bezierCurveTo(36, 4, 20, 10, 6, 8); ctx.bezierCurveTo(-16, 4, -32, -34, -24, -64); ctx.closePath(); vul(ctx, GROEN, INKT, 5);
  ctx.beginPath(); ctx.moveTo(-14, -66); ctx.bezierCurveTo(-4, -80, 12, -83, 25, -75); ctx.bezierCurveTo(42, -69, 66, -73, 80, -63); ctx.bezierCurveTo(60, -62, 30, -58, 8, -56); ctx.closePath(); ctx.fillStyle = GROEN2; ctx.fill();
  vlak(ctx, [[14, -66], [34, -70], [36, -60], [24, -56]], GEEL, 3.5); ei(ctx, 27, -63.5, 2.4, 4.6); ctx.fillStyle = INKT; ctx.fill(); disc(ctx, 80, -58, 2.6, INKT);
  // Voorpoot met klauwen
  for (const [b, c] of [[29, INKT], [20, GROEN]] as const) lijn(ctx, [[14, 36], [58, 48], [84, 30]], c, b);
  for (const [x, y, h] of [[84, 14, -0.5], [94, 22, 0], [96, 34, 0.5]]) op(ctx, x, y, 1, h, () => vlak(ctx, [[-3, -5], [15, 0], [-3, 5]], WIT, 2.4));
}

const tankIcoon = "M4 17h16l-2 3H6zM6 17v-4h10v4M10 13V9h6v4M16 10.5h6", brugIcoon = "M2 17h20M6 17V7M18 17V7M2 13c2-1 3-3 4-6 2 5 10 5 12 0 1 3 2 5 4 6", schotelIcoon = "M3 14c0-3 18-3 18 0s-18 3-18 0M8 11.5c0-5 8-5 8 0M7 18l-2 3M12 18.5v3M17 18l2 3";
const klauwIcoon = "M6 4c0 6 0 11-2 16M12 3c1 6 0 12-1 18M18 4c1 5 1 10 0 15", bliksemIcoon = "M13 2L5 14h6l-1 8 9-13h-6z";

export const kunst = maakKunst({
  naam: "GODZILLA",
  palet: { veld: ["#8f1d1c", "#d9371f", "#a32019"], rand: "#141630", streep: [GEEL, ROOD], een: ROOD, twee: GEEL, licht: WIT, inkt: INKT, flipper: "#ffd21f", band: "#1b1614", bumper: ["#e9f1f8", "#3d8fd4"], doel: "#d9f1ff", helling: "120,200,225" },
  icons: { "tank-klaar": tankIcoon, "stad-2": tankIcoon, "stad-3": brugIcoon, "stad-1": klauwIcoon, "strijd-1": klauwIcoon, "strijd-2": klauwIcoon, gevecht: klauwIcoon, aanval: schotelIcoon, maser: bliksemIcoon },
  veld(ctx) {
    // Vuurgloed achter de hagedis
    ctx.save(); ctx.beginPath(); ctx.rect(0, 540, 600, 560); ctx.clip(); stralen(ctx, 284, 850, 520, 18, alpha(ORANJE, 0.5), 0.09);
    const g = ctx.createRadialGradient(284, 850, 40, 284, 850, 260); g.addColorStop(0, alpha("#ffc23a", 0.95)); g.addColorStop(1, alpha("#ff8b22", 0)); ctx.fillStyle = g; ctx.fillRect(0, 540, 600, 560); ctx.restore();
    // De stad bij nacht achterin
    vlak(ctx, [[0, 0], [600, 0], [600, 320], [392, 320], [360, 352], [298, 346], [262, 366], [204, 366], [172, 392], [134, 424], [60, 448], [0, 448]], NACHT);
    for (const [x, y, b, h] of [[96, 372, 34, 120], [140, 330, 30, 96], [172, 366, 34, 150], [300, 330, 34, 150]]) op(ctx, x, y, 1, 0, () => { ctx.fillStyle = NACHT2; ctx.fillRect(-b / 2, -h, b, h); ctx.fillStyle = alpha(GEEL, 0.75); for (let i = 0; i < 3; i++) for (let j = 0; j < h / 15 - 1; j++) if (ruis(x + i * 13 + j * 5) > 0.45) ctx.fillRect(-b / 2 + 5 + i * (b / 3.2), -h + 8 + j * 15, 5, 7); });
    // Geel zand in de lange lus
    const lus: [number, number][] = [[430, 424], [476, 364], [516, 322], [541, 282], ...BOCHT.slice(1).map(([x, y]) => [x + 4, y - 6] as [number, number]), [372, 62], [300, 62]];
    ctx.save(); ctx.beginPath(); ctx.rect(300, 0, 300, 452); ctx.clip(); lijn(ctx, lus, INKT, 92); lijn(ctx, lus, ZAND, 84); lijn(ctx, lus.slice(1), alpha("#ffd77a", 0.55), 34); const nacht = ctx.createLinearGradient(300, 0, 440, 0); nacht.addColorStop(0, NACHT); nacht.addColorStop(1, alpha(NACHT, 0)); ctx.fillStyle = nacht; ctx.fillRect(298, 0, 150, 150); ctx.restore();
    // De spinnerbaan: blauw licht
    vlak(ctx, [[299, 356], [338, 150], [392, 160], [352, 366]], "#1c63b0"); vlak(ctx, [[318, 356], [350, 190], [372, 194], [334, 360]], "#49b9f2", 0.1);
    // Links de zee, met de weg naar de helling en de stalen brugbaan
    vlak(ctx, [[0, 438], [66, 444], [134, 426], [196, 566], [150, 640], [96, 622], [0, 600]], ZEE);
    vlak(ctx, [[78, 440], [62, 330], [42, 224], [86, 216], [110, 326], [132, 428], [182, 552], [138, 582]], ZEE2); lijn(ctx, [[106, 444], [111, 456]], WIT, 4); lijn(ctx, [[146, 552], [150, 562]], WIT, 4);
    vlak(ctx, [[135, 426], [170, 400], [228, 530], [184, 552]], STAAL); for (let i = 0; i < 4; i++) { disc(ctx, 145 + i * 13, 436 + i * 31, 2.4, INKT); disc(ctx, 176 + i * 13, 424 + i * 30, 2.4, INKT); }
    ctx.strokeStyle = alpha(WIT, 0.75); ctx.lineWidth = 3; ctx.lineCap = "round"; for (const [x, y] of [[28, 506], [50, 536], [30, 616], [92, 604], [66, 470]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 5, y - 6, x + 10, y); ctx.quadraticCurveTo(x + 15, y - 6, x + 20, y); ctx.stroke(); }
    // Rechts: het schild, de stalen baan naar de robot en het blauw rond het gat
    vlak(ctx, [[462, 460], [546, 470], [600, 470], [600, 800], [508, 792], [462, 790], [398, 800], [420, 700], [456, 604], [416, 572], [392, 506], [408, 480]], "#173f8c");
    vlak(ctx, [[392, 504], [372, 494], [366, 512], [344, 512], [352, 534], [334, 552], [356, 562], [350, 588], [376, 586], [392, 604], [412, 592], [420, 574]], "#21b6dc");
    vlak(ctx, [[414, 584], [460, 598], [402, 762], [352, 742]], STAAL); lijn(ctx, [[438, 596], [382, 744]], alpha(WIT, 0.35), 16); for (let i = 0; i < 5; i++) { disc(ctx, 412 - i * 12.5, 604 + i * 32, 2.4, INKT); disc(ctx, 450 - i * 11.5, 610 + i * 33, 2.4, INKT); }
    // Het ronde scherm met de schotels
    disc(ctx, 264, 626, 131, INKT); disc(ctx, 264, 626, 127, RAND); disc(ctx, 264, 626, 114, INKT); disc(ctx, 264, 626, 111, NACHT);
    ctx.save(); ei(ctx, 264, 626, 110, 110); ctx.clip(); for (let i = 0; i < 26; i++) disc(ctx, 160 + ruis(i) * 208, 520 + ruis(i + 40) * 208, 0.9 + ruis(i + 80) * 1.3, alpha(WIT, 0.8));
    ei(ctx, 264, 726, 96, 34); ctx.fillStyle = "#2f7fc0"; ctx.fill(); ctx.restore();
    ctx.strokeStyle = INKT; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(264, 626, 111, 0, 7); ctx.stroke();
    op(ctx, 264, 730, 0.92, 0, () => schotel(ctx));
    // Voorwerpen
    op(ctx, 326, 496, 0.86, 0, () => mast(ctx));
    op(ctx, 154, 770, 0.72, -0.04, () => tank(ctx)); op(ctx, 388, 786, 0.52, 0.16, () => { poly(ctx, bliksem as [number, number][]); vul(ctx, WIT, INKT, 6); });
    op(ctx, 198, 972, 0.9, 0, () => flat(ctx, 34, 62, "#3a3560", GEEL, 14)); op(ctx, 374, 974, 0.9, 0, () => { ctx.scale(-1, 1); flat(ctx, 34, 56, "#3a3560", GEEL, 14); });
    op(ctx, 280, 890, 1, 0, () => hagedis(ctx)); ctx.beginPath(); ctx.roundRect(216, 938, 136, 20, 10); vul(ctx, "#2a1420", INKT, 4);
    naam(ctx, "DAMAGE", 236, 405, 11.5, GEEL, INKT);
  },
  platen(ctx) {
    // Wolkenkrabbers in de hoeken achterin
    for (const [x, b, h] of [[16, 26, 104], [44, 28, 74], [74, 24, 48], [584, 26, 104], [556, 28, 74], [526, 24, 48]]) { ctx.fillStyle = "#2c4f9e"; ctx.strokeStyle = INKT; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(x - b / 2, -4, b, h); ctx.fill(); ctx.stroke(); ctx.fillStyle = alpha("#bfe6ff", 0.9); for (let y = 12; y < h - 16; y += 14) for (let i = 0; i < 3; i++) if (ruis(x + y * 3 + i * 11) > 0.35) ctx.fillRect(x - b / 2 + 4 + i * (b / 3.4), y, 4, 7); }
  },
  dop(ctx, r) { op(ctx, 0, 0, r / 30, 0, () => { ctx.strokeStyle = "#5d86ad"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.stroke(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; disc(ctx, Math.cos(a) * 18.5, Math.sin(a) * 18.5, 1.9, "#3d8fd4"); } disc(ctx, 0, 0, 9, "#8fe0ff"); disc(ctx, -2.5, -3, 3, "#ffffff"); }); },
  stijl: { paal: "glas:#ff4a2e", bumper: "glas:#8fd0ff", zijkant: "plastic:#141630", hoog: 1.2, gloed: "#ffb060" },
});
