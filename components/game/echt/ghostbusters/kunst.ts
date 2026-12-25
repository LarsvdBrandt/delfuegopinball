// Ghostbusters in onze eigen tekening: de stad bij nacht, een boekenkast, een spokenval met zijn lichtstraal, spookjes van onszelf en onderin een gele vlam met groen slijm eromheen.
import { alpha, type Ctx, disc, ei, maakKunst, op, poly, ruis, vul } from "../kunst";

const INKT = "#120a26", NACHT = "#1b1850", PAARS = "#5a3fc4", LILA = "#a892ff", ROOD = "#c9341f", ORANJE = "#ff8a24", GEEL = "#ffd23c", CREME = "#fff3b0", GROEN = "#3fcf4a", GROEN2 = "#a5f37a", DIEP = "#157a35", BLAUW = "#2f6fe0", CYAAN = "#38c8ea", ROZE = "#e2469d", WIT = "#f6f2ff", GRIJS = "#8f8bb5";
type P = readonly (readonly [number, number])[];
const vlak = (ctx: Ctx, p: P, kleur: string, dik = 4) => { poly(ctx, p as [number, number][]); vul(ctx, kleur, dik ? INKT : undefined, dik); };
const lijn = (ctx: Ctx, p: P, kleur: string, b: number) => { ctx.strokeStyle = kleur; ctx.lineWidth = b; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
/** Vloeiende dichte vorm door de punten heen. */
const vloei = (ctx: Ctx, p: P) => { const n = p.length, m = (i: number) => [(p[i % n][0] + p[(i + 1) % n][0]) / 2, (p[i % n][1] + p[(i + 1) % n][1]) / 2] as const; ctx.beginPath(); ctx.moveTo(...m(0)); for (let i = 1; i <= n; i++) ctx.quadraticCurveTo(p[i % n][0], p[i % n][1], ...m(i)); ctx.closePath(); };

/** Vlammen met scherpe punten: om en om een dal en een punt. Elke tong buigt dezelfde kant op. */
const tongen = (ctx: Ctx, p: P, k = 0.2) => { ctx.beginPath(); ctx.moveTo(...(p[0] as [number, number])); p.forEach(([x, y], i) => { const [a, b] = p[(i + 1) % p.length], q = i % 2 ? -k : k; ctx.quadraticCurveTo((x + a) / 2 + (b - y) * q, (y + b) / 2 - (a - x) * q, a, b); }); ctx.closePath(); };
/** Vlammend vlak achter een pijl en zijn rij lampjes: van a (breedte wa) naar b (breedte wb), met tongen die omhoog lekken. */
function vlam(ctx: Ctx, a: readonly [number, number], b: readonly [number, number], wa: number, wb: number, kleur: string, n = 4) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), u = [dx / l, dy / l], q = [-u[1], u[0]], h = (t: number) => (wa + (wb - wa) * t) / 2;
  const at = (d: number, w: number): [number, number] => [a[0] + u[0] * d + q[0] * w, a[1] + u[1] * d + q[1] * w], st = l / n;
  ctx.beginPath(); ctx.moveTo(...at(-20, 0)); ctx.quadraticCurveTo(...at(-6, 4), ...at(0, h(0) - 9));
  const dal = (i: number, s: number) => at(i * st, s * (h(i / n) - 5)), punt = (i: number, s: number) => at(i * st - 5, s * (h(i / n) + 8));
  for (let i = 0; i < n; i++) { ctx.quadraticCurveTo(...at(i * st + 5, h(i / n)), ...punt(i, 1)); ctx.quadraticCurveTo(...at((i + 0.55) * st, h(i / n) + 6), ...dal(i + 1, 1)); }
  ctx.quadraticCurveTo(...at(l + 6, h(1) - 6), ...at(l + 14, 0)); ctx.quadraticCurveTo(...at(l + 6, 6 - h(1)), ...dal(n, -1));
  for (let i = n - 1; i >= 0; i--) { ctx.quadraticCurveTo(...at((i + 0.55) * st, -h(i / n) - 6), ...punt(i, -1)); ctx.quadraticCurveTo(...at(i * st + 5, -h(i / n)), ...(i ? dal(i, -1) : at(0, 9 - h(0)))); }
  ctx.quadraticCurveTo(...at(-6, -4), ...at(-20, 0)); ctx.closePath(); vul(ctx, kleur, INKT, 5);
}

/** Spookje van onszelf: rond hoofd, twee armpjes en een sliert als staart. Ongeveer 80 breed, 100 hoog. */
export function spookje(ctx: Ctx, kleur: string, licht: string, bek: "lach" | "boe" | "tong" = "lach") {
  const lijf = () => { ctx.beginPath(); ctx.moveTo(-30, -6); ctx.bezierCurveTo(-34, -52, 34, -52, 30, -6); ctx.bezierCurveTo(44, -14, 54, -4, 46, 8); ctx.bezierCurveTo(42, 14, 34, 12, 29, 14); ctx.bezierCurveTo(27, 36, 8, 40, 16, 58); ctx.bezierCurveTo(-6, 60, -26, 40, -29, 14); ctx.bezierCurveTo(-34, 12, -42, 14, -46, 8); ctx.bezierCurveTo(-54, -4, -44, -14, -30, -6); ctx.closePath(); };
  lijf(); vul(ctx, kleur, INKT, 5); ctx.save(); lijf(); ctx.clip(); ei(ctx, -10, -22, 15, 11, -0.5); ctx.fillStyle = licht; ctx.fill(); ei(ctx, 26, 26, 22, 34, 0.4); ctx.fillStyle = alpha(INKT, 0.16); ctx.fill(); ctx.restore();
  for (const s of [-1, 1]) { ei(ctx, s * 11.5, -14, 8, 10.5); vul(ctx, "#ffffff", INKT, 3); disc(ctx, s * 11.5 + 2, -11, 3.8, INKT); }
  if (bek === "boe") { ei(ctx, 0, 10, 8, 10); vul(ctx, "#3a0f3d", INKT, 3); return; }
  ctx.beginPath(); ctx.moveTo(-17, 4); ctx.quadraticCurveTo(0, 11, 17, 4); ctx.quadraticCurveTo(13, 24, 0, 24); ctx.quadraticCurveTo(-13, 24, -17, 4); ctx.closePath(); vul(ctx, "#3a0f3d", INKT, 3);
  if (bek === "tong") { ei(ctx, 3, 21, 7, 8); vul(ctx, "#ff6f8f", INKT, 2.5); }
}
/** De val: een lange kist met gele strepen en open kleppen, ongeveer 90 breed. */
function val(ctx: Ctx) {
  for (const s of [-1, 1]) { vlak(ctx, [[s * 5, -13], [s * 42, -13], [s * 54, -31], [s * 17, -31]], "#33324a"); ctx.save(); poly(ctx, [[s * 5, -13], [s * 42, -13], [s * 54, -31], [s * 17, -31]]); ctx.clip(); for (let i = 0; i < 4; i++) vlak(ctx, [[s * (10 + i * 13), -12], [s * (16 + i * 13), -12], [s * (28 + i * 13), -32], [s * (22 + i * 13), -32]], GEEL, 0); ctx.restore(); lijn(ctx, [[s * 5, -13], [s * 42, -13], [s * 54, -31], [s * 17, -31], [s * 5, -13]], INKT, 3.5); }
  ctx.beginPath(); ctx.roundRect(-46, -14, 92, 26, 5); vul(ctx, "#474663", INKT, 4.5); ctx.beginPath(); ctx.roundRect(-38, -8, 50, 13, 3); vul(ctx, "#2a2940", INKT, 2.5);
  for (let i = 0; i < 4; i++) lijn(ctx, [[-31 + i * 12, -5], [-31 + i * 12, 2]], GRIJS, 3); disc(ctx, 24, -1.5, 5, ROOD); disc(ctx, 37, -1.5, 5, GEEL); for (const s of [-1, 1]) { disc(ctx, s * 32, 14, 8, INKT); disc(ctx, s * 32, 14, 3.4, GRIJS); }
}
/** Rij boeken op een plank van b breed: elke rug een eigen kleur en hoogte. */
function boeken(ctx: Ctx, b: number, h: number, nr: number) {
  const K = ["#c9443a", "#e8b23c", "#3f8f6a", "#4b6fd0", "#8d4fb8", "#d97a34"];
  for (let x = 0, i = 0; x < b - 5; i++) { const d = 7 + ruis(nr * 31 + i) * 4, g = h * (0.68 + ruis(nr * 17 + i) * 0.28), w = Math.min(d, b - x); ctx.fillStyle = K[Math.floor(ruis(nr * 7 + i * 3) * 6)]; ctx.fillRect(x, -g, w, g); ctx.strokeStyle = INKT; ctx.lineWidth = 2; ctx.strokeRect(x, -g, w, g); ctx.fillStyle = alpha(CREME, 0.8); ctx.fillRect(x + 2, -g * 0.75, w - 4, 2.4); x += w; }
}
/** Slijm dat van een rand druipt, van x 0 tot b. */
function drup(ctx: Ctx, b: number, kleur = GROEN, nr = 0) {
  ctx.beginPath(); ctx.moveTo(0, -4); const n = Math.round(b / 11); for (let i = 0; i < n; i++) { const x = (i * b) / n, w = b / n, h = 9 + ruis(nr + i * 3) * 20; ctx.bezierCurveTo(x, h, x + w, h, x + w, 4); } ctx.lineTo(b, -4); ctx.closePath(); vul(ctx, kleur, INKT, 3.5);
}
const kaartje = (ctx: Ctx, kleur: string, teken: () => void) => { ctx.beginPath(); ctx.roundRect(-14, -19, 28, 38, 4); vul(ctx, kleur, INKT, 3.5); teken(); };

const spook = "M5 20.5V10.5a7 7 0 0 1 14 0v10l-2.4-2-2.3 2-2.3-2-2.3 2-2.4-2zM9.6 10v1.6M14.4 10v1.6", boek = "M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13", poot = "M12 20c-3 0-5-1.4-5-3.4S9.6 12 12 12s5 2.6 5 4.6S15 20 12 20zM6 10.5v.2M10 6.5v.2M14 6.5v.2M18 10.5v.2", kaart = "M7 4h10v16H7zM12 8.5l2 3.5-2 3.5-2-3.5z", bliksem = "M13.5 3 6 13.5h5L10 21l8-11h-5.5z", brein = "M4 12c2.5-5 13.5-5 16 0-2.5 5-13.5 5-16 0zM12 10.2v3.6";

export const kunst = maakKunst({
  naam: "GHOSTBUSTERS",
  palet: { veld: ["#1b1850", "#37278f", "#2a1766"], rand: "#1a1032", streep: [GEEL, PAARS], een: "#159aa8", twee: "#7ff0e4", licht: WIT, inkt: INKT, flipper: "#f6f3ff", band: "#17131f", bumper: ["#6a4fd2", "#f3efff"], doel: "#e9f4ff", helling: "205,214,236" },
  icons: { ...Object.fromEntries(["ballen", "links", "trap-l", "lus", "trap-r", "schep"].map((s) => [`spook-${s}`, spook])), slimer: spook, boeken: boek, hond: poot, kaart, gozer: brein, "broer-1": bliksem, "broer-2": bliksem, super: "M5 17 4 8l4.5 3.5L12 6l3.5 5.5L20 8l-1 9z", opslag: "M7 11h10v8H7zM9 11V8.5a3 3 0 0 1 6 0V11", extra: "M12 7v11M6.5 12.5h11", gids: boek, tas: bliksem, pke: "M12 19v-7M9 9.5a4.2 4.2 0 0 1 6 0M6 6.5a8.5 8.5 0 0 1 12 0" },
  veld(ctx) {
    // Rood-oranje links, blauw rechts, allebei met vlammende randen
    let g = ctx.createRadialGradient(130, 590, 20, 130, 590, 240); g.addColorStop(0, "#f2702c"); g.addColorStop(0.5, ROOD); g.addColorStop(1, "#8d1f3a");
    tongen(ctx, [[60, 420], [96, 318], [120, 392], [166, 330], [176, 420], [268, 412], [246, 484], [306, 478], [276, 552], [316, 560], [282, 628], [318, 640], [276, 694], [300, 726], [244, 740], [236, 800], [196, 764], [172, 818], [132, 772], [96, 812], [66, 762], [0, 800], [0, 480], [10, 440]]); vul(ctx, g as unknown as string, INKT, 5);
    for (const [x, y, k, h] of [[64, 716, 1, 0.1], [258, 690, 0.8, 0.5], [120, 470, 0.7, 0.2]]) op(ctx, x, y, k, h, () => { tongen(ctx, [[-22, 24], [-26, -18], [-8, 4], [2, -34], [12, 2], [28, -14], [22, 24], [0, 30]], 0.16); ctx.fillStyle = alpha(ORANJE, 0.85); ctx.fill(); });
    g = ctx.createRadialGradient(420, 620, 20, 420, 620, 230); g.addColorStop(0, "#2f8bea"); g.addColorStop(0.6, "#2650b8"); g.addColorStop(1, "#28348f");
    tongen(ctx, [[440, 372], [470, 304], [596, 246], [596, 560], [560, 812], [470, 798], [430, 826], [410, 782], [366, 800], [376, 744], [336, 728], [372, 690], [344, 640], [380, 612], [350, 556], [388, 540], [360, 470], [404, 474]], 0.16); vul(ctx, g as unknown as string, INKT, 5);
    for (const p of [[[404, 622], [416, 638], [408, 643], [422, 664]]] as P[]) { lijn(ctx, p, INKT, 9); lijn(ctx, p, "#8fe6ff", 4); }
    // De weg achterlangs, met gele strepen
    const weg: P = [[424, 372], [462, 300], [506, 232], [516, 176], [474, 124], [404, 92], [330, 84]];
    vlak(ctx, [[232, 330], [208, 130], [300, 60], [470, 60], [540, 170], [500, 300], [430, 330], [390, 400], [330, 400]], "#211c5c", 0); lijn(ctx, weg, INKT, 74); lijn(ctx, weg, "#2f2c56", 66); ctx.setLineDash([15, 13]); lijn(ctx, weg, GEEL, 4); ctx.setLineDash([]);
    const weg2: P = [[124, 380], [112, 300], [96, 220], [84, 130]]; lijn(ctx, weg2, INKT, 60); lijn(ctx, weg2, "#2f2c56", 52); ctx.setLineDash([15, 13]); lijn(ctx, weg2, GEEL, 4); ctx.setLineDash([]);
    // De straal van de grote val, met een spookje erin
    for (const [p, c, o] of [[[[302, 694], [342, 694], [402, 548], [272, 548]], "#7fdcff", 0.6], [[[312, 694], [332, 694], [366, 548], [304, 548]], "#eafcff", 0.75]] as const) { const v = ctx.createLinearGradient(0, 694, 0, 552); v.addColorStop(0, alpha(c, o)); v.addColorStop(1, alpha(c, 0)); poly(ctx, p as unknown as [number, number][]); ctx.fillStyle = v; ctx.fill(); }
    for (const [k, b] of [[INKT, 11], [ORANJE, 7], [CREME, 2.6]] as const) { lijn(ctx, [[302, 690], [290, 662], [306, 640], [286, 612], [300, 588], [292, 568]], k, b); lijn(ctx, [[342, 690], [356, 664], [340, 640], [368, 612], [358, 590], [376, 572]], k, b); }
    op(ctx, 332, 618, 0.72, 0.12, () => spookje(ctx, CYAAN, "#c4f6ff", "boe")); op(ctx, 322, 706, 0.82, 0, () => val(ctx));
    op(ctx, 332, 500, 0.86, -0.08, () => spookje(ctx, ROZE, "#ffb0db", "tong"));
    // Vlammen achter de pijlen en de rijtjes lampen
    vlam(ctx, [142, 356], [166, 430], 46, 38, GEEL, 2); vlam(ctx, [203, 342], [240, 492], 46, 48, GROEN, 4); vlam(ctx, [440, 328], [376, 500], 48, 46, LILA, 5);
    vlam(ctx, [143, 484], [252, 674], 46, 44, GEEL, 6); vlam(ctx, [130, 590], [206, 758], 46, 48, ORANJE, 5); vlam(ctx, [450, 486], [390, 602], 46, 40, "#ffb52e", 4);
    vlam(ctx, [256, 494], [290, 588], 32, 38, DIEP, 3);
    // De witte bliksem onder het doel van Slimer
    op(ctx, 264, 383, 0.6, 0.06, () => { poly(ctx, [[-16, -44], [14, -50], [6, -16], [18, -20], [2, 48], [0, 6], [-10, 10]]); vul(ctx, WIT, INKT, 4); });
    // Kast vol boeken links, bij het gat van de bibliotheek
    ctx.save(); poly(ctx, [[22, 300], [80, 300], [92, 380], [96, 446], [78, 480], [70, 560], [22, 560]]); ctx.clip(); ctx.fillStyle = "#5b2f1c"; ctx.fillRect(20, 296, 90, 270); for (let i = 0; i < 6; i++) { op(ctx, 26, 336 + i * 42, 1, 0, () => boeken(ctx, 78, 34, i + 1)); ctx.fillStyle = "#8a4d2b"; ctx.fillRect(20, 336 + i * 42, 90, 6); ctx.fillStyle = INKT; ctx.fillRect(20, 341.5 + i * 42, 90, 2); } ctx.restore(); lijn(ctx, [[80, 300], [92, 380], [96, 446], [78, 480], [70, 560]], INKT, 4);
    // Boeken die klaarliggen, en de twee kaarten van het raadspel
    for (const [x, y, h] of [[122, 692, -0.2], [396, 588, 0.42]]) op(ctx, x, y, 1, h, () => { poly(ctx, [[0, -25], [22, 17], [-22, 17]]); vul(ctx, INKT, INKT, 6); });
    op(ctx, 254, 588, 0.92, -0.2, () => { ctx.beginPath(); ctx.roundRect(-15, -19, 30, 38, 3); vul(ctx, "#b9641e", INKT, 4); ctx.beginPath(); ctx.roundRect(-10, -14, 20, 28, 2); vul(ctx, GEEL, INKT, 2); op(ctx, 0, 2, 0.2, 0, () => spookje(ctx, WIT, WIT, "boe")); });
    op(ctx, 390, 686, 0.8, -0.24, () => kaartje(ctx, WIT, () => { for (const y of [-8, 0, 8]) { ctx.strokeStyle = INKT; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-8, y); ctx.bezierCurveTo(-3, y - 6, 3, y + 6, 8, y); ctx.stroke(); } }));
        // Onderin: de gele vlam, en daarop een kolom slijm met de teller
    const half: P = [[0, -262], [24, -214], [52, -262], [58, -186], [104, -232], [84, -138], [124, -160], [78, -66], [92, -72], [40, 0]], kring: P = [...half, [0, 24], ...[...half].reverse().slice(0, -1).map(([x, y]) => [-x, y] as const)];
    const vuur = (k: number, kleur: string, dik: number) => op(ctx, 284, 1024, 1, 0, () => { ctx.scale(k, k); ctx.beginPath(); kring.forEach(([x, y], i) => { const [a, b] = kring[(i + 1) % kring.length]; if (!i) ctx.moveTo(x, y); ctx.quadraticCurveTo(i % 2 ? x : a, (y + b) / 2, a, b); }); ctx.closePath(); vul(ctx, kleur, dik ? INKT : undefined, dik); });
    vuur(1.16, ORANJE, 5); vuur(0.96, GEEL, 0); vuur(0.68, CREME, 0);
    vloei(ctx, [[262, 800], [284, 792], [308, 802], [306, 826], [316, 848], [303, 866], [314, 890], [302, 906], [318, 932], [304, 950], [308, 974], [298, 996], [284, 990], [270, 1000], [258, 974], [266, 950], [250, 930], [266, 906], [254, 886], [266, 864], [250, 844], [262, 826]]); vul(ctx, GROEN, INKT, 4.5);
    for (const [x, y, r] of [[258, 834, 3.4], [310, 872, 2.8], [258, 918, 3], [311, 944, 2.6], [306, 814, 2.4]]) disc(ctx, x, y, r, GROEN2);
    vlam(ctx, [428, 710], [358, 798], 48, 38, ROZE, 3);
    for (let i = 0; i < 5; i++) { disc(ctx, 284, 832 + i * 36, 19.5, INKT); disc(ctx, 284, 832 + i * 36, 17.5, ROOD); }
    op(ctx, 340, 850, 0.6, 0.12, () => spookje(ctx, GROEN, GROEN2)); op(ctx, 228, 862, 0.5, -0.14, () => spookje(ctx, WIT, "#ffffff", "boe"));
    for (const [x, y] of [[307, 345], [297, 370], [303, 395], [293, 420], [301, 445], [224, 527], [370, 552]]) { disc(ctx, x, y, 15.5, INKT); disc(ctx, x, y, 13.6, ROOD); }
    // Paars vuur langs de rand
    for (const s of [-1, 1]) op(ctx, 284 + s * 262, 1000, 1, 0, () => { ctx.scale(s, 1); vloei(ctx, [[6, 30], [6, -230], [-10, -190], [-18, -236], [-30, -150], [-46, -176], [-50, -96], [-84, -110], [-84, -40], [-130, -46], [-140, 30]]); vul(ctx, "#8a2f9c", INKT, 4); });
    // De oude televisie waar de grote finale op te zien is
    ctx.beginPath(); ctx.roundRect(240, 734, 88, 48, 9); vul(ctx, "#7a4a2c", INKT, 4.5); ctx.beginPath(); ctx.roundRect(248, 741, 58, 34, 8); vul(ctx, "#d9d4c4", INKT, 3); for (const y of [750, 764]) disc(ctx, 317, y, 4, GEEL);
  },
  platen(ctx) {
    // De wolkenkrabbers achterin
    for (const [x, b, h] of [[18, 28, 92], [47, 26, 62], [73, 22, 40], [588, 26, 112], [561, 26, 80], [534, 24, 52], [509, 22, 32]]) { ctx.fillStyle = "#2b2a78"; ctx.strokeStyle = INKT; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(x - b / 2, -4, b, h); ctx.fill(); ctx.stroke(); for (let y = 8; y < h - 12; y += 12) for (let i = 0; i < 3; i++) if (ruis(x + y * 3 + i * 11) > 0.3) { ctx.fillStyle = GEEL; ctx.fillRect(x - b / 2 + 4 + i * (b / 3.5), y, 4.5, 7); } }
    // Slijm op de driehoeken
    for (const s of [1, -1]) { ctx.save(); ctx.translate(284, -9); ctx.scale(s, 1); ctx.translate(-284, 0); poly(ctx, [[110, 801], [110, 859], [150, 886]]); ctx.clip(); op(ctx, 106, 832, 1, 0.98, () => drup(ctx, 66, GROEN, 4)); ctx.restore(); }
  },
  dop(ctx, r) { op(ctx, 0, 0, r / 30, 0, () => { ctx.strokeStyle = LILA; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.stroke(); op(ctx, 0, -1, 0.3, 0, () => spookje(ctx, WIT, "#ffffff", "boe")); }); },
  stijl: { paal: "glas:#8f6bff", bumper: "glas:#c9bcff", zijkant: "plastic:#1a1032", hoog: 1.2, gloed: "#c7b4ff" },
});
