import { alpha, type Ctx, disc, ei, maakKunst, naam, op, poly, stralen, vul } from "../kunst";
import { KAARTEN, VLIEG, VRIEND } from "./tafel";

const GEEL = "#f7b51e", ORANJE = "#e8781c", ROOD = "#b92a14", INKT = "#1a0d08", WIT = "#fff0d0", BLAD = "#1c6a35", BLAD2 = "#3f9a3a", BLAUW = "#2b4fa3", BLAUW2 = "#1c3372", STEEN = "#d98f4f";

/** Groot blad met een nerf, wijst omhoog. */
function blad(ctx: Ctx, l: number, b: number, kleur: string) {
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-b, -l * 0.3, -b * 0.8, -l * 0.75, 0, -l); ctx.bezierCurveTo(b * 0.8, -l * 0.75, b, -l * 0.3, 0, 0); vul(ctx, kleur, INKT, 3.500);
  ctx.strokeStyle = alpha("#0a2a14", 0.55); ctx.lineWidth = 2.500; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -l * 0.9); ctx.stroke();
}
const bos = (ctx: Ctx, x: number, y: number, k: number, hoeken: readonly number[]) => hoeken.forEach((h, i) => op(ctx, x, y, k, h, () => blad(ctx, 104 - (i % 2) * 16, 19, i % 2 ? BLAD2 : BLAD)));
/** Gekleurde baan met een donkere rand, zoals die naar de schoten lopen. */
const strook = (ctx: Ctx, p: readonly (readonly [number, number])[], kleur: string) => { poly(ctx, p); vul(ctx, kleur, INKT, 5); };
/** Een zuil van de poort, met een blauw kapiteel. */
const zuil = (ctx: Ctx, x: number, y: number, h: number) => op(ctx, x, y, 1, 0, () => {
  ctx.fillStyle = BLAUW; ctx.fillRect(-13, 0, 26, h); ctx.fillStyle = "#4f7ad0"; ctx.fillRect(-13, 0, 6, h); ctx.fillStyle = BLAUW2; ctx.fillRect(8, 0, 5, h);
  poly(ctx, [[-23, -22], [23, -22], [15, 0], [-15, 0]]); vul(ctx, "#4f7ad0", INKT, 3); ctx.fillStyle = "#6fd0d8"; for (const q of [-12, -4, 4, 12]) { poly(ctx, [[q - 3, -20], [q + 3, -20], [q, -6]]); ctx.fill(); }
});
/** Gouden schijf met een eigen afgodsbeeld erop, in het hart van de zonnestralen. */
function schijf(ctx: Ctx, x: number, y: number) {
  disc(ctx, x, y, 60, INKT); disc(ctx, x, y, 56, "#8a4a18"); disc(ctx, x, y, 49, INKT); disc(ctx, x, y, 46, GEEL);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; op(ctx, x + Math.cos(a) * 52.500, y + Math.sin(a) * 52.500, 1, a, () => { ctx.fillStyle = i % 2 ? "#ffd76a" : ROOD; ctx.fillRect(-2.200, -4, 4.400, 8); }); }
  op(ctx, x, y, 1, 0, () => {
    const vlak = (p: readonly (readonly [number, number])[], kleur: string, dik = 3) => { poly(ctx, p); vul(ctx, kleur, INKT, dik); };
    vlak([[-10, -40], [10, -40], [10, -31], [20, -31], [20, -22], [30, -22], [30, 4], [24, 22], [12, 34], [-12, 34], [-24, 22], [-30, 4], [-30, -22], [-20, -22], [-20, -31], [-10, -31]], "#e09a1c", 4);
    vlak([[-24, -12], [24, -12], [24, -6], [-24, -6]], "#ffd76a", 2.500); for (const q of [-1, 1]) vlak([[q * 6, -3], [q * 21, -3], [q * 19, 6], [q * 8, 6]], "#2f9e6a", 2.500);
    vlak([[-4, -6], [4, -6], [7, 13], [-7, 13]], "#ffd76a", 2.500); vlak([[-14, 18], [14, 18], [10, 27], [-10, 27]], INKT, 2); ctx.fillStyle = WIT; for (const q of [-8, -2.500, 3]) ctx.fillRect(q, 18.500, 5, 4.500);
    disc(ctx, 0, -25, 5.500, INKT); disc(ctx, 0, -25, 3.800, ROOD);
  });
}
/** Vleugels naast een groen lampje. */
const vleugels = (ctx: Ctx, x: number, y: number) => { for (const q of [-1, 1]) op(ctx, x, y, 1, 0, () => { poly(ctx, [[q * 8, -7], [q * 33, -15], [q * 30, -6], [q * 25, -1], [q * 19, 4], [q * 10, 6]]); vul(ctx, GEEL, INKT, 3); }); disc(ctx, x, y, 14.500, INKT); };

const vliegtuig = "M2.5 8.5h19M4 14h16M12 4.5v14M8.5 19h7M7 8.5V14M17 8.5V14";
export const kunst = maakKunst({
  naam: "INDIANA JONES",
  palet: { veld: [ORANJE, ROOD, "#8c1d10"], rand: "#174a26", streep: [GEEL, ROOD], een: GEEL, twee: ROOD, licht: WIT, inkt: INKT, flipper: "#f4f1ea", band: "#7a2a16", bumper: ["#ff5a40", "#b3140c"], doel: "#f3d9a0", helling: "210,170,130" },
  icons: {
    "m-kasteel": "M4 20V6h3.5v3H10V6h4v3h2.5V6H20v14ZM10 20v-5h4v5", "m-tank": "M7 14v-4h8v4M15 11.5h7M5.5 14h13a3 3 0 0 1 0 6h-13a3 3 0 0 1 0-6Z", "m-drie": "M7 5v14M12 5v14M17 5v14M4 5h16M4 19h16", "m-kelk": "M6 4h12c0 6-2 9-6 9S6 10 6 4ZM12 13v6M8 20h8",
    "m-apen": "M7 11a5 5 0 0 1 10 0c0 5-2 8-5 8s-5-3-5-8ZM7 13a2.6 2.6 0 1 1 0-5M17 13a2.6 2.6 0 1 0 0-5M10.4 10.6v.6M13.6 10.6v.6M10.4 15.4h3.2", "m-stenen": "M7 5h10l4 5-9 10L3 10ZM3 10h18", "m-kar": "M3 7h18l-3 9H6ZM8.5 20v.2M15.5 20v.2", "m-brug": "M2 6c6 6 14 6 20 0M2 14c6 5 14 5 20 0M7 9v8M12 10.500v8M17 9v8",
    "m-idool": "M7 20V8c0-5 10-5 10 0v12ZM4 20h16M10.300 9v1M13.700 9v1M10 14.500h4", "m-cairo": "M2 19 9.500 6 17 19ZM14 13l2.500-4L22 19h-5", "m-zielen": "M17 5.500a2.200 2.200 0 1 0-3 2.200C16.500 11 7 10 7 14.500S17 15 18 20H5", "m-bar": "M9 3h3v5l2 3v10H7V11l2-3ZM18.500 21v-5M16.500 11h4c0 3-.5 5-2 5s-2-2-2-5",
    eeuwig: "M6 7h12c0 6-2 8.500-6 8.500S6 13 6 7ZM12 15.500v4.500M8 20.500h8M12 2v2M6 2.500 7 4M18 2.500 17 4", ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((i) => [`vlieg-${i}`, vliegtuig])),
    ...Object.fromEntries([1, 2, 3, 4, 5].map((i) => [`vriend-${i}`, "M12 4a4 4 0 1 0 .1 0M4.500 21c0-5 3-8 7.500-8s7.500 3 7.500 8"])),
    "pijl-start": "M8 5v14l11-7Z", "pijl-slot": "M7 11h10v8.500H7ZM9 11V8a3 3 0 0 1 6 0v3", "pijl-hek": "M12 5a7 7 0 1 0 .1 0", extra: "M12 5v14M5 12h14", pad: "M6 19c0-5 12-3 12-8S9 9 9 4M3.500 19h5",
    "jackpot-1": "M6 4h12c0 6-2 9-6 9S6 10 6 4ZM12 13v6M8 20h8", "jackpot-2": "M7 5h10l4 5-9 10L3 10ZM3 10h18", "jackpot-3": "M3 10h18v10H3ZM5 10V6h14v4M12 13v3M3 14h18",
  },
  veld(ctx) {
    // Bovenin: warm licht achter INDY en de bumpers, met muren van steen
    ctx.fillStyle = "#e2701c"; ctx.fillRect(0, 0, 600, 480);
    const licht = ctx.createRadialGradient(300, 120, 10, 300, 170, 210); licht.addColorStop(0, "#ffd84a"); licht.addColorStop(0.55, "#f39a22"); licht.addColorStop(1, alpha("#d9541a", 0)); ctx.fillStyle = licht; ctx.fillRect(80, 0, 460, 480);
    const muur = (x0: number, y0: number, b: number, h: number) => { ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, b, h); ctx.clip(); ctx.fillStyle = STEEN; ctx.fillRect(x0, y0, b, h); ctx.strokeStyle = alpha(INKT, 0.45); ctx.lineWidth = 2; for (let j = 0; j * 22 < h; j++) { ctx.beginPath(); ctx.moveTo(x0, y0 + j * 22); ctx.lineTo(x0 + b, y0 + j * 22); for (let i = 0; i * 34 < b + 34; i++) { const x = x0 + i * 34 - (j % 2) * 17; ctx.moveTo(x, y0 + j * 22); ctx.lineTo(x, y0 + j * 22 + 22); } ctx.stroke(); } ctx.restore(); };
    muur(22, 90, 192, 400); muur(436, 110, 60, 330);
    for (let i = 0; i < 4; i++) { const x = 224 + i * 45.500; ctx.beginPath(); ctx.roundRect(x - 9, 120, 18, 46, 9); vul(ctx, "#ffd84a", INKT, 4); ctx.beginPath(); ctx.roundRect(x - 3, 127, 6, 32, 3); vul(ctx, "#5a3a1c"); }
    bos(ctx, 236, 392, 0.6, [-0.5, 0.35, -0.1]); bos(ctx, 380, 380, 0.7, [-0.9, -0.35, -1.3]); bos(ctx, 540, 250, 0.8, [-0.3, -0.9, 0.1]);
    // Midden: donkerrood met zonnestralen vanuit de gouden schijf
    poly(ctx, [[0, 470], [600, 470], [600, 1100], [0, 1100]]); ctx.fillStyle = "#a8341a"; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(279, 868, 356, 0, 7); ctx.clip(); disc(ctx, 279, 868, 356, ORANJE); stralen(ctx, 279, 868, 420, 22, GEEL, 0.07); ctx.restore();
    ctx.fillStyle = "#b9321a"; poly(ctx, [[0, 950], [186, 950], [260, 1010], [308, 1010], [382, 950], [600, 950], [600, 1100], [0, 1100]]); ctx.fill();
    // De banen naar de schoten
    strook(ctx, [[98, 520], [138, 470], [156, 560], [168, 700], [128, 712], [112, 590]], "#e8781c"); strook(ctx, [[190, 440], [236, 440], [252, 640], [206, 640]], BLAUW); strook(ctx, [[392, 226], [438, 226], [384, 500], [352, 650], [308, 650], [344, 480]], BLAUW);
    strook(ctx, [[390, 484], [446, 484], [410, 664], [352, 664]], GEEL); strook(ctx, [[498, 300], [546, 300], [508, 440], [470, 580], [424, 720], [384, 700], [446, 494], [474, 400]], "#e8781c");
    // De donkere poort met zuilen, achter de kaartjes
    ctx.beginPath(); ctx.moveTo(170, 800); ctx.lineTo(154, 610); ctx.bezierCurveTo(176, 540, 236, 520, 280, 520); ctx.bezierCurveTo(324, 520, 384, 540, 404, 610); ctx.lineTo(388, 800); ctx.closePath(); vul(ctx, "#171021", INKT, 5);
    ctx.save(); ctx.clip(); ctx.fillStyle = BLAUW2; ctx.fillRect(140, 596, 280, 10); ctx.fillRect(140, 678, 280, 10); ctx.restore();
    for (const y of [598, 680]) for (const x of [216, 342]) zuil(ctx, x, y, 62); ctx.beginPath(); ctx.moveTo(248, 800); ctx.lineTo(248, 566); ctx.arc(279, 566, 31, Math.PI, 0); ctx.lineTo(310, 800); ctx.closePath(); vul(ctx, "#08060e", "#d98f1c", 3);
    // Oerwoud langs de zijkanten
    ctx.fillStyle = "#14401f"; for (const p of [[[0, 540], [100, 540], [112, 700], [106, 800], [106, 880], [60, 900], [0, 900]], [[600, 600], [462, 600], [462, 700], [462, 880], [508, 900], [600, 900]]] as const) { poly(ctx, p); ctx.fill(); }
    bos(ctx, 24, 900, 1, [0.1, 0.5, 0.9]); bos(ctx, 30, 800, 0.95, [0.15, 0.65]); bos(ctx, 60, 712, 0.8, [-0.5, 0.35, -0.05]); bos(ctx, 548, 900, 1, [-0.1, -0.5, -0.9]); bos(ctx, 540, 800, 0.95, [-0.15, -0.65]); bos(ctx, 500, 720, 0.75, [0.5, -0.35, 0.05]);
    // Lettervakken links, midden en rechts
    for (const [x, y] of [[147, 632], [430, 657]] as const) { ctx.beginPath(); ctx.roundRect(x - 16, y - 49, 32, 98, 16); vul(ctx, GEEL, INKT, 4); }
    op(ctx, 269, 489.500, 1, 0.45, () => { ctx.beginPath(); ctx.roundRect(-46, -17, 92, 34, 17); vul(ctx, "#145a2c", INKT, 4); });
    ctx.beginPath(); ctx.moveTo(165, 476); ctx.lineTo(170, 508); ctx.lineTo(178, 541); ctx.lineCap = "round"; ctx.strokeStyle = INKT; ctx.lineWidth = 37; ctx.stroke(); ctx.strokeStyle = "#145a2c"; ctx.lineWidth = 30; ctx.stroke();
    // Twaalf kaartjes en drie jackpots
    for (const [x, y, a] of KAARTEN) op(ctx, x, y, 1, a, () => { ctx.beginPath(); ctx.roundRect(-31, -17, 62, 34, 5); vul(ctx, ROOD, INKT, 4); ctx.beginPath(); ctx.roundRect(-28, -14, 56, 28, 3); vul(ctx, "#3a130b"); });
    for (const y of [588, 670, 753]) { disc(ctx, 279, y, 22, INKT); disc(ctx, 279, y, 20, "#d98f1c"); disc(ctx, 279, y, 17.500, INKT); }
    for (const [x, y] of VLIEG) vleugels(ctx, x, y);
    // De vijf vrienden rond de schijf, verbonden met een touw
    ctx.beginPath(); VRIEND.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x, y)); ctx.lineJoin = "round"; ctx.strokeStyle = INKT; ctx.lineWidth = 11; ctx.stroke(); ctx.strokeStyle = "#8a4a18"; ctx.lineWidth = 6; ctx.stroke(); ctx.setLineDash([4, 5]); ctx.strokeStyle = "#d9a05b"; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]);
    schijf(ctx, 279, 888); for (const [x, y] of VRIEND) { disc(ctx, x, y, 18, INKT); disc(ctx, x, y, 16, "#2f8f5c"); }
    ctx.beginPath(); ctx.arc(284, 1000, 25, 0, 7); vul(ctx, INKT); disc(ctx, 284, 1000, 22, ROOD);
    naam(ctx, "SUPER", 366, 463, 10, WIT, INKT, 0.12); naam(ctx, "LOCK", 303, 466.500, 9, WIT, INKT, 0.45);
  },
  dop(ctx, r, _aan, nr) {
    op(ctx, 0, 0, r / 30, nr * 0.8, () => { for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 7, Math.sin(a) * 7); ctx.quadraticCurveTo(Math.cos(a + 0.5) * 13, Math.sin(a + 0.5) * 13, Math.cos(a + 0.25) * 19, Math.sin(a + 0.25) * 19); ctx.strokeStyle = alpha(WIT, 0.9); ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.stroke(); } disc(ctx, 0, 0, 5, WIT); });
  },
  stijl: { paal: "glas:#5fbf4a", bumper: "glas:#ff2a1c", zijkant: "plastic:#2a1a12", hoog: 1.2, gloed: "#ff6a3a", gi: [[300, 130, 0.6, 60], [300, 270, 0.4, 60]] },
});
