import { alpha, type Ctx, disc, maakKunst, mix, op, poly, text, vul } from "../kunst";
import { BOCHT, FEATURES, LETTER, OGEN, RIPPER, VIJF, WOORD } from "./tafel";

const GEEL = "#ffd12e", ORANJE = "#f58a1f", ROOD = "#e0322a", WIT = "#fff6e2", INKT = "#10132a", BLAUW = "#2c4fb0", DIEP = "#1b2c74", LICHT = "#5f9ae8", BORDEAUX = "#6b1524", KARTON = "#e8b766", BRUIN = "#6a3c16";
type P = readonly [number, number];

/** Ontploffing: scherpe punten in vier kleuren. */
function knal(ctx: Ctx, x: number, y: number, r: number, n = 12, draai = 0, kleuren: readonly string[] = [ROOD, ORANJE, GEEL, WIT]) {
  kleuren.forEach((k, j) => {
    const s = 1 - j * 0.21;
    poly(ctx, Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2 + draai, q = r * s * (i % 2 ? 0.6 : 0.86 + 0.14 * Math.cos(i * 2.6)); return [x + Math.cos(a) * q, y + Math.sin(a) * q] as const; }));
    vul(ctx, k, j ? undefined : INKT, 4.5);
  });
}
/** Bliksemschicht langs een paar punten. */
function schicht(ctx: Ctx, p: readonly P[], b = 5) {
  ctx.lineJoin = "miter"; ctx.lineCap = "butt";
  for (const [k, d] of [[INKT, b + 5], ["#cfe6ff", b]] as const) { ctx.strokeStyle = k; ctx.lineWidth = d; poly(ctx, p, false); ctx.stroke(); }
}
/** Bioscoopkaartje met happen uit de korte kanten, om 0,0. */
function kaartje(ctx: Ctx, b: number, h: number, kleur: string, rand: string) {
  const vorm = (d: number) => { const x = b / 2 - d, y = h / 2 - d, q = h * 0.13 + d; ctx.beginPath(); ctx.moveTo(-x, -y); ctx.lineTo(x, -y); ctx.lineTo(x, -q); ctx.arc(x, 0, q, -Math.PI / 2, Math.PI / 2, true); ctx.lineTo(x, y); ctx.lineTo(-x, y); ctx.lineTo(-x, q); ctx.arc(-x, 0, q, Math.PI / 2, -Math.PI / 2, true); ctx.closePath(); };
  vorm(0); vul(ctx, kleur, INKT, 4.5); vorm(6); ctx.strokeStyle = rand; ctx.lineWidth = 2.4; ctx.stroke();
}
/** Filmklapper met open bovenkant, om 0,0. */
function klapper(ctx: Ctx) {
  const lat = () => {
    ctx.beginPath(); ctx.roundRect(-78, -13, 156, 26, 3); vul(ctx, WIT, INKT, 5); ctx.save(); ctx.clip(); ctx.fillStyle = INKT;
    for (let x = -96; x < 90; x += 44) { poly(ctx, [[x, 14], [x + 20, 14], [x + 38, -14], [x + 18, -14]]); ctx.fill(); }
    ctx.restore();
  };
  op(ctx, -78, -48, 1, -0.24, () => op(ctx, 78, -13, 1, 0, lat));
  op(ctx, 0, -32, 1, 0, () => { ctx.save(); ctx.scale(-1, 1); lat(); ctx.restore(); });
  ctx.beginPath(); ctx.roundRect(-78, -20, 156, 92, 5); vul(ctx, "#232a4a", INKT, 5);
  ctx.beginPath(); ctx.roundRect(-71, -13, 142, 78, 3); ctx.strokeStyle = WIT; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-71, 38); ctx.lineTo(71, 38); ctx.moveTo(-24, 38); ctx.lineTo(-24, 65); ctx.moveTo(24, 38); ctx.lineTo(24, 65); ctx.stroke();
  text(ctx, "ACTION", 0, 13, 40, GEEL, { italic: false });
  for (const [t, x] of [["TAKE 1", -47], ["ROLL 6", 0], ["NIGHT", 47]] as const) text(ctx, t, x, 52, 11.5, WIT, { italic: false });
  for (const x of [-64, -50]) disc(ctx, x, -32, 3, "#9aa3c4");
}
/** Filmspoel, om 0,0. */
function spoel(ctx: Ctx, r: number) {
  disc(ctx, 0, 0, r, INKT); disc(ctx, 0, 0, r - 4, "#c3cadb"); disc(ctx, 0, 0, r - 8, "#8f98b4");
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 - 0.4; disc(ctx, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.2, INKT); }
  disc(ctx, 0, 0, r * 0.14, INKT);
}
/** Popcorn in een gestreepte bak, om 0,0. */
function popcorn(ctx: Ctx) {
  for (const [x, y, r] of [[-18, -22, 10], [-4, -29, 11], [12, -26, 11], [22, -18, 8], [4, -18, 10], [-10, -15, 9]]) { disc(ctx, x, y, r + 2.4, INKT); } for (const [x, y, r] of [[-18, -22, 10], [-4, -29, 11], [12, -26, 11], [22, -18, 8], [4, -18, 10], [-10, -15, 9]]) { disc(ctx, x, y, r, "#ffeaa8"); disc(ctx, x - 2, y - 3, r * 0.45, "#fffaf0"); }
  const bak = () => poly(ctx, [[-27, -15], [27, -15], [20, 32], [-20, 32]]); bak(); vul(ctx, WIT, INKT, 5); ctx.save(); bak(); ctx.clip(); ctx.fillStyle = ROOD; for (const i of [-2, 0, 2]) { poly(ctx, [[i * 10.8 - 5.4, -16], [i * 10.8 + 5.4, -16], [i * 8 + 4, 33], [i * 8 - 4, 33]]); ctx.fill(); } ctx.restore(); bak(); ctx.strokeStyle = INKT; ctx.lineWidth = 3; ctx.stroke();
}
/** Drie staven met een brandende lont, om 0,0. */
function dynamiet(ctx: Ctx) {
  ctx.strokeStyle = INKT; ctx.lineWidth = 3.4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0, -26); ctx.bezierCurveTo(2, -42, 18, -36, 20, -46); ctx.stroke(); knal(ctx, 22, -50, 13, 8, 0.2, [ORANJE, GEEL, WIT]);
  for (const x of [-13, 13, 0]) { ctx.beginPath(); ctx.roundRect(x - 7.5, -26, 15, 54, 3.5); vul(ctx, ROOD, INKT, 4); ctx.fillStyle = "#ff7a66"; ctx.fillRect(x - 4, -21, 3, 44); }
  ctx.beginPath(); ctx.roundRect(-22, -5, 44, 12, 2); vul(ctx, "#2b3358", INKT, 3);
}
/** Wolkenkrabber met verlichte ramen, om 0,0 linksonder. */
function flat(ctx: Ctx, b: number, h: number, kleur: string, uit: number) {
  ctx.beginPath(); ctx.rect(0, -h, b, h); vul(ctx, kleur, INKT, 4.5); ctx.beginPath(); ctx.rect(b * 0.25, -h - 11, b * 0.5, 11); vul(ctx, kleur, INKT, 4.5);
  const n = Math.round((h - 14) / 17), m = Math.round(b / 15); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { ctx.fillStyle = (i * 5 + j * 3 + uit) % 7 < 2 ? INKT : (i + j + uit) % 3 ? GEEL : ORANJE; ctx.fillRect(7 + (j * (b - 14)) / m + 1.5, -h + 9 + i * 17, (b - 14) / m - 3, 10); }
}
/** Zwart-gele strepen in de huidige vorm. */
const strepen = (ctx: Ctx, vorm: () => void) => { vorm(); vul(ctx, GEEL, INKT, 4); ctx.save(); vorm(); ctx.clip(); ctx.strokeStyle = INKT; ctx.lineWidth = 7; for (let i = -20; i < 90; i++) { ctx.beginPath(); ctx.moveTo(0, i * 18); ctx.lineTo(600, i * 18 - 420); ctx.stroke(); } ctx.restore(); };

/** Langs de binnenbaan: `d` naar de flipper toe, `s` eronder. */
const LANGS = (d: number, s: number): P => [60 + 0.838 * d - 0.546 * s, 880 + 0.546 * d + 0.838 * s];
export const TICKET: readonly P[] = [LANGS(0, 3), LANGS(141, 3), LANGS(141, 25), LANGS(0, 25)];

const basis = maakKunst({
  naam: "LAST ACTION HERO",
  palet: { veld: ["#2f57bd", BLAUW, DIEP], rand: "#0f1738", streep: [GEEL, ROOD], een: GEEL, twee: ORANJE, licht: WIT, inkt: INKT, flipper: "#ffe02a", band: "#d3261f", bumper: ["#c00c0c", "#b00808"], doel: ROOD, helling: "230,238,246" },
  icons: Object.fromEntries(["oog-1", "oog-2", "oog-3"].map((id) => [id, "M2 12c3-5 6.500-7 10-7s7 2 10 7c-3 5-6.500 7-10 7s-7-2-10-7 M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6"])),
  borden: [["RIPPER", 531, 234, 48, 15, ROOD, WIT, 0.44]],
  veld(ctx) {
    // Onweer op blauw
    const g = ctx.createRadialGradient(286, 640, 40, 286, 640, 260); g.addColorStop(0, alpha(LICHT, 0.75)); g.addColorStop(1, alpha(LICHT, 0)); ctx.fillStyle = g; ctx.fillRect(22, 380, 524, 520);
    schicht(ctx, [[206, 452], [228, 488], [210, 500], [236, 548], [216, 560], [232, 604]], 5); schicht(ctx, [[452, 462], [446, 520], [462, 530], [440, 596], [456, 606], [428, 650]], 5);
    // Achterin: rood tapijt met een knal onder elke bumper, en gele banen met zwarte randen naar de kraan
    poly(ctx, [[292, 116], [454, 116], [514, 243], [454, 366], [396, 350], [372, 352], [276, 352], [284, 330], [286, 240]]); vul(ctx, BORDEAUX, INKT, 4);
    knal(ctx, 344, 221, 50, 12, 0.1, [ORANJE, GEEL]); knal(ctx, 469, 230, 50, 12, 0.3, [ORANJE, GEEL]); knal(ctx, 398, 312, 50, 12, 0.5, [ORANJE, GEEL]);
    const baan = () => poly(ctx, [[191, 363], [178, 290], [165, 215], [157, 140], [176, 78], [214, 40], [300, 26], [454, 48], [540, 124], [500, 150], [454, 116], [292, 116], [238, 138], [214, 172], [236, 250], [260, 352], [253, 404], [196, 404]]);
    baan(); vul(ctx, "#ffc021", INKT, 4); ctx.save(); baan(); ctx.clip(); ctx.strokeStyle = alpha(INKT, 0.85); ctx.lineCap = "butt"; ctx.lineWidth = 7;
    for (const [x, y, h] of [[211, 356, -0.17], [204, 300, -0.2], [194, 244, -0.2], [186, 190, -0.12], [190, 134, 0.35], [224, 88, 1.0], [286, 70, 1.5], [350, 72, 1.7], [416, 86, 1.95], [474, 116, 2.2]]) op(ctx, x, y, 1, h, () => { ctx.beginPath(); ctx.moveTo(-15, 8); ctx.lineTo(0, -8); ctx.lineTo(15, 8); ctx.stroke(); }); ctx.restore();
    // Rechts de Ripper en de baan met de vaste bal
    poly(ctx, [[513, 243], [546, 254], [546, 290], [516, 352], [458, 380], [450, 366]]); vul(ctx, "#b3221f", INKT, 4);
    poly(ctx, [[546, 300], [546, 386], [520, 446], [470, 418], [508, 352]]); vul(ctx, "#8fc1f5", INKT, 4);
    // Zwart-gele rand om de vijf letters van de kraan
    const bord = (d: number) => { ctx.beginPath(); ctx.moveTo(123 - d, 634 + d); ctx.lineTo(145 - d, 466 - d); ctx.lineTo(192 + d, 466 - d); ctx.lineTo(171 + d, 634 + d); ctx.closePath(); };
    strepen(ctx, () => bord(6)); bord(-1); vul(ctx, "#3a4064", INKT, 3.5);
    for (const [x, y] of LETTER) op(ctx, x, y, 1, 0.12, () => { ctx.beginPath(); ctx.roundRect(-19.5, -10, 39, 20, 4); vul(ctx, GEEL, INKT, 3); });
    // Bordjes onder de losse lampjes
    text(ctx, "LOCK", 53, 213, 14, WIT, { italic: false });
    op(ctx, 142, 398, 1, -0.2, () => { knal(ctx, 0, 0, 40, 13, 0.12, [ROOD, ORANJE, GEEL]); ctx.beginPath(); ctx.roundRect(-28, -14, 56, 28, 4); vul(ctx, BORDEAUX, INKT, 3.5); });
    for (const [x, y] of VIJF) { disc(ctx, x, y, 19.5, INKT); disc(ctx, x, y, 17, "#3a4064"); }
    // Het grote bioscoopkaartje
    op(ctx, 339, 520, 1, 0.05, () => {
      kaartje(ctx, 186, 80, KARTON, BRUIN); ctx.strokeStyle = BRUIN; ctx.lineWidth = 2.6; ctx.setLineDash([5, 5]); for (const x of [-52, 52]) { ctx.beginPath(); ctx.moveTo(x, -31); ctx.lineTo(x, 31); ctx.stroke(); } ctx.setLineDash([]);
      disc(ctx, 0, -10, 24, BRUIN); disc(ctx, 0, -10, 21, "#f6d190"); text(ctx, "ADMIT ONE", 0, 25, 17, BRUIN, { italic: false });
      for (const [x, t, u] of [[-69, "ROW", "8"], [69, "SEAT", "25"]] as const) { text(ctx, t, x, -13, 12, BRUIN, { italic: false }); text(ctx, u, x, 8, 24, BRUIN, { italic: false }); }
    });
    // Drie lenzen voor de ogen
    for (const [x, y] of OGEN) { disc(ctx, x, y, 17, INKT); disc(ctx, x, y, 15, GEEL); }
    // Stad links, en in het midden de klapper in een ontploffing
    op(ctx, 146, 806, 1, 0, () => flat(ctx, 34, 112, "#4a3b86", 1)); op(ctx, 172, 806, 1, 0, () => flat(ctx, 40, 158, "#7a3a68", 3));
    knal(ctx, 290, 676, 128, 17, 0.06);
    op(ctx, 290, 684, 1, -0.08, () => klapper(ctx));
    op(ctx, 414, 628, 1, 0.24, () => dynamiet(ctx));
    op(ctx, 366, 782, 1, 0, () => spoel(ctx, 28)); op(ctx, 226, 780, 0.86, -0.08, () => popcorn(ctx));
    disc(ctx, 392, 745, 27, INKT); disc(ctx, 392, 745, 24, "#3a4064");
    // Rood doek met een gouden koord, voor de tien Dynamite Features
    const doek = (d: number) => { ctx.beginPath(); ctx.moveTo(214 - d, 811 - d); ctx.lineTo(345 + d, 811 - d); ctx.quadraticCurveTo(388 + d, 860, 398 + d, 926 + d); ctx.lineTo(392 + d, 970 + d); ctx.lineTo(176 - d, 970 + d); ctx.lineTo(170 - d, 926 + d); ctx.quadraticCurveTo(178 - d, 860, 214 - d, 811 - d); ctx.closePath(); };
    doek(4); vul(ctx, GEEL, INKT, 4.5); doek(-1); vul(ctx, BORDEAUX, INKT, 3); ctx.save(); doek(-2); ctx.clip(); ctx.strokeStyle = alpha("#2c0610", 0.5); ctx.lineWidth = 7; for (let i = -7; i <= 7; i++) { ctx.beginPath(); ctx.moveTo(280 + i * 11, 806); ctx.quadraticCurveTo(280 + i * 16, 870, 282 + i * 18, 976); ctx.stroke(); } ctx.restore();
    for (const [, x, y] of FEATURES) { disc(ctx, x, y, 21, INKT); disc(ctx, x, y, 19, "#d79a2b"); }
    WOORD.forEach(([x, y]) => { ctx.beginPath(); ctx.roundRect(x - 25, y - 12.5, 50, 25, 3); vul(ctx, "#1c1220", GEEL, 2.4); });
    disc(ctx, 284, 992, 24, INKT); disc(ctx, 284, 992, 21.5, "#e2a52e");
  },
  platen(ctx) {
    for (const s of [1, -1]) {
      ctx.save(); ctx.translate(284, -9); ctx.scale(s, 1); ctx.translate(-284, 0);
      const plaat = () => poly(ctx, [[110, 801], [110, 859], [150, 886]]);
      plaat(); ctx.save(); ctx.clip(); [GEEL, ORANJE, ROOD, "#2f6fd8"].forEach((k, i) => { poly(ctx, [[100, 796 + i * 21], [160, 838 + i * 21], [160, 920], [100, 920]]); ctx.fillStyle = k; ctx.fill(); }); ctx.restore(); plaat(); ctx.strokeStyle = INKT; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();
      ctx.save(); ctx.translate(284, -9); ctx.scale(s, 1); ctx.translate(-284, 0); poly(ctx, TICKET); vul(ctx, "#c9201c", GEEL, 5); ctx.restore();
      const [x, y] = LANGS(70, 14); text(ctx, "ADMIT ONE", s > 0 ? x : 568 - x, y - 9, 16, GEEL, { italic: false, angle: 0.577 * s });
    }
  },
  dop(ctx, r) { op(ctx, 0, 0, r / 30, 0, () => { poly(ctx, Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? 7 : 16; return [Math.cos(a) * q, Math.sin(a) * q] as const; })); vul(ctx, GEEL, INKT, 2.4); }); },
  stijl: { paal: "glas:#ffd23a", bumper: "glas:#e8261e", zijkant: "plastic:#0f1738", hoog: 1.25, gloed: "#ff6a4a", gi: [[380, 180, 0.4, 60], [430, 480, 0.3, 60], [200, 300, 0.3, 60]] },
});

/** Rechtsboven hoort het stuk boven de schietbaan bij het speelveld: dat tekenen we over de donkere strook heen. */
const field = basis.art.field;
export const kunst = { ...basis, art: { ...basis.art, field(...[ctx, logo]: Parameters<typeof field>) {
  field(ctx, logo);
  ctx.save();
  const g = ctx.createLinearGradient(546, 0, 586, 0); g.addColorStop(0, "#14110f"); g.addColorStop(0.5, mix("#0f1738", "#3a3532", 0.6)); g.addColorStop(1, "#100d0c"); ctx.fillStyle = g; ctx.fillRect(547, 640, 40, 130);
  text(ctx, "DEL FUEGO", 566, 830, 20, WIT, { angle: -Math.PI / 2, stretch: "semi-condensed" });
  poly(ctx, [[546, 262], [586, 262], [586, 718], ...BOCHT, [546, 640]]); ctx.fillStyle = BLAUW; ctx.fill(); ctx.clip();
  poly(ctx, [[546, 300], [586, 300], [546, 386]]); ctx.fillStyle = "#8fc1f5"; ctx.fill();
  schicht(ctx, [[574, 560], [558, 596], [574, 606], [560, 652]], 4);
  ctx.restore();
  // Voorplaat links: zes lampjes voor RIPPER. Rechts: de Smart Missile
  ctx.save(); ctx.lineCap = "round"; const [a, b] = [RIPPER(0), RIPPER(5)];
  for (const [k, d] of [[ROOD, 30], ["#0b0d18", 25]] as const) { ctx.strokeStyle = k; ctx.lineWidth = d; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  op(ctx, 468, 962, 1, 1.0, () => { poly(ctx, [[-8, 14], [-17, 26], [-8, 24]]); vul(ctx, ROOD, INKT, 3); poly(ctx, [[8, 14], [17, 26], [8, 24]]); vul(ctx, ROOD, INKT, 3); poly(ctx, [[-6, 25], [0, 44], [6, 25]]); vul(ctx, GEEL, INKT, 3); ctx.beginPath(); ctx.moveTo(-9, 24); ctx.lineTo(-9, -14); ctx.quadraticCurveTo(-7, -30, 0, -36); ctx.quadraticCurveTo(7, -30, 9, -14); ctx.lineTo(9, 24); ctx.closePath(); vul(ctx, WIT, INKT, 3.4); ctx.save(); ctx.clip(); ctx.fillStyle = ROOD; ctx.fillRect(-10, -40, 20, 20); ctx.fillRect(-10, 8, 20, 5); ctx.restore(); });
  ctx.restore();
} } };
