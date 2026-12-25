import { alpha, type Ctx, disc, ei, maakKunst, mix, naam, op, poly, vul } from "../kunst";
import { KISTEN, SCHUIN, TREDEN, VAKJES } from "./tafel";

const GEEL = "#ffc93c", GOUD = "#e0a526", ROOD = "#c9302c", WIT = "#fff6e2", INKT = "#14101c", HOUT = "#a5673a", PLANK = "#8f5530", DONKER = "#5a2f1c", NACHT = "#1d2c63", GROEN = "#4fa34a", STAAL = "#cfd6e2", PERKAMENT = "#f0d9a8";

/** De haak, met een leren manchet. Punt naar rechtsboven. */
function haak(ctx: Ctx) {
  const vorm = () => { ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(6, 0); ctx.bezierCurveTo(62, 0, 66, -46, 30, -50); ctx.bezierCurveTo(16, -51, 8, -42, 8, -32); };
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  vorm(); ctx.strokeStyle = INKT; ctx.lineWidth = 24; ctx.stroke(); vorm(); ctx.strokeStyle = STAAL; ctx.lineWidth = 15; ctx.stroke(); ctx.save(); ctx.translate(-0.5, -3.4); vorm(); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.4; ctx.stroke(); ctx.restore();
  poly(ctx, [[0.5, -33], [15.5, -33], [5, -12]]); vul(ctx, STAAL, INKT, 5); ctx.fillStyle = STAAL; ctx.fillRect(2.6, -38, 11, 8);
  ctx.beginPath(); ctx.moveTo(-34, -20); ctx.quadraticCurveTo(-26, 0, -34, 20); ctx.lineTo(-86, 27); ctx.quadraticCurveTo(-78, 0, -86, -27); ctx.closePath(); vul(ctx, ROOD, INKT, 5);
  ctx.beginPath(); ctx.moveTo(-34, -20); ctx.quadraticCurveTo(-26, 0, -34, 20); ctx.lineTo(-44, 21.4); ctx.quadraticCurveTo(-36, 0, -44, -21.4); ctx.closePath(); vul(ctx, GEEL, INKT, 4);
  for (const y of [-12, 0, 12]) disc(ctx, -66 + Math.abs(y) * -0.2, y, 3.4, GEEL);
}
/** Schatkist. Het lampje eronder is de voorkant. */
function kist(ctx: Ctx, x: number, y: number) {
  op(ctx, x, y, 1, 0, () => {
    ctx.beginPath(); ctx.roundRect(-14, -8, 28, 17, 2); vul(ctx, DONKER, INKT, 4);
    ctx.beginPath(); ctx.moveTo(-14.5, -5); ctx.lineTo(-14.5, -10); ctx.quadraticCurveTo(-14, -17, -6, -17); ctx.lineTo(6, -17); ctx.quadraticCurveTo(14, -17, 14.5, -10); ctx.lineTo(14.5, -5); ctx.closePath(); vul(ctx, HOUT, INKT, 3);
    ctx.fillStyle = GEEL; ctx.fillRect(-9.5, -15.5, 3, 9.5); ctx.fillRect(6.5, -15.5, 3, 9.5); ctx.beginPath(); ctx.roundRect(-3, -9.5, 6, 6, 1.5); vul(ctx, GEEL, INKT, 1.6);
  });
}
/** Schip van boven gezien, met de boeg naar de speler. Op het luik staan de treden van de achtbaan. */
function schip(ctx: Ctx) {
  const romp = (d: number) => { ctx.beginPath(); ctx.moveTo(-50 + d, -70 + d); ctx.quadraticCurveTo(0, -80 + d, 50 - d, -70 + d); ctx.bezierCurveTo(60 - d, -20, 58 - d, 34, 0, 104 - d * 1.5); ctx.bezierCurveTo(-58 + d, 34, -60 + d, -20, -50 + d, -70 + d); ctx.closePath(); };
  romp(0); vul(ctx, DONKER, INKT, 5); romp(6); vul(ctx, HOUT, INKT, 2.6);
  ctx.save(); romp(7); ctx.clip(); ctx.strokeStyle = alpha(INKT, 0.35); ctx.lineWidth = 2; for (let x = -48; x <= 48; x += 12) { ctx.beginPath(); ctx.moveTo(x, -80); ctx.lineTo(x, 104); ctx.stroke(); } ctx.restore();
  ctx.beginPath(); ctx.roundRect(-45, -58, 90, 84, 6); vul(ctx, INKT); ctx.beginPath(); ctx.roundRect(-42, -55, 84, 78, 4); ctx.fillStyle = "#3a1d12"; ctx.fill();
  // Mast met kraaiennest
  disc(ctx, 0, 52, 16, INKT); disc(ctx, 0, 52, 13, PLANK); ctx.strokeStyle = GEEL; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, 52, 9.5, 0, 7); ctx.stroke(); disc(ctx, 0, 52, 5, DONKER);
}
/** Krokodil die naar een klok hapt. De klok is het lampje op 0,0. */
function krokodil(ctx: Ctx) {
  ctx.beginPath(); ctx.moveTo(-23, 23); ctx.lineTo(30, 6); ctx.lineTo(26, -4); ctx.lineTo(-25, -24); ctx.quadraticCurveTo(-33, -31, -25, -37); ctx.quadraticCurveTo(-18, -41, -12, -35); ctx.lineTo(24, -28); ctx.bezierCurveTo(26, -42, 46, -42, 48, -26); ctx.bezierCurveTo(74, -14, 84, 26, 76, 82); ctx.lineTo(38, 74); ctx.bezierCurveTo(38, 54, 22, 42, 2, 42); ctx.lineTo(-16, 40); ctx.quadraticCurveTo(-32, 34, -23, 23); ctx.closePath(); vul(ctx, GROEN, INKT, 4.5);
  ctx.beginPath(); ctx.moveTo(-14, 34); ctx.bezierCurveTo(26, 30, 50, 44, 50, 76); ctx.lineTo(40, 74); ctx.bezierCurveTo(40, 54, 22, 41, -14, 38); ctx.closePath(); ctx.fillStyle = "#cfe08a"; ctx.fill();
  for (const [x, y] of [[58, -8], [67, 12], [71, 34]]) disc(ctx, x, y, 3.4, "#34793a");
  disc(ctx, 37, -26, 7, WIT); ctx.strokeStyle = INKT; ctx.lineWidth = 3; ctx.stroke(); ei(ctx, 35, -25.5, 2.4, 4.4); ctx.fillStyle = INKT; ctx.fill(); disc(ctx, -21, -32, 2, INKT);
  for (const [x, y] of [[-20, -22], [-12, -19]]) { poly(ctx, [[x - 3.6, y - 1], [x + 4, y + 2], [x - 0.6, y + 8]]); vul(ctx, WIT, INKT, 2); }
  for (const [x, y] of [[-17, 21], [-9, 18.6]]) { poly(ctx, [[x - 3.6, y + 1], [x + 4, y - 1.4], [x - 0.6, y - 7.5]]); vul(ctx, WIT, INKT, 2); }
}
/** Gouden zeeslang die uit de hoek omhoog komt. Kijkt naar rechts. */
function zeeslang(ctx: Ctx) {
  const lijf = () => { ctx.beginPath(); ctx.moveTo(276, 1030); ctx.bezierCurveTo(248, 1004, 226, 984, 204, 966); ctx.bezierCurveTo(176, 942, 172, 916, 190, 898); };
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const [x, y, h] of [[173, 922, -1.5], [180, 943, -1.1], [196, 961, -0.8], [216, 977, -0.7]] as const) op(ctx, x, y, 1, h, () => { poly(ctx, [[-7, 2], [0, -13], [7, 2]]); vul(ctx, ROOD, INKT, 3); });
  lijf(); ctx.strokeStyle = INKT; ctx.lineWidth = 29; ctx.stroke(); lijf(); ctx.strokeStyle = GOUD; ctx.lineWidth = 21; ctx.stroke(); lijf(); ctx.setLineDash([3, 8]); ctx.lineCap = "butt"; ctx.strokeStyle = alpha(DONKER, 0.55); ctx.lineWidth = 21; ctx.stroke(); ctx.setLineDash([]);
  op(ctx, 198, 893, 1, 0.12, () => {
    poly(ctx, [[-18, -2], [-30, -16], [-12, -13]]); vul(ctx, ROOD, INKT, 3);
    ctx.beginPath(); ctx.moveTo(-18, 8); ctx.bezierCurveTo(-24, -14, -2, -22, 12, -15); ctx.quadraticCurveTo(28, -13, 36, -6); ctx.quadraticCurveTo(38, 2, 28, 3); ctx.lineTo(10, 4); ctx.lineTo(27, 9); ctx.quadraticCurveTo(24, 16, 8, 16); ctx.bezierCurveTo(-6, 18, -16, 16, -18, 8); ctx.closePath(); vul(ctx, GOUD, INKT, 3.6);
    disc(ctx, 6, -7, 5, WIT); ctx.strokeStyle = INKT; ctx.lineWidth = 2.4; ctx.stroke(); disc(ctx, 7.6, -6.6, 2, INKT); disc(ctx, 30, -4.6, 1.5, INKT);
  });
}
/** Oude schatkaart met een eiland, een stippellijn en een kruis. */
function kaart(ctx: Ctx) {
  const rand: (readonly [number, number])[] = [[-56, -66], [-30, -70], [-8, -65], [18, -71], [44, -67], [57, -69], [54, -36], [59, -10], [54, 22], [58, 48], [53, 68], [26, 64], [4, 70], [-22, 65], [-48, 70], [-58, 66], [-54, 34], [-59, 6], [-54, -28]];
  poly(ctx, rand); vul(ctx, PERKAMENT, INKT, 4.5); ctx.save(); poly(ctx, rand); ctx.clip(); ctx.strokeStyle = alpha("#b98a4a", 0.6); ctx.lineWidth = 9; poly(ctx, rand); ctx.stroke(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-34, 14); ctx.bezierCurveTo(-46, -20, -20, -46, 6, -42); ctx.bezierCurveTo(24, -52, 44, -30, 36, -8); ctx.bezierCurveTo(46, 14, 26, 36, 4, 30); ctx.bezierCurveTo(-10, 44, -32, 36, -34, 14); ctx.closePath(); vul(ctx, "#a9c98a", "#6b4a26", 3);
  ctx.setLineDash([6, 5]); ctx.lineCap = "butt"; ctx.beginPath(); ctx.moveTo(-26, 16); ctx.bezierCurveTo(-14, -20, 2, 20, 18, -14); ctx.strokeStyle = "#6b4a26"; ctx.lineWidth = 3.6; ctx.stroke(); ctx.setLineDash([]);
  ctx.lineCap = "round"; ctx.strokeStyle = ROOD; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(12, -31); ctx.lineTo(26, -17); ctx.moveTo(26, -31); ctx.lineTo(12, -17); ctx.stroke();
  ctx.strokeStyle = alpha("#6b4a26", 0.7); ctx.lineWidth = 2.6; for (const [x, y] of [[-38, 50], [-20, 54], [30, 50]]) { ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.quadraticCurveTo(x - 3.5, y - 5, x, y); ctx.quadraticCurveTo(x + 3.5, y - 5, x + 7, y); ctx.stroke(); }
}

export const kunst = maakKunst({
  naam: "HOOK",
  palet: { veld: ["#5cb4e0", "#3f8fcb", "#285a9a"], rand: "#1a1430", streep: [GEEL, ROOD], een: GOUD, twee: ROOD, licht: WIT, inkt: INKT, flipper: "#f0b429", band: ROOD, bumper: ["#17141c", GEEL], doel: "#3f9be0", helling: "235,240,245" },
  veld(ctx) {
    // Warme gloed onder de spiraal, bij de bumpers
    const g = ctx.createRadialGradient(262, 300, 20, 262, 300, 190); g.addColorStop(0, "#ffd44a"); g.addColorStop(0.5, alpha("#ffc02e", 0.85)); g.addColorStop(1, alpha("#ffc02e", 0)); ctx.fillStyle = g; ctx.fillRect(60, 100, 400, 400);
    // Golven
    ctx.strokeStyle = alpha(WIT, 0.3); ctx.lineWidth = 3; ctx.lineCap = "round"; for (const [x, y] of [[182, 748], [140, 772], [150, 906], [236, 640], [386, 652], [392, 876], [420, 780], [496, 748], [52, 740], [470, 600], [222, 726], [360, 652]]) { ctx.beginPath(); ctx.moveTo(x - 13, y); ctx.quadraticCurveTo(x - 6.5, y - 7, x, y); ctx.quadraticCurveTo(x + 6.5, y - 7, x + 13, y); ctx.stroke(); }
    // Piratenstad achter de vier doelen
    ctx.fillStyle = "#4a2236"; ctx.fillRect(22, 500, 46, 200); for (const [y, k] of [[578, "#7a3a2a"], [612, "#5a4a7a"]] as const) { ctx.beginPath(); ctx.roundRect(26, y - 16, 36, 32, 3); vul(ctx, k, INKT, 3); } for (const y of [544, 648, 672]) { ctx.beginPath(); ctx.roundRect(26, y - 9, 36, 18, 3); vul(ctx, "#6a3050", INKT, 3); }
    // Schip met de treden van de achtbaan
    op(ctx, (TREDEN[2][0] + TREDEN[3][0]) / 2 + 2, (TREDEN[2][1] + TREDEN[3][1]) / 2 + 16, 1, -0.14, () => schip(ctx));
    // Negen schatkisten, en gele pijlen bij de drie doelen links
    KISTEN.forEach(([x, y]) => kist(ctx, x, y)); for (const [x, y] of KISTEN.slice(6)) { poly(ctx, [[x - 22, y - 9], [x - 32, y - 3], [x - 22, y + 3]]); vul(ctx, GEEL, INKT, 3); }
    // Venster met de nacht, en twee vlammen die naar de schedel wijzen
    ctx.beginPath(); ctx.roundRect(246, 582, 110, 48, 7); vul(ctx, NACHT, INKT, 5); ctx.beginPath(); ctx.roundRect(249.5, 585.5, 103, 41, 5); ctx.strokeStyle = GEEL; ctx.lineWidth = 2.4; ctx.stroke();
    for (const [x, y, r] of [[258, 596, 1.5], [264, 616, 1.2], [301, 594, 1.4], [301, 618, 1.7], [342, 598, 1.6], [338, 617, 1.2]]) disc(ctx, x, y, r, WIT);
    poly(ctx, [[250, 566], [240, 559], [240, 580], [262, 580], [340, 580], [362, 580], [362, 559], [352, 566]]); vul(ctx, "#b07a18", INKT, 3); ctx.beginPath(); ctx.roundRect(254, 558, 94, 18, 3); vul(ctx, GEEL, INKT, 3.6); naam(ctx, "MODE", 301, 567.5, 14, INKT, GEEL);
    // Klokken en de krokodil
    for (const [x, y] of [[408, 416], [480, 420]]) { disc(ctx, x, y, 17.5, INKT); disc(ctx, x, y, 15.5, ROOD); }
    op(ctx, 428, 474, 1, 0, () => krokodil(ctx)); disc(ctx, 428, 474, 16.5, INKT); disc(ctx, 428, 474, 14.5, GOUD);
    // Honkballen
    [0, 1, 2].forEach((i) => { disc(ctx, 433 - i * 14, 561 + i * 27, 15.5, INKT); disc(ctx, 433 - i * 14, 561 + i * 27, 13.5, WIT); ctx.strokeStyle = ROOD; ctx.lineWidth = 2; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(433 - i * 14 + k * 17, 561 + i * 27, 9, k > 0 ? 2.2 : -0.95, k > 0 ? 4.08 : 0.95); ctx.stroke(); } });
    op(ctx, 286, 730, 0.95, -0.05, () => kaart(ctx));
    // Rode vlag met de zes opdrachten
    const [bx, by] = VAKJES[0], [ox, oy] = VAKJES[5], lang = Math.hypot(ox - bx, oy - by), p = (u: number, v: number) => [bx + u * Math.cos(SCHUIN) + (v * (ox - bx)) / lang, by + u * Math.sin(SCHUIN) + (v * (oy - by)) / lang] as const;
    const vlag = (d: number) => { ctx.beginPath(); ctx.moveTo(...p(-30 - d, -52)); ctx.lineTo(...p(30 + d, -52)); ctx.bezierCurveTo(...p(38 + d, 0), ...p(24 + d, 60), ...p(31 + d, lang + 22 + d)); ctx.lineTo(...p(0, lang + 15 + d)); ctx.lineTo(...p(-31 - d, lang + 22 + d)); ctx.bezierCurveTo(...p(-37 - d, 60), ...p(-23 - d, 0), ...p(-30 - d, -52)); ctx.closePath(); };
    vlag(5); vul(ctx, GEEL, INKT, 5); vlag(0); vul(ctx, "#b3221f", INKT, 2);
    ctx.lineCap = "round"; for (const [k, b] of [[INKT, 13], [HOUT, 7.5]] as const) { ctx.strokeStyle = k; ctx.lineWidth = b; ctx.beginPath(); ctx.moveTo(...p(-40, -54)); ctx.lineTo(...p(40, -54)); ctx.stroke(); }
    for (const u of [-42, 42]) { disc(ctx, ...p(u, -54), 7, INKT); disc(ctx, ...p(u, -54), 4.6, GEEL); }
    // Kompas
    op(ctx, 206, 806, 1, 0.2, () => { ctx.strokeStyle = alpha(WIT, 0.55); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(0, 0, 25, 0, 7); ctx.stroke(); for (let i = 0; i < 8; i++) op(ctx, 0, 0, 1, (i * Math.PI) / 4, () => { const r = i % 2 ? 17 : 34; poly(ctx, [[0, -r], [5, -6], [0, 0]]); ctx.fillStyle = alpha(i ? WIT : ROOD, 0.9); ctx.fill(); poly(ctx, [[0, -r], [-5, -6], [0, 0]]); ctx.fillStyle = alpha(i ? "#a9d2ee" : "#ee7a62", 0.9); ctx.fill(); }); });
    // Zwarte waaier met de bonus
    ctx.beginPath(); ctx.moveTo(190, 1012); ctx.arc(284, 1012, 96, Math.PI, 0); ctx.closePath(); vul(ctx, INKT); ctx.beginPath(); ctx.arc(284, 1012, 91, Math.PI, 0); ctx.strokeStyle = GOUD; ctx.lineWidth = 3.4; ctx.stroke();
    for (const s of [1, -1]) { ctx.save(); ctx.translate(284, 0); ctx.scale(s, 1); ctx.translate(-284, 0); zeeslang(ctx); ctx.restore(); }
    disc(ctx, 284, 992, 20, INKT); disc(ctx, 284, 992, 17.5, GOUD);
    op(ctx, 281, 901, -0.58, -0.55, () => haak(ctx));
    // Losse knikkers in de buitenbanen
    for (const [x, y, r, k] of [[34, 930, 7, "#3f9fd8"], [50, 944, 6, "#e2574a"], [33, 952, 5, "#5fc06a"], [534, 930, 7, "#5fc06a"], [518, 944, 6, "#3f9fd8"], [535, 952, 5, "#e2574a"]] as const) { disc(ctx, x, y, r + 2, INKT); disc(ctx, x, y, r, k); disc(ctx, x - r * 0.3, y - r * 0.35, r * 0.3, mix(k, "#ffffff", 0.7)); }
  },
  dop(ctx, r) { // eiland met een palm, wit op zwart
    op(ctx, 0, 1, r / 30, 0, () => {
      ctx.strokeStyle = WIT; ctx.lineCap = "round"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-2, 11); ctx.quadraticCurveTo(-4, 0, 2, -7); ctx.stroke(); ei(ctx, 0, 13, 13, 3.6); ctx.fillStyle = WIT; ctx.fill();
      for (const a of [-2.7, -2, -1.1, -0.4, 0.2]) { ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(2, -7); ctx.quadraticCurveTo(2 + Math.cos(a) * 9, -7 + Math.sin(a) * 9 - 3, 2 + Math.cos(a) * 13, -4 + Math.sin(a) * 9); ctx.stroke(); }
    });
  },
  stijl: { paal: "glas:#d3261f", bumper: "glas:#ffb52e", zijkant: "plastic:#1a1430", hoog: 1.25, gloed: "#ffc860", gi: [[262, 330, 0.5, 50], [430, 500, 0.3, 60]] },
});
