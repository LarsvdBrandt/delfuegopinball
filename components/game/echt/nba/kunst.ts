import { alpha, type Ctx, disc, maakKunst, op, poly, ruis, vul } from "../kunst";
import { text } from "../../paint";

export const INKT = "#140e16", ROOD = "#d8261f", BLAUW = "#1f46b4", NACHT = "#1b2560", GOUD = "#ffcb3a", WIT = "#fff4da", ORANJE = "#f07a1c";
type P = readonly (readonly [number, number])[];
const lijn = (ctx: Ctx, p: P, kleur: string, dik: number, dicht = false) => { ctx.lineCap = ctx.lineJoin = "round"; ctx.strokeStyle = kleur; ctx.lineWidth = dik; poly(ctx, p, dicht); ctx.stroke(); };
const ring = (ctx: Ctx, x: number, y: number, r: number, kleur: string, dik: number, a = 0, b = 7) => { ctx.strokeStyle = kleur; ctx.lineWidth = dik; ctx.beginPath(); ctx.arc(x, y, r, a, b); ctx.stroke(); };
const spiegel = (ctx: Ctx, teken: (s: number) => void) => { for (const s of [1, -1]) { ctx.save(); ctx.translate(284, 0); ctx.scale(s, 1); ctx.translate(-284, 0); teken(s); ctx.restore(); } };
export function ster(ctx: Ctx, x: number, y: number, r: number, kleur: string, draai = 0) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + draai + (i * Math.PI) / 5, q = i % 2 ? r * 0.42 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = kleur; ctx.fill(); }
/** Een vlak met losse witte sterren, zoals op de platen langs de rand. */
export function sterren(ctx: Ctx, x0: number, y0: number, b: number, h: number, kleur = ROOD, stap = 22) {
  ctx.fillStyle = kleur; ctx.fillRect(x0, y0, b, h);
  for (let j = 0, y = y0 + stap / 2; y < y0 + h + stap; j++, y += stap * 0.8) for (let x = x0 + (j % 2 ? stap * 0.2 : stap * 0.7), i = 0; x < x0 + b + stap; i++, x += stap) ster(ctx, x + ruis(i * 7 + j * 13) * 5, y + ruis(i * 3 + j * 17) * 4, stap * (0.15 + ruis(i + j * 5) * 0.08), WIT, ruis(i + j) * 2);
}
/** Basketbal rond 0,0. */
export function basketbal(ctx: Ctx, r: number, draai = 0, kleur: readonly [string, string, string] = ["#ffb052", "#ef7a1c", "#b0440a"]) {
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); g.addColorStop(0, kleur[0]); g.addColorStop(0.6, kleur[1]); g.addColorStop(1, kleur[2]);
  disc(ctx, 0, 0, r * 1.09, INKT); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.save(); ctx.rotate(draai); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.clip(); ctx.strokeStyle = INKT; ctx.lineWidth = r * 0.08;
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * r * 1.28, 0, r * 0.92, 0, 7); ctx.stroke(); } ctx.restore();
}
/** Vlammen die achter een bal rond 0,0 aan slepen, naar links. */
export function staart(ctx: Ctx, k: number) {
  for (const [m, kleur] of [[1, "#e8481a"], [0.76, "#ff9a22"], [0.5, "#ffe46a"]] as const) { const q = k * m; ctx.beginPath(); ctx.moveTo(24 * q, 22 * q); ctx.quadraticCurveTo(-18 * q, 42 * q, -62 * q, 12 * q); ctx.quadraticCurveTo(-50 * q, 10 * q, -46 * q, 0); ctx.quadraticCurveTo(-74 * q, -4 * q, -98 * q, -36 * q); ctx.quadraticCurveTo(-62 * q, -26 * q, -44 * q, -30 * q); ctx.quadraticCurveTo(-52 * q, -42 * q, -66 * q, -50 * q); ctx.quadraticCurveTo(-14 * q, -48 * q, 24 * q, -20 * q); ctx.closePath(); vul(ctx, kleur, m === 1 ? INKT : undefined, 3); }
}
const label = (ctx: Ctx, t: string, x: number, y: number, b: number, maat = 8, kleur = GOUD, inkt = INKT) => { ctx.beginPath(); ctx.roundRect(x - b / 2, y - maat * 0.72, b, maat * 1.44, 2.5); vul(ctx, kleur, INKT, 2); text(ctx, t, x, y + 0.3, maat, inkt, { italic: false }); };

/** Esdoornhout: smalle planken met een paar naden, bovenin dieper oranje. */
function parket(ctx: Ctx) {
  const g = ctx.createLinearGradient(0, 60, 0, 900); g.addColorStop(0, "#e8851a"); g.addColorStop(0.4, "#f2a44a"); g.addColorStop(0.75, "#f0a45c"); g.addColorStop(1, "#e8924a"); ctx.fillStyle = g; ctx.fillRect(0, 0, 600, 1100);
  for (let i = 0; i < 43; i++) { const x = i * 14; ctx.fillStyle = alpha(ruis(i) > 0.5 ? "#8a3a08" : "#fff0c0", 0.03 + ruis(i + 60) * 0.08); ctx.fillRect(x, 0, 14, 1100); ctx.fillStyle = alpha("#7a3206", 0.26); ctx.fillRect(x, 0, 1, 1100); for (let y = ruis(i + 9) * 150; y < 1100; y += 110 + ruis(i + y) * 90) ctx.fillRect(x, y, 14, 1); }
}
/** Het rode vlak achter een pijl, met een blauwe punt naar het schot toe. x, y is de pijl zelf. */
function bord(ctx: Ctx, x: number, y: number, hoek: number, lang: number, breed = 22) {
  op(ctx, x, y, 1, hoek, () => {
    poly(ctx, [[0, -58], [5, -16], [-5, -16]]); vul(ctx, NACHT, NACHT, 3);
    poly(ctx, [[-breed * 0.8, 10], [0, -22], [breed * 0.8, 10], [breed, lang], [-breed, lang]]); vul(ctx, NACHT, NACHT, 7); ctx.fillStyle = ROOD; ctx.fill();
    ctx.strokeStyle = alpha(WIT, 0.85); ctx.lineWidth = 1.4; ctx.stroke();
  });
}
/** Gouden beker met twee oren en een basketbal erop. */
function beker(ctx: Ctx) {
  const g = ctx.createLinearGradient(248, 0, 320, 0); g.addColorStop(0, "#a8660e"); g.addColorStop(0.3, "#ffeca0"); g.addColorStop(0.55, "#ffc62e"); g.addColorStop(1, "#a05e0c");
  for (const [kleur, dik] of [[INKT, 13], ["#e8a81e", 7]] as const) spiegel(ctx, () => { ctx.strokeStyle = kleur; ctx.lineWidth = dik; ctx.beginPath(); ctx.moveTo(314, 812); ctx.bezierCurveTo(338, 806, 336, 846, 304, 850); ctx.stroke(); });
  const kelk = () => { ctx.beginPath(); ctx.moveTo(250, 800); ctx.lineTo(318, 800); ctx.bezierCurveTo(317, 846, 300, 862, 290, 868); ctx.lineTo(290, 886); ctx.lineTo(306, 896); ctx.lineTo(306, 906); ctx.lineTo(262, 906); ctx.lineTo(262, 896); ctx.lineTo(278, 886); ctx.lineTo(278, 868); ctx.bezierCurveTo(268, 862, 251, 846, 250, 800); ctx.closePath(); };
  kelk(); vul(ctx, INKT, INKT, 7); kelk(); ctx.fillStyle = g; ctx.fill(); ster(ctx, 284, 832, 13, "#fff6cc"); ctx.strokeStyle = alpha("#8a4a0a", 0.6); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(252, 808); ctx.lineTo(316, 808); ctx.moveTo(264, 899); ctx.lineTo(304, 899); ctx.stroke();
  op(ctx, 284, 766, 1, -0.3, () => basketbal(ctx, 35, 0, ["#fff6c8", "#ffc93a", "#b87812"]));
}
/** Hoge basketbalschoen, met de neus naar rechts. */
function schoen(ctx: Ctx) {
  const vorm = () => { ctx.beginPath(); ctx.moveTo(-34, -40); ctx.quadraticCurveTo(-20, -34, -4, -40); ctx.quadraticCurveTo(-2, -12, 12, -6); ctx.quadraticCurveTo(40, 0, 44, 18); ctx.lineTo(44, 26); ctx.lineTo(-38, 26); ctx.quadraticCurveTo(-42, -6, -34, -40); ctx.closePath(); };
  vorm(); vul(ctx, INKT, INKT, 7); vorm(); ctx.fillStyle = WIT; ctx.fill(); ctx.save(); vorm(); ctx.clip();
  ctx.fillStyle = ROOD; ctx.beginPath(); ctx.moveTo(-50, -50); ctx.lineTo(-20, -50); ctx.quadraticCurveTo(-18, 0, -8, 30); ctx.lineTo(-50, 30); ctx.fill(); ctx.beginPath(); ctx.arc(46, 18, 22, 0, 7); ctx.fill(); ctx.fillStyle = BLAUW; ctx.fillRect(-50, 16, 100, 5); ctx.restore();
  ctx.strokeStyle = INKT; ctx.lineWidth = 2.6; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-8 + i * 4.500, -30 + i * 7.500); ctx.lineTo(3 + i * 4.500, -34 + i * 7.500); ctx.stroke(); } ster(ctx, -25, -14, 8, WIT); lijn(ctx, [[-40, 28], [46, 28]], INKT, 5);
}
/** Scheidsrechtersfluit aan een koord. */
function fluit(ctx: Ctx) {
  for (const [kleur, dik] of [[INKT, 7], [BLAUW, 3.6]] as const) { ctx.strokeStyle = kleur; ctx.lineWidth = dik; ctx.beginPath(); ctx.moveTo(-26, 6); ctx.bezierCurveTo(-58, 0, -46, -44, -18, -34); ctx.bezierCurveTo(4, -26, -14, -8, -30, -14); ctx.stroke(); }
  const v = () => { ctx.beginPath(); ctx.arc(-8, 10, 19, Math.PI * 0.5, Math.PI * 1.62); ctx.lineTo(40, -8); ctx.lineTo(40, 6); ctx.lineTo(12, 8); ctx.arc(-8, 10, 19, 0, Math.PI * 0.5); ctx.closePath(); }; v(); vul(ctx, INKT, INKT, 7); v(); ctx.fillStyle = "#d3d9e4"; ctx.fill(); disc(ctx, -8, 10, 9, INKT); disc(ctx, -8, 11, 5.500, ORANJE); ctx.fillStyle = INKT; ctx.fillRect(10, -7, 9, 5);
}

const SPEL = [["3 POINTS", 253, 488, 43], ["SLAM DUNK", 372, 515, 56], ["SKILLS", 402, 594, 40], ["HORSE", 344, 663, 38], ["MYSTERY", 224, 663, 46], ["STARS", 164, 594, 38]] as const;
const KRING = [["ON FIRE", 217, 827], ["FAST BREAK", 217, 875], ["REBOUND", 217, 924], ["ALL STAR", 353, 827], ["TRIPLE", 353, 875], ["SUPERSTAR", 353, 924]] as const;
const BAL = "M12 4.500a7.500 7.500 0 1 0 .1 0M4.500 12h15M12 4.500v15M7 6.500c3 3.500 3 7.500 0 11M17 6.500c-3 3.500-3 7.500 0 11", RINGETJE = "M7.500 5h9l3.500 4.500L12 19 4 9.500ZM4 9.500h16M9 9.500l3 9 3-9";
export const kunst = maakKunst({
  naam: "NBA",
  palet: { veld: ["#d8701a", "#f0a04a", "#d87a34"], rand: "#1c0d12", streep: [ROOD, WIT], een: ROOD, twee: BLAUW, licht: WIT, inkt: INKT, flipper: "#ffe21e", band: "#17120f", bumper: [ORANJE, ROOD], doel: "#ffd21e", helling: "255,246,232" },
  icons: {
    "mand-1": "M5 5h14v8H5ZM9 13h6M9.500 13l1 6h3l1-6", "mand-2": "M12 3.500a4 4 0 1 0 .1 0M5 20c1-6 3-8 7-8s6 2 7 8", "mand-3": BAL, vrij: BAL, rebound: "M4 20h16M7 5v9l4-4M7 14 3 10M16 7.500a3 3 0 1 0 .1 0",
    "spel-1": BAL, "spel-2": "M4 13h16M7 13l1.500 8M17 13l-1.500 8M12 3v7M8.500 7l3.500 3.500L15.500 7", "spel-3": "M12 7a6.500 6.500 0 1 0 .1 0M12 10v4l2.500 1.500M9.500 3h5", "spel-4": "M7 4v8a5 5 0 0 0 10 0V4M5 4h4M15 4h4", "spel-5": "M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 18v.2", "spel-6": "m12 4 2.300 5 5.200.500-4 3.600 1.300 5.200L12 15.500l-4.800 2.800 1.300-5.200-4-3.600 5.200-.500Z",
    finale: "M7 4h10v5a5 5 0 0 1-10 0ZM7 5.500H4c0 4 1.500 5 3.500 5M17 5.500h3c0 4-1.500 5-3.500 5M12 14v4M8 20h8", ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((i) => [`kring-${i}`, RINGETJE])),
  },
  veld(ctx) {
    parket(ctx);
    // Lijnen van het echte speelveld: de middenlijn door de schijf, en de driepuntslijn rond het vak
    ctx.strokeStyle = INKT; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(22, 577); ctx.lineTo(546, 577); ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(64, 1000); ctx.lineTo(64, 880); ctx.bezierCurveTo(70, 640, 498, 640, 504, 880); ctx.lineTo(504, 1000); ctx.stroke();
    // De linker en rechter baan: dieper oranje, bovenin roodachtig
    poly(ctx, [[22, 250], [22, 474], [96, 396], [68, 276], [66, 226], [82, 164], [124, 122], [200, 88], [290, 76], [354, 82], [428, 90], [472, 110], [500, 150], [504, 200], [502, 440], [546, 440], [546, 250], [586, 226], [500, 20], [100, 20]]); ctx.fillStyle = alpha("#f08a10", 0.55); ctx.fill();
    // Rond de bumpers: rood met een blauwe rand
    poly(ctx, [[126, 126], [200, 92], [292, 78], [316, 108], [356, 118], [362, 172], [396, 193], [384, 238], [318, 282], [262, 262], [218, 254], [192, 262], [160, 186]]); ctx.fillStyle = "#b8481a"; ctx.fill();
    op(ctx, 286, 182, 1, 0.12, () => { poly(ctx, [[0, -64], [26, 34], [0, 22], [-26, 34]]); vul(ctx, INKT, INKT, 5); ctx.fillStyle = ROOD; ctx.fill(); }); ster(ctx, 291, 138, 8, WIT);
    for (const [x, y] of [[246, 133], [224, 232], [343, 210]]) { disc(ctx, x, y, 38, INKT); disc(ctx, x, y, 35, GOUD); disc(ctx, x, y, 30, ROOD); }
    // De gang van de vaste bal en de gang naar het N-B-A-gat
    poly(ctx, [[97, 394], [68, 276], [115, 262], [145, 387]]); vul(ctx, ORANJE, INKT, 3); op(ctx, 106, 340, 1, -0.24, () => { ctx.beginPath(); ctx.roundRect(-13, -54, 26, 46, 5); vul(ctx, INKT, GOUD, 3); });
    poly(ctx, [[363, 338], [396, 193], [440, 154], [421, 346]]); vul(ctx, "#e8641a", ROOD, 4); for (const [x, y] of [[409, 247], [401, 293]]) { disc(ctx, x, y, 17, INKT); disc(ctx, x, y, 14.5, GOUD); }
    // Een kraag van sterren om de twee gaten
    for (const [x, y] of [[345, 318], [418, 178]]) { disc(ctx, x, y, 29, INKT); disc(ctx, x, y, 27, BLAUW); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; ster(ctx, x + Math.cos(a) * 22, y + Math.sin(a) * 22, 4.4, WIT, a); } disc(ctx, x, y, 17, INKT); }
    // Onder de helling rechts branden de letters F-I-R-E, met vlammen erachter
    poly(ctx, [[440, 154], [500, 160], [502, 436], [416, 418]]); ctx.fillStyle = "#c8301a"; ctx.fill();
    op(ctx, 480, 392, 1, 0, () => { for (const [k, kleur] of [[1, "#f0641a"], [0.72, "#ffa62a"], [0.42, "#ffe270"]] as const) { ctx.beginPath(); ctx.moveTo(-34 * k, 26); ctx.bezierCurveTo(-52 * k, -40 * k, -14 * k, -70 * k, -22 * k, -128 * k); ctx.bezierCurveTo(0, -106 * k, 4 * k, -140 * k, 6 * k, -178 * k); ctx.bezierCurveTo(24 * k, -130 * k, 14 * k, -96 * k, 22 * k, -70 * k); ctx.bezierCurveTo(30 * k, -40 * k, 24 * k, 0, 18 * k, 34); ctx.closePath(); ctx.fillStyle = kleur; ctx.fill(); } });
    for (const [x, y] of [[479, 260], [484, 297], [482, 333], [474, 369]]) { disc(ctx, x, y, 18, INKT); disc(ctx, x, y, 15.5, WIT); }
    // M-V-P naast de valdoelen: een oranje pil met donkere bollen
    lijn(ctx, [[277, 289], [267, 351]], INKT, 44); lijn(ctx, [[277, 289], [267, 351]], ORANJE, 38); for (const [x, y] of [[277, 289], [272, 320], [267, 351]]) { disc(ctx, x, y, 17, NACHT); disc(ctx, x, y, 14.5, INKT); }
    // De zeven pijlen, elk op een rood bord met een blauwe punt
    for (const [x, y, h, l, b] of [[147, 457, -0.24, 26, 15], [204, 434, -0.18, 66, 20], [310, 396, 0.14, 94, 20], [375, 402, 0.12, 86, 41], [436, 484, 0.3, 62, 20], [504, 488, 0.22, 26, 17], [104, 446, -0.3, 26, 14]] as const) bord(ctx, x, y, h, l, b);
    for (const [x, y] of [[212, 474], [300, 436], [420, 523]]) op(ctx, x, y, 1, 0.3, () => basketbal(ctx, 19)); disc(ctx, 290, 471, 14, INKT);
    ctx.save(); ctx.translate(366, 442); ctx.rotate(0.12); ctx.beginPath(); ctx.roundRect(-24, -14, 48, 28, 5); vul(ctx, INKT, WIT, 2); ctx.restore(); for (let i = 0; i < 3; i++) disc(ctx, 332 + i * 25, 468 + i * 5.5, 13, INKT);
    // De ring van sterren om de draaischijf, met zes spellen
    disc(ctx, 283, 577, 80, INKT); disc(ctx, 283, 577, 77, ROOD); disc(ctx, 283, 577, 74, WIT); disc(ctx, 283, 577, 72, BLAUW); disc(ctx, 283, 577, 58, WIT); disc(ctx, 283, 577, 56, INKT);
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2 + 0.13, x = 283 + Math.cos(a) * 65, y = 577 + Math.sin(a) * 65; if (![[242, 512], [325, 512], [373, 577], [325, 644], [242, 644], [193, 577]].some(([u, v]) => Math.hypot(u - x, v - y) < 21)) ster(ctx, x, y, 5.5, WIT, a + Math.PI / 2); }
    for (const [x, y] of [[242, 512], [325, 512], [373, 577], [325, 644], [242, 644], [193, 577]]) { disc(ctx, x, y, 17, INKT); disc(ctx, x, y, 15, WIT); }
    for (const [t, x, y, b] of SPEL) label(ctx, t, x, y, b);
    // A-L-L op rood, S-T-A-R op blauw, allebei met sterren
    for (const [x, y, rx, ry, kleur, l] of [[66, 588, 52, 70, ROOD, [[91, 556], [88, 587], [84, 618]]], [508, 616, 54, 82, BLAUW, [[483, 569], [487, 600], [489, 632], [492, 662]]]] as const) {
      ctx.beginPath(); ctx.ellipse(x, y, rx + 4, ry + 4, 0, 0, 7); ctx.fillStyle = INKT; ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y, rx + 2, ry + 2, 0, 0, 7); ctx.fillStyle = WIT; ctx.fill(); ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.clip(); sterren(ctx, x - rx, y - ry, rx * 2, ry * 2, kleur, 25); ctx.restore(); for (const [u, v] of l) disc(ctx, u, v, 14, INKT);
    }
    // Het vak: rode zijstroken, blauw midden, een halve cirkel erboven
    disc(ctx, 284, 766, 78, INKT); disc(ctx, 284, 766, 75, ROOD); disc(ctx, 284, 766, 52, "#f7d9a0"); ctx.fillStyle = INKT; ctx.fillRect(183, 764, 202, 220); ctx.fillStyle = ROOD; ctx.fillRect(186, 767, 196, 220); const b = ctx.createLinearGradient(0, 767, 0, 980); b.addColorStop(0, "#2f78e0"); b.addColorStop(1, NACHT); ctx.fillStyle = b; ctx.fillRect(247, 767, 74, 220); ctx.fillStyle = WIT; ctx.fillRect(244, 767, 3, 220); ctx.fillRect(321, 767, 3, 220);
    for (const y of [790, 838, 886]) for (const x of [186, 370]) { ctx.fillStyle = INKT; ctx.fillRect(x, y, 12, 3); }
    beker(ctx);
    for (const [t, x, y] of KRING) { disc(ctx, x, y - 23, 17, INKT); disc(ctx, x, y - 23, 15.5, "#fff0b0"); label(ctx, t, x, y - 1.5, 53, 7.4); }
    // Schoen en fluit in plaats van spelers
    op(ctx, 146, 722, 1.05, -0.12, () => schoen(ctx)); op(ctx, 411, 738, 0.78, 0.15, () => fluit(ctx));
    // Onderin de rode band met witte rand, en donkerblauw tot de voorplaat
    poly(ctx, [[22, 872], [60, 884], [186, 966], [284, 1022], [382, 966], [508, 884], [546, 872], [546, 1100], [22, 1100]]); ctx.fillStyle = WIT; ctx.fill(); poly(ctx, [[22, 877], [59, 889], [185, 971], [284, 1027], [383, 971], [509, 889], [546, 877], [546, 1100], [22, 1100]]); ctx.fillStyle = ROOD; ctx.fill();
    poly(ctx, [[22, 928], [40, 934], [284, 1072], [528, 934], [546, 928], [546, 1100], [22, 1100]]); vul(ctx, NACHT, WIT, 3); op(ctx, 284, 988, 1, 0.3, () => basketbal(ctx, 17));
    for (const [x, y] of [[84, 838], [484, 838], [41, 800], [527, 800]]) { disc(ctx, x, y, 14, INKT); disc(ctx, x, y, 12.5, ROOD); }
  },
  platen(ctx) {
    // De donkere hal met publiek en felle lampen
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 600, 250); ctx.moveTo(-28, 250); ctx.ellipse(304, 250, 333, 276, 0, 0, 7); ctx.clip("evenodd"); ctx.fillStyle = "#2a0f16"; ctx.fillRect(0, 0, 600, 250);
    for (let i = 0; i < 260; i++) { ctx.fillStyle = alpha(["#ff8a3a", "#ffd27a", "#d8261f", "#6a8ae8"][i % 4], 0.16 + ruis(i) * 0.3); ctx.beginPath(); ctx.arc(ruis(i + 3) * 600, ruis(i + 77) * 250, 2 + ruis(i + 9) * 4, 0, 7); ctx.fill(); } ctx.restore();
    spiegel(ctx, () => { ctx.save(); poly(ctx, [[111, 794], [111, 850], [148, 875]]); ctx.clip(); sterren(ctx, 105, 790, 50, 90, BLAUW, 13); ctx.restore(); lijn(ctx, [[111, 796], [111, 850], [147, 874]], ROOD, 3, true); });
  },
  dop(ctx, r) { disc(ctx, 0, 0, r * 0.98, ORANJE); disc(ctx, 0, 0, r * 0.86, GOUD); for (let i = 0; i < 12; i++) { ctx.fillStyle = alpha("#c86a10", 0.5); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.84, (i / 12) * 6.283, ((i + 0.5) / 12) * 6.283); ctx.fill(); } disc(ctx, 0, 0, r * 0.56, ROOD); op(ctx, 0, 0, 1, 0.4, () => basketbal(ctx, r * 0.4)); },
  stijl: { ...({ gat: { ring: 0.01, "naar-l": 0.01, "naar-r": 0.01 } } as object), paal: "WitPlastic", bumper: "lak:#f4efe6", zijkant: "lak:#1c1214", hoog: 1.15, gloed: "#ff8a2a", warm: "#ffdca8" },
});
