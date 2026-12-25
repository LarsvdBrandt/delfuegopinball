import { alpha, type Ctx, disc, maakKunst, op, poly, ruis, vul } from "../kunst";

export const INKT = "#150d14", GOUD = "#ffc62e", ROOD = "#e0242a", WIT = "#fff4da", BLAUW = "#1d55c8", LICHT = "#4aa8f0", ORANJE = "#f0801c", PAARS = "#4a2a9c";
type P = readonly (readonly [number, number])[];
const lijn = (ctx: Ctx, p: P, kleur: string, dik: number, dicht = false) => { ctx.lineCap = ctx.lineJoin = "round"; ctx.strokeStyle = kleur; ctx.lineWidth = dik; poly(ctx, p, dicht); ctx.stroke(); };
const vak = (ctx: Ctx, x: number, y: number, b: number, h: number, r: number, kleur: string, rand?: string, dik = 3) => { ctx.beginPath(); ctx.roundRect(x - b / 2, y - h / 2, b, h, r); vul(ctx, kleur, rand, dik); };
export function ster(ctx: Ctx, x: number, y: number, r: number, kleur: string, draai = 0) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + draai + (i * Math.PI) / 5, q = i % 2 ? r * 0.42 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = kleur; ctx.fill(); }
/** Blauw met witte sterren, zoals op de platen langs de rand. */
export function sterren(ctx: Ctx, x0: number, y0: number, b: number, h: number, stap = 22) {
  ctx.fillStyle = "#1a3da4"; ctx.fillRect(x0, y0, b, h);
  for (let j = 0, y = y0 + stap / 2; y < y0 + h + stap; j++, y += stap * 0.8) for (let x = x0 + (j % 2 ? stap * 0.2 : stap * 0.7), i = 0; x < x0 + b + stap; i++, x += stap) ster(ctx, x + ruis(i * 7 + j * 13) * 5, y + ruis(i * 3 + j * 17) * 4, stap * (0.2 + ruis(i + j * 5) * 0.07), WIT, ruis(i + j) * 2);
}
/** Basketbal rond 0,0. */
export function basketbal(ctx: Ctx, r: number, draai = 0) {
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); g.addColorStop(0, "#ffb452"); g.addColorStop(0.6, "#ef7d1c"); g.addColorStop(1, "#b84a0c");
  disc(ctx, 0, 0, r + r * 0.09, INKT); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.save(); ctx.rotate(draai); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.clip(); ctx.strokeStyle = INKT; ctx.lineWidth = r * 0.09;
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * r * 1.28, 0, r * 0.92, 0, 7); ctx.stroke(); } ctx.restore();
}
/** Vlammen achter een bal aan, van de bal (x, y) tot het puntje (a, b). */
function vlam(ctx: Ctx, x: number, y: number, a: number, b: number, w = 22) {
  const dx = a - x, dy = b - y, l = Math.hypot(dx, dy);
  op(ctx, x, y, 1, Math.atan2(-dx, dy), () => {
    const vorm = (k: number, m: number) => { ctx.beginPath(); ctx.moveTo(-w * k, 0); ctx.bezierCurveTo(-w * k * 1.15, l * 0.3, -w * k * 0.7, l * 0.42, -w * k * 1.05, l * 0.62); ctx.quadraticCurveTo(-w * k * 0.62, l * 0.66, -w * k * 0.56, l * m * 0.86); ctx.quadraticCurveTo(-w * k * 0.2, l * m * 0.86, 0, l * m); ctx.quadraticCurveTo(w * k * 0.2, l * m * 0.84, w * k * 0.62, l * m * 0.8); ctx.quadraticCurveTo(w * k * 0.6, l * 0.62, w * k * 1.08, l * 0.52); ctx.bezierCurveTo(w * k * 0.72, l * 0.36, w * k * 1.15, l * 0.24, w * k, 0); ctx.closePath(); };
    const g = ctx.createLinearGradient(0, 0, 0, l); g.addColorStop(0, "#ffe04a"); g.addColorStop(0.55, "#ffb01e"); g.addColorStop(1, "#ef5a16"); vorm(1, 1); vul(ctx, INKT, INKT, 6); vorm(1, 1); ctx.fillStyle = g; ctx.fill(); vorm(0.62, 0.8); ctx.fillStyle = alpha("#fff0a0", 0.55); ctx.fill();
  });
}
const plaatje = (ctx: Ctx, x: number, y: number, r = 16, rand = GOUD) => { disc(ctx, x, y, r + 3, INKT); disc(ctx, x, y, r + 1, rand); disc(ctx, x, y, r - 1, INKT); };
const spiegel = (ctx: Ctx, teken: () => void) => { for (const s of [1, -1]) { ctx.save(); ctx.translate(284, 0); ctx.scale(s, 1); ctx.translate(-284, 0); teken(); ctx.restore(); } };

/** Parket: planken van achter naar voren, met een paar naden. */
function parket(ctx: Ctx) {
  const g = ctx.createLinearGradient(0, 300, 0, 1050); g.addColorStop(0, "#f5b23a"); g.addColorStop(0.55, "#efa02c"); g.addColorStop(1, "#e27a1e"); ctx.fillStyle = g; ctx.fillRect(0, 0, 600, 1100);
  for (let i = 0; i < 34; i++) { const x = i * 18; ctx.fillStyle = alpha(ruis(i) > 0.5 ? "#7a3a08" : "#fff0b0", 0.05 + ruis(i + 60) * 0.09); ctx.fillRect(x, 0, 18, 1100); ctx.fillStyle = alpha("#6a2c06", 0.34); ctx.fillRect(x, 0, 1.2, 1100); for (let y = ruis(i + 9) * 150; y < 1100; y += 120 + ruis(i + y) * 90) ctx.fillRect(x, y, 18, 1.2); }
}
/** De beker in het midden: gouden bal op een kelk, in een kompasring. */
function beker(ctx: Ctx) {
  disc(ctx, 286, 851, 98, INKT); disc(ctx, 286, 851, 95, "#8f3a10"); disc(ctx, 286, 851, 83, INKT); disc(ctx, 286, 851, 80, "#f2a930");
  for (let i = 0; i < 8; i++) op(ctx, 286, 851, 1, (i * Math.PI) / 4, () => { const l = i % 2 ? 62 : 79; for (const s of [-1, 1]) { poly(ctx, [[0, -l], [s * 9, -30], [0, -26]]); ctx.fillStyle = s < 0 ? "#fff4da" : "#c25a14"; ctx.fill(); } });
  // Blauwe ster eronder, met de kelk erin
  poly(ctx, [[286, 880], [309, 930], [364, 966], [286, 958], [208, 966], [263, 930]]); vul(ctx, LICHT, INKT, 5); poly(ctx, [[286, 880], [309, 930], [364, 966], [286, 958]]); ctx.fillStyle = BLAUW; ctx.fill();
  const k = ctx.createLinearGradient(246, 0, 326, 0); k.addColorStop(0, "#b0741a"); k.addColorStop(0.3, "#ffe890"); k.addColorStop(0.55, GOUD); k.addColorStop(1, "#a8660e");
  poly(ctx, [[246, 872], [326, 872], [312, 966], [260, 966]]); vul(ctx, INKT, INKT, 7); poly(ctx, [[246, 872], [326, 872], [312, 966], [260, 966]]); ctx.fillStyle = k; ctx.fill(); ctx.strokeStyle = alpha("#8a4a0a", 0.7); ctx.lineWidth = 2; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(246 + i * 13.3, 872); ctx.lineTo(260 + i * 8.7, 966); ctx.stroke(); }
  for (const [y, b] of [[970, 70], [980, 92], [991, 116]] as const) vak(ctx, 286, y, b, 11, 2, k as unknown as string, INKT, 3);
  const g = ctx.createRadialGradient(274, 836, 4, 286, 850, 38); g.addColorStop(0, "#fffbe0"); g.addColorStop(0.35, "#ffe060"); g.addColorStop(1, "#c07a10"); disc(ctx, 286, 850, 39, INKT); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(286, 850, 36, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(286, 850, 36, 0, 7); ctx.clip(); ctx.translate(286, 850); ctx.rotate(-0.35); ctx.strokeStyle = alpha("#7a4406", 0.85); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.moveTo(0, -40); ctx.lineTo(0, 40); ctx.stroke(); for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 46, 0, 33, 0, 7); ctx.stroke(); } ctx.restore();
}

const BAL = "M12 5a7 7 0 1 0 .1 0M5 12h14M12 5v14", BEKER = "M7 8h10l-1.500 12h-7ZM6 8h12M12 8l2-5h3", VERF = "M7 3v10h10V3M7 13a5 5 0 0 0 10 0M4 3h16", TIP = "M12 21v-9M8.500 15 12 11.500l3.500 3.500M12 3a3.300 3.300 0 1 0 .1 0", SLAM = "M4 13h16M7 13l1.500 8M17 13l-1.500 8M12 3v7M8.500 7l3.500 3.500L15.500 7", ALLEY = "M4 19C5 9 11 5 19 7M15 3.500 19.500 7 16 11.500", SNEL = "M13 3 6 13h5l-1 8 8-11h-5.500Z";
export const kunst = maakKunst({
  naam: "FASTBREAK",
  palet: { veld: ["#2a2a86", "#f0a02c", "#d4501c"], rand: "#1a3da4", streep: [ROOD, WIT], een: BLAUW, twee: ROOD, licht: WIT, inkt: INKT, flipper: "#f26a24", band: "#c3150f", bumper: ["#f0382c", "#a80c0a"], doel: "#6a3fd0", helling: "255,246,232" },
  icons: {
    "verf-l": VERF, "verf-r": VERF, "in-l": VERF, "in-r": VERF, tip: TIP, "tip-r": TIP, slam: SLAM, "slam-r": SLAM, alley: ALLEY, "alley-l": ALLEY, snel: SNEL, "snel-l": SNEL, "snel-r": SNEL, "combo-1": TIP, "combo-2": SLAM, "combo-3": ALLEY, "combo-4": SNEL,
    "taak-1": "M5 12h9M10 7l5 5-5 5M19 6v12", "taak-2": SLAM, "taak-5": "M8.500 6a4.500 4.500 0 1 0 .1 0M16 10a4.500 4.500 0 1 0 .1 0", "taak-6": BEKER,
    "eten-1": "M4 6c5-3 11-3 16 0L12 21ZM5.500 8.500c4-2 9-2 13 0M10 12h.2M13.500 11h.2M12 15.500h.2", "eten-2": "M5 15 15 5a3 3 0 0 1 4 4L9 19a3 3 0 0 1-4-4ZM9 14l1-3 2 .5 1-3 2 .5", "eten-4": BEKER,
    "hoops-1": "M4 5h16v14H4ZM4 12h16M12 9.500a2.500 2.500 0 1 0 .1 0", "hoops-2": "M7 20V10a5 5 0 0 1 10 0v2M13.500 9.500 17 13l3.500-3.500", "hoops-3": "M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4", "hoops-4": "M8.500 6a4.500 4.500 0 1 0 .1 0M16 10a4.500 4.500 0 1 0 .1 0",
    "rond-1": "M7.500 8a4 4 0 1 0 .1 0M16.500 8a4 4 0 1 0 .1 0", "rond-2": "M12 3.500a3.700 3.700 0 1 0 .1 0M7 12a3.700 3.700 0 1 0 .1 0M17 12a3.700 3.700 0 1 0 .1 0", "uit-l": "M19 18v-6a4 4 0 0 0-4-4H5M9 4 5 8l4 4",
  },
  veld(ctx) {
    parket(ctx);
    // Bovenin de geverfde vloer: paars naar roze, met de blauwe halve cirkel en witte lijnen
    const boog = (rx: number, ry: number, y = 300) => { ctx.beginPath(); ctx.moveTo(284 - rx, 0); ctx.lineTo(284 - rx, y); ctx.ellipse(284, y, rx, ry, 0, Math.PI, 0, true); ctx.lineTo(284 + rx, 0); ctx.closePath(); };
    const v = ctx.createLinearGradient(0, 240, 0, 668); v.addColorStop(0, PAARS); v.addColorStop(0.55, "#a02a7c"); v.addColorStop(0.82, "#dc4a2c"); v.addColorStop(1, "#f0902a"); boog(262, 368); ctx.fillStyle = v; ctx.fill(); ctx.strokeStyle = WIT; ctx.lineWidth = 4; ctx.stroke();
    const b = ctx.createLinearGradient(0, 420, 0, 640); b.addColorStop(0, "#1a4aa8"); b.addColorStop(1, "#3f9ae6"); boog(112, 210, 430); ctx.fillStyle = b; ctx.fill(); ctx.strokeStyle = WIT; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = alpha(WIT, 0.85); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(286, 851, 152, 0, 7); ctx.stroke();
    // Onder de ring: rood vak met een gele cirkel, en blauw eromheen
    poly(ctx, [[0, 0], [600, 0], [600, 266], [546, 266], [446, 240], [396, 270], [356, 312], [306, 306], [270, 296], [234, 306], [200, 314], [168, 308], [128, 272], [82, 246], [0, 250]]); ctx.fillStyle = "#1a2f8a"; ctx.fill();
    poly(ctx, [[176, 70], [362, 70], [420, 250], [356, 312], [306, 306], [270, 296], [234, 306], [200, 314], [168, 308], [118, 258]]); vul(ctx, ROOD, WIT, 4); disc(ctx, 269, 214, 74, WIT); disc(ctx, 269, 214, 70, "#f2a930"); for (let i = 0; i < 8; i++) { ctx.fillStyle = alpha("#6a2c06", 0.35); ctx.save(); ctx.beginPath(); ctx.arc(269, 214, 70, 0, 7); ctx.clip(); ctx.fillRect(203 + i * 18, 140, 1.2, 150); ctx.restore(); }
    for (const [x, y] of [[100, 230], [200, 288], [338, 288], [420, 226]]) { disc(ctx, x, y, 27, INKT); disc(ctx, x, y, 24, GOUD); disc(ctx, x, y, 19, INKT); }
    // De lange banen links en rechts, met een blauwe punt omhoog
    poly(ctx, [[24, 262], [48, 363], [75, 463], [107, 592], [156, 512], [151, 500], [118, 405], [82, 262]]); ctx.fillStyle = PAARS; ctx.fill(); poly(ctx, [[62, 300], [78, 420], [102, 520], [124, 556], [132, 500], [100, 410]]); vul(ctx, LICHT, INKT, 3);
    poly(ctx, [[462, 512], [484, 455], [497, 420], [502, 262], [544, 262], [544, 430], [530, 490], [497, 574]]); ctx.fillStyle = PAARS; ctx.fill(); poly(ctx, [[522, 300], [538, 344], [531, 344], [524, 440], [496, 536], [478, 526], [506, 432], [510, 344], [503, 344]]); vul(ctx, LICHT, INKT, 3);
    // Achter de hellingen: rood met oranje vlammen
    for (const [x, y, h, w] of [[193, 506, -0.33, 27], [283, 500, -0.02, 25], [413, 506, 0.42, 23]] as const) op(ctx, x, y, 1, h, () => { ctx.fillStyle = "#c81e1c"; ctx.fillRect(-w, -190, w * 2, 196); ctx.strokeStyle = WIT; ctx.lineWidth = 3; ctx.strokeRect(-w + 3, -190, w * 2 - 6, 192); for (const [k, l, c] of [[1, 128, "#ef6a16"], [0.62, 92, GOUD], [0.3, 56, "#fff0a0"]] as const) { ctx.beginPath(); ctx.moveTo(-w * 0.8 * k, -4); ctx.quadraticCurveTo(-w * k, -l * 0.5, -w * 0.3 * k, -l * 0.62); ctx.quadraticCurveTo(-w * 0.2 * k, -l * 0.86, 0, -l); ctx.quadraticCurveTo(w * 0.2 * k, -l * 0.8, w * 0.42 * k, -l * 0.7); ctx.quadraticCurveTo(w * k, -l * 0.5, w * 0.8 * k, -4); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); } });
    for (const [x, y] of [[345, 415], [468, 319], [463, 392]]) { disc(ctx, x, y, 38, INKT); disc(ctx, x, y, 35, GOUD); disc(ctx, x, y, 30, ROOD); }
    // De kraam van Bob: blauwe punt naar het gat, met de ster voor de extra bal
    poly(ctx, [[74, 556], [108, 616], [124, 652], [98, 656], [84, 636]]); vul(ctx, INKT, INKT, 7); poly(ctx, [[74, 556], [108, 616], [124, 652], [98, 656], [84, 636]]); ctx.fillStyle = LICHT; ctx.fill();
    lijn(ctx, [[143, 703], [155, 733], [175, 762], [195, 792], [214, 812]], INKT, 11); lijn(ctx, [[143, 703], [155, 733], [175, 762], [195, 792], [214, 812]], LICHT, 6); for (const [x, y] of [[143, 703], [155, 733], [175, 762], [195, 792]]) plaatje(ctx, x, y);
    lijn(ctx, [[417, 682], [402, 715], [387, 748], [372, 781], [358, 806]], INKT, 11); lijn(ctx, [[417, 682], [402, 715], [387, 748], [372, 781], [358, 806]], LICHT, 6); for (const [x, y] of [[417, 682], [402, 715], [387, 748], [372, 781]]) plaatje(ctx, x, y);
    // Vijf ballen met vlammen, voor elk schot een
    vlam(ctx, 209, 546, 240, 672, 20); vlam(ctx, 286, 536, 286, 732, 20); vlam(ctx, 386, 551, 350, 645, 20); vlam(ctx, 461, 584, 424, 676, 20); vlam(ctx, 136, 567, 197, 676, 21);
    for (const [x, y, h] of [[136, 565, -0.3], [209, 544, -0.15], [286, 534, 0], [386, 549, 0.2], [461, 582, 0.35]]) op(ctx, x, y, 1, 0, () => basketbal(ctx, 25, h));
    for (const [x, y] of [[242, 511], [325, 511], [441, 540]]) disc(ctx, x, y, 12, INKT);
    // Gele doelen rechts, en de kampioensringen
    poly(ctx, [[470, 676], [512, 712], [476, 764], [434, 728]]); vul(ctx, PAARS, INKT, 4); for (const [x, y] of [[461, 702], [484, 715], [453, 726], [477, 738]]) disc(ctx, x, y, 12, INKT);
    // Vier combinaties op een blauwe ster, met een lint
    poly(ctx, [[208, 732], [364, 732], [312, 780], [286, 838], [260, 780]]); vul(ctx, BLAUW, INKT, 5); poly(ctx, [[286, 732], [364, 732], [312, 780], [286, 838]]); ctx.fillStyle = LICHT; ctx.fill(); beker(ctx);
    for (const [x, y] of [[235, 756], [269, 746], [304, 746], [338, 756]]) plaatje(ctx, x, y, 14, LICHT);
    for (const [x, y] of [[286, 794], [345, 823], [345, 880], [286, 908], [228, 880], [228, 823]]) plaatje(ctx, x, y, 19, ORANJE);
    for (const [x, y] of [[252, 940], [286, 949], [320, 940]]) plaatje(ctx, x, y, 13, WIT); for (const [x, y] of [[208, 913], [188, 938]]) plaatje(ctx, x, y, 13, ROOD);
    // Onderaan de rode zijkanten met een vlammende bal
    spiegel(ctx, () => { poly(ctx, [[0, 884], [60, 884], [186, 966], [186, 1100], [0, 1100]]); ctx.fillStyle = "#b8181a"; ctx.fill(); lijn(ctx, [[22, 906], [54, 906], [180, 988]], WIT, 3); });
  },
  platen(ctx) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 600, 210); ctx.moveTo(-28, 250); ctx.ellipse(304, 250, 333, 276, 0, 0, 7); ctx.clip("evenodd"); sterren(ctx, 0, 0, 600, 210, 26); ctx.restore();
    spiegel(ctx, () => { ctx.save(); poly(ctx, [[111, 794], [111, 850], [148, 875]]); ctx.clip(); sterren(ctx, 105, 790, 50, 90, 15); ctx.restore(); lijn(ctx, [[111, 796], [111, 850], [147, 874]], ROOD, 3, true); });
  },
  dop(ctx, r) { op(ctx, 0, 0, 1, 0.4, () => basketbal(ctx, r * 0.56)); },
  stijl: { ...({ gat: { ring: 0.01, "op-ring": 0.01, "op-rail": 0.01 } } as object), paal: "glas:#ffb020", bumper: "lak:#8f0c08", zijkant: "plastic:#1a3da4", hoog: 1.15, gloed: "#ff5a2a", warm: "#ffdca8" },
});
