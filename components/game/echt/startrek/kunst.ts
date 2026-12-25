import { alpha, type Ctx, disc, ei, maakKunst, naam, op, poly, ruis, vul } from "../kunst";
import { POOT, RUIT } from "./tafel";

const MID4 = 290, GEEL = "#ffd23e", ROOD = "#e8382c", WIT = "#f2f8ff", INKT = "#080a1e", BLAUW = "#2c4fd0", ORANJE = "#ff8a1f";

/** Planeet met een schaduwkant, streepvormige wolken en soms een ring. */
function planeet(ctx: Ctx, x: number, y: number, r: number, licht: string, donker: string, streep: string, ring?: string) {
  if (ring) { ctx.strokeStyle = INKT; ctx.lineWidth = r * 0.3; ei(ctx, x, y, r * 1.62, r * 0.42, -0.3); ctx.stroke(); ctx.strokeStyle = ring; ctx.lineWidth = r * 0.18; ctx.stroke(); }
  disc(ctx, x, y, r + 4, INKT); disc(ctx, x, y, r, licht);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  ctx.fillStyle = streep; for (const [d, b, s] of [[-0.62, 0.16, 0.2], [-0.2, 0.2, -0.3], [0.34, 0.24, 0.1]]) { ei(ctx, x + r * s, y + r * d, r * 0.95, r * b * 0.6, -0.16); ctx.fill(); }
  ctx.beginPath(); ctx.arc(x, y, r + 2, 0, 7); ctx.arc(x - r * 0.34, y - r * 0.3, r * 1.08, 0, 7, true); ctx.fillStyle = donker; ctx.fill("evenodd");
  ctx.restore();
  if (ring) { ctx.save(); ctx.beginPath(); ctx.translate(x, y); ctx.rotate(-0.3); ctx.rect(-r * 2, 0, r * 4, r); ctx.clip(); ctx.strokeStyle = INKT; ctx.lineWidth = r * 0.3; ei(ctx, 0, 0, r * 1.62, r * 0.42); ctx.stroke(); ctx.strokeStyle = ring; ctx.lineWidth = r * 0.18; ctx.stroke(); ctx.restore(); }
}
/** Ster met vier punten. */
const fonkel = (ctx: Ctx, x: number, y: number, r: number, kleur: string) => { ctx.fillStyle = kleur; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); };
/** Onze eigen raket, vliegt naar boven. */
function raket(ctx: Ctx) {
  for (const s of [-1, 1]) { // vinnen met kanon
    ctx.save(); ctx.scale(s, 1);
    ctx.beginPath(); ctx.moveTo(20, 8); ctx.quadraticCurveTo(54, 24, 56, 72); ctx.lineTo(40, 60); ctx.lineTo(18, 58); ctx.closePath(); vul(ctx, ROOD, INKT, 5);
    ctx.beginPath(); ctx.moveTo(24, 20); ctx.quadraticCurveTo(44, 32, 48, 56); ctx.quadraticCurveTo(38, 40, 22, 38); ctx.closePath(); ctx.fillStyle = "#ff7a5c"; ctx.fill();
    ctx.restore();
  }
  ctx.beginPath(); ctx.moveTo(0, -72); ctx.bezierCurveTo(30, -44, 34, 14, 20, 62); ctx.lineTo(-20, 62); ctx.bezierCurveTo(-34, 14, -30, -44, 0, -72); ctx.closePath(); vul(ctx, "#eef2fa", INKT, 5);
  ctx.save(); ctx.clip(); ctx.fillStyle = "#b9c3dc"; ctx.beginPath(); ctx.moveTo(8, -80); ctx.bezierCurveTo(18, -40, 20, 20, 8, 70); ctx.lineTo(50, 70); ctx.lineTo(50, -80); ctx.fill(); ctx.fillStyle = ROOD; ctx.beginPath(); ctx.moveTo(-40, -80); ctx.lineTo(40, -80); ctx.lineTo(40, -38); ctx.quadraticCurveTo(0, -26, -40, -38); ctx.fill(); ctx.fillStyle = GEEL; ctx.fillRect(-40, 36, 80, 8); ctx.restore();
  ctx.beginPath(); ctx.moveTo(0, -72); ctx.bezierCurveTo(30, -44, 34, 14, 20, 62); ctx.lineTo(-20, 62); ctx.bezierCurveTo(-34, 14, -30, -44, 0, -72); ctx.closePath(); ctx.strokeStyle = INKT; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-15, 60, 30, 12, 3); vul(ctx, "#5b6482", INKT, 4);
  disc(ctx, 0, 0, 23, INKT); disc(ctx, 0, 0, 19, "#8b95b4");
}

/** Klein raketje dat schuin omhoog vliegt, met een roze-witte streep erachter. */
function scheer(ctx: Ctx, van: readonly [number, number], naar: readonly [number, number]) {
  const h = Math.atan2(naar[0] - van[0], van[1] - naar[1]), l = Math.hypot(naar[0] - van[0], naar[1] - van[1]);
  op(ctx, naar[0], naar[1], 1, h, () => {
    poly(ctx, [[-11, 12], [11, 12], [7, l], [-7, l]]); vul(ctx, "#e24aa0", INKT, 3); poly(ctx, [[-5, 12], [5, 12], [3, l], [-3, l]]); ctx.fillStyle = WIT; ctx.fill();
    for (const z of [-1, 1]) { ctx.beginPath(); ctx.moveTo(z * 5, -8); ctx.quadraticCurveTo(z * 24, 6, z * 20, 28); ctx.lineTo(z * 6, 14); ctx.closePath(); vul(ctx, ROOD, INKT, 3); }
    ctx.beginPath(); ctx.moveTo(0, -46); ctx.bezierCurveTo(14, -28, 13, 0, 8, 16); ctx.lineTo(-8, 16); ctx.bezierCurveTo(-13, 0, -14, -28, 0, -46); ctx.closePath(); vul(ctx, "#eef2fa", INKT, 3.4);
    ctx.beginPath(); ctx.moveTo(0, -46); ctx.bezierCurveTo(8, -36, 10, -28, 11, -22); ctx.lineTo(-11, -22); ctx.bezierCurveTo(-10, -28, -8, -36, 0, -46); ctx.fillStyle = ROOD; ctx.fill(); disc(ctx, 0, -8, 4.6, "#2c4fd0");
  });
}
/** Groene knal achter een kristal, met lange punten opzij en omhoog. */
function knal(ctx: Ctx, x: number, y: number, r: number, lang: number) {
  const p = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, q = i % 2 ? r : i % 6 === 0 ? r + lang : r + lang * 0.4; return [x + Math.sin(a) * q, y - Math.cos(a) * q] as const; });
  poly(ctx, p); vul(ctx, "#27b35a", INKT, 4); poly(ctx, p.map(([a, b]) => [x + (a - x) * 0.78, y + (b - y) * 0.78] as const)); ctx.fillStyle = "#8af0a4"; ctx.fill();
}
/** Omtrek van de piramide boven de schacht. */
const PIRAMIDE: readonly (readonly [number, number])[] = [[254, 402], [326, 402], [374, 474], [206, 474]];

export const kunst = maakKunst({
  naam: "STAR TREK",
  palet: { veld: ["#0c0e1c", "#0a0b16", "#0b0a12"], rand: "#0d0d14", streep: [GEEL, ROOD], een: "#1b2350", twee: ROOD, licht: WIT, inkt: INKT, flipper: "#f7f7f2", band: ROOD, bumper: ["#f2f4f8", "#9aa4b8"], doel: "#f3ead2", helling: "225,235,248" },
  icons: { "schild-l": "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z", "schild-r": "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" },
  borden: [["SCANNER", 514, 466, 52, 16, ROOD, GEEL, 0.52]],
  veld(ctx) {
    // Zwarte hemel met sterren, en twee zachte nevels
    for (const [x, y, r, k] of [[150, 500, 90, "#23408f"], [430, 500, 90, "#23408f"], [470, 220, 110, "#3b2a55"], [180, 240, 90, "#1c2a55"]] as const) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, alpha(k, 0.6)); g.addColorStop(1, alpha(k, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 130; i++) disc(ctx, 26 + ruis(i) * 516, 30 + ruis(i + 200) * 960, 0.7 + ruis(i + 400) * 1.4, alpha(WIT, 0.35 + ruis(i + 600) * 0.5));
    for (const [x, y, r] of [[176, 226, 9], [420, 196, 8], [152, 520, 9], [424, 512, 12], [330, 340, 7]]) fonkel(ctx, x, y, r, alpha(WIT, 0.9));
    // Woestijnplaneet onderin, met een gloeiende horizon
    const land = () => { ctx.beginPath(); ctx.moveTo(22, 806); ctx.bezierCurveTo(140, 760, 200, 750, 284, 750); ctx.bezierCurveTo(368, 750, 428, 760, 546, 806); ctx.lineTo(546, 905); ctx.quadraticCurveTo(284, 930, 22, 905); ctx.closePath(); };
    const g = ctx.createLinearGradient(0, 750, 0, 905); g.addColorStop(0, "#ffd23e"); g.addColorStop(0.35, ORANJE); g.addColorStop(0.75, "#c9311c"); g.addColorStop(1, "#5e1410"); land(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INKT; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); land(); ctx.clip(); ctx.strokeStyle = alpha("#7a1a10", 0.55); ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(10, 822 + i * 11); ctx.quadraticCurveTo(284, 776 + i * 14, 558, 822 + i * 11); ctx.stroke(); }
    for (const [x, h, b] of [[136, 62, 17], [168, 40, 14], [196, 58, 12], [378, 56, 13], [408, 38, 14], [438, 64, 17]]) { poly(ctx, [[x - b, 906], [x - b * 0.7, 906 - h * 0.7], [x - b * 0.2, 906 - h], [x + b * 0.4, 906 - h * 0.86], [x + b * 0.8, 906 - h * 0.4], [x + b, 906]]); vul(ctx, "#7a1f16", INKT, 3); }
    ctx.restore();
    // Grote rode ster met twee poten waarin de lampjes liggen
    const ster = (d: number) => poly(ctx, ([[MID4, 484 - d * 2], [MID4 + 24 + d * 0.6, 566], [MID4 + 72 + d * 1.6, 578 - d], [MID4 + 50 + d, 640], [MID4 + 76 + d * 0.6, 744 + d], [MID4, 676 + d * 1.2], [MID4 - 76 - d * 0.6, 744 + d], [MID4 - 50 - d, 640], [MID4 - 72 - d * 1.6, 578 - d], [MID4 - 24 - d * 0.6, 566]] as const));
    ster(9); vul(ctx, GEEL, INKT, 4); ster(3); vul(ctx, "#8e1414", INKT, 3); ster(-3); ctx.fillStyle = ROOD; ctx.fill();
    // Goot met lampjes: twee donkere banden naar onze raket toe
    for (const z of [-1, 1]) { ctx.strokeStyle = INKT; ctx.lineWidth = 27; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(MID4 + z * (POOT[0][0] - MID4), POOT[0][1]); ctx.lineTo(MID4 + z * (POOT[4][0] - MID4), POOT[4][1]); ctx.stroke(); ctx.strokeStyle = "#3a0f16"; ctx.lineWidth = 21; ctx.stroke(); }
    scheer(ctx, [222, 612], [176, 500]); scheer(ctx, [358, 612], [404, 500]);
    // Ring voor Unlimited Millions
    disc(ctx, MID4, 636, 34, INKT); disc(ctx, MID4, 636, 31, ROOD); ctx.strokeStyle = GEEL; ctx.lineWidth = 2.6; ctx.setLineDash([4, 4.5]); ctx.beginPath(); ctx.arc(MID4, 636, 27.500, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    // Kristallen
    for (const [nr, [x, y]] of Object.entries(RUIT)) if (nr !== "4") knal(ctx, x, y, +nr > 6 && +nr < 9 ? 21 : 18, nr === "7" || nr === "8" ? 13 : nr === "6" || nr === "9" ? 6 : 11);
    knal(ctx, MID4, 566, 24, 14);
    // Twee ijsplaneten met een paarse gloed
    for (const x of [170, 410]) { const q = ctx.createRadialGradient(x, 664, 26, x, 664, 58); q.addColorStop(0, alpha("#7a4fd8", 0.95)); q.addColorStop(1, alpha("#7a4fd8", 0)); ctx.fillStyle = q; ctx.fillRect(x - 60, 604, 120, 120); planeet(ctx, x, 664, 36, "#2f6fe0", alpha(INKT, 0.35), alpha("#8fc4ff", 0.6)); naam(ctx, "ICE PLANET", x, 713, 12, WIT, INKT); }
    // De vlammenbaan rechts
    const vlam = (d: number) => { ctx.beginPath(); ctx.moveTo(528, 222 + d * 2.4); ctx.bezierCurveTo(538 - d * 0.2, 262, 552 - d, 276, 542 - d, 306); ctx.bezierCurveTo(554 - d, 318, 546 - d, 350, 536 - d, 372 - d); ctx.bezierCurveTo(520, 398 - d, 488 + d, 396 - d, 480 + d, 366 - d); ctx.bezierCurveTo(476 + d, 344, 488 + d, 330, 494 + d, 316); ctx.bezierCurveTo(488 + d, 296, 510 + d * 0.5, 262, 528, 222 + d * 2.4); ctx.closePath(); };
    vlam(0); vul(ctx, ROOD, INKT, 4); vlam(7); ctx.fillStyle = ORANJE; ctx.fill(); vlam(15); ctx.fillStyle = GEEL; ctx.fill();
    // Vloer van de transporter
    ei(ctx, 118, 344, 46, 22, -0.05); vul(ctx, ROOD, INKT, 4); for (const [x, y] of [[86, 336], [110, 330], [152, 340], [92, 354], [148, 354]]) disc(ctx, x, y, 3.6, WIT);
    // Onze raket, en het bedieningspaneel met de bonus
    op(ctx, MID4, 822, 0.94, 0, () => raket(ctx));
    ctx.beginPath(); ctx.moveTo(176, 884); ctx.quadraticCurveTo(290, 934, 404, 884); ctx.lineTo(412, 922); ctx.quadraticCurveTo(290, 978, 168, 922); ctx.closePath(); vul(ctx, "#aab4c4", INKT, 4.5);
    ctx.beginPath(); ctx.moveTo(182, 893); ctx.quadraticCurveTo(290, 942, 398, 893); ctx.strokeStyle = WIT; ctx.lineWidth = 3; ctx.stroke();
  },
  platen(ctx) {
    // De piramide boven de schacht, met plek voor tien kristallen
    poly(ctx, PIRAMIDE.map(([x, y]) => [x, y - 9] as const)); vul(ctx, "#2b7f56", INKT, 5); ctx.save(); ctx.clip();
    ctx.strokeStyle = "#0f3d2b"; ctx.lineWidth = 2.4; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(190, 393 + i * 18); ctx.lineTo(390, 393 + i * 18); ctx.stroke(); for (let j = 0; j < 12; j++) { ctx.beginPath(); ctx.moveTo(200 + j * 18 + (i % 2) * 9, 393 + i * 18 - 18); ctx.lineTo(200 + j * 18 + (i % 2) * 9, 393 + i * 18); ctx.stroke(); } }
    ctx.restore(); poly(ctx, PIRAMIDE.map(([x, y]) => [x, y - 9] as const)); ctx.strokeStyle = "#e24aa0"; ctx.lineWidth = 4; ctx.stroke();
  },
  dop(ctx, r, _aan, nr) { planeet(ctx, 0, 0, r * 0.46, nr === 3 ? "#ffb45c" : nr === 2 ? "#ff8f7a" : "#8fd0ff", alpha(INKT, 0.35), alpha(nr === 1 ? BLAUW : ROOD, 0.4), GEEL); },
  stijl: { paal: "glas:#e8382c", bumper: "glas:#e8eefc", zijkant: "plastic:#0d0d14", hoog: 1.25, gloed: "#ffe0b0", warm: "#ffe9d0", gi: [[300, 150, 0.4, 50], [294, 430, 0.4, 70]] },
});
