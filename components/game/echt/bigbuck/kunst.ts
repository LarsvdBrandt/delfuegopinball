import { alpha, type Ctx, disc, ei, maakKunst, mix, op, poly, ruis, vul } from "../kunst";
import { hertBeeld } from "./hert";
import { HERT, PLEK, RAILS, THUIS } from "./plek";

const INKT = "#120f0c", GOUD = "#e0a63a", WIT = "#fff4dc", ROOD = "#d8301f", GROEN = "#1f8f45", HOUT = "#7a4a28", GEWEI = "#f0e0bd";
type P = [number, number];

/** Dennenboom, ongeveer 110 hoog, voet op 0,0. */
function den(ctx: Ctx, kleur: string, licht: string) {
  for (const [y, b, h] of [[0, 34, 42], [-30, 27, 38], [-58, 19, 40]]) { poly(ctx, [[-b, y], [0, y - h], [b, y]]); ctx.fillStyle = kleur; ctx.fill(); poly(ctx, [[0, y - h], [b, y], [b * 0.25, y]]); ctx.fillStyle = licht; ctx.fill(); }
}
/** Half gewei, van de kop af naar buiten. */
const TAK: P[][] = [[[20, 0], [50, -14], [82, -20], [104, -44], [106, -74]], [[40, -9], [40, -34], [34, -50]], [[68, -17], [72, -44], [66, -64]], [[92, -28], [84, -52], [88, -72]]];
export function gewei(ctx: Ctx, dik = 11, kleur = GEWEI) {
  ctx.lineCap = ctx.lineJoin = "round";
  for (const [b, c] of [[dik + 7, INKT], [dik, kleur]] as const) for (const s of [-1, 1]) for (const [i, t] of TAK.entries()) { ctx.lineWidth = i ? b * (b === dik ? 0.78 : 0.88) : b; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(t[0][0] * s, t[0][1]); if (t.length === 3) ctx.quadraticCurveTo(t[1][0] * s, t[1][1], t[2][0] * s, t[2][1]); else ctx.bezierCurveTo(t[1][0] * s, t[1][1] + 4, t[3][0] * s, t[2][1], t[4][0] * s, t[4][1]); ctx.stroke(); }
}
/** Schild van hout waar een lampje op zit. */
function plank(ctx: Ctx, b: number, h: number) {
  ctx.beginPath(); ctx.moveTo(-b, -h * 0.72); ctx.lineTo(-b * 0.35, -h * 0.72); ctx.quadraticCurveTo(0, -h, b * 0.35, -h * 0.72); ctx.lineTo(b, -h * 0.72); ctx.quadraticCurveTo(b * 1.08, h * 0.3, 0, h); ctx.quadraticCurveTo(-b * 1.08, h * 0.3, -b, -h * 0.72); ctx.closePath(); vul(ctx, HOUT, INKT, 4);
}
/** Lange ruit die van een schot naar de speler wijst. */
function vlieger(ctx: Ctx, [x0, y0]: P, [x1, y1]: P, b: number) {
  const l = Math.hypot(x1 - x0, y1 - y0);
  op(ctx, x0, y0, 1, Math.atan2(x0 - x1, y1 - y0), () => {
    const ruit = (d: number): P[] => [[0, d * 2.4], [b - d, l * 0.36], [0, l - d * 3.4], [d - b, l * 0.36]];
    for (const [d, c] of [[0, ROOD], [4, INKT], [8, GROEN], [12, "#16241a"]] as const) { poly(ctx, ruit(d)); ctx.fillStyle = c; ctx.fill(); }
  });
}
/** Patroon van een jachtgeweer. */
function patroon(ctx: Ctx) {
  ctx.beginPath(); ctx.roundRect(-13, -31, 26, 46, 4); vul(ctx, ROOD, INKT, 4); ctx.fillStyle = alpha("#ff8a6a", 0.8); ctx.fillRect(-9, -27, 4, 38);
  ctx.beginPath(); ctx.roundRect(-14.5, 13, 29, 17, 3); vul(ctx, GOUD, INKT, 4); ctx.fillStyle = alpha("#fff0b8", 0.8); ctx.fillRect(-10, 16, 4, 11);
}
/** Kruik van de veranda. */
function kruik(ctx: Ctx) {
  ctx.strokeStyle = INKT; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(15, -20, 9, -1.2, 1.7); ctx.stroke(); ctx.strokeStyle = "#a8683a"; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-7, -34); ctx.lineTo(7, -34); ctx.lineTo(8, -24); ctx.quadraticCurveTo(22, -18, 21, 0); ctx.lineTo(20, 20); ctx.quadraticCurveTo(0, 26, -20, 20); ctx.lineTo(-21, 0); ctx.quadraticCurveTo(-22, -18, -8, -24); ctx.closePath(); vul(ctx, "#c98a52", INKT, 4);
  ctx.beginPath(); ctx.moveTo(-19.5, -8); ctx.quadraticCurveTo(-19, -18, -8, -23); ctx.lineTo(8, -23); ctx.quadraticCurveTo(19, -18, 19.5, -8); ctx.closePath(); vul(ctx, "#8a4f2a"); ctx.beginPath(); ctx.rect(-6, -40, 12, 8); vul(ctx, "#e9cf9a", INKT, 3);
}
const inBaan = (t: number, d: number): P => { const [[ax, ay], [bx, by]] = RAILS, l = Math.hypot(bx - ax, by - ay); return [ax + (bx - ax) * t + (-(by - ay) / l) * d, ay + (by - ay) * t + ((bx - ax) / l) * d]; };

export const kunst = maakKunst({
  naam: "BIG BUCK HUNTER",
  palet: { veld: ["#0f2a5c", "#143524", "#0e2016"], rand: "#15291c", streep: [GOUD, "#2f7a46"], een: "#86b9e4", twee: "#e4f1fb", licht: WIT, inkt: INKT, flipper: "#ffd21f", band: "#1f9a46", bumper: ["#c3cf3a", "#dfe6ff"], doel: "#23a558", helling: "205,216,226" },
  veld(ctx) {
    // Blauwe avondlucht met sterren
    const lucht = ctx.createLinearGradient(0, 0, 0, 500); lucht.addColorStop(0, "#0b1c44"); lucht.addColorStop(0.55, "#1b4f9c"); lucht.addColorStop(1, "#5aa6de"); ctx.fillStyle = lucht; ctx.fillRect(0, 0, 600, 520);
    for (let i = 0; i < 46; i++) disc(ctx, 24 + ruis(i) * 556, 30 + ruis(i + 60) * 250, 0.8 + ruis(i + 120) * 1.2, alpha("#eaf4ff", 0.75));
    // Water onder de vogelbaan, en het gras rond de bumpers
    ctx.beginPath(); ctx.moveTo(300, 250); ctx.bezierCurveTo(350, 215, 460, 210, 546, 250); ctx.lineTo(546, 350); ctx.bezierCurveTo(480, 420, 380, 410, 300, 330); ctx.closePath(); vul(ctx, "#17723c", INKT, 4);
    ctx.fillStyle = "#6b4526"; ctx.fillRect(247, 224, 40, 140); ctx.fillStyle = "#8a5b33"; for (let y = 234; y < 360; y += 22) ctx.fillRect(247, y, 40, 3);
    // Bergen met sneeuw, en de bosrand
    const berg = (p: P[], kleur: string, top: P[][]) => { poly(ctx, p); vul(ctx, kleur, INKT, 4); for (const s of top) { poly(ctx, s); vul(ctx, "#eef6ff"); } };
    berg([[0, 540], [0, 470], [92, 392], [170, 462], [240, 410], [330, 500], [330, 540]], "#3d5f94", [[[92, 394], [62, 420], [82, 428], [94, 418], [108, 430], [122, 421]], [[240, 412], [216, 430], [234, 438], [246, 430], [262, 436]]]);
    berg([[270, 540], [360, 440], [430, 500], [500, 428], [600, 500], [600, 540]], "#345585", [[[360, 442], [332, 473], [352, 481], [364, 470], [378, 482], [392, 470]], [[500, 430], [470, 459], [492, 466], [504, 456], [520, 465], [534, 453]]]);
    const bos = ctx.createLinearGradient(0, 500, 0, 1050); bos.addColorStop(0, "#1c4a30"); bos.addColorStop(0.5, "#143524"); bos.addColorStop(1, "#0c1d13");
    ctx.beginPath(); ctx.moveTo(0, 524); ctx.bezierCurveTo(140, 498, 260, 528, 380, 508); ctx.bezierCurveTo(470, 494, 540, 514, 600, 502); ctx.lineTo(600, 1100); ctx.lineTo(0, 1100); ctx.closePath(); ctx.fillStyle = bos; ctx.fill();
    for (let i = 0; i < 19; i++) op(ctx, 8 + i * 33, 524 + ruis(i) * 10, 0.4 + ruis(i + 7) * 0.16, 0, () => den(ctx, "#0f2f1e", "#1a4a2f"));
    // De zandweg met de rails van het hert
    poly(ctx, [inBaan(-0.1, 34), inBaan(1.35, 34), inBaan(1.35, -34), inBaan(-0.1, -34)]); vul(ctx, "#6d4425", INKT, 4);
    poly(ctx, [inBaan(-0.1, 25), inBaan(1.35, 25), inBaan(1.35, -25), inBaan(-0.1, -25)]); vul(ctx, "#875731");
    for (let i = 0; i < 44; i++) { const [x, y] = inBaan(ruis(i) * 1.1 - 0.05, (i % 2 ? 1 : -1) * (30 + ruis(i + 50) * 9)); disc(ctx, x, y, 2 + ruis(i + 90) * 1.6, i % 3 ? "#d9b02e" : "#3f8f4a"); }
    // Vijf lange ruiten voor de schoten
    vlieger(ctx, [72, 444], [128, 604], 27); vlieger(ctx, [150, 464], [202, 626], 27); vlieger(ctx, [204, 398], [247, 570], 27); vlieger(ctx, [267, 366], [281, 540], 27); vlieger(ctx, [486, 502], [396, 640], 27);
    ctx.lineCap = "round"; for (const [b, c] of [[13, GOUD], [8, INKT]] as const) { ctx.strokeStyle = c; ctx.lineWidth = b; ctx.beginPath(); ctx.moveTo(...inBaan(0, 0)); ctx.lineTo(...inBaan(1, 0)); ctx.stroke(); }
    // Het rood met groene paneel onderin
    poly(ctx, [[186, 768], [240, 768], [240, 740], [328, 740], [328, 768], [382, 768], [382, 950], [330, 996], [238, 996], [186, 950]]); vul(ctx, ROOD, INKT, 4);
    poly(ctx, [[194, 776], [374, 776], [374, 946], [326, 988], [242, 988], [194, 946]]); vul(ctx, "#17803b", INKT, 3);
    poly(ctx, [[248, 748], [320, 748], [320, 990], [248, 990]]); vul(ctx, "#b9822b", INKT, 3); ctx.fillStyle = alpha("#e9bd62", 0.5); ctx.fillRect(254, 751, 6, 236); ctx.fillRect(308, 751, 6, 236);
    op(ctx, 284, 728, 0.74, 0, () => gewei(ctx, 13));
    op(ctx, 284, 764, 1, 0, () => plank(ctx, 36, 38));
    // Patronen, kruiken en het schild van de eland
    for (const [x, y] of [[148, 764], [203, 724], [262, 684], [320, 644], [377, 603]]) op(ctx, x, y, 1, 0, () => patroon(ctx));
    for (const [x, y] of [[104, 564], [100, 604], [98, 644]]) op(ctx, x, y, 0.86, 0.12, () => kruik(ctx));
    op(ctx, 430, 684, 0.44, 0, () => gewei(ctx, 13, GOUD)); op(ctx, 430, 708, 1, 0, () => plank(ctx, 24, 27));
    // Rode gloed in de binnenbanen
    for (const s of [1, -1]) { ctx.save(); ctx.translate(284, 0); ctx.scale(s, 1); ctx.translate(-284, 0); const g = ctx.createLinearGradient(60, 0, 170, 0); g.addColorStop(0, alpha("#e8621f", 0.9)); g.addColorStop(1, alpha("#e8621f", 0)); poly(ctx, [[62, 776], [104, 790], [160, 900], [186, 946], [62, 880]]); ctx.fillStyle = g; ctx.fill(); ctx.restore(); }
  },
  dop(ctx, r, aan) { ctx.fillStyle = aan ? "#ffffff" : mix("#dfe6ff", "#7d8fd6", 0.55); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; poly(ctx, [[Math.cos(a - 0.07) * r * 0.62, Math.sin(a - 0.07) * r * 0.62], [Math.cos(a - 0.1) * r * 0.95, Math.sin(a - 0.1) * r * 0.95], [Math.cos(a + 0.1) * r * 0.95, Math.sin(a + 0.1) * r * 0.95], [Math.cos(a + 0.07) * r * 0.62, Math.sin(a + 0.07) * r * 0.62]]); ctx.fill(); } ei(ctx, -r * 0.18, -r * 0.2, r * 0.2, r * 0.13, -0.6); vul(ctx, alpha("#ffffff", 0.55)); },
  stijl: { paal: "glas:#3f8f4a", rubber: "ZwartRubber", bumper: "glas:#a9b8ff", zijkant: "plastic:#15291c", hoog: 1.35, gloed: "#e8ff9a", warm: "#ffd7a0" },
  drie: hertBeeld(PLEK, [...HERT, THUIS]),
});
