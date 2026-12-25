import { alpha, type Ctx, disc, maakKunst, naam, op, poly, ruis, vul } from "../kunst";

const INKT = "#060818", PAARS = "#8a5cf0", WIT = "#f4f2ff", GEEL = "#ffd21e", ROOD = "#ff3f4c", ORANJE = "#ff8a1e", STEEN = "#e9e6f2", ROZE = "#f0337a";

/** Spiraal die naar buiten breder wordt, zoals een hypnosewiel. */
export function spiraal(ctx: Ctx, x: number, y: number, r0: number, r: number, slagen: number, kleur: string | CanvasGradient, draai = 0) {
  const n = 40 * slagen, rand = (i: number, extra: number) => { const t = i / n, a = t * slagen * Math.PI * 2 + draai + extra, q = r0 + (r - r0) * t ** 1.25; return [x + Math.cos(a) * q, y + Math.sin(a) * q] as const; };
  ctx.beginPath();
  for (let i = 0; i <= n; i++) ctx.lineTo(...rand(i, 0));
  for (let i = n; i >= 0; i--) ctx.lineTo(...rand(i, 2.7));
  ctx.closePath(); ctx.fillStyle = kleur; ctx.fill();
}
const twinkel = (ctx: Ctx, x: number, y: number, r: number, kleur: string) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r * 0.26 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = kleur; ctx.fill(); };
export function sterren(ctx: Ctx, x0: number, y0: number, b: number, h: number, n: number, nr = 0) {
  for (let i = 0; i < n; i++) { const x = x0 + ruis(i * 3 + nr) * b, y = y0 + ruis(i * 3 + 1 + nr) * h, q = ruis(i * 3 + 2 + nr); if (q > 0.88) twinkel(ctx, x, y, 5, alpha(WIT, 0.85)); else disc(ctx, x, y, 0.7 + q, alpha(WIT, 0.3 + q * 0.5)); }
}
const gloed = (ctx: Ctx, x: number, y: number, r: number, stops: readonly (readonly [number, string])[], plat = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(1, plat); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); stops.forEach(([o, k]) => g.addColorStop(o, k)); ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore(); };

/** Sterren die langs schieten: dunne witte strepen vanuit de deur, naar buiten dikker. */
function warp(ctx: Ctx) {
  const X = 284, Y = 905;
  for (let i = 0; i < 96; i++) {
    const a = Math.PI * (1.02 + (0.96 * (i + ruis(i) * 0.8)) / 96), van = 118 + ruis(i + 40) * 150, tot = van + 34 + ruis(i + 90) * 105, d = 0.6 + ruis(i + 7) * 1.1, c = Math.cos(a), s = Math.sin(a);
    poly(ctx, [[X + c * van, Y + s * van], [X + c * tot - s * d, Y + s * tot + c * d], [X + c * tot + s * d, Y + s * tot - c * d]]); ctx.fillStyle = alpha(WIT, 0.35 + ruis(i + 3) * 0.5); ctx.fill();
  }
}
/** Paars huisje met een punt en een lichtgeel raam, zoals een slapend stadje op een heuvel. */
function huis(ctx: Ctx, x: number, y: number, b: number, h: number, kleur: string) {
  poly(ctx, [[x - b / 2, y], [x - b / 2, y - h], [x, y - h - b * 0.5], [x + b / 2, y - h], [x + b / 2, y]]); vul(ctx, kleur, INKT, 1.8);
  ctx.fillStyle = GEEL; ctx.fillRect(x - b * 0.16, y - h * 0.72, b * 0.32, h * 0.42);
}
/** De deur midden op het veld: een licht kozijn met veertien ruiten, en binnenin de deur zelf. */
function deur(ctx: Ctx) {
  const vak = (x: number, y: number, b: number, h: number) => { ctx.beginPath(); ctx.rect(x - b / 2, y - h / 2, b, h); vul(ctx, "#141636", "#8c88a6", 2); };
  ctx.beginPath(); ctx.rect(207, 624, 144, 250); vul(ctx, STEEN, INKT, 3.5);
  ctx.strokeStyle = "#a9a5bf"; ctx.lineWidth = 1.6; ctx.strokeRect(211.5, 628.5, 135, 241);
  for (const x of [235, 278, 321]) for (const y of [645, 853]) vak(x, y, 37, 27.5);
  for (const x of [227, 329]) for (const y of [683, 726, 769, 812]) vak(x, y, 28, 37);
  ctx.beginPath(); ctx.rect(245, 664, 66, 170); vul(ctx, "#d9d5e8", "#8c88a6", 2.4);
  for (const x of [260.500, 296]) for (const y of [699, 799]) vak(x, y, 31, 56);
  // Slotplaat en sleutelgat
  ctx.beginPath(); ctx.roundRect(284, 735, 21, 28, 3); vul(ctx, "#e0b23a", "#7a5a12", 1.8); disc(ctx, 294.5, 745, 3.6, INKT); poly(ctx, [[293, 746], [296, 746], [297.500, 757], [291.500, 757]]); ctx.fillStyle = INKT; ctx.fill();
}
/** Een keienplein: ringen van stenen, donker genoeg om achter de bumpers te blijven. */
function keien(ctx: Ctx) {
  ctx.save(); poly(ctx, [[22, 500], [150, 545], [206, 596], [168, 660], [112, 748], [22, 760]]); ctx.clip();
  ctx.fillStyle = "#2a2740"; ctx.fillRect(22, 490, 200, 280);
  for (let r = 10; r < 230; r += 11) { const n = Math.max(6, Math.round((r * 6.28) / 15)); for (let i = 0; i < n; i++) { const a = ((i + (r % 2) / 2) / n) * Math.PI * 2, b = (Math.PI * 2) / n; ctx.beginPath(); ctx.arc(104, 620, r + 4.300, a + 0.06, a + b - 0.06); ctx.arc(104, 620, r - 4.300, a + b - 0.06, a + 0.06, true); ctx.closePath(); ctx.fillStyle = ["#6d6486", "#5c5475", "#7b7194"][Math.floor(ruis(i * 7 + r) * 3)]; ctx.fill(); } }
  ctx.restore();
}
const camera = (ctx: Ctx) => {
  for (const y of [-14, 8]) { ctx.beginPath(); ctx.roundRect(-15, y - 8, 7, 14, 2); vul(ctx, "#565a72", INKT, 2); }
  ctx.beginPath(); ctx.roundRect(-11, -20, 26, 42, 4); vul(ctx, "#c9ccdc", INKT, 2.6);
  ctx.beginPath(); ctx.rect(-7, -16, 18, 5); vul(ctx, "#565a72");
  for (const y of [-2, 12]) { disc(ctx, 3, y, 6.4, INKT); disc(ctx, 3, y, 4, "#4aa8ff"); disc(ctx, 1.6, y - 1.500, 1.3, WIT); }
};
const raket = (ctx: Ctx) => {
  for (const s of [-1, 1]) { poly(ctx, [[s * 7, 12], [s * 18, 30], [s * 6, 25]]); vul(ctx, ROOD, INKT, 2.4); }
  poly(ctx, [[-6, 27], [0, 44], [6, 27]]); vul(ctx, GEEL, ORANJE, 2.4);
  ctx.beginPath(); ctx.moveTo(0, -38); ctx.bezierCurveTo(13, -20, 13, 8, 7, 28); ctx.lineTo(-7, 28); ctx.bezierCurveTo(-13, 8, -13, -20, 0, -38); ctx.closePath(); vul(ctx, "#d6d9e6", INKT, 2.6);
  disc(ctx, 0, -8, 5.6, INKT); disc(ctx, 0, -8, 3.6, "#4aa8ff"); ctx.fillStyle = ROOD; ctx.beginPath(); ctx.moveTo(0, -36); ctx.quadraticCurveTo(6, -28, 8.200, -21); ctx.lineTo(-8.200, -21); ctx.quadraticCurveTo(-6, -28, 0, -36); ctx.fill();
};
/** Een opgestoken duim, voor de lifters. */
const duim = (ctx: Ctx) => {
  ctx.beginPath(); ctx.roundRect(-17, -1, 9, 18, 2); vul(ctx, "#4aa8ff", INKT, 2.4);
  ctx.beginPath(); ctx.moveTo(-8, 1); ctx.lineTo(-1, -14); ctx.quadraticCurveTo(5, -17, 5, -9); ctx.lineTo(3, -2); ctx.lineTo(14, -2); ctx.quadraticCurveTo(18, -1, 17, 4); ctx.lineTo(14, 14); ctx.quadraticCurveTo(13, 17, 9, 17); ctx.lineTo(-8, 16); ctx.closePath(); vul(ctx, "#f2d9c4", INKT, 2.4);
};
const bliksem = (ctx: Ctx, kleur: string, lijn = INKT) => { poly(ctx, [[5, -17], [-9, 3], [-1, 3], [-6, 17], [9, -4], [1, -4]]); vul(ctx, kleur, lijn, 2.4); };

export const kunst = maakKunst({
  naam: "TWILIGHT ZONE",
  palet: { veld: ["#070a26", "#1a3f9e", "#070920"], rand: "#0a0c22", streep: [WIT, "#3f63e0"], een: "#1c2f86", twee: GEEL, licht: WIT, inkt: INKT, flipper: "#ffd21e", band: "#14110d", bumper: [ROOD, "#b3202b"], doel: GEEL, helling: "205,220,240" },
  veld(ctx) {
    sterren(ctx, 22, 25, 560, 430, 90);
    // Een lichte horizon achter de deur, daaronder weer nacht
    gloed(ctx, 284, 610, 300, [[0, alpha("#9ccbff", 0.95)], [0.35, alpha("#4f8df0", 0.6)], [1, alpha("#2b56c4", 0)]], 0.42);
    const g = ctx.createLinearGradient(0, 612, 0, 700); g.addColorStop(0, "#22347e"); g.addColorStop(1, "#090c2a"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(22, 640); ctx.quadraticCurveTo(284, 596, 546, 640); ctx.lineTo(546, 1000); ctx.lineTo(22, 1000); ctx.fill();
    warp(ctx);
    // Onderin gloeit de hemel: roze, oranje, geel
    gloed(ctx, 284, 985, 205, [[0, "#ffe04a"], [0.3, "#ffb52a"], [0.55, alpha(ORANJE, 0.95)], [0.78, alpha(ROZE, 0.7)], [1, alpha(ROZE, 0)]], 0.74);
    // Heuvels met een slapend stadje, links en rechts
    for (const s of [1, -1]) {
      ctx.save(); ctx.translate(284, 0); ctx.scale(s, 1); ctx.translate(-284, 0);
      ctx.beginPath(); ctx.moveTo(60, 842); ctx.quadraticCurveTo(92, 850, 112, 874); ctx.quadraticCurveTo(152, 902, 200, 971); ctx.lineTo(186, 962); ctx.lineTo(60, 880); ctx.closePath(); const h = ctx.createLinearGradient(60, 870, 190, 970); h.addColorStop(0, "#ff7a1e"); h.addColorStop(1, "#ffb52a"); ctx.fillStyle = h; ctx.fill();
      for (const [x, y, b, k] of [[73, 874, 13, "#7a4fd8"], [91, 885, 15, "#c04fd0"], [110, 898, 13, "#5a3fc0"], [128, 909, 15, "#7a4fd8"], [147, 922, 13, "#c04fd0"]] as const) huis(ctx, x, y, b, 10, k);
      ctx.restore();
    }
    // De spiraal onder de flippers
    disc(ctx, 284, 1030, 68, INKT); disc(ctx, 284, 1030, 65, WIT);
    ctx.save(); ctx.beginPath(); ctx.arc(284, 1030, 65, 0, 7); ctx.clip(); spiraal(ctx, 284, 1030, 14, 108, 4, INKT); ctx.restore();
    disc(ctx, 284, 1030, 23, INKT);
    keien(ctx);
    deur(ctx);
    // De treden van de spiraalladder
    const T = [[201, 935], [232, 919], [266, 908], [302, 908], [336, 919], [367, 935]] as const;
    for (const [x, y] of T) { ctx.beginPath(); ctx.roundRect(x - 16, y - 16, 32, 32, 5); vul(ctx, "#17193c", INKT, 3); }
    naam(ctx, "SPIRAL AWARD", 284, 939, 12.500, INKT, alpha("#ffd86a", 0.9));
    op(ctx, 265, 520, 0.92, 0.06, () => camera(ctx));
    op(ctx, 227, 562, 0.86, -0.1, () => duim(ctx));
    op(ctx, 404, 726, 0.98, -0.95, () => raket(ctx));
    op(ctx, 434, 792, 1, 0, () => { ctx.beginPath(); ctx.roundRect(-20, -20, 40, 40, 5); vul(ctx, "#17193c", INKT, 3); });
  },
  platen(ctx) {
    // Op de driehoeken een gele bliksem, in de hoeken achterin een zwartwitte spiraal
    for (const s of [1, -1]) op(ctx, 284 - s * 161, 844, s * 0.62, -0.3, () => bliksem(ctx, GEEL));
  },
  dop(ctx, r, aan, nr) {
    const k = nr === 3 ? [GEEL, "#ffe98a"] : [ROOD, "#ff8f96"];
    disc(ctx, 0, 0, r - 2.500, aan ? k[1] : k[0]); disc(ctx, 0, 0, r * 0.62, aan ? WIT : k[1]); ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 0.58, 0, 7); ctx.clip(); spiraal(ctx, 0, 0, 0.5, r * 1.05, 2, k[0]); ctx.restore();
  },
  icons: {
    "paneel-1": "M3 20h18M5 20V9l4-3 4 3v11M13 20v-7h6v7M8 12h2M8 16h2",
    "paneel-2": "M12 5v14M5 12h14",
    "paneel-3": "M4 5h13v14H4zM4 14h13M8.3 5v9M12.7 5v9M17 11h3V6",
    "paneel-4": "M12 4a8 8 0 1 0 .01 0M12 7.5V12l3.2 2",
    "paneel-5": "M12 12c0-1.6 2.6-1.4 2.6.8 0 2.6-5 3-5-.9 0-4.4 7.8-4.6 7.8.9 0 6-11 6.2-11-.7C6.400 5 14 3 18 6",
    "paneel-6": "M13.500 3 6 13.500h5L10 21l8-11h-5.500z",
    "paneel-7": "M4 8l3-2v12M15.500 6c5 0 5 12 0 12s-5-12 0-12",
    "paneel-8": "M16 7.500C14.500 5 8.500 5.200 8.500 8.700c0 3.800 7.500 2.500 7.500 6.500 0 3.600-6.500 3.700-8.300.9M12 3.500v17",
    "paneel-9": "M4 8h4l1.500-2.500h5L16 8h4v11H4zM12 10.300a3 3 0 1 0 .01 0",
    "paneel-10": "M7 11l4-7c2 0 2 1.500 2 3l-.5 3H18v9H7zM4 11h3v8H4z",
    "paneel-11": "M12 5.500a7 7 0 1 0 .01 0M12 9v3.500l-2.600 1.600M5 6l2.500-2.500M19 6l-2.500-2.500",
    "paneel-12": "M12 4l2.400 5 5.600.700-4.100 3.800 1.100 5.500-5-2.700-5 2.700 1.100-5.500L4 9.700 9.600 9z",
    "paneel-13": "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3",
    "paneel-14": "M12 3.500a6 6 0 1 0 .01 0M8 14.500 6.500 20h11L16 14.500M12 17v.500",
    "trede-2": "M13.500 3 6 13.500h5L10 21l8-11h-5.500z", "trede-4": "M13.500 3 6 13.500h5L10 21l8-11h-5.500z", "trede-6": "M12 5v14M5 12h14",
    dubbel: "M12 3.500a8.500 8.500 0 1 0 .01 0M7.500 12h9", "uit-l": "M12 5v14M5 12h14", "uit-r": "M12 4l2.400 5 5.600.700-4.100 3.800 1.100 5.500-5-2.700-5 2.700 1.100-5.500L4 9.700 9.600 9z",
  },
  stijl: { paal: "glas:#4aa8ff", bumper: "glas:#ff3f4c", zijkant: "plastic:#0a0c22", rubber: "ZwartRubber", hoog: 1.2, gloed: "#ff6a5a", warm: "#dfe6ff" },
});
