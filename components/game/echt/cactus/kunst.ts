import { alpha, type Ctx, disc, ei, maakKunst, naam, op, poly, ruis, vul } from "../kunst";

const INKT = "#2a1210", ZAND = "#f0b45e", GOUD = "#ffc93c", ROOD = "#c8321f", WIT = "#fff1d6", BLAUW = "#1f7f93", GROEN = "#3f8a55", HOUT = "#8a4b26";

/** Cactus met twee armen, ongeveer 90 hoog, voet op 0,0. */
export function cactus(ctx: Ctx, kleur = GROEN) {
  const arm = (p: [number, number][], b: number, c: string) => { ctx.lineCap = ctx.lineJoin = "round"; ctx.lineWidth = b; ctx.strokeStyle = c; ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
  const vorm: [[number, number][], number][] = [[[[0, 0], [0, -78]], 22], [[[0, -26], [-27, -26], [-27, -52]], 14], [[[0, -38], [26, -38], [26, -66]], 14]];
  for (const [p, b] of vorm) arm(p, b + 7, INKT);
  for (const [p, b] of vorm) arm(p, b, kleur);
  arm([[-4, -4], [-4, -76]], 3, alpha("#c9f0a8", 0.55)); arm([[-30, -30], [-30, -52]], 2.5, alpha("#c9f0a8", 0.55)); arm([[23, -44], [23, -66]], 2.5, alpha("#c9f0a8", 0.55));
}
function ster(ctx: Ctx, r: number, binnen: number, kleur: string, lijn: string, dik: number) {
  poly(ctx, Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, d = i % 2 ? binnen : r; return [Math.cos(a) * d, Math.sin(a) * d] as [number, number]; }));
  vul(ctx, kleur, lijn, dik);
}
function hoef(ctx: Ctx, r: number) {
  ctx.lineCap = "butt"; for (const [b, c] of [[r * 0.62, INKT], [r * 0.44, "#d7dde4"]] as const) { ctx.lineWidth = b; ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, 0.62 * Math.PI, 2.38 * Math.PI); ctx.stroke(); }
  for (let i = 0; i < 7; i++) { const a = (0.76 + i * 0.247) * Math.PI; disc(ctx, Math.cos(a) * r, Math.sin(a) * r, r * 0.08, INKT); }
}
function hoed(ctx: Ctx, kleur: string, band: string) {
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.bezierCurveTo(-28, -40, -14, -46, 0, -36); ctx.bezierCurveTo(14, -46, 28, -40, 26, 0); ctx.closePath(); vul(ctx, kleur, INKT, 5);
  ctx.fillStyle = band; ctx.fillRect(-25, -13, 50, 9);
  ctx.beginPath(); ctx.moveTo(-58, -10); ctx.bezierCurveTo(-36, 6, 36, 6, 58, -10); ctx.bezierCurveTo(44, 20, -44, 20, -58, -10); ctx.closePath(); vul(ctx, kleur, INKT, 5);
}
const wiel = (ctx: Ctx, r: number) => { ctx.strokeStyle = HOUT; ctx.lineWidth = r * 0.17; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.lineWidth = r * 0.1; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); } disc(ctx, 0, 0, r * 0.22, HOUT); disc(ctx, 0, 0, r * 0.1, INKT); };

/** Overdag voor de gewone uitvoering, bij maanlicht voor Continued. */
const DAG = { naam: "CACTUS CANYON", veld: ["#2b93a3", "#eda552", "#b9532c"], rand: "#4a1c14", helling: "255,196,120", gloed: "#ffe9a0", lucht: "#ffc45c", schijf: "#ffd977", rots: ["#b4472a", "#e07c44", "#a23c26", "#d8703c"], zand: ZAND, diep: "#a8401f", rimpel: "#c97a35", water: "#2f9db4", plaat: ["#8c2a1c", "#a8381f"], hart: "#1d5f6e", hart2: BLAUW };
const NACHT: typeof DAG = { naam: "CANYON CONTINUED", veld: ["#121b4e", "#5a4a94", "#35224f"], rand: "#1a1440", helling: "170,190,255", gloed: "#dfe8ff", lucht: "#8a9be8", schijf: "#f4f1dc", rots: ["#4a2f6e", "#7450a0", "#3d2760", "#66458f"], zand: "#9a78a8", diep: "#33204f", rimpel: "#7a5a94", water: "#2f7fc4", plaat: ["#241a52", "#31256a"], hart: "#7a1f1a", hart2: "#a62d20" };

export const tekening = (t: typeof DAG, nacht: boolean) => maakKunst({
  naam: t.naam,
  palet: { veld: t.veld as [string, string, string], rand: t.rand, streep: [GOUD, ROOD], een: GOUD, twee: ROOD, licht: WIT, inkt: INKT, flipper: WIT, band: ROOD, bumper: [GOUD, ROOD], doel: "#ffe2a0", helling: t.helling },
  veld(ctx) {
    // Avondzon achter de rotsen van de kloof
    const zon = ctx.createRadialGradient(290, 330, 30, 290, 330, 330); zon.addColorStop(0, t.gloed); zon.addColorStop(0.35, alpha(t.lucht, 0.8)); zon.addColorStop(1, alpha(t.lucht, 0)); ctx.fillStyle = zon; ctx.fillRect(0, 0, 600, 640);
    if (nacht) for (let i = 0; i < 46; i++) disc(ctx, 30 + ruis(i) * 520, 40 + ruis(i + 60) * 300, 1 + ruis(i + 120) * 1.8, alpha("#ffffff", 0.75));
    disc(ctx, 290, 336, 96, t.schijf);
    if (nacht) for (const [x, y, m] of [[250, 300, 15], [330, 290, 10], [318, 268, 6], [238, 340, 8]]) disc(ctx, x, y, m, "#ddd6b4");
    const rots = (p: [number, number][], kleur: string, licht: string) => { poly(ctx, p); vul(ctx, kleur, INKT, 4); ctx.save(); poly(ctx, p); ctx.clip(); ctx.fillStyle = licht; for (let i = 0; i < 9; i++) ctx.fillRect(0, 150 + i * 44 + ruis(i) * 12, 600, 9 + ruis(i + 20) * 8); ctx.restore(); };
    rots([[0, 480], [0, 150], [64, 142], [78, 200], [128, 206], [142, 300], [176, 312], [190, 400], [206, 480]], t.rots[0], alpha(t.rots[1], 0.55));
    rots([[600, 480], [600, 130], [520, 136], [506, 218], [452, 224], [440, 316], [402, 326], [392, 410], [372, 480]], t.rots[2], alpha(t.rots[3], 0.55));
    // Zandvlakte met spoor naar de trein
    ctx.fillStyle = t.zand; ctx.beginPath(); ctx.moveTo(0, 462); ctx.bezierCurveTo(150, 430, 420, 430, 600, 462); ctx.lineTo(600, 1100); ctx.lineTo(0, 1100); ctx.fill();
    ctx.strokeStyle = INKT; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 462); ctx.bezierCurveTo(150, 430, 420, 430, 600, 462); ctx.stroke();
    const g = ctx.createLinearGradient(0, 560, 0, 1040); g.addColorStop(0, alpha(t.diep, 0)); g.addColorStop(1, alpha(t.diep, 0.95)); ctx.fillStyle = g; ctx.fillRect(0, 560, 600, 540);
    ctx.strokeStyle = alpha(t.rimpel, 0.6); ctx.lineWidth = 4; ctx.lineCap = "round"; for (const [x, y, b] of [[70, 700, 40], [120, 756, 26], [470, 742, 44], [440, 640, 20], [130, 610, 30], [380, 900, 34], [200, 890, 30]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + b / 2, y - 7, x + b, y); ctx.stroke(); }
    // De rivier komt links uit de kloof
    ctx.beginPath(); ctx.moveTo(112, 462); ctx.bezierCurveTo(124, 520, 176, 560, 110, 622); ctx.bezierCurveTo(70, 660, 40, 650, 0, 690); ctx.lineTo(0, 640); ctx.bezierCurveTo(30, 610, 60, 612, 84, 580); ctx.bezierCurveTo(110, 540, 84, 510, 88, 462); ctx.closePath(); vul(ctx, t.water, INKT, 4);
    ctx.strokeStyle = alpha("#d6f6f4", 0.8); ctx.lineWidth = 3; for (const [x, y] of [[98, 500], [112, 560], [56, 630]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y - 6, x + 17, y); ctx.stroke(); }
    // Sherifster in het midden
    disc(ctx, 284, 694, 146, INKT); disc(ctx, 284, 694, 140, t.plaat[0]); disc(ctx, 284, 694, 128, t.plaat[1]);
    op(ctx, 284, 690, 1, 0, () => { ster(ctx, 136, 66, GOUD, INKT, 6); ster(ctx, 118, 57, "#ffdb70", "#d9942a", 3); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / 5; disc(ctx, Math.cos(a) * 134, Math.sin(a) * 134, 11, INKT); disc(ctx, Math.cos(a) * 134, Math.sin(a) * 134, 8, GOUD); } });
    disc(ctx, 284, 690, 67, INKT); disc(ctx, 284, 690, 61, t.hart); disc(ctx, 284, 690, 55, t.hart2);
    naam(ctx, "HIGH NOON", 284, 734, 12.5, WIT, INKT);
    // Voorwerpen op de vlakte
    op(ctx, 454, 772, 0.7, 0.06, () => cactus(ctx)); op(ctx, 122, 772, 0.7, -0.05, () => cactus(ctx, "#35784a"));
    op(ctx, 446, 628, 0.5, 0.2, () => wiel(ctx, 38));
    op(ctx, 206, 918, 0.5, -0.12, () => hoed(ctx, "#6b3a20", GOUD)); op(ctx, 366, 916, 0.5, 0.14, () => hoef(ctx, 32));
    naam(ctx, "TRICK SHOT", 424, 398, 12, GOUD, INKT, -Math.PI / 2 + 0.07);
    // De lasso om de baantjes bovenin
    ctx.lineCap = "round"; for (const [b, c] of [[9, INKT], [5, "#e2bf83"]] as const) { ctx.strokeStyle = c; ctx.lineWidth = b; ctx.beginPath(); ctx.ellipse(288, 122, 86, 56, 0, 0.3, Math.PI * 2 + 0.2); ctx.bezierCurveTo(400, 190, 440, 180, 462, 130); ctx.stroke(); }
  },
  dop(ctx, r, _aan, nr) { op(ctx, 0, nr === 2 ? 3 : 2, r / 58, 0, () => { if (nr === 2) op(ctx, 0, 12, 0.62, 0, () => hoed(ctx, "#6b3a20", WIT)); else if (nr === 1) op(ctx, 0, 0, 0.7, 0, () => hoef(ctx, 34)); else op(ctx, 0, 30, 0.72, 0, () => cactus(ctx)); }); },
  stijl: { paal: "glas:#ffb52e", bumper: "glas:#e8431f", zijkant: `plastic:${t.rand}`, hoog: 1.2, gloed: "#ffa040" },
});
export const kunst = tekening(DAG, false), nacht = tekening(NACHT, true);
