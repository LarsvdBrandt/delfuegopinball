import { alpha, type Ctx, disc, ei, maakKunst, naam, op, poly, vul } from "../kunst";
import { KLANT, KLOK, PLEK } from "./tafel";

const INKT = "#120c0b", ROOD = "#e02a1c", DIEP = "#a51812", BLAUW = "#1d57b8", WIT = "#fff6e6", GEEL = "#ffc424", ORANJE = "#ff8a1e", PAARS = "#8a2f86", BROOD = "#e8a04a", BRUIN = "#7a3c1c", ROZE = "#ff7fb0", GROEN = "#6cc04a", CHROOM = "#cfd8dc";

/** Hamburger van opzij, 120 breed. */
function burger(ctx: Ctx) {
  ctx.beginPath(); ctx.roundRect(-56, 22, 112, 24, [4, 4, 16, 16]); vul(ctx, BROOD, INKT, 5);
  ctx.beginPath(); ctx.roundRect(-60, 6, 120, 18, 9); vul(ctx, BRUIN, INKT, 5);
  poly(ctx, [[-54, -4], [54, -4], [40, 10], [22, 4], [4, 14], [-16, 4], [-34, 11]]); vul(ctx, GEEL, INKT, 4);
  ctx.beginPath(); ctx.moveTo(-62, -4); for (let i = 0; i < 6; i++) ctx.quadraticCurveTo(-52 + i * 21, 8, -41 + i * 20.6, -4); ctx.lineTo(60, -11); ctx.lineTo(-60, -11); ctx.closePath(); vul(ctx, GROEN, INKT, 4);
  ctx.beginPath(); ctx.moveTo(-58, -11); ctx.bezierCurveTo(-58, -58, 58, -58, 58, -11); ctx.closePath(); vul(ctx, BROOD, INKT, 5);
  ctx.fillStyle = WIT; for (const [x, y, a] of [[-32, -26, 0.5], [-12, -37, 0.1], [12, -36, -0.2], [33, -26, -0.6], [0, -24, 0.3]]) { ei(ctx, x, y, 5, 2.6, a); ctx.fill(); }
}
/** Milkshake met een rietje en een kers, 120 hoog. */
function shake(ctx: Ctx) {
  ctx.lineCap = "round"; ctx.strokeStyle = INKT; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(8, -30); ctx.lineTo(20, -72); ctx.stroke(); ctx.strokeStyle = ROOD; ctx.lineWidth = 5; ctx.stroke();
  poly(ctx, [[-28, -26], [28, -26], [17, 44], [-17, 44]]); vul(ctx, ROZE, INKT, 5); poly(ctx, [[-20, -20], [-8, -20], [-6, 38], [-12, 38]]); vul(ctx, alpha("#ffffff", 0.4));
  ctx.beginPath(); ctx.roundRect(-24, 44, 48, 10, 4); vul(ctx, CHROOM, INKT, 5);
  ctx.beginPath(); ctx.moveTo(-32, -26); ctx.bezierCurveTo(-40, -46, -16, -50, -14, -46); ctx.bezierCurveTo(-8, -64, 14, -60, 14, -46); ctx.bezierCurveTo(34, -52, 40, -36, 32, -26); ctx.closePath(); vul(ctx, WIT, INKT, 5);
  disc(ctx, -4, -62, 8, INKT); disc(ctx, -4, -62, 5.5, ROOD);
}
function friet(ctx: Ctx) {
  for (const [x, y, a] of [[-20, -30, -0.2], [-10, -40, -0.06], [1, -34, 0.03], [11, -42, 0.1], [21, -28, 0.22], [-4, -22, 0.12], [8, -20, -0.1]]) op(ctx, x, y, 1, a, () => { ctx.beginPath(); ctx.rect(-5, -14, 10, 52); vul(ctx, GEEL, INKT, 4); });
  poly(ctx, [[-32, -8], [-14, 0], [14, 0], [32, -8], [24, 48], [-24, 48]]); vul(ctx, ROOD, INKT, 5); poly(ctx, [[-12, 2], [12, 2], [8, 46], [-8, 46]]); vul(ctx, WIT);
}
const bol = "M4 14h16", ICOON = {
  thee: "M7 7h10l-1.6 13h-6.8zM12 7l2.4-5M8 12h8", bier: "M5 8h10v12H5zM15 10.5h4v6h-4M5 8c0-4 10-4 10 0", friet: "M6 11h12l-2 10H8zM8 11V5M12 11V3M16 11V5",
  hotdog: "M4 14.5c0-7 16-7 16 0c0 5-16 5-16 0zM7 13.5l2.5-2 2.5 2 2.5-2 2.5 2", burger: `M4 10c0-7 16-7 16 0zM5 18h14c0 3-14 3-14 0z${bol}`, chili: "M3 12h18c0 10-18 10-18 0zM9 8c-1.6-1.8 1.6-2.4 0-4.4M15 8c-1.6-1.8 1.6-2.4 0-4.4", kop: "M5 8h11v5c0 7-11 7-11 0zM16 9.5h2c3 0 3 4.5-1.4 4.5M4 21h13",
};

/** Blokken, zoals de vloer en het tafelkleed. */
const blok = (ctx: Ctx, x: number, y: number, b: number, h: number, m: number, k: string) => { ctx.fillStyle = k; for (let j = 0; j * m < h; j++) for (let i = 0; i * m < b; i++) if ((i + j) % 2) ctx.fillRect(x + i * m, y + j * m, Math.min(m, b - i * m), Math.min(m, h - j * m)); };
const RAD = Math.PI / 180;
/** Boog om de klok heen, van r0 tot r1. */
const ring = (ctx: Ctx, r0: number, r1: number, van: number, tot: number) => { ctx.beginPath(); ctx.arc(KLOK[0], KLOK[1], r1, van * RAD, tot * RAD); ctx.arc(KLOK[0], KLOK[1], r0, tot * RAD, van * RAD, true); ctx.closePath(); };
/** Lijn langs een paar punten. */
const lijn = (ctx: Ctx, p: readonly (readonly [number, number])[], k: string, b: number) => { ctx.strokeStyle = k; ctx.lineWidth = b; ctx.lineJoin = "round"; ctx.lineCap = "butt"; ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const munt = (ctx: Ctx, x: number, y: number, r: number) => { disc(ctx, x, y, r, INKT); disc(ctx, x, y, r - 2.5, "#b9bec4"); disc(ctx, x, y, r - 6, "#d8dce0"); ctx.strokeStyle = "#8b9198"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r - 6, 0, 7); ctx.stroke(); };
/** Kop met schotel van opzij, 100 breed. */
function kopje(ctx: Ctx) {
  ei(ctx, 0, 26, 52, 12); vul(ctx, WIT, INKT, 4); ctx.beginPath(); ctx.ellipse(38, -6, 15, 13, 0, 0, 7); ctx.lineWidth = 13; ctx.strokeStyle = INKT; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = WIT; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-36, -22); ctx.lineTo(36, -22); ctx.bezierCurveTo(34, 26, 14, 28, 0, 28); ctx.bezierCurveTo(-14, 28, -34, 26, -36, -22); ctx.closePath(); vul(ctx, WIT, INKT, 4);
  ei(ctx, 0, -22, 36, 8); vul(ctx, BRUIN, INKT, 4); ctx.strokeStyle = WIT; ctx.lineWidth = 5; ctx.lineCap = "round"; for (const x of [-14, 4]) { ctx.beginPath(); ctx.moveTo(x, -38); ctx.bezierCurveTo(x - 12, -50, x + 12, -56, x, -70); ctx.stroke(); }
}
/** Jukebox, 110 hoog. */
function jukebox(ctx: Ctx) {
  const boog = (b: number, t: number, o: number) => { ctx.beginPath(); ctx.moveTo(-b, o); ctx.lineTo(-b, t); ctx.arc(0, t, b, Math.PI, 0); ctx.lineTo(b, o); ctx.closePath(); };
  boog(40, -14, 52); vul(ctx, ROOD, INKT, 5); boog(32, -14, 52); vul(ctx, GEEL, INKT, 3); boog(23, -12, 52); vul(ctx, "#2a2f3a", INKT, 3);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = [WIT, ORANJE][i % 2]; ctx.fillRect(-15, -22 + i * 8, 30, 5); } ctx.fillStyle = CHROOM; for (let i = 0; i < 5; i++) ctx.fillRect(-16 + i * 7, 18, 4, 28);
}

const BAAN = [[376, 540], [402, 440], [424, 360], [447, 280], [450, 214]] as const, KASSA = [[24, 236], [150, 214], [156, 380], [40, 402], [24, 380]] as const;
const LINKS = [[22, 402], [70, 470], [92, 462], [97, 508], [66, 602], [22, 632]] as const, VOOR = [[246, 446], [272, 404], [312, 392], [340, 400], [354, 424], [342, 484]] as const, RECHTS = [[546, 330], [528, 372], [528, 470], [546, 512]] as const;

export const kunst = maakKunst({
  naam: "DINER",
  palet: { veld: [ROOD, ROOD, ROOD], rand: DIEP, streep: [ROOD, WIT], een: "#c5268a", twee: GEEL, licht: WIT, inkt: INKT, flipper: GEEL, band: "#b3201a", doel: "#fff0cc", bumper: [WIT, ROOD], helling: "255,235,215" },
  icons: { "eten-l-1": ICOON.thee, "eten-l-2": ICOON.bier, "eten-l-3": ICOON.friet, "eten-m-1": ICOON.hotdog, "eten-m-2": ICOON.burger, "eten-m-3": ICOON.chili, roer: ICOON.kop },
  veld(ctx) {
    // Zwart-rode tegelvloer
    blok(ctx, 0, 0, 600, 1100, 43, INKT);
    // Linksboven een rode wand, en bovenin alles rond de kop
    poly(ctx, [[0, 0], [600, 0], [600, 260], [480, 206], [420, 110], [330, 74], [196, 118], [205, 182], [190, 236], [172, 330], [164, 384], [92, 456], [22, 456]]); ctx.fillStyle = "#e8401c"; ctx.fill();
    ctx.strokeStyle = alpha(GEEL, 0.75); ctx.lineWidth = 3; for (const [x, y] of [[62, 150], [150, 150], [84, 206], [34, 226], [506, 150], [548, 214]]) { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = (i * 0.8 - 0.5) * Math.PI; ctx.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); } ctx.closePath(); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(120, 150, 66, Math.PI, 0); ctx.strokeStyle = INKT; ctx.lineWidth = 30; ctx.stroke(); ctx.strokeStyle = ORANJE; ctx.lineWidth = 22; ctx.stroke();
    // De kassa: het paneel met de bedragen
    poly(ctx, KASSA); vul(ctx, "#8d7a3a", INKT, 5); ctx.beginPath(); ctx.roundRect(24, 268, 82, 66, 6); vul(ctx, INKT, GEEL, 2.5); poly(ctx, [[30, 344], [112, 340], [116, 372], [38, 386]]); vul(ctx, CHROOM, INKT, 3); ctx.fillStyle = "#3f8f3d"; for (const x of [44, 68, 92]) { ctx.beginPath(); ctx.roundRect(x - 8, 352 - (x - 44) * 0.06, 18, 20, 3); ctx.fill(); }
    // Blauwe baan met gele stippen naar de spinner
    lijn(ctx, BAAN, INKT, 54); lijn(ctx, BAAN, BLAUW, 47); for (const [x, y, q] of [[372, 520, 9], [420, 436, 8], [400, 402, 9], [441, 352, 8], [417, 330, 8], [455, 250, 8], [434, 236, 7]]) { disc(ctx, x, y, q + 2, INKT); disc(ctx, x, y, q, GEEL); }
    // Zwart-wit geblokt naar de rechter helling
    ctx.save(); poly(ctx, [[424, 512], [482, 536], [440, 640], [388, 616]]); ctx.fillStyle = WIT; ctx.fill(); ctx.clip(); op(ctx, 440, 510, 1, 0.38, () => blok(ctx, -60, -20, 130, 190, 11, INKT)); ctx.restore(); poly(ctx, [[424, 512], [482, 536], [440, 640], [388, 616]]); ctx.strokeStyle = GEEL; ctx.lineWidth = 4; ctx.stroke();
    // Lichtstraal uit het gat van Today's Special
    const licht = ctx.createLinearGradient(520, 560, 420, 740); licht.addColorStop(0, "#fff3b8"); licht.addColorStop(0.35, GEEL); licht.addColorStop(1, ORANJE); poly(ctx, [[498, 548], [536, 562], [462, 734], [420, 726]]); vul(ctx, INKT, INKT, 4); ctx.fillStyle = licht; ctx.fill();
    // Neonbord met DINER, met een kop koffie erboven
    poly(ctx, [[281, 548], [400, 620], [281, 700], [162, 620]]); vul(ctx, PAARS, INKT, 4); poly(ctx, [[281, 556], [388, 620], [281, 691], [174, 620]]); vul(ctx, ORANJE); poly(ctx, [[281, 566], [372, 620], [281, 680], [190, 620]]); vul(ctx, GEEL);
    ctx.beginPath(); ctx.roundRect(182, 599, 198, 46, 12); vul(ctx, INKT, ROOD, 4); ctx.beginPath(); ctx.roundRect(200, 653, 162, 26, 13); vul(ctx, INKT, PAARS, 3); op(ctx, 281, 573, 0.52, 0, () => kopje(ctx));
    // Munten op de vloer
    for (const [x, y, q] of [[186, 540, 15], [148, 652, 17], [172, 690, 19], [100, 658, 13]]) munt(ctx, x, y, q);
    // Het raam met de toonbank, vijf borden met namen
    ring(ctx, 176, 262, 218, 322); vul(ctx, "#123a7c", INKT, 5); ctx.save(); ctx.clip(); ctx.strokeStyle = alpha(WIT, 0.85); ctx.lineWidth = 3; for (const h of [232, 246, 259, 270, 281, 294, 308]) { ctx.beginPath(); ctx.moveTo(KLOK[0] + 176 * Math.cos(h * RAD), KLOK[1] + 176 * Math.sin(h * RAD)); ctx.lineTo(KLOK[0] + 266 * Math.cos(h * RAD), KLOK[1] + 266 * Math.sin(h * RAD)); ctx.stroke(); } ctx.beginPath(); ctx.arc(KLOK[0], KLOK[1], 250, 0, 7); ctx.stroke(); ctx.restore();
    ring(ctx, 164, 204, 217, 323); vul(ctx, WIT, INKT, 4); ctx.save(); ctx.clip(); for (let j = 0; j < 4; j++) for (let i = 0; i < 60; i++) if ((i + j) % 2) { ring(ctx, 164 + j * 10, 174 + j * 10, 210 + i * 2, 212 + i * 2); ctx.fillStyle = ROOD; ctx.fill(); } ctx.restore();
    KLANT.forEach((t, i) => { const [x, y] = PLEK[i]; ei(ctx, x, y, 27, 25); vul(ctx, WIT, INKT, 3.5); disc(ctx, x, y, 21, INKT); ctx.beginPath(); ctx.roundRect(x - 21, y + 24, 42, 15, 4); vul(ctx, WIT, INKT, 2.5); naam(ctx, t, x, y + 32, 11.5, ROOD, WIT); });
    // De klok: twaalf uren in een boog, met de jukebox in het midden
    ring(ctx, 124, 160, 212, 328); vul(ctx, BLAUW, INKT, 5); for (let i = 0; i < 12; i++) { const h = (-142 + (i * 104) / 11) * RAD; disc(ctx, KLOK[0] + 142 * Math.cos(h), KLOK[1] + 142 * Math.sin(h), 13.5, INKT); }
    ring(ctx, 84, 120, 205, 335); vul(ctx, ROOD, INKT, 4); ctx.strokeStyle = BLAUW; ctx.lineWidth = 3; for (let h = 219; h < 330; h += 13) { ctx.beginPath(); ctx.moveTo(KLOK[0] + 84 * Math.cos(h * RAD), KLOK[1] + 84 * Math.sin(h * RAD)); ctx.lineTo(KLOK[0] + 118 * Math.cos(h * RAD), KLOK[1] + 118 * Math.sin(h * RAD)); ctx.stroke(); }
    disc(ctx, KLOK[0], KLOK[1], 84, INKT); disc(ctx, KLOK[0], KLOK[1], 81, GEEL); ctx.save(); ctx.beginPath(); ctx.arc(KLOK[0], KLOK[1], 81, 0, 7); ctx.clip(); ctx.fillStyle = ORANJE; ctx.fillRect(180, 976, 208, 120); ctx.restore();
    op(ctx, 284, 897, 0.52, 0, () => jukebox(ctx)); ctx.beginPath(); ctx.roundRect(249, 929, 70, 34, 7); vul(ctx, INKT, BLAUW, 4);
    // Rechte stukken rond de banen onderin
    for (const s of [1, -1]) { ctx.save(); ctx.translate(284, 0); ctx.scale(s, 1); ctx.fillStyle = WIT; ctx.fillRect(-262, 772, 38, 108); ctx.fillRect(-224, 760, 46, 100); ctx.save(); ctx.beginPath(); ctx.rect(-262, 772, 38, 108); ctx.rect(-224, 760, 46, 100); ctx.clip(); blok(ctx, -262, 760, 90, 130, 19, ROOD); ctx.restore(); ctx.restore(); }
    for (const [x, y] of [[83, 770], [485, 770]]) { disc(ctx, x, y, 17, INKT); disc(ctx, x, y, 14.5, ORANJE); }
    // Rode zijkanten met een blauwe streep van de drie doelen naar hun eten
    lijn(ctx, [[92, 560], [130, 566]], "#2aa2d8", 12); lijn(ctx, [[292, 474], [280, 520]], "#2aa2d8", 12);
    poly(ctx, [[140, 440], [184, 452], [188, 506], [112, 514], [100, 470]]); vul(ctx, "#c5268a", INKT, 3);
    for (const [x, y] of [[139, 532], [119, 612], [160, 577], [222, 490], [262, 520], [309, 512]]) { disc(ctx, x, y, 21, INKT); disc(ctx, x, y, 18.5, WIT); }
    op(ctx, 208, 440, 1, -0.2, () => { ctx.beginPath(); for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283, q = i % 2 ? 19 : 27; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); vul(ctx, GEEL, INKT, 3.5); });
    naam(ctx, "GRILL", 210, 408, 11, WIT, INKT, -0.2);
  },
  platen(ctx) {
    // Rood-wit geblokte achterwand
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 600, 260); ctx.moveTo(16, 250); ctx.ellipse(304, 250, 288, 231, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.clip("evenodd"); ctx.fillStyle = WIT; ctx.fillRect(0, 0, 600, 260); blok(ctx, 0, 0, 600, 260, 24, ROOD); ctx.restore();
    ctx.strokeStyle = INKT; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(304, 250, 290, 233, 0, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.translate(0, -9);
    for (const p of [LINKS, VOOR, RECHTS]) { poly(ctx, p); vul(ctx, "#e8401c", INKT, 5); poly(ctx, p); ctx.save(); ctx.clip(); ctx.strokeStyle = GEEL; ctx.lineWidth = 2; ctx.setLineDash([3, 5]); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
    ctx.beginPath(); ctx.roundRect(29, 500, 38, 40, 5); vul(ctx, WIT, INKT, 2.5); naam(ctx, "EAT", 48, 512, 13, ROOD, WIT); naam(ctx, "HERE", 48, 528, 12, INKT, WIT); disc(ctx, 46, 572, 15, INKT); disc(ctx, 46, 572, 12.5, GEEL); naam(ctx, "PIE", 46, 573, 11, ROOD, GEEL);
    for (const s of [1, -1]) op(ctx, 284 - s * 154, 844, 0.42, 0, () => shake(ctx));
  },
  // Rode doppen met een witte ster
  dop(ctx, r) {
    op(ctx, 0, 0, r / 30, 0, () => { disc(ctx, 0, 0, 25, DIEP); disc(ctx, 0, 0, 22.5, ROOD); ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, q = i % 2 ? 11 : 18; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = WIT; ctx.fill(); disc(ctx, 0, 0, 8, GEEL); });
  },
  stijl: { paal: "glas:#8a2fc0", bumper: "glas:#ff2a1c", zijkant: "plastic:#a01612", hoog: 1.25, gloed: "#ff6a3a" },
});
export const VORMEN = { LINKS, VOOR, RECHTS };
