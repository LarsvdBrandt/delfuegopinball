import { arc, bank, line, mirror, seg } from "../../build";
import type { Lamp, Layout } from "../../types";

// Brede kast van nu: een lichtkamer boven het speelveld, een draaikolk en een flipper extra.
export const W = 700, H = 1100, MID = 334, DECK = 46;
const L = 22, R = 646, OUT = 686;
/** De zes schoten, van links naar rechts zoals het licht erlangs draait. */
export const SHOTS = ["vaargeul", "wenteltrap", "draaikolk", "haven", "golfbreker", "zeegat"] as const;
export type Shot = (typeof SHOTS)[number];
export const TOWER = { x: 364, y: 380 };
export const KOLK = { x: 275, y: 462, r: 64 };
export const ROOS = { x: 334, y: 738 };

const onder = [
  ...line([[58, 756], [58, 874], [234, 962]]),
  ...line([[102, 776], [102, 838]]),
  ...line([[146, 786], [146, 852], [212, 890]], "rubber"),
  seg(146, 786, 212, 890, "sling", { id: "sling-l" }),
  ...line([[L, 684], [34, 706], [34, 716], [L, 730]]),
];

const ROOD = "#e11d0c", GOUD = "#ffb81c", WIT = "#f7f3ee", WATER = "#2ea8ff", VLAM = "#ff6a00";
export const ARROWS: Record<Shot, { x: number; y: number; angle: number }> = {
  vaargeul: { x: 52, y: 420, angle: -0.14 }, wenteltrap: { x: 178, y: 508, angle: -0.3 }, draaikolk: { x: 276, y: 544, angle: -0.05 },
  haven: { x: 375, y: 498, angle: 0 }, golfbreker: { x: 467, y: 506, angle: 0.24 }, zeegat: { x: 617, y: 424, angle: 0.14 },
};
const around = (deg: number, r: number) => ({ x: ROOS.x + r * Math.cos((deg * Math.PI) / 180), y: ROOS.y + r * Math.sin((deg * Math.PI) / 180) });
export const DOELEN = ["storm", "kolk", "licht", "sos"] as const;

const lamps: Lamp[] = [
  ...SHOTS.map((s): Lamp => ({ id: `pijl-${s}`, ...ARROWS[s], shape: "pijl", size: 15, color: GOUD })),
  ...SHOTS.map((s): Lamp => { const a = ARROWS[s]; return { id: `schip-${s}`, x: a.x - Math.sin(a.angle) * 33, y: a.y + Math.cos(a.angle) * 33, shape: "rond", size: 11, color: WIT }; }),
  ...["n", "o", "z", "w"].map((n, i): Lamp => ({ id: `wind-${n}`, x: 390 + i * 48, y: 188, shape: "rond", size: 13, label: n.toUpperCase(), color: WATER, ink: "#04213c" })),
  ...["s1", "o2", "s3"].map((n, i): Lamp => ({ id: `sos-${n}`, x: 58, y: 508 + i * 38, shape: "rond", size: 12, label: n[0].toUpperCase(), color: ROOD, ink: "#fff4e0" })),
  ...["l", "i", "c", "h", "t"].map((n, i): Lamp => ({ id: `licht-${n}`, x: 142 + i * 38, y: 192, shape: "rond", size: 11, label: n.toUpperCase(), color: GOUD, layer: 1 })),
  ...[1, 2, 3].map((n): Lamp => ({ id: `slot-${n}`, x: 242, y: 532 + n * 19, shape: "rond", size: 7, color: GOUD })),
  ...DOELEN.map((d, i): Lamp => ({ id: `doel-${d}`, ...around(-90 + i * 90, 76), shape: "rond", size: 24, color: [WATER, WIT, GOUD, ROOD][i], ink: i === 3 ? "#fff4e0" : "#0a1c2c" })),
  { id: "springtij", ...ROOS, shape: "ster", size: 31, color: VLAM },
  ...Array.from({ length: 12 }, (_, i): Lamp => ({ id: `kracht-${i + 1}`, ...around(150 + i * (240 / 11), 120), shape: "rond", size: 11, label: String(i + 1), fontSize: 13, color: i > 8 ? ROOD : i > 5 ? VLAM : i > 2 ? GOUD : WIT })),
  ...[2, 3, 4, 5, 6].map((n, i): Lamp => ({ id: `x-${n}`, x: 254 + i * 40, y: 884 + Math.abs(i - 2) * 4, shape: "rond", size: 13, label: `${n}x`, fontSize: 14, color: i === 4 ? ROOD : GOUD })),
  { id: "opnieuw", x: MID, y: 940, shape: "rond", size: 13, color: GOUD },
  { id: "boei-l", x: 40, y: 838, shape: "rond", size: 12, color: ROOD, ink: "#fff4e0" }, { id: "boei-r", x: 628, y: 838, shape: "rond", size: 12, color: ROOD, ink: "#fff4e0" },
];

export const layout: Layout = {
  w: W, h: H, deck: DECK,
  walls: [
    seg(L, 250, L, H + 40), seg(OUT, 250, OUT, H + 40), seg(R, 268, R, H + 40),
    ...arc(354, 250, 332, 225, 180, 360),
    seg(OUT, 226, R, 268, "gate", { pass: [-0.72, -0.69], id: "baan" }),
    // N-O-Z-W
    ...[366, 414, 462, 510, 558].map((x) => seg(x, 120, x, 160, "rubber")),
    seg(338, 26, 366, 118, "gate", { id: "wissel", switched: true, pass: [0.95, -0.3] }),
    // Vaargeul
    ...line([[116, 380], [74, 396], [74, 282]]),
    // Dak boven trap, kolk en haven: alles rolt naar rechts
    ...line([[74, 300], [150, 322], [403, 406], [403, 462]]),
    ...line([[347, 462], [347, 392]]),
    // Kolk
    ...arc(KOLK.x, KOLK.y, KOLK.r + 8, KOLK.r + 8, 178, 362),
    // Zeegat
    ...line([[594, 396], [594, 296]]),
    // Aanloop naar de zijflipper
    ...line([[R, 500], [606, 544]]),
    ...bank(["sos-s1", "sos-o2", "sos-s3"], [30, 488], [30, 604], false), seg(L, 474, 30, 484), seg(30, 608, L, 620),
    ...onder,
    ...mirror(onder, MID, () => "sling-r"),
    // ---- Lichtkamer (verhoogd) ----
    ...line([[96, 330], [96, 190]], "wall", { layer: 1 }), ...arc(150, 190, 54, 52, 180, 270, "wall", { layer: 1 }),
    ...line([[150, 138], [336, 138], [336, 296]], "wall", { layer: 1 }),
    ...bank(["licht-l", "licht-i", "licht-c", "licht-h", "licht-t"], [124, 156], [314, 156], true, 5, { layer: 1 }),
    ...line([[142, 322], [142, 296], [211, 313]], "wall", { layer: 1 }),
    seg(96, 278, 142, 296, "gate", { layer: 1, pass: [0.4, -0.92] }),
    ...line([[336, 296], [336, 362]], "wall", { layer: 1 }),
  ],
  bumpers: [{ id: "b1", x: 408, y: 250, r: 25 }, { id: "b2", x: 484, y: 240, r: 25 }, { id: "b3", x: 446, y: 314, r: 25 }],
  flippers: [
    { x: 240, y: 975, side: 1, length: 74, button: 0 },
    { x: 428, y: 975, side: -1, length: 74, button: 1 },
    { x: 598, y: 562, side: -1, length: 60, button: 1, rest: 0.72, up: -0.3 },
    { x: 221, y: 328, side: 1, length: 45, button: 0, layer: 1, rest: 0.27, up: -0.75 },
  ],
  spinners: [{ id: "molen", ax: 594, ay: 338, bx: R, by: 338 }],
  sensors: [
    { id: "vaargeul", ax: L, ay: 300, bx: 74, by: 300, dir: [0, -1] },
    { id: "zeegat", ax: 594, ay: 304, bx: R, by: 304, dir: [0, -1] },
    ...["n", "o", "z", "w"].map((n, i) => ({ id: `wind-${n}`, ax: 368 + i * 48, ay: 140, bx: 412 + i * 48, by: 140, dir: [0, 1] as const })),
    { id: "in-1", ax: 58, ay: 806, bx: 102, by: 806, dir: [0, 1] }, { id: "in-2", ax: 102, ay: 806, bx: 146, by: 806, dir: [0, 1] },
    { id: "in-3", ax: 522, ay: 806, bx: 566, by: 806, dir: [0, 1] }, { id: "in-4", ax: 566, ay: 806, bx: 610, by: 806, dir: [0, 1] },
    { id: "uit-l", ax: L, ay: 806, bx: 58, by: 806, dir: [0, 1] }, { id: "uit-r", ax: 610, ay: 806, bx: R, by: 806, dir: [0, 1] },
  ],
  holes: [
    { id: "draaikolk", x: KOLK.x, y: KOLK.y, r: 15, max: 900, eject: [60, 330], spread: 0.15 },
    { id: "haven", x: 375, y: 430, r: 17, max: 2400, eject: [-60, 330], spread: 0.1 },
    // De bal valt van de lichtkamer terug op het speelveld
    { id: "val", x: 300, y: 360, r: 34, max: 9999, layer: 1, eject: [60, 60], spread: 0.2, out: [298, 328], outLayer: 0 },
  ],
  fields: [{ id: "kolk", x: KOLK.x, y: KOLK.y, r: KOLK.r + 4, pull: 9000, swirl: 4200 }],
  ramps: [
    {
      id: "wenteltrap", half: 27, made: 0.55, outMax: 620, outLayer: 1,
      path: [[166, 470, 0], [148, 412, 16], [132, 362, 36], [120, 318, DECK]],
    },
    {
      id: "golfbreker", half: 27, made: 0.4, outMax: 260, wireFrom: 0.45,
      path: [[478, 462, 0], [490, 408, 15], [506, 354, 36], [532, 306, 52], [574, 284, 60], [610, 306, 60], [622, 370, 56], [614, 480, 50], [602, 600, 42], [592, 700, 30], [588, 770, 18]],
    },
  ],
  plunger: { x: 666, y: 1024, left: 648, min: 1180, max: 1980 },
  lamps,
  aims: [
    { shot: "draaikolk", flipper: 0, at: 40 }, { shot: "haven", flipper: 0, at: 48 }, { shot: "golfbreker", flipper: 0, at: 62 }, { shot: "zeegat", flipper: 0, at: 70 },
    { shot: "haven", flipper: 1, at: 37 }, { shot: "draaikolk", flipper: 1, at: 51 }, { shot: "wenteltrap", flipper: 1, at: 65 }, { shot: "vaargeul", flipper: 1, at: 70 }, { shot: "sos", flipper: 1, at: 73 },
    { shot: "golfbreker", flipper: 2, at: 44 }, { shot: "haven", flipper: 2, at: 57 }, { shot: "zeegat", flipper: 2, at: 29 },
    { shot: "licht", flipper: 3, at: 6 }, { shot: "licht", flipper: 3, at: 10 }, { shot: "licht", flipper: 3, at: 16 }, { shot: "licht", flipper: 3, at: 26 }, { shot: "licht", flipper: 3, at: 38 },
  ],
};
