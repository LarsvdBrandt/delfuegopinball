import { alpha, type Ctx, disc, ei, maakKunst, naam, op, poly, vul } from "../kunst";

export const INKT = "#0a0a18", GOUD = "#ffcf33", ROOD = "#e3202c", WIT = "#fff4da", BLAUW = "#2f8fe8", PAARS = "#a02a9a", GROEN = "#1f9a45";
const NACHT = "#101a4c", ORANJE = "#f58a1f";

const lijn = (ctx: Ctx, p: readonly (readonly [number, number])[], kleur: string, dik: number, dicht = false) => { ctx.lineCap = ctx.lineJoin = "round"; ctx.strokeStyle = kleur; ctx.lineWidth = dik; poly(ctx, p, dicht); ctx.stroke(); };
const vak = (ctx: Ctx, x: number, y: number, b: number, h: number, r: number, kleur: string, rand?: string, dik = 4) => { ctx.beginPath(); ctx.roundRect(x, y, b, h, r); vul(ctx, kleur, rand, dik); };
/** Lange wimpel met een pijlpunt, van onder naar boven. Hier liggen de lampjes van een schot op. */
function vaan(ctx: Ctx, van: readonly [number, number], tot: readonly [number, number], b = 32) {
  const [x, y] = tot, dx = x - van[0], dy = y - van[1], l = Math.hypot(dx, dy);
  op(ctx, van[0], van[1], 1, Math.atan2(dx, -dy), () => {
    const vorm = () => poly(ctx, [[-b / 2, 0], [-b / 2, -l + 34], [-b / 2 - 9, -l + 34], [0, -l], [b / 2 + 9, -l + 34], [b / 2, -l + 34], [b / 2, 0], [0, -11]]);
    const g = ctx.createLinearGradient(0, 0, 0, -l); g.addColorStop(0, "#c2281c"); g.addColorStop(0.45, ORANJE); g.addColorStop(1, GOUD); vorm(); ctx.lineJoin = "round"; vul(ctx, INKT, INKT, 9); vorm(); ctx.fillStyle = g; ctx.fill();
  });
}
/** Gouden munten op een stapel, voet op 0,0. */
function stapel(ctx: Ctx, n: number, b = 13) { for (let i = 0; i < n; i++) { ei(ctx, (i % 2) * 1.6 - 0.8, -i * 6, b, 5.4); vul(ctx, "#b06a12", INKT, 3); ei(ctx, (i % 2) * 1.6 - 0.8, -i * 6 - 2.6, b, 5.4); vul(ctx, i === n - 1 ? "#ffe07a" : GOUD, INKT, 1.6); } }
function munt(ctx: Ctx, r = 9) { disc(ctx, 0, 0, r + 1.8, INKT); disc(ctx, 0, 0, r, GOUD); ctx.strokeStyle = "#c98a12"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, 7); ctx.stroke(); }
function voetstap(ctx: Ctx) { ei(ctx, 0, -5, 4.6, 7.5); ctx.fill(); ei(ctx, 0, 7.5, 3.6, 4.2); ctx.fill(); }

/** De gokkast in het midden: chromen lijst, blauw paneel en drie rollen. */
function gokkast(ctx: Ctx) {
  const kast = () => { ctx.beginPath(); ctx.moveTo(168, 736); ctx.lineTo(168, 716); ctx.lineTo(152, 700); ctx.lineTo(152, 676); ctx.lineTo(166, 666); ctx.lineTo(166, 604); ctx.quadraticCurveTo(168, 560, 204, 556); ctx.lineTo(370, 556); ctx.quadraticCurveTo(406, 560, 408, 604); ctx.lineTo(408, 666); ctx.lineTo(422, 676); ctx.lineTo(422, 700); ctx.lineTo(406, 716); ctx.lineTo(406, 736); ctx.closePath(); };
  ctx.lineJoin = "round"; kast(); ctx.strokeStyle = INKT; ctx.lineWidth = 15; ctx.stroke(); ctx.strokeStyle = "#9fd4ff"; ctx.lineWidth = 9; ctx.stroke(); const g = ctx.createLinearGradient(0, 556, 0, 736); g.addColorStop(0, "#c8441c"); g.addColorStop(0.5, "#8f1f16"); g.addColorStop(1, "#5a120f"); kast(); ctx.fillStyle = g; ctx.fill();
  const paneel = () => { ctx.beginPath(); ctx.moveTo(180, 610); ctx.quadraticCurveTo(182, 580, 210, 578); ctx.quadraticCurveTo(287, 566, 364, 578); ctx.quadraticCurveTo(392, 580, 394, 610); ctx.lineTo(394, 662); ctx.quadraticCurveTo(394, 676, 380, 676); ctx.lineTo(194, 676); ctx.quadraticCurveTo(180, 676, 180, 662); ctx.closePath(); };
  paneel(); vul(ctx, "#17246e", INKT, 11); ctx.strokeStyle = GOUD; ctx.lineWidth = 5; ctx.stroke();
  naam(ctx, "SLOTS", 287, 594, 21, GOUD, INKT);
  for (const x of [212, 287, 362]) { vak(ctx, x - 29, 611, 58, 50, 6, INKT); const w = ctx.createLinearGradient(0, 611, 0, 661); w.addColorStop(0, "#9aa0b8"); w.addColorStop(0.3, "#ffffff"); w.addColorStop(0.7, "#ffffff"); w.addColorStop(1, "#8a90a8"); vak(ctx, x - 26, 614, 52, 44, 4, "#fff"); ctx.fillStyle = w; ctx.fill(); }
  // Uitbetaling, met de zeven plaatjes als eenvoudige tekens
  vak(ctx, 196, 689, 182, 34, 6, WIT, INKT, 5); ctx.strokeStyle = INKT; ctx.lineWidth = 2; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(196 + i * 30.3, 692); ctx.lineTo(196 + i * 30.3, 720); ctx.stroke(); }
  const teken = [() => { vak(ctx, -11, -6, 22, 12, 3, ROOD, INKT, 2); }, () => { ctx.beginPath(); ctx.arc(-2, -2, 6.5, 0, 7); vul(ctx, "#a8e4ff", INKT, 3); lijn(ctx, [[3, 3], [9, 9]], INKT, 4); }, () => { for (const r of [3, 6, 9]) { ctx.strokeStyle = PAARS; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 4, r, Math.PI, 0); ctx.stroke(); } }, () => { for (const [x, y] of [[-5, 4], [5, 4], [0, -4]]) { disc(ctx, x, y, 5.5, INKT); disc(ctx, x, y, 4, "#c9d2e2"); } }, () => munt(ctx, 8), () => naam(ctx, "?", 0, 1, 19, BLAUW, INKT)];
  teken.forEach((t, i) => op(ctx, 211 + i * 30.3, 706, 1, 0, t));
  // Hendel
  lijn(ctx, [[410, 690], [432, 690], [436, 650]], INKT, 11); lijn(ctx, [[410, 690], [432, 690], [436, 650]], "#c9d6ea", 6); disc(ctx, 436.500, 643, 11, INKT); disc(ctx, 436.500, 643, 8.500, ROOD); disc(ctx, 434, 640, 2.6, "#ff9a94");
}
/** Speelkaart met een donkere omlijsting; het lampje in het midden is het voorwerp van de verdachte. */
const kaart = (ctx: Ctx, x: number, y: number, h: number, kleur: string) => op(ctx, x, y, 1, h, () => { vak(ctx, -23, -34, 46, 68, 4, alpha(INKT, 0.6)); vak(ctx, -22, -35, 44, 66, 4, WIT, INKT, 3); vak(ctx, -18, -31, 36, 58, 2, kleur); ctx.fillStyle = INKT; ctx.beginPath(); ctx.moveTo(-18, 27); ctx.quadraticCurveTo(-14, 14, 0, 14); ctx.quadraticCurveTo(14, 14, 18, 27); ctx.closePath(); ctx.fill(); });
const spiegel = (ctx: Ctx, teken: (s: number) => void) => { for (const s of [1, -1]) { ctx.save(); ctx.translate(284, 0); ctx.scale(s, 1); ctx.translate(-284, 0); teken(s); ctx.restore(); } };
/** Daken bij nacht, met een paar verlichte ramen. */
function daken(ctx: Ctx, x0: number, b: number, zaad: number) {
  for (let i = 0; i < 9; i++) { const x = x0 + (i % 3) * (b / 3), y = 12 + Math.floor(i / 3) * 34 + ((i * 7 + zaad) % 5) * 4, w = b / 3 + 4, h = 60; poly(ctx, [[x, y + 14], [x + w * 0.5, y], [x + w, y + 14], [x + w, y + h], [x, y + h]]); vul(ctx, (i + zaad) % 2 ? "#2a2a86" : "#4a2a8c", INKT, 3); poly(ctx, [[x - 3, y + 16], [x + w * 0.5, y - 2], [x + w + 3, y + 16], [x + w * 0.5, y + 8]]); vul(ctx, "#4aa8ee", INKT, 2.5); ctx.fillStyle = "#ffd84a"; for (const [u, v] of [[0.24, 24], [0.62, 24]]) if ((i + (u > 0.5 ? 1 : 0) + zaad) % 3) ctx.fillRect(x + w * u, y + v, 6, 8); }
}

const TAXI = "M4 16v-4l3-5h10l3 5v4ZM4 12h16M9.500 7V4.500h5V7M7.500 16v2.500M16.500 16v2.500", LETTER = { loep: "M10 4a6 6 0 1 0 .1 0M14.500 14.500 20 20", lamp: "M8 4h8v4l-2 3v9h-4v-9L8 8ZM8 8h8" };
export const kunst = maakKunst({
  naam: "WHO DUNNIT",
  palet: { veld: ["#0c0c20", NACHT, "#8f1016"], rand: "#14123c", streep: [BLAUW, ROOD], een: GROEN, twee: GOUD, licht: WIT, inkt: INKT, flipper: "#f1f2f6", band: "#a01424", bumper: ["#d3130b", "#8f0a06"], doel: WIT, helling: "120,150,255" },
  icons: {
    "jacht-l": TAXI, "jacht-r": TAXI, combo: "M6 4h12v11H6ZM6 9h12M9 15l-3 5M15 15l3 5M9 12h.2M15 12h.2", inzet: "M12 4a8 8 0 1 0 .1 0M12 4v5M12 15v5M4 12h5M15 12h5M12 9.500a2.500 2.500 0 1 0 .1 0", sleutel: "M8 8a4 4 0 1 0 .1 0M11 14l9 0M17 14v4M20 14v3",
    "spoor-1": "M9 4c3 0 3.500 3 3 6s-1 4-3 4-3-1-3-4 0-6 3-6ZM8 17h3v3H8ZM16 8c2 0 2.500 2.500 2 5s-1 3-2 3-2-1-2-3 0-5 2-5Z", "spoor-2": LETTER.loep, "spoor-3": "M7 8h10v12H7ZM9 8V4M12 8V4M15 8V4M7 14h10", "spoor-4": "M6 18v-5a6 6 0 0 1 12 0v5M9 19v-6a3 3 0 0 1 6 0v6M12 13v7", "spoor-5": "M4 7h16v11H4ZM4 7l8 6 8-6",
    "gerei-2": LETTER.loep, "gerei-3": LETTER.lamp, "gerei-4": "M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2ZM9 4v14M15 6v14",
    "verdacht-1": "M3 17h18M7 17V6h10v11M7 13h10", "verdacht-2": "M4 18c5 0 7-3 8-8l3-5 5 3-2 6v5M4 18v1.500h8", "verdacht-3": "M4 7l8 5 8-5v10l-8-5-8 5Z", "verdacht-4": "M8 20V9a4 4 0 0 1 8 0v1", "verdacht-5": "M5 10h14l1 10H4ZM8.500 10V8a3.500 3.500 0 0 1 7 0v2",
  },
  veld(ctx) {
    const b = ctx.createLinearGradient(0, 250, 0, 740); b.addColorStop(0, "#141d58"); b.addColorStop(1, "#1b2f8c"); ctx.fillStyle = b; ctx.fillRect(0, 0, 600, 1100);
    // Bovenin: donkere steeg met rood licht en voetstappen
    ctx.fillStyle = "#0b0b18"; poly(ctx, [[0, 0], [600, 0], [600, 260], [500, 344], [400, 324], [297, 306], [205, 274], [118, 246], [0, 260]]); ctx.fill();
    const r = ctx.createRadialGradient(296, 172, 10, 296, 172, 190); r.addColorStop(0, "#ff3a2a"); r.addColorStop(0.55, alpha("#c0141a", 0.75)); r.addColorStop(1, alpha("#5a0a10", 0)); ctx.fillStyle = r; ctx.fillRect(90, 0, 420, 330);
    ctx.fillStyle = "#16060a"; for (const [x, y, h] of [[214, 214, 0.5], [234, 226, 0.7], [240, 190, 0.5], [262, 198, 0.7], [270, 160, 0.4], [292, 164, 0.5], [292, 124, 0.2], [312, 126, 0.2]]) op(ctx, x, y, 0.9, h, () => voetstap(ctx));
    for (const [x, y] of [[228, 140], [360, 140], [297, 226]]) { disc(ctx, x, y, 38, INKT); disc(ctx, x, y, 35, ROOD); disc(ctx, x, y, 31, "#5a0a10"); }
    // De weg langs links omhoog, met witte strepen
    const weg = [[104, 470], [90, 400], [76, 330], [62, 262], [58, 200], [84, 130], [140, 82], [210, 58]] as const; lijn(ctx, weg, INKT, 56); lijn(ctx, weg, "#23253a", 48); ctx.setLineDash([13, 15]); ctx.lineCap = "butt"; ctx.strokeStyle = WIT; ctx.lineWidth = 4; poly(ctx, weg, false); ctx.stroke(); ctx.setLineDash([]);
    lijn(ctx, [[434, 470], [446, 330]], INKT, 70); lijn(ctx, [[434, 470], [446, 330]], "#23253a", 60);
    // De roulette als strook in de rechter baan
    const strook = Array.from({ length: 12 }, (_, i) => { const y = 418 - i * 26; return [522 + Math.sin((418 - y) / 190) * 16 - (y > 380 ? (y - 380) * 0.4 : 0), y] as const; });
    lijn(ctx, strook, INKT, 40); lijn(ctx, strook, GOUD, 33); strook.slice(0, -1).forEach(([x, y], i) => { const [a, c] = strook[i + 1]; op(ctx, (x + a) / 2, (y + c) / 2, 1, Math.atan2(a - x, y - c), () => { ctx.fillStyle = i % 2 ? ROOD : "#15151f"; ctx.fillRect(-12, -10.500, 24, 21); }); });
    // Wimpels onder de lampjes van elk schot
    vaan(ctx, [140, 580], [80, 302]); vaan(ctx, [196, 486], [152, 300]); vaan(ctx, [393, 556], [420, 436]); vaan(ctx, [448, 562], [507, 412]); vaan(ctx, [440, 636], [513, 516]);
    disc(ctx, 517, 507, 31, INKT); disc(ctx, 517, 507, 28, BLAUW); disc(ctx, 517, 507, 22, INKT);
    // De lift: drie kokers naast elkaar en de knoppen eronder
    poly(ctx, [[210, 440], [378, 440], [383, 518], [205, 518]]); vul(ctx, "#1c36b8", GOUD, 5);
    for (const x of [241, 294, 347]) { poly(ctx, [[x - 23, 444], [x + 23, 444], [x + 24, 514], [x - 24, 514]]); const g = ctx.createLinearGradient(0, 440, 0, 512); g.addColorStop(0, "#0f1a5a"); g.addColorStop(1, "#3f6cf0"); ctx.fillStyle = g; ctx.fill(); }
    for (const [t, x] of [["UP", 241], ["EXIT", 294], ["DOWN", 347]] as const) naam(ctx, t, x, 509, 12, WIT, INKT);
    vak(ctx, 184, 522, 194, 23, 11, INKT, GOUD, 3);
    // Munten bij de knoppen en het rode vlak onderin
    ctx.beginPath(); ctx.moveTo(0, 700); ctx.lineTo(64, 726); ctx.quadraticCurveTo(110, 740, 150, 700); ctx.lineTo(168, 740); ctx.lineTo(406, 740); ctx.lineTo(424, 700); ctx.quadraticCurveTo(470, 750, 600, 690); ctx.lineTo(600, 1100); ctx.lineTo(0, 1100); ctx.closePath(); const l = ctx.createLinearGradient(0, 720, 0, 1040); l.addColorStop(0, "#c81a22"); l.addColorStop(0.6, "#e0312a"); l.addColorStop(1, "#5a0a10"); ctx.fillStyle = l; ctx.fill();
    spiegel(ctx, () => { ctx.fillStyle = "#0b0b18"; poly(ctx, [[0, 690], [40, 728], [59, 770], [59, 885], [186, 966], [186, 1100], [0, 1100]]); ctx.fill(); });
    // Blauw vlak met alles van de zaak
    poly(ctx, [[158, 728], [416, 728], [402, 850], [392, 930], [284, 938], [176, 930], [166, 850]]); const p = ctx.createRadialGradient(284, 800, 20, 284, 830, 170); p.addColorStop(0, "#4aa6ff"); p.addColorStop(0.6, "#2258d8"); p.addColorStop(1, "#1a2a9a"); ctx.lineJoin = "round"; vul(ctx, INKT, INKT, 12); poly(ctx, [[158, 728], [416, 728], [402, 850], [392, 930], [284, 938], [176, 930], [166, 850]]); ctx.fillStyle = p; ctx.fill();
    gokkast(ctx);
    for (const [i, h] of [-0.06, 0.14, -0.1, 0.12, -0.05].entries()) op(ctx, 190 + i * 47.5, 750, 1, h, () => { poly(ctx, [[-22, -14], [-20, -19], [-6, -19], [-3, -14], [22, -14], [22, 17], [-22, 17]]); ctx.lineJoin = "round"; vul(ctx, "#d99a12", INKT, 4); vak(ctx, -22, -11, 44, 28, 2, GOUD); });
    vak(ctx, 180, 781, 210, 18, 5, INKT, ROOD, 3); vak(ctx, 196, 826, 178, 14, 5, WIT, INKT, 4);
    for (const [i, [y, h, k]] of ([[882, -0.09, ROOD], [893, 0.12, "#7a1fa0"], [897, -0.03, ROOD], [893, 0.1, "#7a1fa0"], [882, 0.05, ROOD]] as const).entries()) kaart(ctx, 192 + i * 46, y, h, k);
    // Onderaan: ovaal voor de extra bal en stapels munten
    ei(ctx, 284, 962, 52, 19); vul(ctx, INKT, GOUD, 4); ei(ctx, 284, 962, 46, 14); vul(ctx, "#2a0a10", ROOD, 3);
    for (const [x, y, n] of [[196, 1032, 4], [222, 1042, 7], [248, 1046, 4], [320, 1046, 4], [346, 1042, 7], [372, 1032, 4]]) op(ctx, x, y, 1, 0, () => stapel(ctx, n));
    // Vingerafdruk bij de verrassing, sleutelbord rechts
    disc(ctx, 144, 697, 20, INKT); disc(ctx, 144, 697, 17, "#5a1a86"); vak(ctx, 474, 608, 40, 38, 9, INKT, GROEN, 3);
    for (const [x, y] of [[74, 726], [70, 876], [498, 876]]) op(ctx, x, y, 0.9, 0, () => munt(ctx));
  },
  platen(ctx) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 600, 200); ctx.moveTo(22, 250); ctx.ellipse(304, 250, 332, 275, 0, 0, 7); ctx.clip("evenodd"); daken(ctx, -8, 156, 1); daken(ctx, 452, 156, 2); ctx.restore();
    spiegel(ctx, () => { for (const [x, y, s] of [[119, 810, 0.55], [118, 828, 0.7], [122, 848, 0.6], [134, 861, 0.45]]) op(ctx, x, y, s, 0, () => munt(ctx)); });
  },
  dop(ctx, r, aan) { disc(ctx, 0, 0, r * 0.4, aan ? "#fff0d8" : "#e8b8a8"); disc(ctx, 0, 0, r * 0.24, aan ? "#ffb08a" : "#f0483a"); },
  stijl: { ...({ gat: { wissel: 0.01, "kooi-op": 0.01, "kooi-stop": 0.01, "kooi-neer": 0.01 } } as object), paal: "glas:#c04aff", bumper: "lak:#c4120a", zijkant: "plastic:#15133a", hoog: 1.15, gloed: "#ff4a2a", warm: "#ffcfa8" },
});
