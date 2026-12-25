import { alpha, type Ctx, disc, maakKunst, naam, op, poly, ruis, vul } from "../kunst";
import { SCHROOT } from "./tafel";

const BLAUW = "#2f62c4", BLAUW2 = "#1d3f8c", LIJN = "#cfe2ff", INKT = "#121018", ZWART = "#1b1820", ROEST = "#c06a26", ROEST2 = "#8f4a1c", ROEST3 = "#e29a4a", GEEL = "#ffd21f", ORANJE = "#f38b1d", ROOD = "#cf2f22", GROEN = "#8fd12e", LILA = "#8f88d2", LILA2 = "#bdb7ec", HOUT = "#6b4630", WIT = "#f6f4ec", STAAL = "#9aa3ad";
type P = readonly [number, number];
const lijn = (ctx: Ctx, kleur: string, dik: number, ...p: P[]) => { ctx.strokeStyle = kleur; ctx.lineWidth = dik; ctx.lineCap = ctx.lineJoin = "round"; if (p.length) { ctx.beginPath(); p.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x, y)); } ctx.stroke(); };
/** Strook van a naar b, zo breed als `br`. */
const strook = (ctx: Ctx, a: P, b: P, ba: number, bb: number, kleur: string, rand?: string, dik = 3) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l / 2, ny = (b[0] - a[0]) / l / 2; poly(ctx, [[a[0] + nx * ba, a[1] + ny * ba], [a[0] - nx * ba, a[1] - ny * ba], [b[0] - nx * bb, b[1] - ny * bb], [b[0] + nx * bb, b[1] + ny * bb]]); vul(ctx, kleur, rand, dik); };
/** Ketting van a naar b. */
function ketting(ctx: Ctx, a: P, b: P, kleur: string, maat = 4.4) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / (maat * 1.75)), hoek = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = 0; i <= n; i++) op(ctx, a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, 1, hoek, () => { ctx.beginPath(); if (i % 2) { ctx.moveTo(-maat, 0); ctx.lineTo(maat, 0); } else ctx.ellipse(0, 0, maat, maat * 0.55, 0, 0, 7); ctx.strokeStyle = kleur; ctx.lineWidth = 1.7; ctx.lineCap = "round"; ctx.stroke(); });
}
export function tandwiel(ctx: Ctx, x: number, y: number, r: number, kleur: string, gat: string, n = 9) {
  op(ctx, x, y, 1, 0.2, () => { ctx.beginPath(); for (let i = 0; i < n * 4; i++) { const a = ((i - 0.5) / (n * 4)) * Math.PI * 2, q = i % 4 < 2 ? r : r * 0.78; ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = kleur; ctx.fill(); disc(ctx, 0, 0, r * 0.32, gat); });
}
export function bot(ctx: Ctx, kleur: string, rand?: string) { ctx.beginPath(); ctx.roundRect(-13, -4.500, 26, 9, 2); for (const [x, y] of [[-14, -5], [-14, 5], [14, -5], [14, 5]]) { ctx.moveTo(x + 6.5, y); ctx.arc(x, y, 6.5, 0, 7); } if (rand) { ctx.lineJoin = "round"; ctx.strokeStyle = rand; ctx.lineWidth = 6; ctx.stroke(); } ctx.fillStyle = kleur; ctx.fill(); }
/** Sneetje brood. */
export function sneetje(ctx: Ctx, x: number, y: number, k: number, hoek: number) { op(ctx, x, y, k, hoek, () => { const vorm = (d: number) => { ctx.beginPath(); ctx.moveTo(-13 + d, 15 - d); ctx.lineTo(-13 + d, -2); ctx.bezierCurveTo(-23 + d, -6, -18 + d, -17 + d, -8, -17 + d); ctx.lineTo(8, -17 + d); ctx.bezierCurveTo(18 - d, -17 + d, 23 - d, -6, 13 - d, -2); ctx.lineTo(13 - d, 15 - d); ctx.closePath(); }; vorm(0); vul(ctx, "#9a5a22", INKT, 3.5); vorm(4); vul(ctx, "#f0c070"); }); }

export const kunst = maakKunst({
  naam: "JUNK YARD",
  palet: { veld: [ROEST2, LILA, ZWART], rand: "#26222c", streep: [GEEL, ROOD], een: "#3fb6e8", twee: GEEL, licht: WIT, inkt: INKT, flipper: "#f4f6f8", band: "#1c1a20", bumper: [ROOD, WIT], doel: "#e8372a", helling: "210,228,240" },
  icons: {
    klok: "M4 11 12 4l8 7M6 9.500V20h12V9.500M12 11.500a3.500 3.500 0 1 0 .1 0M12 13.300V15l1.300 1", haan: "M12 21V8M8.500 21h7M4 9.500h14M18 9.500l-3-2.500M18 9.500l-3 2.500M7 9.500 5 7M7 9.500 5 12M12 8V4M9.500 4h5", tv: "M4 8h16v11H4ZM8 3.500 12 8l4-4.500M7 10.500h7v6H7ZM17 12v.1M17 15v.1",
    vis: "M8 4.500h8M8.500 4.500C4.500 6.500 3.500 10 3.500 12.800c0 4.200 3.500 7.200 8.500 7.200s8.500-3 8.500-7.200c0-2.800-1-6.300-5-8.300M8.500 13c2-2.700 5.500-2.700 7.500 0-2 2.700-5.500 2.700-7.500 0ZM8.500 13 6 11v4Z", prop: "M12 10.300a1.700 1.700 0 1 0 .1 0M10.300 12C7 14.500 3.500 14.500 2.500 12c1-2.500 4.500-2.500 7.800 0M13.700 12c3.300 2.500 6.800 2.500 7.800 0-1-2.500-4.500-2.500-7.800 0M12 13.700V20",
    fan: "M12 3a7.500 7.500 0 1 0 .1 0M12 10.500V5.500M12 10.500l4.300 2.800M12 10.500l-4.300 2.800M12 18v3M8 21h8", bad: "M3 11.500h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5ZM6 11.500V6a2 2 0 0 1 4 0M7.500 18.500l-1 2.500M16.500 18.500l1 2.500", fiets: "M6 12a4 4 0 1 0 .1 0M18 12a4 4 0 1 0 .1 0M6 16l3.500-7h6L18 16M9.500 9l3 7H6M12.500 16l3-7M8 6.500h3M14.500 6.500h2.500",
    rooster: "M5 10.500h14a1.500 1.500 0 0 1 1.500 1.500v7.500h-17V12A1.500 1.500 0 0 1 5 10.500ZM7.500 10.500V5.500h9v5M20.500 14h1.500M7 16h6", fohn: "M4 5.500h9a4.500 4.500 0 0 1 0 9H8l-4-2ZM8.500 14.500 10 21h3.500l-1-6.500M13.500 10v.1M20.500 7.500v5",
    winkel: "M6 8h12l1.200 12H4.800ZM9 8V6.500a3 3 0 0 1 6 0V8M9 12a3 3 0 0 0 6 0", kies: "M5 5h4v4H5ZM12 7h7M5 14h4v4H5ZM12 16h7", magisch: "M3 6.500h14.500l3.500 5v5.500H3ZM3 11.500h18M8 6.500v5M13 6.500v5M7 15.500a2 2 0 1 0 .1 0M17 15.500a2 2 0 1 0 .1 0", haal: "M12 5v14M5 12h14",
    "pijl-kraan": "M12 4a3.600 3.600 0 1 0 .1 0M7.300 12.300a3.600 3.600 0 1 0 .1 0M16.700 12.300a3.600 3.600 0 1 0 .1 0", super: "M4.500 19h15M5 16 4 7.500l4.500 3.500L12 5.500l3.500 5.500L20 7.500 19 16Z", jackpot: "M12 3.500l2.500 5.300 5.800.8-4.200 4 1 5.800-5.100-2.800-5.100 2.800 1-5.800-4.200-4 5.800-.8Z",
    brood: "M7 10.500C3.500 9 4.500 5 8 5h8c3.500 0 4.500 4 1 5.500V19H7Z", extra: "M12 4a8 8 0 1 0 .1 0M12 8.500v7M8.500 12h7", avontuur: "M12 3.500a8.500 8.500 0 1 0 .1 0M15.500 8.500l-2 5-5 2 2-5Z", tijd: "M12 4a8 8 0 1 0 .1 0M12 7.500V12l3 2",
    "a-radar": "M12 3.500a8.500 8.500 0 1 0 .1 0M12 12l5.500-5.500M12 8a4 4 0 1 0 .1 0M15.500 15.500v.1", "a-race": "M6 21V4M6 4.500h12.500L16 8.500l2.500 4H6", "a-toilet": "M6.500 3.500h4v7M6.500 3.500v9M5.500 11h13c0 4-2.500 6-5 6.500V20.500H8.500v-3c-2-1-3-3-3-6.500Z", "a-lucht": "M12 3l1.800 6 7.200 4v2l-7.200-1.800L13.300 18l2.200 1.500V21L12 20l-3.500 1v-1.500l2.200-1.500-.5-4.800L3 15v-2l7.200-4Z",
    "in-l": "M12 3v5M12 8a5 5 0 1 1-5 5", "in-r": "M12 3v5M12 8a5 5 0 1 1-5 5", "uit-l": "M5 12a7 7 0 1 1 2.200 5.100M5 18v-5h5", "uit-r": "M5 12a7 7 0 1 1 2.200 5.100M5 18v-5h5",
  },
  veld(ctx) {
    // ---------- Bovenin: roestig zand met schroot ----------
    ctx.fillStyle = ROEST2; ctx.fillRect(0, 0, 600, 420);
    for (let i = 0; i < 46; i++) { const x = 20 + ruis(i) * 540, y = 30 + ruis(i + 60) * 370, r = 7 + ruis(i + 120) * 15, k = i % 4; const kleur = ["#7a3d16", "#a65a22", "#6d3614", "#9a511e"][k]; if (k === 0) tandwiel(ctx, x, y, r, kleur, ROEST2); else if (k === 1) { disc(ctx, x, y, r * 0.8, kleur); disc(ctx, x, y, r * 0.4, ROEST2); } else op(ctx, x, y, 1, ruis(i + 7) * 3, () => { ctx.fillStyle = kleur; ctx.fillRect(-r, -r * 0.28, r * 2, r * 0.56); }); }
    // Het zand onder de kogel
    poly(ctx, [[188, 222], [240, 162], [240, 134], [328, 134], [330, 162], [380, 222], [390, 250], [388, 312], [366, 346], [330, 340], [200, 344], [194, 320]]); vul(ctx, ROEST, INKT, 4);
    ctx.save(); ctx.clip();
    for (let i = 0; i < 60; i++) { const x = 190 + ruis(i + 200) * 200, y = 140 + ruis(i + 260) * 200; op(ctx, x, y, 1, ruis(i) * 3, () => { poly(ctx, [[-6, 0], [-1, -4], [6, -1], [3, 4]]); ctx.fillStyle = [ROEST3, "#a4561e", "#d8883a"][i % 3]; ctx.fill(); }); }
    for (const [x, y, k, a] of [[222, 262, 1, 0.4], [346, 268, 1.1, -0.5], [232, 312, 0.8, -0.2], [340, 312, 0.9, 0.3]] as const) op(ctx, x, y, k, a, () => { poly(ctx, [[-22, 5], [-20, -3], [-10, -5], [-5, -12], [9, -12], [14, -4], [22, -2], [23, 5]]); vul(ctx, STAAL, INKT, 2.5); poly(ctx, [[-3, -9], [7, -9], [10, -5], [-6, -5]]); vul(ctx, INKT); disc(ctx, -12, 6, 5, INKT); disc(ctx, 13, 6, 5, INKT); });
    ctx.restore();
    // ---------- Het midden: de stad bij nacht ----------
    ctx.fillStyle = LILA; poly(ctx, [[96, 392], [200, 344], [366, 344], [400, 380], [470, 470], [462, 640], [128, 640], [112, 470]]); vul(ctx, LILA, INKT, 4);
    ctx.save(); ctx.clip();
    for (const [x, y, b] of [[232, 430, 30], [330, 426, 34], [250, 462, 24], [322, 462, 22], [206, 400, 20]] as const) lijn(ctx, LILA2, 7, [x - b, y + 5], [x - b * 0.3, y - 3], [x + b * 0.4, y + 2], [x + b, y - 6]);
    for (const [x, y, b, h] of [[246, 488, 22, 80], [264, 506, 16, 60], [300, 498, 18, 70], [320, 484, 20, 90], [398, 480, 22, 100], [414, 500, 20, 90], [180, 496, 14, 80], [232, 510, 14, 60]] as const) { ctx.fillStyle = "#3b5fb2"; ctx.fillRect(x, y, b, h); ctx.strokeStyle = INKT; ctx.lineWidth = 2; ctx.strokeRect(x, y, b, h); ctx.fillStyle = "#ffe08a"; for (let i = 0; i < 10; i++) if (ruis(x + i) > 0.42) ctx.fillRect(x + 4 + (i % 2) * (b / 2 - 1), y + 6 + Math.floor(i / 2) * 11, 4, 5); }
    ctx.restore();
    // Middenstrook met de ster onder de kogel
    poly(ctx, [[270, 262], [298, 262], [298, 508], [288, 556], [280, 556], [270, 508]]); vul(ctx, "#7c1f1c", INKT, 4); lijn(ctx, GEEL, 2.2, [274, 270], [274, 506], [283, 548]); lijn(ctx, GEEL, 2.2, [294, 270], [294, 506], [285, 548]);
    op(ctx, 284, 250, 1, 0.1, () => { poly(ctx, Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, q = i % 2 ? 19 : 34 + 13 * ((i * 5) % 3); return [Math.cos(a) * q, Math.sin(a) * q] as P; })); vul(ctx, ORANJE, INKT, 4); poly(ctx, Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, q = i % 2 ? 15 : 27 + 11 * ((i * 5) % 3); return [Math.cos(a) * q, Math.sin(a) * q] as P; })); vul(ctx, GEEL); });
    // Twee schilden: een bot voor de hond, een steeksleutel voor de uitvinder
    for (const x of [238, 330]) { disc(ctx, x, 374, 32, INKT); disc(ctx, x, 374, 29, "#2b3f9a"); disc(ctx, x, 374, 23, x < 284 ? "#d9b27a" : "#e9e4d6"); }
    op(ctx, 238, 374, 1, -0.5, () => bot(ctx, WIT, INKT));
    op(ctx, 330, 374, 1, 0.75, () => { ctx.beginPath(); ctx.roundRect(-3.5, -16, 7, 32, 3); ctx.moveTo(9, -17); ctx.arc(0, -17, 9, 0, 7); vul(ctx, STAAL, INKT, 3); ctx.fillStyle = "#e9e4d6"; ctx.fillRect(-3, -29, 6, 13); disc(ctx, 0, 15, 5.5, STAAL); disc(ctx, 0, 15, 2.4, INKT); });
    // ---------- De stroken naar de vijf schoten ----------
    // Toilet: zwart met een ketting aan beide kanten
    poly(ctx, [[100, 380], [148, 366], [196, 552], [152, 566]]); vul(ctx, ZWART, INKT, 4); ketting(ctx, [110, 404], [157, 558], "#a9c8f2"); ketting(ctx, [142, 382], [191, 548], "#a9c8f2");
    // Bus: een stukje weg
    poly(ctx, [[152, 368], [202, 360], [246, 554], [204, 560]]); vul(ctx, "#241d1c", INKT, 4); lijn(ctx, GEEL, 5, [157, 374], [206, 553]); lijn(ctx, GEEL, 5, [198, 370], [241, 548]);
    // Broodrooster en hond
    strook(ctx, [375, 352], [326, 520], 25, 21, ORANJE, INKT, 4); lijn(ctx, GEEL, 2, [365, 360], [320, 512]);
    strook(ctx, [396, 412], [342, 602], 46, 40, "#2a2024", INKT, 4); ketting(ctx, [374, 416], [326, 584], STAAL); ketting(ctx, [416, 428], [364, 606], STAAL);
    // Riool: groen slijm
    ctx.beginPath(); ctx.moveTo(424, 482); for (const [x, y, u, v] of [[416, 506, 410, 520], [396, 540, 398, 556], [378, 580, 382, 596], [362, 612, 366, 626], [354, 648, 366, 654], [384, 660, 394, 646], [400, 640, 404, 622], [424, 604, 424, 584], [446, 560, 444, 540], [466, 516, 466, 486]]) ctx.quadraticCurveTo(x, y, u, v); ctx.closePath(); vul(ctx, GROEN, INKT, 4);
    strook(ctx, [446, 492], [386, 640], 27, 21, "#22301a"); for (const [x, y, r] of [[404, 636, 4], [364, 636, 3.5], [430, 588, 4], [386, 570, 3], [452, 540, 3.5]] as const) disc(ctx, x, y, r, "#c9f27a");
    // ---------- De boog met de avonturen ----------
    ctx.beginPath(); ctx.moveTo(158, 606); ctx.quadraticCurveTo(246, 520, 338, 562); ctx.lineTo(362, 584); ctx.lineTo(350, 646); ctx.lineTo(308, 644); ctx.quadraticCurveTo(250, 602, 184, 632); ctx.closePath(); vul(ctx, HOUT, INKT, 4.5);
    ctx.beginPath(); ctx.moveTo(168, 606); ctx.quadraticCurveTo(248, 534, 336, 572); lijn(ctx, alpha("#ffffff", 0.16), 3);
    const boog = "ADVENTURES"; for (let i = 0; i < 10; i++) { const t = i / 9, x = 184 + t * 140, y = 569 - 16 * Math.sin(Math.PI * (0.12 + t * 0.78)), a = (0.5 - t) * -0.55; naam(ctx, boog[i], x + 1.6, y + 2, 18, "#2f62c4", "#2f62c4", a); naam(ctx, boog[i], x, y, 18, ORANJE, INKT, a); }
    // ---------- De blauwdruk ----------
    ctx.fillStyle = ZWART; ctx.fillRect(0, 650, 600, 460); poly(ctx, [[0, 640], [131, 640], [131, 660], [0, 780]]); ctx.fill(); poly(ctx, [[460, 640], [600, 640], [600, 780], [460, 660]]); ctx.fill();
    for (let i = 0; i < 150; i++) { const x = ruis(i + 300) * 600, y = 640 + ruis(i + 500) * 400, r = 0.7 + ruis(i + 700) * 1.6; disc(ctx, x, y, r, ["#ffffff", "#8fd3ff", "#ffd21f", "#c7c2d8"][i % 4]); }
    ctx.save(); poly(ctx, [[137, 640], [430, 640], [430, 912], [137, 912]]); vul(ctx, BLAUW, WIT, 5); ctx.clip();
    ctx.lineWidth = 0.8; ctx.strokeStyle = alpha(LIJN, 0.26); ctx.beginPath(); for (let x = 137; x < 432; x += 9.8) { ctx.moveTo(x, 640); ctx.lineTo(x, 912); } for (let y = 640; y < 914; y += 9.8) { ctx.moveTo(137, y); ctx.lineTo(430, y); } ctx.stroke();
    // Komeetspoor achter de machine
    for (const [d, k, dik] of [[0, alpha(WIT, 0.85), 4], [9, alpha("#8fd3ff", 0.8), 6], [-9, alpha("#8fd3ff", 0.6), 4], [18, alpha(WIT, 0.5), 2.5]] as const) { ctx.beginPath(); ctx.moveTo(340 + d * 0.4, 790 + d); ctx.quadraticCurveTo(392, 742 + d, 432, 676 + d * 1.4); lijn(ctx, k, dik); }
    ctx.restore();
    // De vliegende badkuip, van alles wat je vindt
    op(ctx, 262, 762, 1, -0.09, () => {
      ctx.save(); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.ellipse(6, 78, 70, 9, 0, 0, 7); vul(ctx, BLAUW2); ctx.restore();
      lijn(ctx, INKT, 9, [0, -4], [0, -66]); lijn(ctx, STAAL, 5, [0, -4], [0, -66]);
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -66); ctx.bezierCurveTo(s * 22, -82, s * 62, -80, s * 74, -68); ctx.bezierCurveTo(s * 60, -58, s * 22, -56, 0, -66); vul(ctx, "#eaf0f5", INKT, 3.5); lijn(ctx, ROOD, 4, [s * 58, -74], [s * 58, -62]); }
      disc(ctx, 0, -67, 8, INKT); disc(ctx, 0, -67, 5, ROOD);
      for (const [x, y, r] of [[-44, 56, 21], [48, 56, 21]] as const) { disc(ctx, x, y, r, INKT); disc(ctx, x, y, r - 5, BLAUW); ctx.strokeStyle = "#dfe6ec"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r - 5, 0, 7); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 5), y + Math.sin(a) * (r - 5)); } ctx.stroke(); disc(ctx, x, y, 4, ROOD); }
      ctx.beginPath(); ctx.moveTo(-78, -6); ctx.lineTo(78, -10); ctx.bezierCurveTo(80, 28, 60, 46, 34, 46); ctx.lineTo(-34, 46); ctx.bezierCurveTo(-62, 46, -80, 28, -78, -6); ctx.closePath(); vul(ctx, WIT, INKT, 4.5);
      ctx.beginPath(); ctx.moveTo(-70, 8); ctx.bezierCurveTo(-64, 34, -50, 40, -30, 40); lijn(ctx, "#c9c4d6", 5); ctx.beginPath(); ctx.roundRect(-84, -14, 168, 10, 5); vul(ctx, "#ffffff", INKT, 4);
      // Televisie en ventilator in de kuip
      ctx.beginPath(); ctx.roundRect(-58, -46, 42, 32, 4); vul(ctx, HOUT, INKT, 3.5); ctx.beginPath(); ctx.roundRect(-53, -41, 24, 22, 4); vul(ctx, "#a9d8ff", INKT, 2.5); disc(ctx, -22, -36, 2.4, GEEL); disc(ctx, -22, -28, 2.4, GEEL); lijn(ctx, INKT, 3, [-46, -60], [-38, -47], [-28, -61]);
      disc(ctx, 44, -34, 21, INKT); disc(ctx, 44, -34, 18, "#5d6b78"); for (let i = 0; i < 3; i++) op(ctx, 44, -34, 1, (i / 3) * Math.PI * 2, () => { ctx.beginPath(); ctx.ellipse(0, -9, 5.5, 8, 0.4, 0, 7); ctx.fillStyle = GEEL; ctx.fill(); }); disc(ctx, 44, -34, 4, INKT);
      for (let i = -2; i < 3; i++) { disc(ctx, i * 24, 18, 5, INKT); disc(ctx, i * 24, 18, 3, STAAL); }
    });
    sneetje(ctx, 362, 746, 0.78, 0.12); sneetje(ctx, 384, 739, 0.78, 0.24);
    // Kartonnen snijmat linksonder, met de broodrooster en de föhn
    poly(ctx, [[183, 864], [286, 864], [286, 948], [238, 962], [183, 962]]); vul(ctx, "#c39a55", INKT, 3.5); ctx.save(); ctx.clip(); ctx.strokeStyle = alpha("#6d4a1c", 0.45); ctx.lineWidth = 0.9; ctx.beginPath(); for (let i = 0; i < 12; i++) { ctx.moveTo(183 + i * 9.2, 864); ctx.lineTo(183 + i * 9.2, 966); ctx.moveTo(183, 864 + i * 9.2); ctx.lineTo(290, 864 + i * 9.2); } ctx.stroke(); ctx.restore();
    // Wat het is, bij elk lampje
    const kort: Record<string, readonly [string, number, number]> = { klok: ["CLOCK", 0, 21], haan: ["VANE", 28, 0], tv: ["TV", 23, 0], vis: ["FISH BOWL", 38, 0], prop: ["PROPELLER", -4, -22], fan: ["FAN", 0, 21], bad: ["BATH TUB", 0, 21], fiets: ["BICYCLE", 34, 0], rooster: ["TOASTER", 36, 0], fohn: ["DRYER", 31, 0] };
    for (const [id, , , x, y] of SCHROOT) { const [t, dx, dy] = kort[id]; ctx.fillStyle = INKT; ctx.beginPath(); ctx.roundRect(x - 15, y - 15, 30, 30, 5); ctx.fill(); naam(ctx, t, x + dx, y + dy, 9, id === "rooster" || id === "fohn" ? "#3a2410" : WIT, id === "rooster" || id === "fohn" ? "#d9b373" : BLAUW2); }
    // ---------- Namen bij de lampjes ----------
    for (const [t, x, y, a, k = WIT, m = 9] of [["TOILET", 135, 445, -0.1, WIT, 8.2], ["SHOP", 152, 499, -0.1], ["CHOOSE", 169, 541, -0.1, WIT, 8], ["BUS", 196, 440, -0.1], ["MAGIC", 211, 498, -0.1], ["JUNK", 221, 537, -0.1], ["CRANE", 284, 338, 0, GEEL], ["MULTI", 284, 389, 0, GEEL], ["SUPER", 284, 443, 0, GEEL], ["JACKPOT", 284, 497, 0, GEEL, 7.6], ["TOAST", 337, 476, 0.28, INKT], ["RADAR", 194, 612, -0.16], ["RACE", 227, 607, -0.06], ["TOILET", 261, 606, 0], ["AIR", 294, 613, 0.06], ["OUTER SPACE", 327, 628, 0.08, WIT, 7.6]] as const) naam(ctx, t, x, y, m, k, k === INKT ? ORANJE : INKT, a);
    naam(ctx, "EXTRA BALL", 395, 609, 7, WIT, INKT, 0.38); naam(ctx, "TIME", 379, 700, 9, WIT, BLAUW2); naam(ctx, "START", 396, 665, 9, WIT, BLAUW2);
    for (const [x, t] of [[41, "RECYCLE"], [527, "RECYCLE"]] as const) naam(ctx, t, x, 779, 7, WIT, INKT);
    disc(ctx, 284, 1000, 21, "#3a3540"); disc(ctx, 284, 1000, 18, INKT);
  },
  stijl: { paal: "glas:#f0f4f8", zijkant: "plastic:#2a2530", hoog: 1.2, gloed: "#ffb04a", gi: [[284, 200, 0.5, 60], [214, 300, 0.35, 50], [350, 300, 0.35, 50], [430, 520, 0.3, 50], [150, 600, 0.3, 50]] },
});
