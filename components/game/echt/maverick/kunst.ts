import { alpha, type Ctx, disc, maakKunst, mix, naam, op, poly, ruis, stralen, vul } from "../kunst";
import { DOLLARS, HANDFICHES, HOOFDPRIJS, KAARTPLEK, STAPELS } from "./tafel";

const INKT = "#17100e", CREME = "#fff6e2", GOUD = "#f3b21f", ROOD = "#d8301f", BLAUW = "#1d4da6", DIEP = "#143a80", VILT = "#0d5c3a", ORANJE = "#e2502a", KAARTROOD = "#d2261c", KAARTZWART = "#211a24";
type P = readonly [number, number];
export type Teken = "hart" | "schop" | "ruit" | "klaver";

/** De vier kaarttekens, rond 0,0 en ongeveer 2 breed. */
export function kaartteken(ctx: Ctx, t: Teken, x: number, y: number, r: number) {
  ctx.save(); ctx.translate(x, y); ctx.scale(r, r); ctx.fillStyle = t === "hart" || t === "ruit" ? KAARTROOD : KAARTZWART; ctx.beginPath();
  const hart = (s: number) => { ctx.moveTo(0, s); ctx.bezierCurveTo(-1.5, 0, -0.95, -s * 1.25, 0, -s * 0.35); ctx.bezierCurveTo(0.95, -s * 1.25, 1.5, 0, 0, s); };
  if (t === "ruit") { ctx.moveTo(0, -1.1); ctx.lineTo(0.8, 0); ctx.lineTo(0, 1.1); ctx.lineTo(-0.8, 0); }
  else if (t === "hart") hart(1);
  else { if (t === "schop") { ctx.save(); ctx.translate(0, -0.1); hart(-1); ctx.restore(); } else for (const [a, b] of [[0, -0.55], [-0.52, 0.2], [0.52, 0.2]]) { ctx.moveTo(a + 0.48, b); ctx.arc(a, b, 0.48, 0, 7); } ctx.moveTo(0, 0); ctx.lineTo(0.38, 1); ctx.lineTo(-0.38, 1); }
  ctx.fill(); ctx.restore();
}
/** Een speelkaart van bovenaf. `hoek` draait de kaart. */
export function kaartje(ctx: Ctx, x: number, y: number, b: number, h: number, hoek: number, waarde: string, t: Teken) {
  op(ctx, x, y, 1, hoek, () => {
    ctx.fillStyle = alpha(INKT, 0.4); ctx.beginPath(); ctx.roundRect(-b / 2 + 1.5, -h / 2 + 2.5, b, h, 4); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-b / 2, -h / 2, b, h, 4); vul(ctx, CREME, INKT, 2);
    naam(ctx, waarde, 0, -h * 0.2, waarde.length > 1 ? b * 0.5 : b * 0.62, t === "hart" || t === "ruit" ? KAARTROOD : KAARTZWART, CREME);
    kaartteken(ctx, t, 0, h * 0.25, b * 0.23);
  });
}
/** Pokerfiche van bovenaf: een rand met blokjes en een effen midden. */
export function fiche(ctx: Ctx, x: number, y: number, r: number, kleur: string, midden = CREME, hoek = 0) {
  disc(ctx, x, y, r + 1.5, INKT); disc(ctx, x, y, r, kleur);
  ctx.strokeStyle = CREME; ctx.lineCap = "butt"; ctx.lineWidth = r * 0.26;
  for (let i = 0; i < 8; i++) { const a = hoek + (i * Math.PI) / 4; ctx.beginPath(); ctx.arc(x, y, r * 0.86, a - 0.17, a + 0.17); ctx.stroke(); }
  disc(ctx, x, y, r * 0.66, midden);
}
const vlak = (ctx: Ctx, p: readonly P[], kleur: string, lijn?: string, dik = 3) => { poly(ctx, p); vul(ctx, kleur, lijn, dik); };
const streep = (ctx: Ctx, p: readonly P[], kleur: string, dik: number) => { ctx.lineCap = ctx.lineJoin = "round"; ctx.strokeStyle = kleur; ctx.lineWidth = dik; poly(ctx, p, false); ctx.stroke(); };
/** Een stapel fiches, van voren gezien, met de bovenste fiche als lampje. */
function stapel(ctx: Ctx, x: number, y: number, r: number, hoog: number, kleur: string) {
  for (let h = hoog; h > 0; h -= 6) { const dx = (ruis(x + h) - 0.5) * 3; ctx.beginPath(); ctx.ellipse(x + dx, y + h, r, r * 0.62, 0, 0, Math.PI); ctx.lineTo(x + dx - r, y + h - 5); ctx.lineTo(x + dx + r, y + h - 5); ctx.closePath(); vul(ctx, h % 12 ? "#e9e4da" : kleur, INKT, 1.6); }
  fiche(ctx, x, y, r, kleur, mix(kleur, "#000000", 0.45), x);
}
/** Stoel met een hoed erop: de drie spelers aan tafel. */
function speler(ctx: Ctx, x: number, y: number, s: number, stoel: string, hoed: string, band: string, soort: number) {
  op(ctx, x, y, s, 0, () => {
    ctx.beginPath(); ctx.moveTo(-46, 130); ctx.lineTo(-46, 20); ctx.bezierCurveTo(-46, -26, 46, -26, 46, 20); ctx.lineTo(46, 130); ctx.closePath(); vul(ctx, "#6b3216", INKT, 5);
    ctx.beginPath(); ctx.moveTo(-35, 130); ctx.lineTo(-35, 24); ctx.bezierCurveTo(-35, -11, 35, -11, 35, 24); ctx.lineTo(35, 130); ctx.closePath(); vul(ctx, stoel, INKT, 3);
    ctx.fillStyle = mix(stoel, "#000000", 0.35); for (const [a, b] of [[-18, 24], [18, 24], [0, 44], [-18, 64], [18, 64]]) { ctx.beginPath(); ctx.arc(a, b, 3, 0, 7); ctx.fill(); }
    if (soort === 0) { ctx.beginPath(); ctx.moveTo(18, -46); ctx.bezierCurveTo(52, -96, 74, -58, 44, -34); ctx.bezierCurveTo(38, -30, 28, -30, 20, -34); vul(ctx, "#f4d23c", INKT, 3); streep(ctx, [[22, -38], [50, -66]], "#b98a12", 2); }
    ctx.beginPath(); ctx.ellipse(0, -22, 60, 14, 0, 0, 7); vul(ctx, hoed, INKT, 4);
    ctx.beginPath(); ctx.moveTo(-32, -26); if (soort === 1) { ctx.lineTo(-28, -62); ctx.lineTo(28, -62); } else { ctx.bezierCurveTo(-30, -74, -12, -72, 0, -62); ctx.bezierCurveTo(12, -72, 30, -74, 30, -60); } ctx.lineTo(32, -26); ctx.bezierCurveTo(18, -18, -18, -18, -32, -26); vul(ctx, hoed, INKT, 4);
    ctx.beginPath(); ctx.moveTo(-32, -36); ctx.bezierCurveTo(-16, -28, 16, -28, 32, -36); ctx.lineTo(32, -26); ctx.bezierCurveTo(16, -18, -16, -18, -32, -26); ctx.closePath(); vul(ctx, band, INKT, 2);
  });
}
/** Een postkoets in een wolk stof. */
function koets(ctx: Ctx, x: number, y: number, s: number) {
  for (const [a, b, r] of [[-62, 16, 20], [-40, 26, 18], [-14, 30, 18], [16, 30, 20], [44, 24, 18], [-52, -8, 15]]) disc(ctx, x + a * s, y + b * s, r * s, "#e8edf2");
  op(ctx, x, y, s, -0.05, () => {
    ctx.beginPath(); ctx.moveTo(-34, -26); ctx.lineTo(34, -26); ctx.bezierCurveTo(36, 2, 24, 12, 12, 12); ctx.lineTo(-12, 12); ctx.bezierCurveTo(-24, 12, -36, 2, -34, -26); vul(ctx, "#b3261a", INKT, 4);
    ctx.fillStyle = GOUD; ctx.fillRect(-36, -30, 72, 6); ctx.fillStyle = "#2a1a14"; for (const a of [-22, 8]) ctx.fillRect(a, -19, 14, 13); ctx.fillStyle = "#7a4a22"; ctx.fillRect(-24, -40, 48, 10);
    for (const [a, r] of [[-26, 16], [28, 13]]) { disc(ctx, a, 20, r + 2, INKT); disc(ctx, a, 20, r, GOUD); disc(ctx, a, 20, r - 4, "#3a2216"); for (let i = 0; i < 4; i++) streep(ctx, [[a - Math.cos(i * 0.785) * (r - 3), 20 - Math.sin(i * 0.785) * (r - 3)], [a + Math.cos(i * 0.785) * (r - 3), 20 + Math.sin(i * 0.785) * (r - 3)]], GOUD, 2); }
  });
}
/** Vier kaarttekens op een witte strook. */
const strook = (ctx: Ctx, x: number, y: number, hoek: number) => op(ctx, x, y, 1, hoek, () => { ctx.beginPath(); ctx.roundRect(-62, -13, 124, 26, 4); vul(ctx, CREME, INKT, 2.5); (["ruit", "schop", "hart", "klaver"] as const).forEach((t, i) => kaartteken(ctx, t, -45 + i * 30, 0, 9)); });

export const kunst = maakKunst({
  naam: "MAVERICK",
  palet: { veld: [DIEP, BLAUW, VILT], rand: "#2c1a11", streep: ["#c79a35", "#7d1d14"], een: CREME, twee: ROOD, licht: CREME, inkt: "#1d120d", flipper: "#fffaf0", band: "#1c6a42", bumper: ["#f7f1df", "#e3d6b4"], doel: "#fff8e6", helling: "232,240,246" },
  icons: { "in-l": "M7 4h10v16H7zM12 9.2l2.4 3-2.4 3-2.4-3z", "in-r": "M7 4h10v16H7zM12 9.2l2.4 3-2.4 3-2.4-3z" },
  veld(ctx) {
    // Bovenin: groen vilt, een gele gloed onder de baantjes, en oranje rond de bumpers
    ctx.fillStyle = "#15603c"; ctx.fillRect(0, 0, 600, 178); vlak(ctx, [[0, 100], [66, 100], [66, 404], [40, 470], [0, 500]], "#15603c");
    vlak(ctx, [[152, 100], [230, 100], [230, 470], [152, 470]], BLAUW);
    vlak(ctx, [[228, 104], [262, 92], [424, 92], [446, 120], [442, 200], [430, 300], [394, 372], [350, 398], [238, 312], [226, 200]], ORANJE);
    ctx.save(); poly(ctx, [[228, 104], [262, 92], [424, 92], [446, 120], [440, 176], [228, 168]]); ctx.clip(); ctx.fillStyle = GOUD; ctx.fillRect(200, 80, 300, 110); stralen(ctx, 324, 190, 200, 26, alpha("#fff0a8", 0.7)); ctx.restore();
    for (const [x, y, r] of [[248, 190, 42], [366, 204, 42], [294, 282, 42]]) disc(ctx, x, y, r, "#b8331c");
    streep(ctx, [[228, 104], [226, 200], [238, 312], [350, 398], [394, 372], [430, 300], [442, 200]], INKT, 3.5);
    kaartje(ctx, 300, 60, 21, 27, -0.16, "A", "schop"); kaartje(ctx, 324, 58, 21, 27, 0.14, "A", "hart");
    // Drie zonnen onder de helling
    vlak(ctx, [[414, 336], [440, 188], [508, 168], [520, 214], [506, 300], [503, 390], [470, 380]], "#33302f", INKT, 3);
    for (const [x, y, a] of [[456, 290, 0.25], [495, 262, 0.25], [484, 206, 0.25]]) op(ctx, x, y, 1, a, () => { ctx.beginPath(); ctx.roundRect(-12, -19, 24, 38, 3); vul(ctx, GOUD, INKT, 2.5); poly(ctx, Array.from({ length: 16 }, (_, i) => { const h = (i * Math.PI) / 8, r = i % 2 ? 4 : 10; return [Math.cos(h) * r, Math.sin(h) * r] as P; })); ctx.fillStyle = INKT; ctx.fill(); disc(ctx, 0, 0, 2.6, CREME); });
    // De overval, de postkoets, en een pijl en boog
    ctx.save(); ctx.beginPath(); ctx.rect(150, 366, 260, 100); ctx.clip(); poly(ctx, Array.from({ length: 36 }, (_, i) => { const h = (i * Math.PI) / 18, r = i % 2 ? 0.66 : 0.9 + ruis(i) * 0.14; return [276 + Math.cos(h) * r * 104, 424 + Math.sin(h) * r * 48] as P; })); vul(ctx, GOUD, INKT, 3); ctx.restore();
    ctx.beginPath(); ctx.ellipse(276, 428, 58, 18, 0, 0, 7); ctx.fillStyle = "#fff0a8"; ctx.fill();
    op(ctx, 184, 436, 1, 0, () => { vlak(ctx, [[-30, 22], [-30, -12], [0, -28], [30, -12], [30, 22]], "#a99bc9", INKT, 3); ctx.fillStyle = CREME; for (const x of [-24, -10, 5, 19]) ctx.fillRect(x, -2, 6, 22); ctx.fillStyle = INKT; ctx.fillRect(-32, 20, 64, 4); });
    naam(ctx, "BANK", 184, 427, 11, INKT, "#e7def5"); naam(ctx, "FULL HOUSE", 276, 423, 12.5, INKT, "#fff0a8"); naam(ctx, "3 KIND + 1 PAIR", 276, 436, 9, "#8a2a12", "#fff0a8");
    koets(ctx, 360, 500, 0.8);
    ctx.save(); ctx.translate(254, 496); ctx.rotate(-0.42); ctx.lineCap = "round"; ctx.strokeStyle = INKT; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(14, 0, 44, 2.1, 4.18); ctx.stroke(); ctx.strokeStyle = ROOD; ctx.lineWidth = 5; ctx.stroke(); streep(ctx, [[-8, 38], [-8, -38]], CREME, 1.6); streep(ctx, [[-46, 0], [36, 0]], "#d9a866", 3.5); vlak(ctx, [[-50, 0], [-36, -6], [-36, 6]], "#c9ced8", INKT, 2); vlak(ctx, [[36, 0], [46, -7], [40, 0], [46, 7]], CREME, INKT, 2); ctx.restore();
    // Drie spelers aan tafel: een stoel en een hoed
    speler(ctx, 172, 602, 0.84, "#8f1f2c", "#5b1a26", "#f4d23c", 0); speler(ctx, 372, 602, 0.84, "#2b2b33", "#231d1c", "#b98a4a", 2); speler(ctx, 271, 586, 0.84, "#23428c", "#f1ead8", "#23315f", 1);
    // Het groene vilt met de waaier en de stapels
    ctx.beginPath(); ctx.moveTo(0, 716); ctx.bezierCurveTo(150, 676, 420, 676, 600, 716); ctx.lineTo(600, 1100); ctx.lineTo(0, 1100); ctx.closePath(); vul(ctx, VILT, INKT, 5);
    ctx.save(); ctx.beginPath(); ctx.moveTo(0, 716); ctx.bezierCurveTo(150, 676, 420, 676, 600, 716); ctx.lineTo(600, 1100); ctx.lineTo(0, 1100); ctx.clip(); stralen(ctx, 284, 900, 460, 28, alpha("#17804f", 0.32), 0.05); ctx.restore();
    const hand: [string, Teken][] = [["A", "schop"], ["A", "klaver"], ["8", "schop"], ["8", "klaver"], ["A", "ruit"]];
    hand.forEach(([w, t], i) => { const [x, y, a] = KAARTPLEK[i]; op(ctx, x, y, 1, a, () => { ctx.beginPath(); ctx.roundRect(-13.5, -22, 27, 46, 4); vul(ctx, CREME, INKT, 2.5); naam(ctx, w, -5.5, -14.5, 11, t === "ruit" ? KAARTROOD : KAARTZWART, CREME); kaartteken(ctx, t, 5.5, 16.5, 5); }); });
    for (const [x, y, c] of [[140, 708, ROOD], [156, 714, "#23315f"], [424, 706, ROOD], [410, 716, "#3a3f58"], [196, 700, "#23315f"]] as const) fiche(ctx, x, y, 9, c, CREME, x);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) kaartje(ctx, 284 + s * (70 + i * 24), 752 + i * 4.6, 21, 29, s * (0.22 - i * 0.07), ["6", "5", "4", "3", "2"][i], s < 0 ? "hart" : i % 2 ? "klaver" : "ruit");
    naam(ctx, "HIT THE CARDS", 284, 742, 13.5, GOUD, INKT);
    stapel(ctx, 160 + 6, 838, 17, 96, ROOD); stapel(ctx, 398, 838, 17, 96, ROOD); stapel(ctx, HOOFDPRIJS[0], HOOFDPRIJS[1], 24, 92, ROOD);
    STAPELS.forEach(([x, y], i) => stapel(ctx, x, y, 21, [80, 90, 66, 76, 66][i], ["#1c7a4a", "#c98d12", "#2a62b8", "#8a8f9c", "#b3261a"][i]));
    [[203, 916], [241, 922], [279, 926], [317, 922], [355, 926]].forEach(([x, y], i) => stapel(ctx, x, y, 16, 40, i % 2 ? "#23315f" : ROOD));
    // Onderin een blauw schild voor Shoot Again
    disc(ctx, 284, 992, 62, INKT); disc(ctx, 284, 992, 58, GOUD); disc(ctx, 284, 992, 52, "#2a62b8"); for (let i = 0; i < 9; i++) kaartteken(ctx, (["hart", "schop", "ruit", "klaver"] as const)[i % 4], 284 + Math.cos(3.4 + i * 0.335) * 38, 992 + Math.sin(3.4 + i * 0.335) * 38, 5);
    // Zwarte fiches onder de lampjes van de vier grote schoten, en gekleurde bij elke hand
    for (const [, x, y] of DOLLARS) fiche(ctx, x, y, 19, "#201c22", "#3a3540", 0.3);
    HANDFICHES.forEach(([, x, y], i) => fiche(ctx, x, y, 23, i % 2 ? "#23315f" : ROOD, "#3a120c", 0.2));
    naam(ctx, "JACKPOT", 366, 449, 10.5, CREME, INKT); naam(ctx, "LOCK", 144, 478, 10.5, CREME, INKT);
    kaartje(ctx, 184, 162, 23, 30, 0.1, "J", "schop");
    vlak(ctx, [[546, 392], [522, 458], [546, 540]], ROOD, CREME, 3);
  },
  dop(ctx, r, _aan, nr) {
    for (let i = 0; i < 4; i++) op(ctx, 0, 0, 1, i * 1.571 + 0.785 + nr * 0.3, () => { ctx.beginPath(); ctx.roundRect(r * 0.42, -4, 9, 8, 2); vul(ctx, "#ef8d1d"); });
    kaartteken(ctx, (["schop", "hart", "klaver"] as const)[nr % 3], 0, 0, r * 0.3);
  },
  stijl: { paal: "glas:#ffd12e", bumper: "glas:#fff0cc", zijkant: "plastic:#2c1a11", rubber: "WitRubber", hoog: 1.3, gloed: "#ffb060", warm: "#fff0d6" },
});

// Onderin: blauw met oranje banen, en de witte strook met kaarttekens
const veld = kunst.art.field, plaat = kunst.art.apron!;
kunst.art.field = (ctx, logo) => {
  veld(ctx, logo);
  for (const s of [1, -1]) {
    ctx.save(); ctx.translate(284, 0); ctx.scale(s, 1); ctx.translate(-284, 0);
    poly(ctx, [[22, 752], [60, 772], [60, 880], [186, 962], [186, 992], [22, 992]]); vul(ctx, "#2450bd", INKT, 3); ctx.clip();
    for (let i = 0; i < 3; i++) vlak(ctx, [[22, 852 + i * 62], [196, 950 + i * 62], [196, 976 + i * 62], [22, 878 + i * 62]], "#ee9a1c");
    ctx.restore();
    strook(ctx, 284 - s * 172, 934, s * 0.577);
    ctx.save(); ctx.translate(284 - s * 146, 905); ctx.rotate(s * 0.577); ctx.restore();
  }
};
// De plaat onderin heeft twee gouden hoeken met krullen
kunst.art.apron = (ctx, logo) => {
  plaat(ctx, logo);
  for (const s of [1, -1]) {
    ctx.save(); ctx.translate(284, 0); ctx.scale(s, 1); ctx.translate(-284, 0);
    vlak(ctx, [[29, 1024], [56, 1026], [152, 1062], [29, 1062]], "#c79a35", INKT, 2.5); poly(ctx, [[29, 1024], [56, 1026], [152, 1062], [29, 1062]]); ctx.clip();
    ctx.strokeStyle = "#4a3210"; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = 34 + (i % 5) * 22 + (i > 4 ? 10 : 0), y = i > 4 ? 1040 : 1054; ctx.beginPath(); ctx.arc(x, y, 7, 0.4, 5.2); ctx.arc(x + 3, y, 3, 5.2, 9); ctx.stroke(); }
    ctx.restore();
  }
};
