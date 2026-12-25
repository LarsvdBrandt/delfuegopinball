import { alpha, type Ctx, disc, maakKunst, naam, op, poly, schild, vul } from "../kunst";

const BLAUW = "#1b66d2", DIEP = "#0e2f7a", ORANJE = "#e8662c", GEEL = "#ffcf33", ROOD = "#e02f35", GROEN = "#177a55", WIJN = "#8f1f49", INKT = "#0d0b1c", WIT = "#fff8ea", GOUD = "#e0a22b";
type P = readonly (readonly [number, number])[];

/** Gele rand met lampjes, zoals op een kermistent. */
function lichtrand(ctx: Ctx, p: P, breed = 11) {
  ctx.lineJoin = "miter"; ctx.lineCap = "butt";
  for (const [k, b] of [[INKT, breed + 5], [GEEL, breed]] as const) { ctx.strokeStyle = k; ctx.lineWidth = b; poly(ctx, p, false); ctx.stroke(); }
  for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 13)); for (let k = 0; k < n; k++) disc(ctx, a[0] + ((b[0] - a[0]) * (k + 0.5)) / n, a[1] + ((b[1] - a[1]) * (k + 0.5)) / n, 2.5, WIT); }
}
export const ster = (ctx: Ctx, x: number, y: number, r: number, kleur: string, lijn?: string) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); vul(ctx, kleur, lijn, 2.4); };
/** Bak popcorn, ongeveer 60 hoog rond 0,0. */
function popcorn(ctx: Ctx) {
  for (const [x, y, r] of [[-13, -15, 9], [0, -21, 10], [13, -15, 9], [-6, -12, 9], [7, -12, 9]] as const) { disc(ctx, x, y, r + 2, INKT); } for (const [x, y, r] of [[-13, -15, 9], [0, -21, 10], [13, -15, 9], [-6, -12, 9], [7, -12, 9]] as const) { disc(ctx, x, y, r, "#fff0b0"); disc(ctx, x - 2, y - 3, r * 0.4, WIT); }
  poly(ctx, [[-20, -8], [20, -8], [14, 30], [-14, 30]]); vul(ctx, WIT, INKT, 3); ctx.save(); poly(ctx, [[-20, -8], [20, -8], [14, 30], [-14, 30]]); ctx.clip(); for (const i of [-2, 0, 2]) { poly(ctx, [[i * 8 - 4, -8], [i * 8 + 4, -8], [i * 5.6 + 2.8, 30], [i * 5.6 - 2.8, 30]]); vul(ctx, ROOD); } ctx.restore();
}
const LINKS: P = [[92, 588], [112, 646], [152, 690], [138, 704], [164, 744], [150, 772], [176, 846], [196, 838], [186, 896], [214, 892], [207, 926]], RECHTS: P = [[428, 640], [404, 692], [420, 704], [396, 744], [412, 772], [388, 846], [370, 838], [380, 896], [354, 892], [361, 926]];

export const kunst = maakKunst({
  naam: "FUNHOUSE",
  palet: { veld: ["#12296b", BLAUW, DIEP], rand: "#123a94", streep: [GEEL, ROOD], een: BLAUW, twee: GEEL, licht: WIT, inkt: INKT, flipper: WIT, band: ROOD, doel: "#2f8dff", bumper: [ROOD, WIT], helling: "205,225,240" },
  veld(ctx) {
    // Links de baan van de trap, met de treden
    ctx.fillStyle = "#1a4cb0"; ctx.fillRect(20, 240, 66, 480);
    for (let i = 0; i < 4; i++) { const y = 420 - i * 42; ctx.beginPath(); ctx.roundRect(27, y - 17, 40, 34, 5); vul(ctx, [ROOD, ORANJE, GEEL, WIT][i], INKT, 3); disc(ctx, 47, y, 13.5, INKT); }
    op(ctx, 54, 540, 1, 0, () => popcorn(ctx));
    // De banen in het midden: wijnrood, oranje en geel
    poly(ctx, [[142, 322], [234, 302], [234, 520], [142, 540]]); vul(ctx, WIJN); const val = ctx.createLinearGradient(0, 262, 0, 400); val.addColorStop(0, alpha(WIJN, 0)); val.addColorStop(1, WIJN); poly(ctx, [[78, 250], [143, 250], [143, 540], [100, 560], [88, 484]]); ctx.fillStyle = val; ctx.fill(); poly(ctx, [[234, 296], [274, 290], [274, 520], [234, 520]]); vul(ctx, ORANJE);
    poly(ctx, [[274, 280], [330, 280], [330, 372], [372, 430], [290, 480], [274, 480]]); vul(ctx, GEEL); poly(ctx, [[290, 296], [312, 296], [318, 470], [284, 470]]); vul(ctx, "#f7a81f");
    // Het hart: oranje, met de klok
    const rand: P = [[92, 588], [150, 548], [300, 470], [400, 470], [430, 560], [428, 640]];
    poly(ctx, [...rand, ...RECHTS.slice(1), [330, 1010], [238, 1010], ...[...LINKS].reverse()]); const g = ctx.createLinearGradient(0, 480, 0, 960); g.addColorStop(0, "#d9502a"); g.addColorStop(0.5, "#ee7a30"); g.addColorStop(1, "#cc3d2b"); ctx.fillStyle = g; ctx.fill();
    // De groene weg van de flipper linksboven naar de mond en het valluik
    const weg: P = [[104, 560], [300, 424], [352, 380], [470, 330], [548, 250], [548, 396], [470, 440], [392, 470], [330, 498], [112, 584]];
    poly(ctx, weg); vul(ctx, GROEN, INKT, 4);
    for (const [k, d] of [[ROOD, 5], [GEEL, 12]] as const) { ctx.strokeStyle = k; ctx.lineWidth = 5; poly(ctx, [[112, 584 - d], [330, 498 - d], [392, 470 - d], [470, 440 - d], [546, 396 - d]], false); ctx.stroke(); }
    // Bliksem naar de mond
    poly(ctx, [[292, 470], [318, 440], [312, 436], [338, 408], [332, 404], [360, 372], [346, 406], [352, 409], [328, 438], [334, 442]]); vul(ctx, WIT, INKT, 3);
    // Gele stralen bij de flipper
    for (let i = 0; i < 5; i++) { const a = -0.62 + i * 0.17; poly(ctx, [[118, 596], [118 + 88 * Math.cos(a - 0.05), 596 + 88 * Math.sin(a - 0.05)], [118 + 88 * Math.cos(a + 0.05), 596 + 88 * Math.sin(a + 0.05)]]); ctx.fillStyle = i % 2 ? "#ff9f2e" : GEEL; ctx.fill(); }

    // De klok
    const [x, y] = [280, 766], R = 100;
    for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; disc(ctx, x + (R + 5) * Math.cos(a), y + (R + 5) * Math.sin(a), 10, INKT); } for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; disc(ctx, x + (R + 5) * Math.cos(a), y + (R + 5) * Math.sin(a), 7.5, GOUD); }
    schild(ctx, x, y, R, WIT, INKT, 4);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.clip(); ctx.fillStyle = "#9cc4ee"; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 70 * Math.cos(a), y + 70 * Math.sin(a), x + 110 * Math.cos(a + 0.5), y + 110 * Math.sin(a + 0.5)); ctx.lineTo(x + 130 * Math.cos(a + 0.7), y + 130 * Math.sin(a + 0.7)); ctx.lineTo(x + 110 * Math.cos(a + 0.9), y + 110 * Math.sin(a + 0.9)); ctx.quadraticCurveTo(x + 70 * Math.cos(a + 0.4), y + 70 * Math.sin(a + 0.4), x, y); ctx.fill(); } ctx.restore();
    for (const r of [70.5, 35]) { ctx.strokeStyle = INKT; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); }
    disc(ctx, x, y, 22, INKT);

    // Waaier onderin met de waarden van buitenom
    ctx.save(); ctx.beginPath(); ctx.arc(284, 1052, 148, Math.PI * 1.2, Math.PI * 1.8); ctx.lineTo(284, 1052); ctx.closePath(); vul(ctx, INKT); for (let i = 0; i < 6; i++) { const a = ((231 + i * 15.6) * Math.PI) / 180; poly(ctx, [[284, 1052], [284 + 144 * Math.cos(a - 0.13), 1052 + 144 * Math.sin(a - 0.13)], [284 + 144 * Math.cos(a + 0.13), 1052 + 144 * Math.sin(a + 0.13)]]); vul(ctx, i % 2 ? "#a81f30" : ROOD, INKT, 3); } ctx.restore();
    disc(ctx, 284, 986, 24, INKT); disc(ctx, 284, 986, 20, GOUD);
    lichtrand(ctx, LINKS); lichtrand(ctx, RECHTS);
    naam(ctx, "GANGWAY", 284, 889, 14, WIT, INKT);

    // De lachspiegel, met een golvende lijst
    ctx.save(); ctx.translate(254, 200); const golf = (d: number) => { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40; ctx.lineTo(-19 - d + 4 * Math.sin(t * 12.6), -88 - d + t * (176 + d * 2)); } for (let i = 40; i >= 0; i--) { const t = i / 40; ctx.lineTo(19 + d + 4 * Math.sin(t * 12.6), -88 - d + t * (176 + d * 2)); } ctx.closePath(); };
    golf(8); vul(ctx, GOUD, INKT, 3.5); golf(0); const s = ctx.createLinearGradient(-20, 0, 24, 0); s.addColorStop(0, "#8fd0ff"); s.addColorStop(0.5, "#e8f7ff"); s.addColorStop(1, "#6db4f0"); ctx.fillStyle = s; ctx.fill(); ctx.strokeStyle = INKT; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    // Het valluik in de vloer
    ctx.save(); ctx.translate(440, 376); ctx.rotate(-0.42); ctx.beginPath(); ctx.roundRect(-27, -25, 54, 50, 4); vul(ctx, "#9a5a26", INKT, 3.5); ctx.strokeStyle = alpha(INKT, 0.5); ctx.lineWidth = 1.6; for (const h of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(-25, h); ctx.lineTo(25, h); ctx.stroke(); } ctx.restore();
    for (const [a, b, r] of [[130, 100, 7], [320, 118, 6], [480, 130, 7], [520, 230, 6], [120, 236, 5]] as const) ster(ctx, a, b, r, alpha(GEEL, 0.9));
  },
  dop(ctx, r, aan, nr) { const k = [ROOD, WIT, BLAUW][nr - 1], s = [GEEL, ROOD, WIT][nr - 1]; disc(ctx, 0, 0, r - 4, INKT); disc(ctx, 0, 0, r - 5.5, aan ? ["#ff7a70", "#ffffff", "#6db0ff"][nr - 1] : k); ster(ctx, 0, 0.6, r * 0.5, s, INKT); },
  icons: {
    "prijs-1": "M12 5v14M5 12h14", "prijs-2": "M5 18V6l7 8 7-8v12", "prijs-3": "M12 6.500a5.500 5.500 0 1 0 .01 0M12 10.500a1.500 1.500 0 1 0 .01 0", "prijs-4": "M12 11.500c-3 0-5 3.500-4 5.500s3 .5 4 .5 3 1.500 4-.5-1-5.500-4-5.500M6 9.500v1M10 5.500v1M14 5.500v1M18 9.500v1", "prijs-5": "M4 19h4v-4h4v-4h4V7h4", "prijs-6": "M8 9.500a3.500 3.500 0 1 0 .01 0M16 7.500a3.500 3.500 0 1 0 .01 0",
    "trede-1": "M13.500 3 6 13.500h5L10 21l8-11h-5.500z", "trede-2": "M12 5v14M5 12h14", "trede-3": "M7 7h10M7 7v4.500c5-2 9 .5 8.500 4-.5 3.500-6 4.500-9 1.500", "trede-4": "M12 11.500c-3 0-5 3.500-4 5.500s3 .5 4 .5 3 1.500 4-.5-1-5.500-4-5.500M6 9.500v1M10 5.500v1M14 5.500v1M18 9.500v1",
  },
  stijl: { paal: "WitRubber", bumper: "glas:#f4ecff", zijkant: "plastic:#123a94", hoog: 1.2, gloed: "#ffb070", warm: "#ffe2b8" },
});
