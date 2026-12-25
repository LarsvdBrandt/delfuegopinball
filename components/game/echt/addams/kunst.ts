import { alpha, type Ctx, disc, ei, maakKunst, op, poly, ruis, vul } from "../kunst";

const INKT = "#120d1a", ROOD = "#c4222d", WIJN = "#7d1626", GEEL = "#ffd23e", ORANJE = "#f07a22", GROEN = "#2f8a45", BOS = "#175230", STEEN = "#8b93a3", GRIJS = "#5d6577", WIT = "#fff6e4", LUCHT = "#58b4e0", NACHT = "#1b1836", GOUD = "#d9a531";
type P = readonly (readonly [number, number])[];

const vlak = (ctx: Ctx, p: P, kleur: string, lijn?: string, dik = 3) => { poly(ctx, p); vul(ctx, kleur, lijn, dik); };
const lijn = (ctx: Ctx, p: P, kleur: string, dik: number) => { ctx.lineCap = ctx.lineJoin = "round"; ctx.strokeStyle = kleur; ctx.lineWidth = dik; poly(ctx, p, false); ctx.stroke(); };
/** Wolk van vuur: bolletjes langs een ovaal. */
function wolk(ctx: Ctx, x: number, y: number, a: number, b: number, n: number, r: number, kleur: string) {
  ctx.fillStyle = kleur; ei(ctx, x, y, a, b); ctx.fill();
  for (let i = 0; i < n; i++) { const h = (i / n) * Math.PI * 2; disc(ctx, x + a * Math.cos(h), y + b * Math.sin(h), r * (0.82 + 0.4 * ruis(i + r)), kleur); }
}
/** Grafsteen, ongeveer 40 hoog, met de voet op 0,0. */
function graf(ctx: Ctx, kruis = false) {
  if (kruis) { vlak(ctx, [[-5, 0], [-5, -22], [-15, -22], [-15, -31], [-5, -31], [-5, -42], [5, -42], [5, -31], [15, -31], [15, -22], [5, -22], [5, 0]], STEEN, INKT, 3); return; }
  ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(-15, -26); ctx.arc(0, -26, 15, Math.PI, 0); ctx.lineTo(15, 0); ctx.closePath(); vul(ctx, STEEN, INKT, 3);
  lijn(ctx, [[-8, -27], [8, -27]], GRIJS, 3); lijn(ctx, [[-8, -19], [8, -19]], GRIJS, 3); lijn(ctx, [[-8, -11], [3, -11]], GRIJS, 3);
}
function boom(ctx: Ctx) {
  const tak = (p: P, d: number) => lijn(ctx, p, INKT, d);
  tak([[0, 0], [-2, -30], [4, -58]], 9); tak([[-1, -26], [-16, -44], [-18, -62]], 5.5); tak([[-14, -42], [-28, -48]], 4); tak([[2, -44], [16, -58], [16, -74]], 5); tak([[13, -56], [27, -60]], 3.6); tak([[4, -58], [-4, -78]], 4.5);
}
/** Spinnenweb in een hoek: `van` en `tot` zijn hoeken in graden. */
function web(ctx: Ctx, x: number, y: number, r: number, van: number, tot: number, kleur: string) {
  const n = 5, h = (i: number) => ((van + ((tot - van) * i) / n) * Math.PI) / 180;
  ctx.strokeStyle = kleur; ctx.lineWidth = 1.8; ctx.beginPath();
  for (let i = 0; i <= n; i++) { ctx.moveTo(x, y); ctx.lineTo(x + r * Math.cos(h(i)), y + r * Math.sin(h(i))); }
  for (const q of [0.32, 0.58, 0.86]) for (let i = 0; i < n; i++) { const [a, b, m] = [h(i), h(i + 1), (h(i) + h(i + 1)) / 2]; ctx.moveTo(x + r * q * Math.cos(a), y + r * q * Math.sin(a)); ctx.quadraticCurveTo(x + r * q * 0.8 * Math.cos(m), y + r * q * 0.8 * Math.sin(m), x + r * q * Math.cos(b), y + r * q * Math.sin(b)); }
  ctx.stroke();
}
/** Raam met een ronde bovenkant, rond een lampje op x,y. */
function raam(ctx: Ctx, x: number, y: number, b = 14, donker = "#2a2438") {
  const vorm = (d: number) => { ctx.beginPath(); ctx.moveTo(x - b - d, y + 20 + d * 0.6); ctx.lineTo(x - b - d, y - 5); ctx.arc(x, y - 5, b + d, Math.PI, 0); ctx.lineTo(x + b + d, y + 20 + d * 0.6); ctx.closePath(); };
  vorm(3); vul(ctx, WIT, INKT, 1.6); vorm(0); vul(ctx, donker); vlak(ctx, [[x - b - 5, y + 20], [x + b + 5, y + 20], [x + b + 5, y + 24], [x - b - 5, y + 24]], WIT, INKT, 1.4);
}
function dak(ctx: Ctx, p: P, y0: number, y1: number) {
  vlak(ctx, p, BOS, INKT, 3);
  ctx.save(); poly(ctx, p); ctx.clip(); ctx.strokeStyle = "#3aa05a"; ctx.lineWidth = 1.5;
  for (let j = 0, y = y0; y < y1 + 8; y += 8, j++) for (let x = 170 + (j % 2) * 6; x < 410; x += 12) { ctx.beginPath(); ctx.arc(x, y, 6, 0.15, Math.PI - 0.15); ctx.stroke(); }
  ctx.restore(); poly(ctx, p); ctx.strokeStyle = INKT; ctx.lineWidth = 3; ctx.stroke();
}
function gevel(ctx: Ctx, x: number, y: number, b: number, h: number) {
  ctx.fillStyle = "#cfd3e0"; ctx.fillRect(x, y, b, h); ctx.strokeStyle = "#a3a9bd"; ctx.lineWidth = 1.2; for (let i = y + 6; i < y + h; i += 6) { ctx.beginPath(); ctx.moveTo(x, i); ctx.lineTo(x + b, i); ctx.stroke(); }
  ctx.strokeStyle = INKT; ctx.lineWidth = 3; ctx.strokeRect(x, y, b, h);
}
/** Kroonlijst met blokjes. */
function kroon(ctx: Ctx, x0: number, x1: number, y: number) { ctx.fillStyle = INKT; ctx.fillRect(x0 - 1, y - 1, x1 - x0 + 2, 9); for (let x = x0 + 3; x < x1 - 3; x += 7) { ctx.fillStyle = WIT; ctx.fillRect(x, y + 3.4, 4, 3.4); } ctx.fillStyle = WIT; ctx.fillRect(x0, y, x1 - x0, 3); }

/** Het landhuis, met een raam voor elke kamer. De ramen staan om de lampjes heen. */
function landhuis(ctx: Ctx) {
  // Toren met het vraagteken
  gevel(ctx, 270, 768, 38, 40); dak(ctx, [[262, 768], [270, 746], [278, 736], [300, 736], [308, 746], [316, 768]], 740, 768); kroon(ctx, 262, 316, 762); lijn(ctx, [[289, 736], [289, 722]], INKT, 2.4); disc(ctx, 289, 721, 3, GOUD); raam(ctx, 289, 784, 14);
  // Zolder
  dak(ctx, [[196, 850], [204, 830], [208, 800], [370, 800], [374, 830], [382, 850]], 804, 850); kroon(ctx, 206, 372, 797);
  gevel(ctx, 272, 806, 34, 48);
  // Eerste verdieping en begane grond
  gevel(ctx, 200, 850, 178, 100); gevel(ctx, 272, 846, 34, 104); kroon(ctx, 194, 384, 847); kroon(ctx, 200, 378, 894);
  // Erker rechts, een verdieping lager
  dak(ctx, [[338, 894], [342, 876], [374, 876], [386, 894]], 880, 894); ctx.fillStyle = INKT; ctx.fillRect(338, 893, 48, 3);
  for (const y of [830, 876]) for (const x of [222, 255, 289, 323]) if (x !== 323 || y > 850) raam(ctx, x, y, 14);
  vlak(ctx, [[301, 822], [323, 803], [345, 822], [341, 826], [341, 848], [305, 848], [305, 826]], "#cfd3e0", INKT, 3); lijn(ctx, [[300, 823], [323, 803], [346, 823]], WIT, 3.4); ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; ctx.lineTo(323 + 17 * Math.cos(a), 828 + 17 * Math.sin(a)); } ctx.closePath(); vul(ctx, "#2a2438", WIT, 2.6);
  for (const x of [222, 255, 323, 357]) raam(ctx, x, 922, 14);
  // De voordeur
  ctx.beginPath(); ctx.moveTo(276, 951); ctx.lineTo(276, 920); ctx.arc(289, 920, 13, Math.PI, 0); ctx.lineTo(302, 951); ctx.closePath(); vul(ctx, WIJN, WIT, 3); lijn(ctx, [[289, 909], [289, 950]], INKT, 2); disc(ctx, 285, 933, 1.8, GOUD); disc(ctx, 293, 933, 1.8, GOUD);
}
/** Rood gordijn met plooien. */
function gordijn(ctx: Ctx, x0: number, x1: number, y0: number, y1: number) {
  ctx.fillStyle = ROOD; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); const n = 4, b = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const g = ctx.createLinearGradient(x0 + i * b, 0, x0 + (i + 1) * b, 0); g.addColorStop(0, alpha(INKT, 0.75)); g.addColorStop(0.5, alpha(INKT, 0)); g.addColorStop(1, alpha(INKT, 0.5)); ctx.fillStyle = g; ctx.fillRect(x0 + i * b, y0, b, y1 - y0); }
  ctx.fillStyle = GOUD; ctx.fillRect(x0, y1 - 5, x1 - x0, 5);
}

export const kunst = maakKunst({
  naam: "THE ADDAMS FAMILY",
  palet: { veld: [NACHT, "#24407a", LUCHT], rand: "#16121f", streep: ["#c7cad6", ROOD], een: ROOD, twee: GOUD, licht: WIT, inkt: INKT, flipper: GEEL, band: ROOD, doel: "#a4632c", bumper: [ROOD, WIT], helling: "215,225,235" },
  veld(ctx) {
    // De lichte lucht rond het landhuis
    vlak(ctx, [[22, 640], [120, 660], [200, 600], [400, 620], [546, 700], [546, 1010], [22, 1010]], LUCHT);
    // Nacht bovenin, met de maan en een web
    ctx.beginPath(); ctx.arc(190, 160, 22, 0.5, 5.2); ctx.quadraticCurveTo(176, 156, 209, 171); ctx.closePath(); ctx.fillStyle = "#f3ecc9"; ctx.fill();
    ctx.fillStyle = alpha(WIT, 0.05); for (let j = 0; j < 12; j++) for (let i = 0; i < 8; i++) { const x = 296 + i * 30 + (j % 2) * 15, y = 40 + j * 28; vlak(ctx, [[x, y - 8], [x + 5, y], [x, y + 8], [x - 5, y]], alpha(WIT, 0.07)); }
    web(ctx, 300, 25, 120, 28, 100, alpha(WIT, 0.2));
    // De muur van het huis achter de middelste baan
    vlak(ctx, [[285, 200], [512, 200], [512, 520], [440, 640], [318, 610], [262, 610], [231, 300], [231, 160], [285, 160]], "#2b3a66");
    // Het kerkhof onder de bumpers
    ctx.beginPath(); ctx.moveTo(22, 330); ctx.quadraticCurveTo(80, 288, 134, 322); ctx.lineTo(192, 388); ctx.lineTo(249, 440); ctx.lineTo(249, 545); ctx.lineTo(206, 562); ctx.lineTo(196, 640); ctx.lineTo(108, 658); ctx.lineTo(96, 574); ctx.lineTo(22, 512); ctx.closePath(); vul(ctx, GROEN, INKT, 3);
    ctx.save(); ctx.clip(); ctx.fillStyle = BOS; for (const [x, y, a] of [[60, 500, 90], [190, 450, 80], [150, 640, 90]] as const) { ei(ctx, x, y, a, 34); ctx.fill(); } ctx.restore();
    op(ctx, 118, 386, 0.95, -0.06, () => graf(ctx)); op(ctx, 152, 482, 0.95, 0.05, () => graf(ctx, true)); op(ctx, 46, 356, 0.8, 0, () => boom(ctx));
    // Rode hoek bij de flipper linksboven, en kettingen langs het veld
    vlak(ctx, [[22, 512], [96, 574], [106, 658], [112, 700], [76, 744], [22, 752]], WIJN, INKT, 3);
    for (const [x0, y0, x1, y1] of [[118, 712, 146, 780], [450, 742, 424, 786]] as const) { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 11), h = Math.atan2(y1 - y0, x1 - x0); for (let i = 0; i <= n; i++) op(ctx, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, 1, h, () => { ei(ctx, 0, 0, i % 2 ? 7 : 8, i % 2 ? 2 : 4.6); ctx.strokeStyle = INKT; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = "#b9bfce"; ctx.lineWidth = 2.4; ctx.stroke(); }); }
    // Het moeras rechts
    vlak(ctx, [[476, 506], [546, 480], [546, 700], [500, 672], [430, 640], [452, 576]], "#1f6b3d", INKT, 3); for (const [x, y, r] of [[518, 540, 14], [528, 620, 16], [512, 652, 9]] as const) { ei(ctx, x, y, r, r * 0.7); vul(ctx, "#57c06a", INKT, 2); vlak(ctx, [[x, y], [x + r, y - 3], [x + r, y + 3]], "#1f6b3d"); }
    for (const [x, y] of [[534, 582], [524, 588], [540, 596]] as const) { lijn(ctx, [[x, y], [x + 2, y - 34]], BOS, 3); lijn(ctx, [[x + 2, y - 34], [x + 2, y - 46]], "#8a5a2a", 6); }
    // Blauwe loper naar de middelste helling
    vlak(ctx, [[272, 640], [298, 340], [362, 340], [326, 640]], "#2a78c8", INKT, 3); for (const [a, b] of [[290, 312], [350, 306]] as const) lijn(ctx, [[a + (a < 300 ? 12 : 4), 344], [b - (a < 300 ? 27 : -10), 638]], alpha(WIT, 0.35), 3);
    // De vloer van tegels rechts, onder de letters van GREED
    const vloer: P = [[362, 344], [390, 380], [470, 470], [468, 520], [440, 634], [400, 660], [326, 640]];
    vlak(ctx, vloer, STEEN, INKT, 3); ctx.save(); poly(ctx, vloer); ctx.clip(); ctx.strokeStyle = GRIJS; ctx.lineWidth = 2.6; for (let i = 0; i < 9; i++) { lijn(ctx, [[300, 400 + i * 34], [500, 360 + i * 34]], GRIJS, 2.4); for (let k = 0; k < 5; k++) lijn(ctx, [[320 + k * 44 + (i % 2) * 22, 396 + i * 34 - k * 8.8], [322 + k * 44 + (i % 2) * 22, 430 + i * 34 - k * 8.8]], GRIJS, 2.4); } ctx.restore();
    // De rode loper van de flipper rechtsboven naar de trein en de zijhelling
    const loper: P = [[484, 434], [470, 508], [330, 446], [250, 440], [192, 388], [228, 336], [238, 300], [262, 300]];
    vlak(ctx, loper, ROOD, INKT, 4); lijn(ctx, [[474, 494], [334, 434], [256, 430], [206, 386]], GOUD, 3); lijn(ctx, [[474, 440], [262, 312]], GOUD, 3);
    // Het treinspoor naar het doel
    for (let i = 0; i < 6; i++) { const t = i / 5, x = 232 + t * 74, y = 314 + t * 50; lijn(ctx, [[x + 7, y - 11], [x - 7, y + 11]], "#6b4423", 5); } for (const d of [-7, 7]) lijn(ctx, [[226 + d * 0.56, 311 - d * 0.83], [308 + d * 0.56, 366 - d * 0.83]], "#d3d8e2", 2.6);
    // Baan naar de doos
    vlak(ctx, [[232, 166], [284, 166], [284, 330], [252, 330], [232, 300]], WIJN); lijn(ctx, [[237, 170], [237, 296]], GOUD, 2.4); lijn(ctx, [[279, 170], [279, 326]], GOUD, 2.4);
    // Rond terras onder de boekenkast
    disc(ctx, 424, 338, 74, INKT); for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, b = ((i + 0.88) / 22) * Math.PI * 2; ctx.beginPath(); ctx.arc(424, 338, 71, a, b); ctx.arc(424, 338, 57, b, a, true); ctx.closePath(); ctx.fillStyle = i % 3 ? "#d8cfae" : "#bdb28c"; ctx.fill(); } disc(ctx, 424, 338, 55, "#223a86");
    // De rug van een boek met GREED
    op(ctx, 372, 482, 1, -0.42, () => { ctx.beginPath(); ctx.roundRect(-19, -76, 38, 152, 6); vul(ctx, WIJN, INKT, 4); for (const y of [-67, 63]) { ctx.fillStyle = GOUD; ctx.fillRect(-17, y, 34, 4); } });

    // Het hart: een wolk van vuur met de magneet
    wolk(ctx, 289, 706, 112, 92, 22, 19, INKT); wolk(ctx, 289, 706, 109, 89, 22, 18, ROOD); wolk(ctx, 289, 706, 96, 77, 20, 16, ORANJE); wolk(ctx, 289, 708, 78, 62, 18, 13, "#ffab2e");
    disc(ctx, 289, 713, 52, GEEL); disc(ctx, 289, 713, 41, "#ffe98a");
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.2, q = (r: number, d: number): [number, number] => [289 + r * Math.cos(a + d), 713 + r * Math.sin(a + d)]; lijn(ctx, [q(26, 0), q(38, 0.16), q(48, -0.08), q(62, 0.12), q(74, 0)], alpha(WIT, 0.95), 3); }
    disc(ctx, 289, 713, 28, INKT); disc(ctx, 289, 713, 25, GOUD);
    for (const s of [-1, 1]) op(ctx, 289 + s * 82, 676, 1, 0, () => { ctx.scale(s, 1); vlak(ctx, [[-30, 20], [-4, 6], [-10, -2], [34, -22], [6, 2], [14, 8]], WIT, INKT, 3); });
    // Hek en gras voor het huis
    ctx.beginPath(); ctx.moveTo(196, 1010); ctx.lineTo(196, 952); ctx.quadraticCurveTo(289, 936, 382, 952); ctx.lineTo(382, 1010); ctx.closePath(); vul(ctx, GROEN, INKT, 3);
    landhuis(ctx);
    for (const x of [206, 222, 238, 254, 314, 330, 346, 362, 378]) { lijn(ctx, [[x, 996], [x, 966]], INKT, 3); vlak(ctx, [[x - 4, 967], [x, 957], [x + 4, 967]], INKT); } for (const [a, b] of [[202, 258], [310, 382]] as const) for (const y of [972, 992]) lijn(ctx, [[a, y], [b, y]], INKT, 3);
    vlak(ctx, [[270, 951], [308, 951], [322, 1010], [256, 1010]], "#d8cfae", INKT, 2.6); disc(ctx, 284, 988, 21, INKT); disc(ctx, 284, 988, 18, GOUD);
    // Gordijnen langs de buitenbanen
    gordijn(ctx, 23, 58, 752, 902); gordijn(ctx, 510, 545, 752, 902);
  },
  dop(ctx, r, aan, nr) {
    const k = ["#d8323a", "#eef0f6", "#3f7de0", "#f5c52f", "#f08026"][nr - 1], q = r - 5.5; disc(ctx, 0, 0, r - 4, INKT); disc(ctx, 0, 0, q, aan ? "#fff2c4" : k);
    ctx.strokeStyle = alpha(INKT, 0.85); ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; ctx.moveTo(0, 0); ctx.lineTo(q * Math.cos(a), q * Math.sin(a)); for (const s of [0.45, 0.8]) { const b = a + Math.PI / 4, m = a + Math.PI / 8; ctx.moveTo(q * s * Math.cos(a), q * s * Math.sin(a)); ctx.quadraticCurveTo(q * s * 0.78 * Math.cos(m), q * s * 0.78 * Math.sin(m), q * s * Math.cos(b), q * s * Math.sin(b)); } } ctx.stroke();
  },
  icons: {
    "kamer-2": "M4 10.500h16V19H4zM4 10.500 7 5h10l3 5.500M12 13.500v2", "kamer-3": "M9 3h6l3 6-2.500 12h-7L6 9zM12 7.500v7M9.500 10h5", "kamer-4": "M12 5v14M5 12h14", "kamer-6": "M8 9.500a3.500 3.500 0 1 0 .01 0M16 7.500a3.500 3.500 0 1 0 .01 0",
    "kamer-7": "M4 19v-6a8 8 0 0 1 16 0v6M8.500 19v-5a3.500 3.500 0 0 1 7 0v5", "kamer-8": "M9 11h6v9H9zM12 11V9M12 3c2.200 2.400 2.200 4.400 0 5.500C9.800 7.400 9.800 5.400 12 3", "kamer-10": "M7 20V10a5 5 0 0 1 10 0v10M5 20h14M12 9.500v6M9.500 12h5", "kamer-12": "M9 17V6l10-2v11M9 17a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0M19 15a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0",
  },
  stijl: { bumper: "glas:#fff0dc", zijkant: "plastic:#16121f", hoog: 1.2, gloed: "#ff9a50", warm: "#ffe0b4" },
});

