import { alpha, type Ctx, disc, maakKunst, naam, op, poly, ruis, vul } from "../kunst";

const INKT = "#060912", ROOD = "#d3202b", DONKERROOD = "#7d121b", GEEL = "#ffcf2a", ORANJE = "#f47a1c", WIT = "#f6f8fc", BLAUW = "#1450b4", LICHT = "#3f9ee6", STAAL = "#a9afb8";
type P = readonly [number, number];

const lijn = (ctx: Ctx, p: readonly P[], kleur: string, dik: number, cap: CanvasLineCap = "round") => { ctx.lineCap = cap; ctx.lineJoin = "round"; ctx.strokeStyle = kleur; ctx.lineWidth = dik; poly(ctx, p, false); ctx.stroke(); };
const spiegel = (ctx: Ctx, s: number) => { ctx.translate(284, 0); ctx.scale(s, 1); ctx.translate(-284, 0); };
/** Ster met scherpe punten. */
function ster(ctx: Ctx, x: number, y: number, r: number, diep: number, n: number, nr: number) {
  poly(ctx, Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2 - 1.57, q = i % 2 ? r * diep : r * (0.74 + ruis(i + nr) * 0.3); return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.86] as const; }));
}

/** Vloer van blauwe stad, gezien vanuit de lucht: blokken die wegschieten vanaf een punt boven het midden. */
function stad(ctx: Ctx) {
  const X = 285, Y = 520;
  for (let i = 0; i < 240; i++) {
    const a = ruis(i) * Math.PI * 2, r = 60 + ruis(i + 300) ** 0.8 * 520, l = 30 + ruis(i + 600) * 90, b = 0.012 + ruis(i + 900) * 0.03, p = (q: number, h: number) => [X + Math.cos(a + h) * q, Y + Math.sin(a + h) * q * 1.12] as const;
    poly(ctx, [p(r, -b), p(r, b), p(r + l, b), p(r + l, -b)]); ctx.fillStyle = ruis(i + 77) > 0.55 ? alpha("#08205c", 0.5) : alpha(LICHT, 0.1 + ruis(i + 33) * 0.2); ctx.fill();
  }
  for (let i = 0; i < 34; i++) { const a = 0.25 + (i / 33) * 2.65, r = 74 + ruis(i + 5) * 26; lijn(ctx, [[X + Math.cos(a) * r, Y + Math.sin(a) * r], [X + Math.cos(a) * (r + 70 + ruis(i) * 90), Y + Math.sin(a) * (r + 70 + ruis(i) * 90) * 1.1]], alpha("#9fdcff", 0.32), 2.2); }
}
/** Rode piramide uit vier driehoeken; de lampjes liggen op de vlakken. */
function piramide(ctx: Ctx, h: readonly [P, P, P]) {
  const [a, b, c] = h, m = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], ab = m(a, b), bc = m(b, c), ca = m(c, a);
  ctx.lineJoin = "round"; poly(ctx, h); ctx.strokeStyle = INKT; ctx.lineWidth = 11; ctx.stroke();
  for (const [v, k] of [[[a, ab, ca], "#c51f29"], [[ab, b, bc], "#a11821"], [[ca, bc, c], "#e2333b"], [[ab, bc, ca], "#5d0d14"]] as const) { poly(ctx, v); vul(ctx, k, INKT, 3); }
}
/** Rood met zwart gestreepte baan. */
const balken = (ctx: Ctx, a: P, b: P, dik: number) => {
  lijn(ctx, [a, b], INKT, dik + 5, "butt"); const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
  for (const u of [-0.375, -0.125, 0.125, 0.375]) lijn(ctx, [[a[0] + nx * dik * u, a[1] + ny * dik * u], [b[0] + nx * dik * u, b[1] + ny * dik * u]], ROOD, dik * 0.15, "butt");
};
/** Gele lijst achter een pijl. */
const lijst = (ctx: Ctx, x: number, y: number, hoek: number, lang: number, kleur = GEEL) => op(ctx, x, y, 1, hoek, () => { poly(ctx, [[0, -lang], [21, -lang + 42], [15, lang], [-15, lang], [-21, -lang + 42]]); vul(ctx, INKT, INKT, 9); poly(ctx, [[0, -lang], [21, -lang + 42], [15, lang], [-15, lang], [-21, -lang + 42]]); vul(ctx, "#151a2a", kleur, 3.5); });
const kader = (ctx: Ctx, x: number, y: number, r: number, om: boolean, kleur: string) => { const s = om ? -1 : 1, p = [[0, -r * s], [r, r * 0.78 * s], [-r, r * 0.78 * s]].map(([a, b]) => [x + a, y + b] as const); ctx.lineJoin = "round"; poly(ctx, p); vul(ctx, INKT, INKT, 9); poly(ctx, p); vul(ctx, "#151a2a", kleur, 3); };

/** Vr-bril met een kabel en een stekker: de koerier zelf laten we weg. */
function bril(ctx: Ctx) {
  // Kabel naar de stekker
  for (const [k, d] of [[INKT, 19], ["#2b3143", 11], ["#66708a", 3]] as const) { ctx.lineCap = "round"; ctx.strokeStyle = k; ctx.lineWidth = d; ctx.beginPath(); ctx.moveTo(296, 700); ctx.bezierCurveTo(330, 742, 300, 676, 338, 668); ctx.stroke(); }
  op(ctx, 346, 660, 1, 0.74, () => {
    ctx.beginPath(); ctx.roundRect(-15, -24, 30, 42, 6); vul(ctx, "#2b3143", INKT, 5); ctx.fillStyle = "#66708a"; for (const y of [-14, -5, 4]) ctx.fillRect(-10, y, 20, 3.5);
    ctx.beginPath(); ctx.roundRect(-11, -42, 22, 19, 3); vul(ctx, STAAL, INKT, 4.5); ctx.fillStyle = WIT; ctx.fillRect(-7, -39, 4, 13);
    for (const x of [-6, 6]) { ctx.beginPath(); ctx.roundRect(x - 2.6, -56, 5.2, 14, 2); vul(ctx, GEEL, INKT, 3); }
  });
  op(ctx, 244, 706, 1, -0.12, () => {
    // Band, kap en glas
    ctx.beginPath(); ctx.moveTo(-40, -28); ctx.bezierCurveTo(-46, -66, 34, -70, 44, -26); ctx.lineTo(30, -24); ctx.bezierCurveTo(22, -50, -26, -48, -28, -26); ctx.closePath(); vul(ctx, "#2b3143", INKT, 6);
    ctx.beginPath(); ctx.moveTo(-54, -24); ctx.quadraticCurveTo(0, -40, 54, -24); ctx.quadraticCurveTo(62, 0, 52, 24); ctx.quadraticCurveTo(28, 36, 14, 22); ctx.quadraticCurveTo(0, 12, -14, 22); ctx.quadraticCurveTo(-28, 36, -52, 24); ctx.quadraticCurveTo(-62, 0, -54, -24); vul(ctx, "#1c2130", INKT, 7);
    ctx.save(); ctx.clip(); ctx.fillStyle = "#3a4257"; ctx.fillRect(-70, -40, 140, 14); ctx.restore();
    ctx.beginPath(); ctx.roundRect(-45, -17, 90, 28, 11); vul(ctx, BLAUW, INKT, 4); ctx.save(); ctx.clip();
    ctx.fillStyle = LICHT; ctx.fillRect(-45, -17, 90, 9); ctx.fillStyle = alpha(WIT, 0.85); poly(ctx, [[-32, -17], [-20, -17], [-33, 11], [-45, 11]]); ctx.fill(); poly(ctx, [[-14, -17], [-9, -17], [-22, 11], [-27, 11]]); ctx.fill();
    lijn(ctx, [[6, 6], [12, 6], [16, -8], [22, 5], [27, -2], [40, -2]], GEEL, 2.6); ctx.restore();
    ctx.fillStyle = ROOD; ctx.beginPath(); ctx.arc(0, -25, 4, 0, 7); ctx.fill();
  });
}

export const kunst = maakKunst({
  naam: "JOHNNY MNEMONIC",
  palet: { veld: ["#0d3a92", "#1557bd", "#0c2f82"], rand: "#0c0f17", streep: ["#5c6472", ROOD], een: "#a9aeb4", twee: ROOD, licht: WIT, inkt: INKT, flipper: "#f4f5f7", band: ROOD, bumper: ["#1f9a53", "#5ff09a"], doel: ROOD, helling: "186,192,200" },
  icons: { upload: "M12 20V5M5.5 11.5 12 5l6.5 6.5", download: "M12 4v15M5.5 12.5 12 19l6.5-6.5", cure: "M12 4v16M4 12h16", kracht: "M12 3v8M6.6 6.6a7.6 7.6 0 1 0 10.8 0" },
  veld(ctx) {
    stad(ctx);
    // Zonsondergang met de stad achter de bumpers
    ctx.save(); poly(ctx, [[80, 90], [296, 90], [296, 300], [262, 372], [206, 442], [80, 402]]); ctx.clip();
    const g = ctx.createLinearGradient(0, 120, 0, 440); for (const [t, k] of [[0, "#8e0f1a"], [0.14, "#d6241f"], [0.3, "#f47a1c"], [0.42, "#ffcf2a"], [0.62, "#ffb51f"], [1, "#e8541c"]] as const) g.addColorStop(t, k); ctx.fillStyle = g; ctx.fillRect(60, 80, 260, 380);
    for (let x = 76, i = 0; x < 300; i++) { const b = 9 + ruis(i + 3) * 13, h = 12 + ruis(i + 20) * 34; ctx.fillStyle = "#3a0f2c"; ctx.fillRect(x, 250 - h, b, h + 8); if (ruis(i + 60) > 0.7) ctx.fillRect(x + b / 2 - 1, 240 - h, 2.500, 12); x += b; }
    for (let i = 0; i < 26; i++) { const a = i * 1.7, x = 90 + ruis(i + 8) * 200, y = 268 + ruis(i + 70) * 160; op(ctx, x, y, 1, a, () => { ctx.fillStyle = alpha(i % 3 ? "#8a2b7a" : "#fff0b0", 0.55); ctx.fillRect(-13, -3, 26, 6); }); }
    ctx.restore(); lijn(ctx, [[80, 90], [80, 402], [206, 442], [262, 372], [296, 300], [296, 90]], INKT, 5);
    // Ontploffing in het midden, met brokken van een computer
    ster(ctx, 288, 486, 116, 0.72, 13, 4); vul(ctx, WIT, INKT, 6); ster(ctx, 288, 486, 98, 0.62, 12, 40); vul(ctx, GEEL); ster(ctx, 290, 490, 78, 0.55, 11, 90); vul(ctx, ORANJE); ster(ctx, 290, 494, 52, 0.55, 9, 30); vul(ctx, ROOD);
    for (const [x, y, s, a] of [[226, 474, 0.62, 0.7], [250, 530, 0.5, -0.4], [322, 536, 0.58, 0.9], [236, 508, 0.3, 0.2], [342, 462, 0.36, 0.5]] as const) op(ctx, x, y, s, a, () => { poly(ctx, [[-22, -15], [10, -20], [23, -3], [15, 18], [-15, 20]]); vul(ctx, "#2b3143", INKT, 7); lijn(ctx, [[-14, -6], [2, -8], [10, 5]], LICHT, 4); });
    op(ctx, 290, 512, 1, -0.22, () => { ctx.fillStyle = INKT; for (let i = -2; i < 3; i++) for (const [x, y, b, h] of [[i * 13 - 3, -39, 6, 78], [-39, i * 13 - 3, 78, 6]]) ctx.fillRect(x, y, b, h); ctx.beginPath(); ctx.roundRect(-32, -32, 64, 64, 6); vul(ctx, "#1c2130", INKT, 5); ctx.beginPath(); ctx.roundRect(-22, -22, 44, 44, 3); vul(ctx, "#2b3143", STAAL, 2); lijn(ctx, [[-32, -8], [-8, -3], [2, 10], [12, 32]], GEEL, 4.5); lijn(ctx, [[-8, -3], [8, -14], [30, -18]], GEEL, 3.5); });
    // Rood gestreepte banen van de opdrachten naar de schoten, en onderin naar je flippers
    balken(ctx, [176, 676], [218, 846], 32); balken(ctx, [436, 560], [326, 850], 34);
    for (const s of [1, -1]) { ctx.save(); spiegel(ctx, s); balken(ctx, [262, 880], [186, 976], 46); ctx.restore(); }
    // Lijsten achter de pijlen
    lijst(ctx, 150, 612, -0.25, 64, ORANJE); lijst(ctx, 382, 378, 0.13, 60); lijst(ctx, 503, 428, 0.28, 64); lijst(ctx, 279, 424, -0.1, 34, ORANJE); lijst(ctx, 321, 312, 0, 58, GEEL); lijst(ctx, 104, 632, -0.35, 30);
    // Werpster met zes prijzen
    ctx.lineJoin = "round"; const vorm = [[374, 524], [400, 548], [426, 524], [438, 550], [474, 562], [464, 588], [476, 616], [438, 622], [424, 652], [400, 632], [376, 652], [362, 622], [324, 616], [336, 588], [326, 562], [362, 550]] as P[];
    poly(ctx, vorm); vul(ctx, INKT, INKT, 9); poly(ctx, vorm); vul(ctx, "#6d87a8", "#d7e6f5", 2.5); disc(ctx, 400, 586, 19, INKT); naam(ctx, "SPIKE", 400, 586, 11.5, WIT, INKT);
    piramide(ctx, [[222, 560], [186, 668], [300, 636]]); piramide(ctx, [[334, 494], [418, 428], [434, 534]]);
    bril(ctx);
    // Zonnetje boven de vijf opdrachten
    const straal = Array.from({ length: 27 }, (_, i) => { const a = Math.PI + (i / 26) * Math.PI, r = i % 2 ? 27 : 41; return [281 + Math.cos(a) * r, 784 + Math.sin(a) * r] as const; }); poly(ctx, straal); vul(ctx, GEEL, INKT, 4);
    poly(ctx, [[166, 838], [186, 808], [236, 808], [252, 782], [281, 768], [310, 782], [326, 808], [376, 808], [396, 838], [356, 906], [206, 906]]); vul(ctx, "#0b0f1c", INKT, 5); for (const s of [1, -1]) lijn(ctx, [[-115, 838], [-95, 808], [-45, 808], [-29, 782], [-13, 775]].map(([x, y]) => [281 + x * s, y] as const), WIT, 3);
    // Drie kaarten onder de opdrachten
    for (const [x, y, a, k, t] of [[231, 914, -0.3, "#e08a2a", 0], [331, 914, 0.3, "#aab4c2", 1], [281, 932, 0, "#eceff3", 2]] as const) op(ctx, x, y, 1, a, () => {
      ctx.beginPath(); ctx.rect(-26, -20, 52, 40); vul(ctx, k, INKT, 4.5);
      if (t === 0) { ctx.strokeStyle = INKT; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-11, 0, 6.5, 0, 7); ctx.stroke(); lijn(ctx, [[-4, 0], [16, 0], [16, 7]], INKT, 4); lijn(ctx, [[9, 0], [9, 6]], INKT, 4); }
      else if (t === 1) { ctx.beginPath(); ctx.roundRect(-10, -3, 20, 15, 2); vul(ctx, INKT); ctx.strokeStyle = INKT; ctx.lineWidth = 3.500; ctx.beginPath(); ctx.arc(0, -4, 6.500, Math.PI, 0); ctx.stroke(); }
      else { naam(ctx, "DATA", 0, -7, 15, ROOD, "#eceff3"); for (const y2 of [5, 11]) { ctx.fillStyle = "#7b8494"; ctx.fillRect(-18, y2, 36, 3); } }
    });
    // Omlijsting van de vijf opdrachten, de bonus en de knop
    kader(ctx, 281, 804, 23, false, GEEL); for (const [x, y, r, om] of [[208, 854, 24, true], [354, 854, 24, true], [240, 868, 21, false], [322, 868, 21, false], [281, 892, 21, true]] as const) kader(ctx, x, y, r, om, GEEL);
    ctx.beginPath(); poly(ctx, Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 6.2832 + 0.3927; return [281 + Math.cos(a) * 28, 849 + Math.sin(a) * 28] as const; })); vul(ctx, INKT, GEEL, 4);
    for (const [x, y] of [[356, 769], [371, 734], [386, 699], [402, 663]]) kader(ctx, x, y, 22, false, ROOD);
    disc(ctx, 284, 962, 25, INKT); disc(ctx, 284, 962, 22, DONKERROOD);
    // Gele beugel bij het doel rechts
    op(ctx, 497, 594, 1, 0.65, () => { ctx.beginPath(); ctx.roundRect(-34, -18, 68, 34, 5); vul(ctx, GEEL, INKT, 5); });
    naam(ctx, "UPLOAD", 208, 821, 10.5, WIT, INKT); naam(ctx, "CURE", 354, 821, 10.5, WIT, INKT);
  },
  // Doorzichtig groen met een sterretje, zoals de dopjes van de echte kast
  dop(ctx, r) { ctx.strokeStyle = alpha("#d9ffe6", 0.75); ctx.lineWidth = 2; for (const q of [0.7, 0.48]) { ctx.beginPath(); ctx.arc(0, 0, r * q, 0, 7); ctx.stroke(); } disc(ctx, 0, 0, r * 0.26, "#eafff1"); },
  // De pijlen op de hellingen tekenen we zelf op de grijze vloer
  stijl: { ...{ pijl: "rgba(0,0,0,0)" }, paal: "glas:#e8eef8", bumper: "glas:#35e07c", zijkant: "plastic:#12161f", rubber: "ZwartRubber", hoog: 1.3, gloed: "#8dffb8", warm: "#f2f6ff" },
});

// Buitenbanen in hetzelfde blauw als het veld, met een lichte rand
const veld = kunst.art.field;
kunst.art.field = (ctx, logo) => {
  veld(ctx, logo);
  for (const s of [1, -1]) {
    ctx.save(); spiegel(ctx, s);
    poly(ctx, [[22, 752], [60, 772], [60, 880], [186, 962], [186, 992], [22, 992]]); const g = ctx.createLinearGradient(0, 750, 0, 990); g.addColorStop(0, "#1c63c9"); g.addColorStop(1, "#0b2566"); ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip();
    for (let i = 0; i < 22; i++) { const x = 20 + ruis(i + 11) * 150, y = 760 + ruis(i + 44) * 220; lijn(ctx, [[x, y], [x + 34, y + 22]], alpha(i % 2 ? LICHT : "#08205c", 0.4), 4, "butt"); } ctx.restore();
    lijn(ctx, [[60, 772], [60, 880], [186, 962]], INKT, 5); ctx.restore();
  }
};

// Zwarte voorplaat met een printplaat erop
const plaat = kunst.art.apron!;
kunst.art.apron = (ctx, logo) => {
  plaat(ctx, logo);
  for (const s of [1, -1]) {
    ctx.save(); spiegel(ctx, s); poly(ctx, [[27, 1022], [58, 1024], [160, 1062], [27, 1062]]); ctx.clip();
    for (let i = 0; i < 6; i++) { const y = 1026 + i * 7; lijn(ctx, [[27, y], [40 + i * 9, y], [48 + i * 9, y + 8], [150, y + 8]], i === 2 ? ROOD : "#4a5262", 2.4); disc(ctx, 40 + i * 9, y, 2.6, i === 2 ? ROOD : "#4a5262"); }
    ctx.restore();
  }
};
