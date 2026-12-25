import { alpha, type Ctx, disc, ei, maakKunst, naam, op, poly, schild, stralen, vul } from "../kunst";

const GEEL = "#ffcf33", ORANJE = "#f08a1c", INKT = "#1a1030", BLAUW = "#2b6fb8", ROZE = "#f2a0b4", GRIJS = "#9aa4b8", WIT = "#fff6e2", ROOD = "#d8322a";

/** Een muis van opzij, kijkt naar rechts. Ongeveer 100 breed. */
function muis(ctx: Ctx, vacht: string, shirt: string) {
  ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.strokeStyle = INKT;
  ctx.beginPath(); ctx.moveTo(-34, 26); ctx.bezierCurveTo(-78, 34, -70, -18, -96, -8); ctx.strokeStyle = INKT; ctx.lineWidth = 8; ctx.stroke(); ctx.strokeStyle = ROZE; ctx.lineWidth = 4; ctx.stroke(); // staart
  ei(ctx, -6, 14, 40, 26, -0.12); vul(ctx, vacht, INKT, 4);
  ctx.save(); ei(ctx, -6, 14, 40, 26, -0.12); ctx.clip(); ctx.fillStyle = shirt; ctx.fillRect(-60, -14, 52, 60); ctx.restore(); ei(ctx, -6, 14, 40, 26, -0.12); ctx.strokeStyle = INKT; ctx.lineWidth = 4; ctx.stroke();
  for (const x of [-26, 8, 20]) { ei(ctx, x, 40, 13, 6); vul(ctx, ROZE, INKT, 3); }
  ei(ctx, 18, -30, 17, 19, 0.2); vul(ctx, vacht, INKT, 4); ei(ctx, 18, -30, 10, 12, 0.2); vul(ctx, ROZE); // achterste oor
  ctx.beginPath(); ctx.moveTo(6, -8); ctx.bezierCurveTo(16, -34, 46, -28, 66, -2); ctx.bezierCurveTo(70, 6, 62, 12, 50, 12); ctx.bezierCurveTo(30, 18, 6, 14, 6, -8); ctx.closePath(); vul(ctx, vacht, INKT, 4);
  ei(ctx, 2, -28, 20, 22, -0.2); vul(ctx, vacht, INKT, 4); ei(ctx, 2, -28, 12, 14, -0.2); vul(ctx, ROZE);
  disc(ctx, 66, 0, 6, INKT); disc(ctx, 64, -2, 2, WIT); ei(ctx, 38, -10, 6, 8); vul(ctx, WIT, INKT, 2.5); disc(ctx, 40, -8, 3.4, INKT);
  ctx.strokeStyle = INKT; ctx.lineWidth = 2; for (const d of [-4, 2, 8]) { ctx.beginPath(); ctx.moveTo(56, 4); ctx.lineTo(80, d + 4); ctx.stroke(); }
}
/** Punt kaas met gaten. */
function kaas(ctx: Ctx, b: number, h: number) {
  poly(ctx, [[-b, h * 0.5], [b * 0.9, -h * 0.5], [b, h * 0.1], [b, h * 0.62], [-b, h * 0.62]]); vul(ctx, GEEL, INKT, 5);
  poly(ctx, [[-b, h * 0.5], [b * 0.9, -h * 0.5], [b, h * 0.1]]); vul(ctx, "#ffe27a", INKT, 4);
  ctx.save(); poly(ctx, [[-b, h * 0.5], [b, h * 0.1], [b, h * 0.62], [-b, h * 0.62]]); ctx.clip();
  for (const [x, y, r] of [[-0.5, 0.52, 0.09], [-0.1, 0.42, 0.13], [0.35, 0.5, 0.1], [0.7, 0.3, 0.14]]) disc(ctx, b * x, h * y, b * r, ORANJE);
  ctx.restore();
}
function klapval(ctx: Ctx) {
  ctx.beginPath(); ctx.roundRect(-46, -27, 92, 54, 6); vul(ctx, "#c98a4a", INKT, 4);
  ctx.strokeStyle = alpha("#7a4a1e", 0.5); ctx.lineWidth = 2; for (const y of [-14, 0, 14]) { ctx.beginPath(); ctx.moveTo(-42, y); ctx.lineTo(42, y + 2); ctx.stroke(); }
  ctx.strokeStyle = "#d9dde6"; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(0, -21, 38, 42, 5); ctx.stroke();
  ctx.lineWidth = 7; ctx.strokeStyle = "#aeb4c2"; ctx.beginPath(); ctx.moveTo(0, -23); ctx.lineTo(0, 23); ctx.stroke();
  op(ctx, -24, 2, 0.26, 0, () => kaas(ctx, 50, 60));
}

export const kunst = maakKunst({
  naam: "MOUSIN' AROUND",
  palet: { veld: ["#5a2a86", "#2b6fb8", "#1c3d7a"], rand: "#3a1c5c", streep: [GEEL, ROOD], een: GEEL, twee: ROOD, licht: WIT, inkt: INKT, flipper: "#fff6e2", band: "#e2342a", bumper: [GEEL, ORANJE], doel: "#ffe9a8", helling: "255,210,80" },
  icons: {},
  veld(ctx) {
    // Keukenvloer in perspectief
    ctx.save(); ctx.beginPath(); ctx.rect(0, 470, 600, 640); ctx.clip();
    for (let j = 0; j < 15; j++) for (let i = -9; i < 10; i++) { const y0 = 470 + j * 44, y1 = y0 + 44, k0 = 34 + j * 4.2, k1 = k0 + 4.2; if ((i + j) % 2) continue; poly(ctx, [[284 + i * k0, y0], [284 + (i + 1) * k0, y0], [284 + (i + 1) * k1, y1], [284 + i * k1, y1]]); ctx.fillStyle = alpha("#bfe4ff", 0.16); ctx.fill(); }
    ctx.restore();
    // Muur met plint en lambrisering
    ctx.fillStyle = alpha("#ffffff", 0.05); for (let x = 20; x < 600; x += 34) ctx.fillRect(x, 0, 16, 440);
    ctx.fillStyle = "#e9d3a6"; ctx.fillRect(0, 438, 600, 30); ctx.fillStyle = "#b88d52"; ctx.fillRect(0, 462, 600, 9); ctx.fillStyle = INKT; ctx.fillRect(0, 434, 600, 4); ctx.fillRect(0, 471, 600, 3);
    // Het muizengat, met licht eruit
    const g = ctx.createRadialGradient(420, 470, 4, 420, 470, 120); g.addColorStop(0, alpha(GEEL, 0.75)); g.addColorStop(1, alpha(GEEL, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(410, 474, 120, 0, Math.PI); ctx.fill();
    // Grote ronde kaas als hart van de tafel
    schild(ctx, 284, 676, 172, GEEL, INKT, 6);
    ctx.save(); ctx.beginPath(); ctx.arc(284, 676, 172, 0, 7); ctx.clip();
    stralen(ctx, 284, 676, 180, 18, alpha("#fff0b0", 0.45));
    for (const [x, y, r] of [[164, 610, 20], [408, 700, 26], [180, 724, 14], [392, 590, 13], [318, 812, 22], [240, 826, 12]]) { disc(ctx, x, y, r, ORANJE); ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = "#c96a0c"; ctx.lineWidth = 5; ctx.stroke(); }
    ctx.restore();
    disc(ctx, 284, 640, 38, INKT); disc(ctx, 284, 640, 33, "#ffe9a8");
    op(ctx, 282, 722, 0.62, 0, () => muis(ctx, GRIJS, ROOD));
    // Muizen op pad, en een klapval bij elke val
    op(ctx, 196, 536, 0.5, -0.12, () => muis(ctx, "#c9a27a", BLAUW));
    op(ctx, 448, 762, -0.46, 0.2, () => muis(ctx, GRIJS, "#48a860"));
    op(ctx, 122, 726, 0.42, 0.35, () => klapval(ctx)); op(ctx, 460, 706, 0.42, -0.35, () => klapval(ctx));
    op(ctx, 188, 900, 0.34, -0.2, () => kaas(ctx, 60, 70)); op(ctx, 384, 902, -0.34, 0.2, () => kaas(ctx, 60, 70));
    // Voetstapjes van de lus naar het gat
    for (let i = 0; i < 8; i++) { const t = i / 7, x = 232 + t * 140, y = 520 + Math.sin(t * 3.1) * 10; op(ctx, x, y + (i % 2 ? 6 : -6), 1, 0.1, () => { ei(ctx, 0, 0, 5, 3.4); vul(ctx, alpha(ROZE, 0.75)); for (const a of [-3.4, 0, 3.4]) disc(ctx, 6, a, 1.6, alpha(ROZE, 0.75)); }); }
    naam(ctx, "BIG LOOP", 51, 420, 13, GEEL, INKT, -Math.PI / 2);
    naam(ctx, "BONUS", 284, 836, 13, WIT, INKT);
  },
  dop(ctx, r, _aan, nr) { op(ctx, nr === 2 ? -2 : -1, 3, (r / 62) * (nr === 2 ? -1 : 1), 0, () => { if (nr === 3) kaas(ctx, 44, 50); else muis(ctx, GRIJS, ROOD); }); },
  stijl: { paal: "glas:#ffcf33", bumper: "glas:#ff9a20", zijkant: "plastic:#2a1444", hoog: 1.2, gloed: "#ffb030" },
});
