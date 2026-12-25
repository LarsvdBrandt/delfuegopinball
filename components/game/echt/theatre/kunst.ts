import { alpha, type Ctx, disc, ei, maakKunst, naam, op, poly, schild, stralen, vul } from "../kunst";

const GOUD = "#f2b632", LICHTGOUD = "#ffe08a", INKT = "#1a0f24", CREME = "#f6e3b4", ROOD = "#c4202f", WIJN = "#7a1024", PAARS = "#4c2f8f", NACHT = "#21123f", BLAUW = "#1f63b5", ROZE = "#f3a6bf", WIT = "#fff8ea", STAAL = "#8f93a8";
type P = readonly (readonly [number, number])[];
const vlak = (ctx: Ctx, p: P, kleur: string, lijn?: string, dik = 3) => { poly(ctx, p); vul(ctx, kleur, lijn, dik); };
const lijn = (ctx: Ctx, p: P, kleur: string, dik: number) => { ctx.lineCap = ctx.lineJoin = "round"; ctx.strokeStyle = kleur; ctx.lineWidth = dik; poly(ctx, p, false); ctx.stroke(); };

/** Hart, schoppen, ruiten of klaver, ongeveer 2 hoog rond 0,0. */
function teken(ctx: Ctx, s: number, soort: number, kleur: string) {
  ctx.save(); ctx.scale(s, s); ctx.fillStyle = kleur; ctx.beginPath();
  if (soort === 0) { ctx.moveTo(0, 0.95); ctx.bezierCurveTo(-1.5, -0.1, -0.85, -1.2, 0, -0.42); ctx.bezierCurveTo(0.85, -1.2, 1.5, -0.1, 0, 0.95); ctx.fill(); }
  else if (soort === 1) { ctx.moveTo(0, -1); ctx.bezierCurveTo(1.55, 0.05, 0.85, 1.05, 0.08, 0.42); ctx.lineTo(0.36, 0.98); ctx.lineTo(-0.36, 0.98); ctx.lineTo(-0.08, 0.42); ctx.bezierCurveTo(-0.85, 1.05, -1.55, 0.05, 0, -1); ctx.fill(); }
  else { ctx.moveTo(0, -1); ctx.lineTo(0.72, 0); ctx.lineTo(0, 1); ctx.lineTo(-0.72, 0); ctx.fill(); }
  ctx.restore();
}
const glitter = (ctx: Ctx, x: number, y: number, r: number, kleur: string, n = 4, dal = 0.28) => { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r * dal : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = kleur; ctx.fill(); };
/** Hoge hoed op zijn kop, met een brede rode band. Opening op 0,0. */
function hoed(ctx: Ctx, b: number, h: number) {
  vlak(ctx, [[-b * 0.4, 0], [b * 0.4, 0], [b * 0.33, h], [-b * 0.33, h]], "#2a1a4a", INKT);
  vlak(ctx, [[-b * 0.386, h * 0.2], [b * 0.386, h * 0.2], [b * 0.352, h * 0.68], [-b * 0.352, h * 0.68]], ROOD);
  ei(ctx, 0, 0, b * 0.6, 9); vul(ctx, "#40296e", INKT, 3); ei(ctx, 0, 0.5, b * 0.42, 5.4); vul(ctx, "#0b0516");
}
/** Wit konijn dat over de rand kijkt: kop met twee oren naar achteren en twee pootjes. */
function konijn(ctx: Ctx) {
  for (const [a, h] of [[-0.95, 27], [-0.42, 30]] as const) { ctx.save(); ctx.translate(-4, -8); ctx.rotate(a); ei(ctx, 0, -h * 0.6, 6.4, h * 0.66); vul(ctx, WIT, INKT, 2.4); ei(ctx, 0, -h * 0.62, 2.7, h * 0.42); vul(ctx, ROZE); ctx.restore(); }
  ei(ctx, 0, 0, 15, 13.5); vul(ctx, WIT, INKT, 2.4); ei(ctx, 9, 5, 8.6, 7); vul(ctx, WIT);
  disc(ctx, 4.5, -2.5, 2.6, INKT); disc(ctx, 5.3, -3.4, 0.9, WIT); ei(ctx, 15.4, 3, 2.6, 2); vul(ctx, "#e0708e");
}
/** Hangslot rond een lampje. */
function hangslot(ctx: Ctx, x: number, y: number) {
  ctx.strokeStyle = INKT; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(x, y - 13, 9, Math.PI, 0); ctx.stroke(); ctx.strokeStyle = STAAL; ctx.lineWidth = 4.5; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(x - 17, y - 15, 34, 31, 5); vul(ctx, "#3b3f55", INKT, 3);
}
/** Kluisdeur, het lampje is de draaiknop. */
function kluis(ctx: Ctx, x: number, y: number) {
  ctx.beginPath(); ctx.roundRect(x - 18, y - 18, 36, 36, 4); vul(ctx, "#23253a", INKT, 3); ctx.beginPath(); ctx.roundRect(x - 14.5, y - 14.5, 29, 29, 3); ctx.strokeStyle = STAAL; ctx.lineWidth = 1.6; ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; lijn(ctx, [[x + 10.6 * Math.cos(a), y + 10.6 * Math.sin(a)], [x + 13 * Math.cos(a), y + 13 * Math.sin(a)]], STAAL, 1.4); }
}
/** Toneelgordijn met plooien tussen x0 en x1, opgenomen met een gouden koord. */
function gordijn(ctx: Ctx, s: 1 | -1) {
  ctx.save(); if (s < 0) { ctx.translate(608, 0); ctx.scale(-1, 1); }
  ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(228, -10); ctx.quadraticCurveTo(190, 110, 74, 214); ctx.quadraticCurveTo(86, 268, 62, 330); ctx.lineTo(-10, 330); ctx.closePath(); vul(ctx, ROOD, INKT, 4); ctx.save(); ctx.clip();
  for (const [x, d] of [[186, 26], [128, 22], [80, 18], [36, 15]]) { ctx.beginPath(); ctx.moveTo(x, -10); ctx.quadraticCurveTo(x * 0.86, 110, 20 + x * 0.24, 214); ctx.quadraticCurveTo(18 + x * 0.3, 268, 6 + x * 0.26, 334); ctx.lineWidth = d; ctx.lineCap = "butt"; ctx.strokeStyle = alpha(WIJN, 0.72); ctx.stroke(); }
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(8, 206); ctx.quadraticCurveTo(48, 226, 78, 208); ctx.lineCap = "round"; ctx.strokeStyle = INKT; ctx.lineWidth = 12; ctx.stroke(); ctx.strokeStyle = GOUD; ctx.lineWidth = 7; ctx.stroke();
  ctx.restore();
}

export const kunst = maakKunst({
  naam: "THEATRE OF MAGIC",
  palet: { veld: ["#1c0f33", "#a81d30", "#8e1628"], rand: "#1a0f2c", streep: [GOUD, ROOD], een: "#e8542a", twee: "#ffb347", licht: WIT, inkt: INKT, flipper: "#fffaf0", band: "#d9202f", bumper: ["#ffcf3a", "#d98a18"], doel: "#fff3d0", helling: "230,215,225" },
  veld(ctx) {
    // Achter op het toneel: donker, met rode gordijnen aan twee kanten
    const boven = ctx.createLinearGradient(0, 0, 0, 470); boven.addColorStop(0, "#150b28"); boven.addColorStop(0.7, "#2f1a58"); boven.addColorStop(1, "#2a1238"); ctx.fillStyle = boven; ctx.fillRect(0, 0, 600, 470);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 600, 420); ctx.clip(); const licht = ctx.createRadialGradient(290, 250, 20, 290, 250, 260); licht.addColorStop(0, alpha("#8d62e8", 0.55)); licht.addColorStop(1, alpha("#8d62e8", 0)); ctx.fillStyle = licht; ctx.fillRect(0, 0, 600, 420); ctx.restore();
    gordijn(ctx, 1); gordijn(ctx, -1);
    // Twee maskers onder de baantjes bovenin
    for (const [x, blij] of [[348, 1], [400, 0]] as const) op(ctx, x, 186, 1, blij ? -0.08 : 0.08, () => {
      ctx.beginPath(); ctx.moveTo(-14, -14); ctx.quadraticCurveTo(0, -10, 14, -14); ctx.quadraticCurveTo(17, 8, 0, 17); ctx.quadraticCurveTo(-17, 8, -14, -14); vul(ctx, blij ? "#ffd23e" : "#c9b8ff", INKT, 2.6);
      for (const s of [-1, 1]) { ei(ctx, s * 6, -3, 3.4, 2.4, blij ? s * 0.3 : -s * 0.4); vul(ctx, INKT); }
      ctx.beginPath(); if (blij) ctx.arc(0, 3, 6.4, 0.2, Math.PI - 0.2); else ctx.arc(0, 12.5, 6.4, Math.PI + 0.3, -0.3); ctx.strokeStyle = INKT; ctx.lineWidth = 2.6; ctx.lineCap = "round"; ctx.stroke();
    });

    // De rode toneelvloer, met donkere zijkanten
    const vloer = ctx.createLinearGradient(0, 430, 0, 1100); vloer.addColorStop(0, "#8d1730"); vloer.addColorStop(0.25, "#b81f33"); vloer.addColorStop(0.62, "#a81a2e"); vloer.addColorStop(1, "#6d0f22"); ctx.fillStyle = vloer; ctx.fillRect(0, 432, 600, 680);
    for (let i = -9; i <= 9; i++) if (i % 2) { const a = 284 + i * 40, b = 284 + i * 66; vlak(ctx, [[a, 432], [a + 40, 432], [b + 66, 1100], [b, 1100]], alpha("#5a0d20", 0.32)); }

    // Zijwanden: goud op zwart, en onderin roze behang met blauwe sterren
    const links: P = [[22, 296], [40, 370], [40, 560], [86, 636], [89, 708], [22, 734]], rechts: P = [[546, 346], [534, 440], [526, 520], [502, 640], [502, 702], [546, 734]];
    for (const [p, y, x0, x1] of [[links, 578, 22, 104], [rechts, 560, 498, 548]] as const) {
      ctx.save(); poly(ctx, p); ctx.clip(); ctx.fillStyle = INKT; ctx.fillRect(0, 280, 600, 470); ctx.fillStyle = ROZE; ctx.fillRect(0, y, 600, 200); ctx.fillStyle = GOUD; ctx.fillRect(0, y - 4, 600, 5);
      for (let j = 0; j < 8; j++) for (let x = x0 + (j % 2 ? 6 : 16); x < x1; x += 20) glitter(ctx, x, y + 18 + j * 21, 7, BLAUW, 4, 0.34);
      ctx.restore(); poly(ctx, p); ctx.strokeStyle = GOUD; ctx.lineWidth = 3; ctx.stroke();
    }

    // Loper van de middelste helling
    vlak(ctx, [[292, 462], [344, 462], [330, 604], [282, 604]], "#d9a531", INKT, 3); vlak(ctx, [[299, 462], [337, 462], [324, 598], [289, 598]], "#d5283a");
    for (let i = 0; i < 6; i++) { const y = 472 + i * 23, d = (y - 462) / 142; lijn(ctx, [[299 - 10 * d, y], [337 - 13 * d, y]], WIJN, 2.6); }
    // De ketting van de kist, met een schakel om elk lampje
    for (const [k, d] of [[INKT, 11], [GOUD, 5.5]] as const) for (const [x, y, h] of [[238, 508, 17], [239, 541, 14], [241, 571, 14], [244, 602, 14]]) { ctx.strokeStyle = k; ctx.lineWidth = d; ctx.beginPath(); ctx.roundRect(x - 17, y - h, 34, h * 2, 9); ctx.stroke(); }
    for (const [x, y, h] of [[238, 508, 17], [239, 541, 14], [241, 571, 14], [244, 602, 14]]) { ctx.beginPath(); ctx.roundRect(x - 14, y - h + 3, 28, h * 2 - 6, 7); ctx.fillStyle = "#3a1026"; ctx.fill(); }
    // Kluizen en sloten bij de lus
    kluis(ctx, 168, 450); kluis(ctx, 384, 460); hangslot(ctx, 184, 530); hangslot(ctx, 377, 536);
    // Zaagblad bij de vaste bal
    op(ctx, 145, 537, 1, 0, () => { ctx.beginPath(); for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; ctx.lineTo(23 * Math.cos(a), 23 * Math.sin(a)); ctx.lineTo(17.500 * Math.cos(a + 0.26), 17.500 * Math.sin(a + 0.26)); } ctx.closePath(); vul(ctx, "#d5d8e2", INKT, 2.6); disc(ctx, 0, 0, 13.5, "#55586e"); });
    // Het luik in de vloer
    op(ctx, 437, 550, 1, 0.15, () => { ctx.beginPath(); ctx.roundRect(-30, -28, 60, 56, 5); vul(ctx, PAARS, INKT, 4); ctx.beginPath(); ctx.roundRect(-24, -22, 48, 44, 3); vul(ctx, "#8a5524", INKT, 2.4); for (const h of [-11, 0, 11]) lijn(ctx, [[-22, h], [22, h]], alpha(INKT, 0.55), 1.6); for (const s of [-1, 1]) for (const t of [-1, 1]) disc(ctx, s * 19.5, t * 17.5, 2, GOUD); });

    // Rookwolk met de hoed, en MAGIC als vijf glazen bollen
    const wolk = (d: number, kleur: string) => { ctx.fillStyle = kleur; for (const [x, y, q] of [[196, 706, 28], [222, 676, 34], [262, 650, 36], [306, 650, 36], [344, 676, 32], [284, 690, 62], [240, 704, 40], [332, 706, 34], [170, 722, 18]]) disc(ctx, x, y, q + d, kleur); };
    wolk(4, INKT); wolk(0, "#a79fc9"); ctx.save(); ctx.beginPath(); ctx.arc(284, 702, 76, 0, 7); ctx.clip(); ctx.fillStyle = "#c9c3e2"; ctx.fillRect(200, 600, 170, 170); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(284, 702, 76, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.clip(); stralen(ctx, 284, 702, 90, 14, alpha("#fff6da", 0.75), 0.1); ctx.restore();
    op(ctx, 284, 679, 1, 0, () => hoed(ctx, 74, 34));
    for (const [x, y, r] of [[262, 668, 4], [307, 667, 4]]) glitter(ctx, x, y, r, "#fff6da");
    for (const [x, y] of [[230, 688], [245, 655], [284, 644], [323, 655], [338, 688]]) { disc(ctx, x, y, 17.5, INKT); disc(ctx, x, y, 15.500, "#cfe6ff"); }

    // Paars lint met THEATRE
    const lint = (y: number, x: number) => y + ((x - 284) / 110) ** 2 * 12, rand = (y: number, om = false) => { const p: [number, number][] = Array.from({ length: 21 }, (_, i) => { const x = 148 + i * 13.6; return [x, lint(y, x)]; }); return om ? p.reverse() : p; };
    for (const s of [1, -1]) { ctx.save(); ctx.translate(284, 0); ctx.scale(s, 1); vlak(ctx, [[-120, 736], [-162, 752], [-148, 768], [-158, 786], [-112, 768]], "#33206a", INKT, 3); ctx.restore(); }
    vlak(ctx, [...rand(713), ...rand(750, true)], PAARS, INKT, 4); lijn(ctx, rand(717.5), GOUD, 2); lijn(ctx, rand(745.500), GOUD, 2);

    // Het boek met de acht illusies, met twee konijnen erachter
    for (const s of [1, -1]) op(ctx, 284 - s * 86, 777, s, 0, () => konijn(ctx));
    for (const s of [1, -1]) { ctx.save(); ctx.translate(284, 0); ctx.scale(s, 1);
      ctx.beginPath(); ctx.moveTo(0, 790); ctx.lineTo(98, 783); ctx.lineTo(102, 934); ctx.lineTo(0, 940); ctx.closePath(); vul(ctx, "#6b3a16", INKT, 4);
      ctx.beginPath(); ctx.moveTo(0, 791); ctx.quadraticCurveTo(40, 780, 93, 787); ctx.lineTo(96, 927); ctx.quadraticCurveTo(44, 922, 0, 933); ctx.closePath(); vul(ctx, CREME, "#8a5a1a", 1.6);
      const vouw = ctx.createLinearGradient(0, 0, 26, 0); vouw.addColorStop(0, alpha("#8a5a1a", 0.6)); vouw.addColorStop(1, alpha("#8a5a1a", 0)); ctx.fillStyle = vouw; ctx.fillRect(0, 792, 26, 138);
      vlak(ctx, [[104, 780], [82, 781], [105, 806]], GOUD, INKT, 2.4); vlak(ctx, [[106, 936], [84, 937], [105, 912]], GOUD, INKT, 2.4); ctx.restore(); }
    // GRAND FINALE straalt, en de vier stenen eronder
    ctx.save(); ctx.translate(284, 766); ctx.scale(1, 0.46); stralen(ctx, 0, 0, 50, 13, "#ffb347"); ctx.restore();
    ctx.beginPath(); ctx.moveTo(214, 944); ctx.quadraticCurveTo(284, 962, 354, 944); ctx.quadraticCurveTo(346, 982, 284, 990); ctx.quadraticCurveTo(222, 982, 214, 944); vul(ctx, "#2b1d6b", INKT, 4); ctx.strokeStyle = "#8f7be0"; ctx.lineWidth = 1.6; ctx.stroke();
    glitter(ctx, 284, 1012, 30, "#9fd4ff", 11, 0.66); glitter(ctx, 284, 1012, 25, WIT, 11, 0.7);

    // Links de sterrenhemel van HOCUS POCUS, rechts de klok
    vlak(ctx, [[104, 640], [124, 636], [186, 748], [166, 770], [128, 770], [112, 730]], BLAUW, INKT, 3); for (const [x, y, r] of [[122, 722, 4], [138, 754, 4]]) glitter(ctx, x, y, r, WIT); naam(ctx, "HOCUS POCUS", 143, 711, 10, WIT, INKT, 1.06);
    schild(ctx, 434, 716, 21, WIT, GOUD, 3.5); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; lijn(ctx, [[434 + 16.5 * Math.cos(a), 716 + 16.5 * Math.sin(a)], [434 + 19.500 * Math.cos(a), 716 + 19.500 * Math.sin(a)]], INKT, i % 3 ? 1.4 : 2.6); }
    // Bordje van de kelder: het luik, de letter van MAGIC en de ring
    op(ctx, 387, 689, 1, 0, () => { ctx.beginPath(); ctx.roundRect(-31, -42, 62, 84, 6); vul(ctx, NACHT, GOUD, 3); });
    // Nooduitgang boven de buitenbanen
    for (const x of [41, 527]) { ctx.beginPath(); ctx.moveTo(x - 13, 900); ctx.lineTo(x - 13, 856); ctx.arc(x, 856, 13, Math.PI, 0); ctx.lineTo(x + 13, 900); ctx.closePath(); vul(ctx, INKT, GOUD, 2.4); naam(ctx, "EXIT", x, 874, 10.5, "#ff4a3a", INKT); }
  },
  platen(ctx) { for (const s of [1, -1]) op(ctx, 284 - s * 163, 829, s * 0.78, 0, () => konijn(ctx)); },
  dop(ctx, r, _aan, nr) { ctx.strokeStyle = WIT; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r - 9, 0, 7); ctx.stroke(); teken(ctx, r * 0.42, [0, 1, 2][nr - 1], nr === 2 ? INKT : ROOD); },
  stijl: { paal: "glas:#ffc23a", bumper: "glas:#ffb52e", zijkant: "plastic:#1a0f2c", hoog: 1.2, gloed: "#ffb347", warm: "#ffcf98" },
});
