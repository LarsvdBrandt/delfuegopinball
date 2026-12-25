import { alpha, type Ctx, disc, maakKunst, naam, op, poly, stralen, vul } from "../kunst";
import { BAL, HART, STEDEN, STERREN } from "./tafel";

const PAARS = "#4d3b91", DONKER = "#33276a", ZEE = "#1f9a8c", ZEE2 = "#157568", GEEL = "#ffd21f", ROOD = "#e5402c", LUCHT = "#58c3e6", WIT = "#f8fbff", INKT = "#120c26", GRAS = "#a9c83a", LILA = "#b48be0";

const lijn = (ctx: Ctx, kleur: string, dik: number) => { ctx.strokeStyle = kleur; ctx.lineWidth = dik; ctx.lineCap = ctx.lineJoin = "round"; ctx.stroke(); };
const ster = (ctx: Ctx, x: number, y: number, r: number, k = 0.44, n = 5, draai = 0) => poly(ctx, Array.from({ length: n * 2 }, (_, i) => { const a = (i / n) * Math.PI - Math.PI / 2 + draai, s = i % 2 ? r * k : r; return [x + Math.cos(a) * s, y + Math.sin(a) * s] as const; }));
/** Voetbal van voren: een vijfhoek in het midden en vijf halve langs de rand. */
export function voetbal(ctx: Ctx, x: number, y: number, r: number, vlak = WIT, stuk = "#241c3d", dik = r * 0.05) {
  ctx.save(); disc(ctx, x, y, r, vlak); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  const p = (a: number, s: number) => [x + Math.cos(a) * r * s, y + Math.sin(a) * r * s] as const, a0 = -Math.PI / 2, st = (Math.PI * 2) / 5;
  ctx.strokeStyle = stuk; ctx.lineWidth = dik; ctx.lineCap = ctx.lineJoin = "round";
  for (let i = 0; i < 5; i++) {
    const a = a0 + i * st;
    ctx.beginPath(); ctx.moveTo(...p(a, 0.36)); ctx.lineTo(...p(a, 0.7)); ctx.moveTo(...p(a, 0.7)); ctx.lineTo(...p(a + st / 2, 0.86)); ctx.lineTo(...p(a + st, 0.7)); ctx.stroke();
    poly(ctx, [p(a, 0.7), p(a + 0.3, 0.88), p(a + 0.26, 1.1), p(a - 0.26, 1.1), p(a - 0.3, 0.88)]); ctx.fillStyle = stuk; ctx.fill();
  }
  poly(ctx, Array.from({ length: 5 }, (_, i) => p(a0 + i * st, 0.36))); ctx.fillStyle = stuk; ctx.fill();
  ctx.restore();
}
/** Gekleurd vlak met een gele rand, zoals de banen op het veld. */
const strook = (ctx: Ctx, p: readonly (readonly [number, number])[], kleur: string, rand = GEEL, dik = 5) => { poly(ctx, p); vul(ctx, kleur, INKT, dik + 4); poly(ctx, p); lijn(ctx, rand, dik); ctx.fillStyle = kleur; ctx.fill(); };
const bliksem = (ctx: Ctx, x: number, y: number, tx: number, ty: number) => { const l = Math.hypot(tx - x, ty - y); op(ctx, x, y, 1, Math.atan2(ty - y, tx - x), () => { poly(ctx, [[0, -5], [l * 0.42, -9], [l * 0.36, -1], [l * 0.72, -5], [l * 0.66, 1], [l, 0], [l * 0.55, 9], [l * 0.6, 3], [l * 0.24, 8], [l * 0.3, 1], [0, 5]]); vul(ctx, WIT, INKT, 3); }); };
const plaatje = (ctx: Ctx, t: string, x: number, y: number, b: number, h = 11, kleur = GEEL) => { ctx.beginPath(); ctx.roundRect(x - b / 2, y - h / 2, b, h, h / 2); vul(ctx, kleur, INKT, 2.5); naam(ctx, t, x, y + 0.4, h * 0.82, INKT, alpha(kleur, 0)); };

const VLAG: readonly (readonly [boolean, string, string, string])[] = [[true, "#1f7a4a", WIT, ROOD], [false, "#1c1c1c", ROOD, GEEL], [true, "#2a4fa8", WIT, ROOD], [false, ROOD, WIT, "#2a4fa8"], [true, "#1f7a4a", GEEL, ROOD], [false, WIT, "#1f7a4a", ROOD], [true, "#1c1c1c", GEEL, ROOD], [false, ROOD, GEEL, ROOD], [true, "#1f7a4a", WIT, "#ff8a1f"], [false, LUCHT, WIT, LUCHT], [true, ROOD, WIT, ROOD], [false, GEEL, "#2a4fa8", ROOD]];

export const kunst = maakKunst({
  naam: "WORLD CUP SOCCER",
  palet: { veld: [ZEE, PAARS, "#2f7fb0"], rand: ZEE2, streep: [LILA, DONKER], een: ZEE, twee: GEEL, licht: WIT, inkt: INKT, flipper: "#f4f6fb", band: "#e5281f", bumper: ["#2fd0c4", "#0f8f94"], doel: GEEL, helling: "225,240,250" },
  icons: {
    "kr-kracht": "M4 9v6M7 7v10M7 12h10M17 7v10M20 9v6", "kr-snel": "M13.500 3 6 13.500h5.500L10.500 21 18 10.500h-5.500Z", "kr-lucht": "M12 20C5 15.500 3.500 11.500 4.500 8.500 5.700 5 10 4.700 12 8c2-3.300 6.300-3 7.500.5 1 3-.5 7-7.500 11.500Z",
    "kr-geest": "M12 3.500l2.500 5.700 6 .6-4.500 4.100 1.300 6.100L12 16.900 6.700 20 8 13.900 3.500 9.800l6-.6Z", "kr-talent": "M12 4a8 8 0 1 0 .1 0M12 8.500a3.500 3.500 0 1 0 .1 0",
    "lock-rl": "M7 11h10v8.500H7ZM9 11V8a3 3 0 0 1 6 0v3", "lock-rr": "M7 11h10v8.500H7ZM9 11V8a3 3 0 0 1 6 0v3",
    ...Object.fromEntries([1, 2, 3, 4, 5].map((i) => [`keeper${i}`, "M7.500 20v-4.500L4.500 11.500c-.8-1.200.8-2.200 1.700-1.200L8 12V6c0-1.300 1.800-1.300 1.800 0V4.500c0-1.300 1.900-1.300 1.900 0V6c0-1.300 1.900-1.300 1.900 0v1.500c0-1.200 1.900-1.200 1.900 0V15l-1 5Z"])),
  },
  veld(ctx) {
    // Boven: het grasveld met zijn banen, en links de lila strook langs de lus
    ctx.fillStyle = ZEE; ctx.fillRect(0, 0, 600, 460);
    ctx.fillStyle = alpha("#0c5b50", 0.4); for (let i = 0; i < 6; i++) { poly(ctx, [[150 + i * 76, 0], [188 + i * 76, 0], [150 + i * 60, 470], [118 + i * 60, 470]]); ctx.fill(); }
    // Paars middenveld met een schuine rand
    ctx.fillStyle = PAARS; poly(ctx, [[0, 470], [212, 452], [250, 340], [330, 330], [346, 452], [430, 480], [600, 520], [600, 1100], [0, 1100]]); ctx.fill();
    // Snelle strepen om de grote bal
    ctx.save(); ctx.beginPath(); ctx.arc(BAL.x, BAL.y, 128, 0, 7); ctx.clip(); disc(ctx, BAL.x, BAL.y, 128, "#8fd9ee");
    for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; ctx.beginPath(); ctx.arc(BAL.x + Math.cos(a) * 66, BAL.y + Math.sin(a) * 66, 66, a + 0.1, a + 1.9); lijn(ctx, i % 2 ? WIT : "#4aa9cc", i % 2 ? 6 : 4); }
    ctx.restore();
    // Strafschopgebied voor het doel
    ctx.save(); ctx.translate(242, 189); ctx.rotate(-0.197); ctx.strokeStyle = WIT; ctx.lineWidth = 4; ctx.strokeRect(-49, 0, 98, 68); ctx.beginPath(); ctx.arc(0, 68, 24, 0, Math.PI); ctx.stroke(); ctx.restore();
    ster(ctx, 247, 230, 40, 0.68, 14); vul(ctx, ROOD, INKT, 4);
    // Linker lus: lila met een gele rand
    strook(ctx, [[46, 180], [112, 160], [118, 292], [142, 400], [176, 560], [150, 574], [96, 480], [46, 380]], LILA);
    ctx.fillStyle = alpha(WIT, 0.35); poly(ctx, [[66, 180], [84, 176], [90, 300], [116, 420], [146, 540], [134, 520], [92, 420], [68, 320]]); ctx.fill();
    // Rode banen naar de twee hellingen
    strook(ctx, [[162, 474], [221, 466], [226, 560], [246, 596], [214, 588], [192, 570]], ROOD); strook(ctx, [[414, 540], [464, 562], [420, 664], [366, 722], [386, 640]], ROOD);
    // Wereldbol onderin
    ctx.save(); ctx.beginPath(); ctx.arc(286, 1052, 262, 0, 7); vul(ctx, "#2b8fc4", INKT, 6); ctx.clip();
    ctx.fillStyle = GRAS; for (const p of [[[60, 900], [150, 826], [196, 838], [204, 872], [176, 900], [186, 940], [140, 960], [90, 990]], [[316, 862], [352, 826], [420, 850], [470, 900], [440, 936], [396, 922], [372, 944], [330, 912]], [[330, 962], [372, 958], [380, 1010], [340, 1050], [318, 1000]]] as const) { ctx.beginPath(); p.forEach(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; ctx[i ? "quadraticCurveTo" : "moveTo"](...((i ? [x, y, (x + a) / 2, (y + b) / 2] : [(x + a) / 2, (y + b) / 2]) as [number, number, number, number])); }); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    // Zuil met stadionstrepen onder de voetbal
    for (const [i, x] of [250, 262, 310, 322].entries()) { ctx.beginPath(); ctx.moveTo(x, 700); ctx.lineTo(x, i % 3 ? 862 : 846); lijn(ctx, INKT, 10); ctx.beginPath(); ctx.moveTo(x, 700); ctx.lineTo(x, i % 3 ? 862 : 846); lijn(ctx, WIT, 5); }
    ctx.beginPath(); ctx.roundRect(254, 724, 64, 124, 8); vul(ctx, INKT);
    // Bliksem van de voetbal naar de Ultra-rij
    bliksem(ctx, 330, 690, 374, 716); bliksem(ctx, 324, 710, 366, 742); bliksem(ctx, 316, 720, 352, 770); bliksem(ctx, 306, 728, 338, 794);
    for (const [t, x, y] of [["SPINNER", 422, 718], ["JETS", 404, 747], ["RAMPS", 393, 777], ["GOALIE", 382, 804]] as const) plaatje(ctx, t, x, y, 48, 13);
    // De voetbal in het hart, met plek voor de vijf lampjes
    disc(ctx, HART.x, HART.y, HART.r + 6, INKT); voetbal(ctx, HART.x, HART.y, HART.r + 2, "#e8f3f2", ZEE, 3.5); disc(ctx, HART.x, HART.y, 17, ZEE2); naam(ctx, "LOCK", HART.x, HART.y, 11, WIT, INKT);
    // Kaartjes voor de reis
    op(ctx, 280, 599, 1, 0, () => { ctx.beginPath(); ctx.roundRect(-38, -14, 76, 28, 5); vul(ctx, "#fff3cf", INKT, 4); ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 12); lijn(ctx, "#a08a5a", 1.6); ctx.setLineDash([]); });
    // Sterren, met een gele ster eronder
    for (const [x, y] of STERREN) { ster(ctx, x, y, 33); vul(ctx, GEEL, INKT, 4); }
    // Cirkels van de magneet
    stralen(ctx, 246, 928, 52, 14, GEEL, 0.1); for (const [r, c] of [[38, INKT], [35, PAARS], [27, GEEL], [21, PAARS], [13, GEEL]] as const) disc(ctx, 246, 928, r, c);
    // Steden
    ctx.beginPath(); ctx.moveTo(172, 590); for (const [, , x, y] of [...STEDEN].reverse()) ctx.lineTo(x, y); lijn(ctx, INKT, 13); lijn(ctx, GEEL, 6);
    ster(ctx, 172, 590, 29, 0.72, 12); vul(ctx, GEEL, INKT, 4);
    for (const [, stad, x, y] of STEDEN.slice(0, 8)) { disc(ctx, x, y, 17, INKT); disc(ctx, x, y, 15, ROOD); const b = 14 + stad.length * 4.900; plaatje(ctx, stad, x + (stad === "DETROIT" ? -10 : -3 - b / 2), y + (stad === "CHICAGO" ? 13 : 19), b, 10); }
    // Tv-toestel
    op(ctx, 374, 518, 1, 0.5, () => { ctx.beginPath(); ctx.roundRect(-25, -26, 50, 46, 6); vul(ctx, "#2b2440", INKT, 5); ctx.beginPath(); ctx.roundRect(-19, -20, 38, 34, 4); vul(ctx, "#0f3f58"); ctx.beginPath(); ctx.moveTo(-10, -27); ctx.lineTo(-18, -38); ctx.moveTo(10, -27); ctx.lineTo(18, -38); lijn(ctx, INKT, 3); });
    // Korte namen bij de schoten
    naam(ctx, "FREE KICK", 311, 449, 10, WIT, INKT); naam(ctx, "TRAVEL", 121, 384, 14, GEEL, INKT, 1.32); naam(ctx, "TV", 356, 548, 12, WIT, INKT, 0.5); naam(ctx, "ASSIST", 229, 317, 8.500, WIT, INKT);
    for (const [x, y] of [[133, 630], [461, 611]]) { disc(ctx, x, y, 22, INKT); disc(ctx, x, y, 20, GEEL); }
  },
  platen(ctx) {
    // Vlaggen langs de boog
    const n = 17;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (1.13 + (0.72 * i) / n), b = Math.PI * (1.13 + (0.72 * (i + 0.9)) / n), [staand, ...k] = VLAG[i % VLAG.length], p = (h: number, d: number) => [304 + Math.cos(h) * (282 + d), 250 + Math.sin(h) * (225 + d)] as const;
      poly(ctx, [p(a - 0.012, 1), p(b + 0.012, 1), p(b + 0.012, 23), p(a - 0.012, 23)]); ctx.fillStyle = INKT; ctx.fill();
      k.forEach((c, j) => { ctx.fillStyle = c; poly(ctx, staand ? [p(a + ((b - a) * j) / 3, 4), p(a + ((b - a) * (j + 1)) / 3, 4), p(a + ((b - a) * (j + 1)) / 3, 20), p(a + ((b - a) * j) / 3, 20)] : [p(a, 20 - (16 * (j + 1)) / 3), p(b, 20 - (16 * (j + 1)) / 3), p(b, 20 - (16 * j) / 3), p(a, 20 - (16 * j) / 3)]); ctx.fill(); });
    }
  },
  dop(ctx, r) { voetbal(ctx, 0, 0, r * 0.56, "#e9fbfa", "#0f6f74", 1.6); },
  stijl: { paal: "glas:#ffd21f", bumper: "glas:#2fd0c4", zijkant: "plastic:#0f5e55", hoog: 1.25, gloed: "#8ffcf0", gi: [[250, 214, 0.5, 60], [330, 300, 0.4, 60], [430, 330, 0.5, 60]] },
});
