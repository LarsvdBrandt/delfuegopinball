import { alpha, type Ctx, disc, ei, maakKunst, op, poly, ruis, vul } from "../kunst";

const INKT = "#06080f", NACHT = "#0c1126", GROEN = "#4fcf6c", LIMOEN = "#c4f046", GEEL = "#ffd23a", ORANJE = "#ff8a1f", ROOD = "#e2263a", WIJN = "#5a1224", ROEST = "#7a2418", STAAL = "#b7a9ae", WIT = "#f4f7ff", ZEE = "#36c4ba", ROZE = "#ff4f7d";
type P = readonly [number, number];

const lijn = (ctx: Ctx, p: readonly P[], kleur: string, dik: number, cap: CanvasLineCap = "round") => { ctx.lineCap = cap; ctx.lineJoin = "round"; ctx.strokeStyle = kleur; ctx.lineWidth = dik; poly(ctx, p, false); ctx.stroke(); };
const spiegel = (ctx: Ctx, s: number) => { ctx.translate(284, 0); ctx.scale(s, 1); ctx.translate(-284, 0); };
const gloed = (ctx: Ctx, x: number, y: number, r: number, kleur: string, sterk: number) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, alpha(kleur, sterk)); g.addColorStop(1, alpha(kleur, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
/** Zwart tandwiel met een gekleurde rand, achter elk rond lampje. */
function tandwiel(ctx: Ctx, x: number, y: number, r: number, kleur: string, n = 14) {
  const p = Array.from({ length: n * 4 }, (_, i) => { const a = (i / (n * 4)) * Math.PI * 2, q = i % 4 < 2 ? r + 3.4 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q] as const; });
  poly(ctx, p); vul(ctx, INKT, INKT, 7); poly(ctx, p); vul(ctx, INKT, kleur, 1.8);
}
/** Zwarte lijst met een gekleurde rand achter een rode punt. */
const lijst = (ctx: Ctx, x: number, y: number, hoek: number, kleur: string, s = 17) => op(ctx, x, y, 1, hoek, () => { const p: P[] = [[0, -s * 2.05], [s * 1.62, s * 1.08], [0, s * 1.34], [-s * 1.62, s * 1.08]]; poly(ctx, p); vul(ctx, INKT, INKT, 7); poly(ctx, p); vul(ctx, INKT, kleur, 2); });
/** Ontploffing met scherpe punten. */
const knal = (ctx: Ctx, x: number, y: number, r: number, nr: number) => { for (const [k, c] of [[1, ORANJE], [0.68, GEEL], [0.36, WIT]] as const) { poly(ctx, Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2, q = r * k * (i % 2 ? 0.55 : 0.8 + ruis(i + nr) * 0.35); return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.85] as const; })); vul(ctx, c); } };
/** Kleine schotel. */
const schoteltje = (ctx: Ctx, x: number, y: number, s: number, hoek: number) => op(ctx, x, y, s, hoek, () => { ei(ctx, 0, -5, 11, 9); vul(ctx, LIMOEN, INKT, 3); ei(ctx, 0, 0, 25, 7.5); vul(ctx, STAAL, INKT, 3); for (const u of [-14, 0, 14]) disc(ctx, u, 1.5, 2.2, ROOD); });

/** Groene stad onder vuur, de band achter de grote schotel. */
function stad(ctx: Ctx) {
  ctx.save(); poly(ctx, [[96, 508], [500, 508], [502, 650], [84, 650]]); ctx.clip();
  const g = ctx.createLinearGradient(0, 505, 0, 620); for (const [t, k] of [[0, "#e6f25a"], [0.22, "#8fdc4a"], [0.55, "#1f8f52"], [1, "#0b3a34"]] as const) g.addColorStop(t, k); ctx.fillStyle = g; ctx.fillRect(80, 500, 430, 160);
  for (const [rij, kleur, y] of [[0, "#177a48", 566], [1, "#0b3a34", 588], [2, INKT, 612]] as const) for (let x = 84, i = rij * 40; x < 505; i++) {
    const b = 11 + ruis(i + 3) * 15, h = 16 + ruis(i + 21) * (46 - rij * 6); ctx.fillStyle = kleur; ctx.fillRect(x, y - h, b, h + 60); if (ruis(i + 61) > 0.72) ctx.fillRect(x + b / 2 - 1.2, y - h - 11, 2.4, 12);
    if (rij === 2) { ctx.fillStyle = alpha(LIMOEN, 0.75); for (let v = y - h + 5; v < y + 4; v += 8) for (let u = x + 3; u < x + b - 4; u += 6) if (ruis(u * 3 + v) > 0.62) ctx.fillRect(u, v, 2.6, 3.6); } x += b + 1;
  }
  for (const [x, y, u, v] of [[196, 526, 168, 600], [404, 526, 432, 596]] as const) { poly(ctx, [[x - 3, y], [x + 3, y], [u + 9, v], [u - 9, v]]); ctx.fillStyle = alpha("#eaffc0", 0.75); ctx.fill(); }
  knal(ctx, 168, 600, 27, 4); knal(ctx, 432, 596, 30, 31);
  ctx.restore(); lijn(ctx, [[96, 508], [500, 508]], LIMOEN, 3, "butt");
}
/** Straal onder de schotel: om en om licht en donker, naar onder uitwaaierend. */
function bundel(ctx: Ctx, a: P, b: P, c: P, d: P, kleur: string, donker: string) {
  poly(ctx, [a, b, c, d]); ctx.save(); ctx.clip(); const g = ctx.createLinearGradient(0, a[1], 0, Math.max(c[1], d[1])); g.addColorStop(0, kleur); g.addColorStop(0.55, alpha(kleur, 0.72)); g.addColorStop(1, alpha(donker, 0.5)); ctx.fillStyle = donker; ctx.fill(); ctx.fillStyle = g; ctx.fill();
  const n = 9, m = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; for (let i = 0; i < n; i += 2) { poly(ctx, [m(a, b, i / n), m(a, b, (i + 1) / n), m(d, c, (i + 1) / n), m(d, c, i / n)]); ctx.fillStyle = alpha(INKT, 0.3); ctx.fill(); }
  ctx.restore();
}
/** De grote schotel boven de drie stralen. */
function schotel(ctx: Ctx) {
  bundel(ctx, [250, 684], [314, 684], [362, 862], [202, 862], ZEE, "#0d4a52"); bundel(ctx, [186, 682], [238, 682], [238, 812], [108, 786], ROZE, "#6a1232"); bundel(ctx, [326, 682], [378, 682], [458, 786], [326, 812], ORANJE, "#7a300c");
  // Koepel
  ctx.beginPath(); ctx.moveTo(206, 642); ctx.bezierCurveTo(212, 576, 352, 576, 358, 642); ctx.closePath(); const k = ctx.createLinearGradient(0, 592, 0, 640); k.addColorStop(0, "#e8ff8a"); k.addColorStop(1, "#5fae3c"); ctx.fillStyle = k; ctx.fill(); ctx.strokeStyle = INKT; ctx.lineWidth = 5; ctx.stroke();
  // Romp: onderkant, brede rand met lampjes, en de drie poorten
  ctx.beginPath(); ctx.moveTo(126, 664); ctx.quadraticCurveTo(200, 706, 282, 706); ctx.quadraticCurveTo(364, 706, 438, 664); ctx.closePath(); vul(ctx, "#4d4450", INKT, 5);
  ctx.beginPath(); ctx.moveTo(118, 666); ctx.quadraticCurveTo(200, 624, 282, 624); ctx.quadraticCurveTo(364, 624, 446, 666); ctx.quadraticCurveTo(364, 664, 282, 660); ctx.quadraticCurveTo(200, 664, 118, 666); ctx.closePath();
  const r = ctx.createLinearGradient(0, 624, 0, 668); r.addColorStop(0, "#efe4e2"); r.addColorStop(0.5, STAAL); r.addColorStop(1, "#7d6f78"); ctx.fillStyle = r; ctx.fill(); ctx.strokeStyle = INKT; ctx.lineWidth = 5; ctx.stroke();
  for (const u of [-118, -84, -50, -17, 17, 50, 84, 118]) lijn(ctx, [[282 + u * 0.98, 633 + (u / 118) ** 2 * 12], [282 + u * 1.02, 659 + (u / 118) ** 2 * 2]], alpha(INKT, 0.4), 1.6);
  for (const [x, a, kleur] of [[212, 31, "#7a1c3c"], [352, 31, "#8a3a10"], [282, 37, "#2f7a2c"]] as const) { ei(ctx, x, 677, a, 15.500); vul(ctx, kleur, INKT, 5); ei(ctx, x, 677, a - 2, 13.500); ctx.strokeStyle = alpha(WIT, 0.5); ctx.lineWidth = 1.5; ctx.stroke(); }
}
/** Ons eigen marsmannetje: een peervormig hoofd met vinnen, een groot en een klein oog, en armen met zuignappen. */
function marsman(ctx: Ctx) {
  const arm = (p: readonly [number, number, number, number, number, number, number, number]) => { for (const [k, d] of [[INKT, 23], ["#2f9a5c", 16], ["#7fe08c", 5]] as const) { ctx.lineCap = "round"; ctx.strokeStyle = k; ctx.lineWidth = d; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); ctx.stroke(); } };
  arm([262, 946, 226, 960, 216, 916, 206, 892]); arm([306, 946, 342, 960, 350, 918, 356, 898]);
  for (const [x, y] of [[204, 888], [212, 882], [198, 880]]) { disc(ctx, x, y, 6, INKT); disc(ctx, x, y, 4, "#7fe08c"); }
  // Hij heeft de zilveren bal te pakken
  disc(ctx, 361, 884, 15.500, INKT); const b = ctx.createRadialGradient(356, 878, 1, 361, 884, 14); b.addColorStop(0, "#ffffff"); b.addColorStop(0.45, "#b9c2d2"); b.addColorStop(1, "#4a5266"); ctx.beginPath(); ctx.arc(361, 884, 12.500, 0, 7); ctx.fillStyle = b; ctx.fill();
  for (const s of [1, -1]) { ctx.save(); spiegel(ctx, s); ctx.beginPath(); ctx.moveTo(254, 902); ctx.quadraticCurveTo(232, 896, 226, 874); ctx.quadraticCurveTo(246, 876, 262, 886); ctx.closePath(); vul(ctx, "#ff7a4a", INKT, 4.500); lijn(ctx, [[236, 882], [252, 894]], INKT, 2); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(284, 864); ctx.bezierCurveTo(326, 862, 334, 902, 318, 926); ctx.bezierCurveTo(312, 938, 316, 960, 316, 968); ctx.lineTo(252, 968); ctx.bezierCurveTo(252, 960, 256, 938, 250, 926); ctx.bezierCurveTo(234, 902, 242, 862, 284, 864); ctx.closePath();
  const g = ctx.createLinearGradient(240, 864, 330, 960); g.addColorStop(0, "#8ff09a"); g.addColorStop(0.55, GROEN); g.addColorStop(1, "#1d7a4c"); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INKT; ctx.lineWidth = 5; ctx.stroke();
  for (const [x, y, r] of [[262, 880, 3.6], [271, 873, 2.4], [308, 878, 3], [316, 890, 2.2]]) disc(ctx, x, y, r, "#1d7a4c");
  for (const [x, y, r] of [[269, 902, 14.500], [303, 899, 10.500]]) { disc(ctx, x, y, r + 2.500, INKT); disc(ctx, x, y, r, "#fff3b0"); disc(ctx, x + 1.5, y + 1.500, r * 0.56, ROOD); disc(ctx, x + 1.500, y + 1.500, r * 0.27, INKT); disc(ctx, x - r * 0.3, y - r * 0.35, r * 0.2, WIT); }
  ctx.beginPath(); ctx.moveTo(260, 926); ctx.quadraticCurveTo(286, 936, 312, 922); ctx.quadraticCurveTo(306, 948, 284, 947); ctx.quadraticCurveTo(264, 946, 260, 926); ctx.closePath(); vul(ctx, "#3a0a18", INKT, 4); ctx.save(); ctx.clip(); ctx.fillStyle = WIT; for (const x of [268, 281, 294]) { ctx.beginPath(); ctx.roundRect(x, 922, 8, 15, 3); ctx.fill(); } ctx.restore();
}

export const kunst = maakKunst({
  naam: "REVENGE FROM MARS",
  palet: { veld: ["#080b18", NACHT, "#160d1c"], rand: "#0b0d14", streep: [ROOD, "#2a0a12"], een: ROOD, twee: GROEN, licht: WIT, inkt: INKT, flipper: "#f4f5f7", band: "#16181f", bumper: ["#b5121f", "#ff5a4a"], doel: "#3fb85c", helling: "226,38,58" },
  icons: {
    abductie: "M3 9.500h18M7.500 9a4.500 4.500 0 0 1 9 0M8 13.500 5.500 20M16 13.500l2.500 6.500M12 14v6", kroeg: "M6 7h10v13H6zM16 10h3.500v6H16M9.500 11v5M6 7c0-3 4-3.500 5-2 2-1.500 5-1 5 2", wapen: "M13.500 3 6 13.500h5L9.500 21 18 10h-5.500z",
    toren: "M8.500 20V9h7v11M6.500 9 8 4.500h8L17.500 9zM5 20h14", film: "M4 9.500h16V19H4zM4 9.500l1.500-4.500h15L19 9.500M9.500 5 8 9.500M15 5l-1.500 4.500", parijs: "M12 3v6M12 9c-.5 5-2 8-5 11M12 9c.5 5 2 8 5 11M8.800 15.500h6.400",
    straal: "M12 3.500a5 5 0 1 0 .01 0M12 17v4M7 16l-3 4.500M17 16l3 4.500", tv: "M4 8.500h16V19H4zM8 3.500l4 5 4-5",
    ...Object.fromEntries(["baan-l", "ramp-l", "ramp-r", "baan-r"].map((x) => [`raket-${x}`, "M12 2.500c4 3.500 4 9 2.500 13h-5C8 11.500 8 6 12 2.500zM8.500 11.500 5.500 17M15.500 11.500l3 5.500M12 19v2.500"])),
    ...Object.fromEntries(["ma-1", "ma-2", "ma-3", "ma-4", "ma-5", "ma-6", "ma-7", "aanval"].map((x) => [x, "M12 4c-4.500 0-6.500 3-6.500 6 0 5 4 10 6.500 10s6.500-5 6.500-10c0-3-2-6-6.500-6zM9 11.500v1.500M15 11.500v1.500"])),
    extra: "M12 5v14M5 12h14", "vang-aan": "M7.500 11V8a4.500 4.500 0 0 1 9 0v3M5.500 11h13v9h-13z", ...Object.fromEntries(["geluk", "uit-l", "in-l", "in-r", "uit-r"].map((x) => [x, "M5.500 8.500a3.200 3.200 0 1 0 6.400 0a3.200 3.200 0 1 0-6.400 0M12.100 8.500a3.200 3.200 0 1 0 6.400 0a3.200 3.200 0 1 0-6.400 0M5.500 15.200a3.200 3.200 0 1 0 6.400 0a3.200 3.200 0 1 0-6.400 0M12.100 15.200a3.200 3.200 0 1 0 6.400 0a3.200 3.200 0 1 0-6.400 0"])), "boven-1": "M7 7l10 10M17 7 7 17", "boven-2": "M7 7l10 10M17 7 7 17",
  },
  veld(ctx) {
    // Nachtlucht met sterren, een rode gloed bij de bumpers en links en rechts rode platen met een groene rand
    for (let i = 0; i < 90; i++) disc(ctx, 26 + ruis(i) * 516, 40 + ruis(i + 200) * 460, 0.8 + ruis(i + 400) * 1.3, alpha(WIT, 0.25 + ruis(i + 90) * 0.5));
    gloed(ctx, 140, 232, 170, ROOD, 0.42); gloed(ctx, 470, 180, 150, ROOD, 0.32); gloed(ctx, 282, 430, 150, "#2a52c8", 0.35);
    // Onderin rode en donkere banen vanaf de planeet, met blauw licht links
    ctx.save(); poly(ctx, [[22, 640], [546, 640], [546, 1040], [22, 1040]]); ctx.clip();
    for (let i = 0; i < 26; i++) { const a = Math.PI + (i / 26) * Math.PI, b = a + Math.PI / 52; poly(ctx, [[284, 1010], [284 + Math.cos(a) * 520, 1010 + Math.sin(a) * 520], [284 + Math.cos(b) * 520, 1010 + Math.sin(b) * 520]]); const g = ctx.createRadialGradient(284, 1010, 60, 284, 1010, 380); g.addColorStop(0, ROEST); g.addColorStop(1, alpha(WIJN, 0.15)); ctx.fillStyle = g; ctx.fill(); }
    ctx.restore(); gloed(ctx, 204, 880, 130, "#3b46ff", 0.5); gloed(ctx, 392, 900, 120, ORANJE, 0.28);
    for (const p of [[[22, 470], [60, 470], [92, 560], [70, 604], [84, 622], [66, 668], [52, 720], [22, 740]], [[546, 372], [524, 452], [506, 540], [520, 566], [506, 590], [522, 616], [512, 650], [508, 694], [546, 744]]] as P[][]) { poly(ctx, p); vul(ctx, WIJN, INKT, 8); poly(ctx, p); vul(ctx, WIJN, GROEN, 2.4); }
    stad(ctx); schotel(ctx);
    // De klep: donkere put met een gele rand, en de grote rode pijl erachter
    ctx.beginPath(); ctx.roundRect(238, 338, 80, 128, 6); vul(ctx, INKT, GEEL, 2.400);
    op(ctx, 282, 496, 1, 0, () => { const p: P[] = [[0, -35], [33, 5], [17, 5], [17, 31], [-17, 31], [-17, 5], [-33, 5]]; poly(ctx, p); vul(ctx, INKT, INKT, 7); poly(ctx, p); vul(ctx, INKT, ROOD, 2.200); });
    for (const [x, y, h] of [[121, 488, -0.26], [173, 460, -0.2], [431, 441, 0.28], [486, 464, 0.35], [347, 330, 0.09], [392, 380, 0.19]]) lijst(ctx, x, y, h, ORANJE);
    // Tandwielen achter de lampjes
    for (const [x, y] of [[141, 548], [187, 522], [410, 502], [462, 522]]) tandwiel(ctx, x, y, 19, ROOD);
    for (const [x, y] of [[110, 679], [117, 639], [125, 599], [466, 575], [468, 615], [470, 655]]) tandwiel(ctx, x, y, 18, GROEN);
    tandwiel(ctx, 214, 300, 16, GROEN); lijn(ctx, [[342, 380], [331, 488]], INKT, 34); lijn(ctx, [[342, 380], [331, 488]], "#1a2142", 29); for (const [x, y] of [[342, 380], [339, 416], [335, 452], [331, 488]]) disc(ctx, x, y, 14, INKT);
    for (const [x, y, k] of [[381, 430, ORANJE], [371, 476, GROEN], [361, 524, GEEL]] as const) tandwiel(ctx, x, y, 18, k);
    for (const [x, y] of [[166, 106], [218, 106]]) disc(ctx, x, y, 13.500, INKT);
    // Gouden stekelring om de finale
    poly(ctx, Array.from({ length: 56 }, (_, i) => { const a = (i / 56) * Math.PI * 2, q = i % 2 ? 1 : 1.16; return [282 + Math.cos(a) * 60 * q, 570 + Math.sin(a) * 19.500 * q] as const; })); vul(ctx, "#c98a1a", INKT, 4); ei(ctx, 282, 570, 55, 16.500); vul(ctx, INKT);
    for (const [x, y, k] of [[137, 752, ROZE], [174, 771, ROZE], [216, 780, ROZE], [240, 824, ZEE], [282, 835, LIMOEN], [324, 824, ZEE], [348, 780, ORANJE], [390, 771, ORANJE], [431, 752, ORANJE]] as const) tandwiel(ctx, x, y, 19, k);
    schoteltje(ctx, 186, 836, 0.82, -0.28); schoteltje(ctx, 386, 838, 0.72, 0.24);
    marsman(ctx);
    // De rode planeet met de knop om opnieuw te schieten
    ctx.save(); ei(ctx, 284, 1040, 132, 82); ctx.clip(); const g = ctx.createRadialGradient(262, 966, 8, 284, 1010, 130); g.addColorStop(0, "#f0683a"); g.addColorStop(0.5, "#b52a1e"); g.addColorStop(1, WIJN); ctx.fillStyle = g; ctx.fillRect(140, 940, 290, 120);
    for (const [x, y, a] of [[222, 992, 13], [342, 984, 11], [246, 976, 6], [318, 972, 5], [360, 1008, 9]]) { ei(ctx, x, y, a, a * 0.5); vul(ctx, "#7a1a18"); ei(ctx, x, y + 1.500, a * 0.8, a * 0.36); vul(ctx, "#98241b"); } ctx.restore(); ei(ctx, 284, 1040, 132, 82); ctx.strokeStyle = INKT; ctx.lineWidth = 5; ctx.stroke();
    tandwiel(ctx, 284, 996, 22, GEEL, 12);
  },
  // Rode kap met een ring, zoals een planeetje
  dop(ctx, r) { gloed(ctx, -r * 0.2, -r * 0.2, r * 0.8, "#ff8a5a", 0.6); for (const [x, y, q] of [[-0.3, -0.34, 0.13], [0.36, 0.34, 0.1], [0.3, -0.42, 0.08]]) disc(ctx, x * r, y * r, q * r, alpha(INKT, 0.35)); op(ctx, 0, 0, 1, -0.4, () => { ei(ctx, 0, 0, r * 0.72, r * 0.2); ctx.strokeStyle = "#ffd9c4"; ctx.lineWidth = 3.200; ctx.stroke(); }); },
  platen(ctx) {
    // Driehoeken: zwart met een groene rand en rode stenen
    for (const s of [1, -1]) { ctx.save(); ctx.translate(0, -9); spiegel(ctx, s); poly(ctx, [[110, 801], [110, 859], [150, 886]]); vul(ctx, INKT, INKT, 4); poly(ctx, [[112, 809], [112, 858], [145, 880]]); vul(ctx, INKT, GROEN, 2); poly(ctx, [[115, 822], [115, 854], [128, 856]]); vul(ctx, ROOD); poly(ctx, [[119, 860], [130, 860], [139, 873]]); vul(ctx, ROOD); ctx.restore(); }
  },
  stijl: { ...{ pijl: "rgba(0,0,0,0)" }, rail: "lak:#1c1219", railDak: "lak:#c41c30", paal: "glas:#ff3040", bumper: "glas:#ff2438", zijkant: "plastic:#8a0f1c", rubber: "ZwartRubber", hoog: 1.3, gloed: "#ff3a2a", warm: "#ffd9d0", gi: [[566, 470, 0.5, 40], [566, 610, 0.5, 40]] },
});

// Buitenbanen: donkerrood met een groene lijn
const veld = kunst.art.field;
kunst.art.field = (ctx, logo) => {
  veld(ctx, logo);
  for (const s of [1, -1]) {
    ctx.save(); spiegel(ctx, s); poly(ctx, [[22, 752], [60, 772], [60, 880], [186, 962], [186, 992], [22, 992]]); const g = ctx.createLinearGradient(0, 750, 0, 990); g.addColorStop(0, "#1c0a14"); g.addColorStop(1, "#5a1020"); ctx.fillStyle = g; ctx.fill();
    lijn(ctx, [[60, 772], [60, 880], [186, 962]], INKT, 6); lijn(ctx, [[56, 776], [56, 883], [180, 964]], GROEN, 1.800); tandwiel(ctx, 41, 800, 13, ORANJE, 12); ctx.restore();
  }
  tandwiel(ctx, 83, 808, 13, ORANJE, 12); tandwiel(ctx, 487, 810, 13, ORANJE, 12);
};
// Voorplaat: rood met zwarte kaarten, zoals de echte
const plaat = kunst.art.apron!;
kunst.art.apron = (ctx, logo) => {
  plaat(ctx, logo);
  for (const s of [1, -1]) { ctx.save(); spiegel(ctx, s); poly(ctx, [[27, 1022], [58, 1024], [160, 1062], [27, 1062]]); ctx.clip(); for (let i = 0; i < 30; i++) disc(ctx, 28 + ruis(i + 7) * 120, 1024 + ruis(i + 70) * 38, 0.7 + ruis(i + 9) * 1.2, alpha(WIT, 0.7)); ctx.restore(); }
  schoteltje(ctx, 66, 1046, 0.6, -0.15); disc(ctx, 500, 1048, 10, "#b52a1e"); disc(ctx, 497, 1045, 3, "#f0683a");
};
