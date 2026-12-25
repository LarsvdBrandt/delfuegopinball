// Alle maten van de kast op één plek. Beeld, tafel en tests gebruiken deze getallen.
// Eenheid: Visual Pinball (50 = één bal = 1 1/16 inch). x naar rechts, y naar de speler.

export const B = 952, H = 2162;
export const MIDDEN = 444;                 // hart van het speelveld zonder afschietbaan
export const BOOG = { x: 478, y: 475, r: 452, binnen: 380 };
export const spiegel = (p) => p.map(([x, y]) => [2 * MIDDEN - x, y]).reverse();

/** Punten op een cirkel, hoeken in graden (0 = rechts, met de klok mee omdat y omlaag loopt). */
export function boog(cx, cy, r, van, tot, stap = 5) {
  const n = Math.max(2, Math.ceil(Math.abs(tot - van) / stap));
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = ((van + ((tot - van) * i) / n) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}
const hoekOp = (x, r) => -(Math.acos((x - BOOG.x) / r) * 180) / Math.PI; // bovenkant van de boog

const langs = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- flippers ----------
export const FLIPPER = { y: 1800, links: MIDDEN - 152, rechts: MIDDEN + 152, rust: 120.5, op: 70 };

// ---------- vaste wanden (veelhoeken) ----------
export const BAAN = { links: 862, dik: 12, rechts: 930, x: 902 };
const punt = { x: 868, y: 446 };           // bovenkant van de scheiding

export const LINKSBOVEN = [...boog(BOOG.x, BOOG.y, BOOG.r, -180, -90, 4), [BOOG.x, 0], [0, 0], [0, BOOG.y]];
export const RECHTSBOVEN = [...boog(BOOG.x, BOOG.y, BOOG.r, -90, 0, 4), [B, BOOG.y], [B, 0], [BOOG.x, 0]];
export const SCHEIDING = [[862, 456], [865, 448], [868, 446], [871, 448], [874, 456], [874, H], [862, H]];

// ---------- hellingen: x, y, z ----------
const lijn = (a, b, n) => Array.from({ length: n }, (_, i) => a.map((v, k) => v + ((b[k] - v) * i) / n));
function pad(hoek, straal) {
  // Rondt de hoeken van een lijn met bogen af, met de hoogte gelijkmatig verdeeld.
  const uit = [hoek[0]];
  for (let i = 1; i < hoek.length - 1; i++) {
    const [a, b, c] = [hoek[i - 1], hoek[i], hoek[i + 1]];
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const r = Math.min(b[3] ?? straal, la * 0.49, lc * 0.49);
    const p = langs(b, a, r / la), q = langs(b, c, r / lc);
    const z = b[2];
    const zp = z + ((a[2] - z) * r) / la, zq = z + ((c[2] - z) * r) / lc;
    const n = 7;
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      uit.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1], u * u * zp + 2 * u * t * z + t * t * zq]);
    }
  }
  uit.push(hoek.at(-1).slice(0, 3));
  return uit;
}
const cirkel = (cx, cy, r, van, tot, z0, z1, stap = 12) => boog(cx, cy, r, van, tot, stap).map(([x, y], i, l) => [x, y, z0 + ((z1 - z0) * i) / (l.length - 1)]);

/** Slang: omhoog, links terug, over de Ladderwagen naar de linker inlane. */
export const SLANG = {
  breed: 100, eind: 62,
  helling: [[248, 866, 0], [243, 847, 3], [217, 740, 38], [186, 606, 88], ...cirkel(111, 520, 56, 0, -90, 112, 122)],
  terug: [...cirkel(111, 520, 56, -90, -180, 122, 120), ...pad([[55, 520, 120], [57, 900, 104], [62, 1180, 88], [116, 1320, 76], [128, 1450, 66]], 90).slice(1)],
};
/** Hydrant: rechts omhoog, oversteek naar links, over de bumpers terug en rechts naar beneden. */
export const HYDRANT = {
  breed: 100, eind: 62,
  helling: [[658, 854, 0], [663, 834, 3], [690, 720, 40], [712, 625, 84], [716, 545, 112], ...cirkel(640, 541, 76, 0, -90, 114, 128).slice(1)],
  terug: [[640, 465, 128], [540, 465, 131], [452, 465, 133], ...cirkel(452, 397, 68, 90, 270, 133, 136).slice(1), [560, 327, 136], [680, 327, 134], [752, 330, 132],
    ...cirkel(752, 408, 78, -90, 0, 132, 128).slice(1), ...pad([[830, 408, 128], [830, 900, 106], [822, 1180, 90], [772, 1320, 78], [760, 1450, 66]], 90).slice(1)],
};

/** Rand van een helling: kant -1 = links, 1 = rechts (gezien in de rijrichting), op `marge` afstand. */
export function rand(r, kant, marge = 0) {
  const p = r.helling, lang = [0];
  for (let i = 1; i < p.length; i++) lang.push(lang[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return p.map(([x, y], i) => {
    const [ax, ay] = p[Math.max(0, i - 1)], [bx, by] = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay);
    const half = (r.breed + ((r.eind - r.breed) * lang[i]) / lang.at(-1)) / 2 + marge;
    return [x - (kant * (by - ay) * half) / l, y + (kant * (bx - ax) * half) / l];
  });
}
const tot = (p, y) => p.filter((q) => q[1] >= y); // alleen het stuk onder hoogte y op het veld

// Blokken met de doelen: F-U-E links, G-O rechts.
export const BLOK_L = [[26, 1010], [46, 1050], [86, 1262], [26, 1392]];
export const BLOK_R = [[862, 1010], [842, 1050], [802, 1262], [862, 1392]];
export const DOEL = {
  F: [...langs(BLOK_L[1], BLOK_L[2], 0.2), -79.3], U: [...langs(BLOK_L[1], BLOK_L[2], 0.5), -79.3], E: [...langs(BLOK_L[1], BLOK_L[2], 0.8), -79.3],
  G: [...langs(BLOK_R[1], BLOK_R[2], 0.3), 79.3], O: [...langs(BLOK_R[1], BLOK_R[2], 0.7), 79.3],
};

// Binnenkant linker orbit, tot aan de voorkant tussen Ladderwagen en Slang.
export const EILAND_L = [[108, 922], [98, 850], [98, 475], [108, 475], ...tot(rand(SLANG, -1, 2), 515).reverse().map((q, i, l) => (i === l.length - 1 ? [q[0] - 2, q[1] - 6] : q)), [190, 874], [120, 936], [112, 934]];
export const RAIL_BOVEN = [...boog(BOOG.x, BOOG.y, BOOG.binnen, -180, hoekOp(455, BOOG.binnen), 4), ...boog(BOOG.x, BOOG.y, BOOG.binnen - 8, hoekOp(456, BOOG.binnen - 8), -180, 4)];

// Binnenkant rechter orbit.
export const EILAND_R = [
  [780, 922], [790, 850], [790, 266], ...boog(BOOG.x, BOOG.y, BOOG.binnen, hoekOp(784, BOOG.binnen), hoekOp(731, BOOG.binnen), 4),
  [723, 192], [723, 262], [784, 328], [784, 530], ...tot(rand(HYDRANT, 1, 2), 600).reverse(), [718, 874], [768, 936], [776, 934],
];

// ---------- banen B-L-U-S ----------
export const BANEN = { x: [489, 557, 625, 693], schot: [455, 523, 591, 659], boven: 172, onder: 262, trigger: 218 };
export const WAND_BUMPERS = [[451, 97], [459, 97], [459, 268], [420, 434], [478, 592], [486, 636], [474, 636], [398, 446], [404, 434], [451, 264]];

// ---------- midden: Kelder en Vuurhaard ----------
export const KELDER = { x: 370, plekken: [474, 530, 586], links: 334, rechts: 406, boven: 444 };
export const DEL = { y: 704, x: [320.5, 370, 419.5] };
export const BLOK_A = [[300, 852], ...tot(rand(SLANG, 1, 2), 600).slice(1), [232, 440], [334, 440], [406, 440], [406, 446], [334, 446], [334, 632], [298, 702], [303, 846], [301, 853]];
export const BLOK_B = [[446, 706], [406, 632], [406, 440], [410, 434], [474, 596], [476, 640], [470, 656], [470, 724], [464, 734], [454, 734], [446, 724]];
export const HAARD = { x: 512, y: 680, links: 470, rechts: 554, boven: 650 };
export const BLOK_C = [[478, 650], [466, 570], [556, 634], [567, 652], [567, 726], [563, 734], [557, 734], [554, 726], [554, 657], [548, 650]];
export const SCHORT_R = [...tot(rand(HYDRANT, -1, 8), 640), [776, 512], [784, 516], ...tot(rand(HYDRANT, -1, 2), 640).reverse()];

// ---------- bumpers ----------
// Tussen elke bumper en de wand past een hele bal, anders blijft er een liggen.
export const BUMPERS = [[536, 370], [682, 387], [616, 520]];
export const BUMPER_R = 42;

// ---------- onderin ----------
export const GELEIDER_L = [[86, 1466], [90, 1461], [94, 1466], [94, 1659], [276, 1766], [272, 1775], [86, 1667]];
export const GELEIDER_R = spiegel(GELEIDER_L);
export const SLING_L = [[172, 1476], [172, 1612], [248, 1657]];
export const SLING_R = spiegel(SLING_L);
export const SCHORT_L = [[26, 1885], [396, 2042], [396, H], [26, H]];
export const SCHORT_RECHTS = [[862, 1885], [492, 2042], [492, H], [862, H]];

export const PLEK = {
  inL: [129, 1560], inR: [759, 1560], uitL: [57, 1585], uitR: [831, 1585], kickback: [57, 1735],
  orbitL: [62, 640], orbitR: [826, 640], spinner: [62, 806], afschiet: [902, 1900], gat: [MIDDEN, 2100],
  poortBaan: { x: 892, y: 405, l: 92 }, poortBoven: { x: 455, y: 60, l: 72 }, punt,
};
