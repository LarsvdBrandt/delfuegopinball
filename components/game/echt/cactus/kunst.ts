import { alpha, type Ctx, disc, ei, maakKunst, naam, op, poly, ruis, stralen, vul } from "../kunst";

type P = [number, number];
const INKT = "#1d1210", GOUD = "#ffc93c", ROOD = "#d2371f", WIT = "#fff1d6", HOUT = "#8a4b26", GROEN = "#3f9a55";

/** Overdag voor de gewone uitvoering, bij maanlicht voor Continued. */
const DAG = {
  naam: "CACTUS CANYON", rand: "#26140f", zand: "#f6c23a", plant: GROEN, lucht: "#3f9be0", midden: ["#1d62bd", "#3d93d6", "#63b7d8"], water: "#38a3cf", schuim: "#d9f4f7", rots: "#e2702c",
  mijn: "#2f5b41", spoor: "#474650", saloon: "#24349a", truc: "#d0301f", bank: "#3f8a3a", zon: ["#b3231a", "#f0641c", "#ffb52e"], straal: "#ffdf6b", heuvel: "#22336b", grond: "#e8b52a", spijker: "#2b62a6",
  ster: ["#aeb6c2", "#dfe4ea"], band: "#8d929c", hart: "#6f5a22", stad: ["#d9552c", "#7d4fa3"], berg: ["#c9693a", "#8f5a9c"], gloed: "#8fe9ff", helling: "220,232,240",
};
const NACHT: typeof DAG = {
  naam: "CANYON CONTINUED", rand: "#0e0c22", zand: "#8d7cc4", plant: "#2f8d72", lucht: "#141a4c", midden: ["#0f1c5e", "#1d3a92", "#2f63b0"], water: "#2f78cc", schuim: "#cfe2ff", rots: "#7a4a8f",
  mijn: "#1f4a48", spoor: "#2a2a44", saloon: "#1a1f74", truc: "#9c1f3a", bank: "#1f6b58", zon: ["#3a1450", "#86285e", "#e0703a"], straal: "#ffc27a", heuvel: "#101638", grond: "#5a4a9a", spijker: "#1c2f74",
  ster: ["#b98a24", "#ffd766"], band: "#5a5f86", hart: "#3a1450", stad: ["#8a3358", "#3f4aa6"], berg: ["#4a3a86", "#2b2a66"], gloed: "#8fe9ff", helling: "205,215,255",
};

const lijn = (ctx: Ctx, p: P[], breed: number, kleur: string) => { ctx.lineCap = ctx.lineJoin = "round"; ctx.lineWidth = breed; ctx.strokeStyle = kleur; ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
/** Cactus met twee armen, ongeveer 90 hoog, voet op 0,0. */
function cactus(ctx: Ctx, kleur: string) {
  const vorm: [P[], number][] = [[[[0, 0], [0, -78]], 22], [[[0, -26], [-27, -26], [-27, -52]], 14], [[[0, -38], [26, -38], [26, -66]], 14]];
  for (const [p, b] of vorm) lijn(ctx, p, b + 7, INKT);
  for (const [p, b] of vorm) lijn(ctx, p, b, kleur);
  for (const p of [[[-4, -4], [-4, -76]], [[-30, -30], [-30, -52]], [[23, -44], [23, -66]]] as P[][]) lijn(ctx, p, 3, alpha("#c9f0a8", 0.55));
}
function ster(ctx: Ctx, r: number, binnen: number, kleur: string, rand: string, dik: number) {
  poly(ctx, Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, d = i % 2 ? binnen : r; return [Math.cos(a) * d, Math.sin(a) * d] as P; }));
  vul(ctx, kleur, rand, dik);
}
function hoef(ctx: Ctx, r: number) {
  ctx.lineCap = "butt"; for (const [b, c] of [[r * 0.62, INKT], [r * 0.44, "#d7dde4"]] as const) { ctx.lineWidth = b; ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, 0.62 * Math.PI, 2.38 * Math.PI); ctx.stroke(); }
  for (let i = 0; i < 7; i++) { const a = (0.76 + i * 0.247) * Math.PI; disc(ctx, Math.cos(a) * r, Math.sin(a) * r, r * 0.08, INKT); }
}
/** Wolk van rook of stof: bollen langs een lijn, met een rand eromheen. */
function wolk(ctx: Ctx, bollen: readonly (readonly [number, number, number])[], kleur = "#ffffff", schaduw = "#cfd6e2") {
  for (const [x, y, r] of bollen) disc(ctx, x, y, r + 3.5, INKT);
  for (const [x, y, r] of bollen) disc(ctx, x, y, r, schaduw);
  for (const [x, y, r] of bollen) disc(ctx, x - r * 0.14, y - r * 0.2, r * 0.82, kleur);
}
/** Een pul met schuim, 26 breed, voet op 0,0. */
function pul(ctx: Ctx) {
  ctx.lineWidth = 9; ctx.strokeStyle = INKT; ctx.beginPath(); ctx.arc(14, -16, 9, -1.4, 1.4); ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = "#f3f7fa"; ctx.stroke();
  poly(ctx, [[-14, -34], [14, -34], [12, 0], [-12, 0]]); vul(ctx, "#ffb71f", INKT, 4);
  ctx.fillStyle = "#ffdc6a"; for (const x of [-9, -1.5, 6]) ctx.fillRect(x, -28, 3.6, 24);
  wolk(ctx, [[-10, -36, 6.5], [0, -39, 8], [10, -36, 6.5]], "#ffffff", "#f3e6c8");
}
/** Liggende ton met drie pullen erop. */
function ton(ctx: Ctx) {
  for (const x of [-27, 0, 27]) op(ctx, x, -26, 1, 0, () => pul(ctx));
  ctx.beginPath(); ctx.moveTo(-46, -26); ctx.bezierCurveTo(-56, -10, -56, 16, -46, 32); ctx.lineTo(46, 32); ctx.bezierCurveTo(56, 16, 56, -10, 46, -26); ctx.closePath(); vul(ctx, "#b06a34", INKT, 5);
  ctx.strokeStyle = "#7a431d"; ctx.lineWidth = 2.5; for (const y of [-13, 3, 19]) { ctx.beginPath(); ctx.moveTo(-49, y); ctx.lineTo(49, y); ctx.stroke(); }
  for (const x of [-36, 28]) { ctx.beginPath(); ctx.rect(x, -26, 9, 58); vul(ctx, "#59606e", INKT, 3); }
}

const tekening = (t: typeof DAG, nacht: boolean) => maakKunst({
  naam: t.naam,
  palet: { veld: [t.zand, t.midden[1], t.zon[1]], rand: t.rand, streep: [GOUD, ROOD], een: GOUD, twee: ROOD, licht: WIT, inkt: INKT, flipper: "#f8f3e8", band: "#241c1a", bumper: ["#4fd0e4", "#1a8fb0"], doel: "#fff0c4", helling: t.helling },
  icons: {
    ...Object.fromEntries(["boven-1", "boven-2"].map((id) => [id, "M12 22V4M12 14H6V8M12 16h6V9"])),
    kroes: "M6 8h9v12H6zM15 11h4v5h-4M6 8c0-4 9-4 9 0", schotel: "M2 14c4 5 16 5 20 0c-4-4-16-4-20 0M7 11.5c0-7 10-7 10 0",
    "punt-stampede": "M4 5c0 5 3 7 8 7s8-2 8-7M8 12v4c0 5 8 5 8 0v-4", "punt-showdown": "M12 2v5M12 17v5M2 12h5M17 12h5M12 6.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11", "punt-bart3": "M2 15c6 4 14 4 20 0M7 16l1-9c2-2 6-2 8 0l1 9",
  },
  veld(ctx) {
    const vlak = (p: P[], kleur: string, dik = 4) => { poly(ctx, p); vul(ctx, kleur, INKT, dik); };
    // Zonsondergang onderin, met stralen vanuit de ster
    const zon = ctx.createRadialGradient(281, 842, 30, 281, 842, 330); zon.addColorStop(0, t.zon[2]); zon.addColorStop(0.5, t.zon[1]); zon.addColorStop(1, t.zon[0]); ctx.fillStyle = zon; ctx.fillRect(0, 480, 600, 620);
    stralen(ctx, 281, 842, 360, 26, alpha(t.straal, 0.42), 0.06);
    // Heuvels, grond en spijkerstof onder de flippers
    vlak([[0, 960], [70, 948], [96, 926], [138, 926], [152, 944], [186, 936], [206, 916], [250, 914], [266, 930], [318, 930], [334, 914], [372, 914], [392, 938], [424, 944], [440, 924], [480, 926], [500, 950], [600, 960], [600, 1100], [0, 1100]], t.heuvel);
    vlak([[0, 976], [150, 968], [284, 958], [420, 968], [600, 976], [600, 1100], [0, 1100]], t.grond);
    vlak([[0, 990], [176, 990], [284, 1040], [392, 990], [600, 990], [600, 1100], [0, 1100]], t.spijker);
    ctx.setLineDash([7, 6]); lijn(ctx, [[170, 1000], [284, 1052], [398, 1000]], 2.4, GOUD); ctx.setLineDash([]);
    // Blauw middenveld
    const blauw = ctx.createLinearGradient(0, 420, 0, 780); t.midden.forEach((c, i) => blauw.addColorStop(i / 2, c));
    ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(0, 560); ctx.lineTo(96, 660); ctx.lineTo(148, 772); ctx.arc(281, 865, 162, (214 * Math.PI) / 180, (326 * Math.PI) / 180); ctx.lineTo(420, 772); ctx.lineTo(472, 660); ctx.lineTo(600, 520); ctx.lineTo(600, 300); ctx.closePath(); ctx.fillStyle = blauw; ctx.fill(); ctx.strokeStyle = INKT; ctx.lineWidth = 5; ctx.stroke();
    // Woestijn linksboven en achter de saloon
    vlak([[-10, -10], [610, -10], [610, 330], [482, 330], [436, 300], [322, 300], [322, 340], [203, 352], [150, 330], [80, 300], [-10, 300]], t.zand);
    if (nacht) for (let i = 0; i < 26; i++) disc(ctx, 60 + ruis(i) * 480, 40 + ruis(i + 60) * 240, 1 + ruis(i + 120) * 1.6, alpha("#ffffff", 0.7));
    // De rivier stroomt door de linker lus
    vlak([[-10, 220], [170, 220], [168, 360], [190, 440], [134, 462], [80, 456], [70, 520], [-10, 540]], t.water);
    for (const [x, y, l] of [[30, 290, 1], [46, 330, 1], [30, 372, 1], [50, 410, 1], [32, 452, 1], [96, 262, 1.2], [118, 306, 1.2], [140, 360, 1.2], [152, 408, 1.2]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 6 * l, y - 8 * l, x + 12 * l, y); ctx.quadraticCurveTo(x + 18 * l, y + 7 * l, x + 24 * l, y); ctx.strokeStyle = t.schuim; ctx.lineWidth = 3.4; ctx.lineCap = "round"; ctx.stroke(); }
    vlak([[80, 268], [104, 300], [128, 372], [80, 338]], t.rots, 3);
    // Elke baan zijn eigen kleur, zoals op het echte veld
    vlak([[203, 336], [252, 336], [262, 470], [240, 560], [214, 470]], t.mijn);
    vlak([[322, 286], [436, 286], [404, 410], [384, 500], [348, 500], [322, 410]], t.saloon);
    vlak([[436, 290], [484, 310], [455, 420], [420, 520], [392, 486], [404, 408]], t.truc);
    vlak([[484, 310], [560, 262], [560, 540], [470, 590], [436, 520], [455, 420]], t.bank);
    // Rechter lus: rode baan om de saloon heen
    for (const [b, c] of [[58, INKT], [50, t.truc]] as const) { ctx.lineCap = "butt"; ctx.lineWidth = b; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(460, 316); ctx.lineTo(464, 196); ctx.bezierCurveTo(456, 120, 420, 92, 372, 90); ctx.stroke(); }
    vlak([[326, 292], [326, 180], [338, 146], [381, 122], [424, 146], [436, 180], [436, 292]], HOUT, 3);
    ctx.strokeStyle = "#6b3719"; ctx.lineWidth = 2; for (let x = 340; x < 436; x += 14) { ctx.beginPath(); ctx.moveTo(x, 140); ctx.lineTo(x, 290); ctx.stroke(); }
    // Spoor naar de middelste helling, met stoom erboven
    vlak([[262, 330], [320, 330], [318, 540], [264, 540]], t.spoor);
    for (let y = 346; y < 536; y += 17) { ctx.fillStyle = HOUT; ctx.fillRect(270, y, 42, 6); }
    for (const x of [277, 305]) { lijn(ctx, [[x, 334], [x, 534]], 4.5, INKT); lijn(ctx, [[x, 334], [x, 534]], 2.4, "#c9ced8"); }
    wolk(ctx, [[290, 240, 8], [284, 222, 11], [299, 208, 12], [288, 190, 13], [304, 176, 14], [292, 156, 15], [310, 142, 16], [306, 118, 16], [328, 112, 17], [330, 92, 15], [350, 94, 16], [364, 78, 14], [380, 80, 12], [394, 72, 9]]);
    // Planken voor de mijn
    for (const [x, y, b] of [[206, 366, 40], [208, 376, 40]]) { ctx.beginPath(); ctx.rect(x, y, b, 8); vul(ctx, HOUT, INKT, 2); }
    for (const [x, y] of [[168, 78], [212, 68]]) { disc(ctx, x, y, 19, INKT); disc(ctx, x, y, 16.5, ROOD); }
    // Voorwerpen
    op(ctx, 262, 236, 0.5, 0, () => cactus(ctx, t.plant)); op(ctx, 254, 74, 0.36, 0, () => cactus(ctx, t.plant));
    op(ctx, 300, 622, 0.86, 0, () => ton(ctx));
    wolk(ctx, [[146, 706, 12], [164, 716, 15], [186, 718, 15], [206, 710, 11], [156, 696, 11], [198, 696, 11]], nacht ? "#c9cdf0" : "#ffffff"); op(ctx, 177, 690, 0.62, 0, () => hoef(ctx, 30));
    op(ctx, 372, 668, 1, 0.25, () => { ctx.beginPath(); ctx.roundRect(-52, -12, 104, 24, 12); vul(ctx, HOUT, INKT, 4); naam(ctx, "COLLECT", 0, 1, 17, WIT, INKT); });
    // Rode plaat achter elke boef
    for (const [x, y, a] of [[161, 553, -0.24], [252, 534, 0], [350, 456, 0], [440, 492, 0.28]]) op(ctx, x, y, 1, a, () => { poly(ctx, [[-15, -20], [15, -20], [21, 18], [-21, 18]]); vul(ctx, ROOD, INKT, 3); });
    // Metalen boog met de rangen, en de sherifster
    for (const [b, c] of [[44, INKT], [36, t.band]] as const) { ctx.lineCap = "round"; ctx.lineWidth = b; ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(281, 865, 132, (221 * Math.PI) / 180, (319 * Math.PI) / 180); ctx.stroke(); }
    for (let i = 0; i < 6; i++) { const a = ((211.3 + i * 23.5) * Math.PI) / 180; if (i && i < 5) disc(ctx, 281 + 132 * Math.cos(a), 865 + 132 * Math.sin(a), 3, INKT); }
    op(ctx, 281, 842, 1, 0, () => { ster(ctx, 96, 50, t.ster[0], INKT, 6); ster(ctx, 82, 42, t.ster[1], alpha(INKT, 0.35), 2); });
    for (const [x, y] of [[281, 765], [357, 815], [327, 900], [235, 900], [205, 815]]) { disc(ctx, x, y, 23, INKT); disc(ctx, x, y, 20, t.band); }
    disc(ctx, 281, 842, 37, INKT); disc(ctx, 281, 842, 33, t.hart);
    naam(ctx, "HIGH NOON", 281, 885, 11.5, WIT, INKT);
  },
  platen(ctx) {
    // Boven de boog: lucht, bergen en cactussen
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 600, 250); ctx.ellipse(304, 250, 292, 235, 0, 0, Math.PI * 2); ctx.clip("evenodd");
    ctx.fillStyle = t.lucht; ctx.fillRect(0, 0, 600, 250);
    if (nacht) for (let i = 0; i < 40; i++) disc(ctx, ruis(i) * 600, ruis(i + 40) * 170, 0.8 + ruis(i + 80) * 1.4, "#ffffff");
    for (const [p, c] of [[[[0, 150], [40, 96], [70, 96], [84, 70], [120, 70], [170, 20], [170, 250], [0, 250]], t.berg[1]], [[[600, 140], [566, 92], [532, 92], [520, 66], [488, 66], [440, 20], [440, 250], [600, 250]], t.berg[1]], [[[0, 190], [28, 170], [44, 140], [80, 140], [90, 250], [0, 250]], t.berg[0]], [[[600, 180], [576, 164], [560, 134], [524, 134], [510, 250], [600, 250]], t.berg[0]]] as [P[], string][]) { poly(ctx, p); vul(ctx, c, INKT, 3); }
    op(ctx, 30, 128, 0.72, 0, () => cactus(ctx, t.plant)); op(ctx, 572, 126, 0.6, 0, () => cactus(ctx, t.plant));
    ctx.restore();
    // Touw langs de rand
    for (const [b, c] of [[13, INKT], [8, "#d9a55c"]] as const) { ctx.strokeStyle = c; ctx.lineWidth = b; ctx.beginPath(); ctx.ellipse(304, 250, 290, 233, 0, Math.PI, Math.PI * 2); ctx.stroke(); }
    ctx.setLineDash([3, 8]); ctx.strokeStyle = "#8f5f26"; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(304, 250, 290, 233, 0, Math.PI, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    // De stad op de platen naast het veld
    for (const [s, kleur] of [[1, t.stad[0]], [-1, t.stad[1]]] as const) {
      ctx.save(); ctx.translate(284, 0); ctx.scale(s, 1); ctx.translate(-284, 0);
      poly(ctx, [[18, 520], [74, 588], [94, 676], [92, 692], [18, 720]]); ctx.save(); ctx.clip();
      ctx.fillStyle = t.zand; ctx.fillRect(0, 500, 120, 240);
      // Houten gevel met een hoge voorkant, ramen, een luifel en een deur
      poly(ctx, [[0, 594], [16, 594], [16, 578], [62, 578], [62, 594], [110, 594], [110, 688], [0, 688]]); vul(ctx, kleur, INKT, 4);
      ctx.fillStyle = alpha(INKT, 0.16); for (let y = 602; y < 688; y += 8) ctx.fillRect(0, y, 110, 2);
      for (const x of [30, 52, 74]) { ctx.beginPath(); ctx.rect(x - 6, 600, 12, 17); vul(ctx, "#ffe08a", INKT, 3); }
      ctx.beginPath(); ctx.rect(20, 640, 14, 48); ctx.rect(52, 640, 14, 24); vul(ctx, HOUT, INKT, 3);
      for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? ROOD : WIT; ctx.fillRect(4 + i * 11, 624, 11, 12); } ctx.strokeStyle = INKT; ctx.lineWidth = 3; ctx.strokeRect(4, 624, 110, 12);
      ctx.restore(); ctx.lineWidth = 4; ctx.strokeStyle = INKT; ctx.stroke(); ctx.restore();
    }
  },
  dop(ctx, r) { op(ctx, 0, 0, r / 27, 0, () => ster(ctx, 14, 6.4, WIT, alpha(INKT, 0.7), 2)); },
  stijl: { paal: "glas:#35c3dd", bumper: "glas:#2fc1da", zijkant: `plastic:${t.rand}`, hoog: 1.2, gloed: t.gloed, gi: [[168, 124, 0.6], [212, 116, 0.6], [520, 236, 0.5, 40], [381, 300, 0.4, 30]] },
});
export const kunst = tekening(DAG, false), nacht = tekening(NACHT, true);
