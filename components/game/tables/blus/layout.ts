import { arc, bank, line, mirror, seg } from "../../build";
import type { Lamp, Layout } from "../../types";

export const W = 600, H = 1100, MID = 284;
/** De vijf hoofdschoten, van links naar rechts. Vuur slaat over naar een buurman. */
export const SHOTS = ["ladder", "slang", "haard", "hydrant", "sirene"] as const;
export type Shot = (typeof SHOTS)[number];

const L = 22, R = 546, OUT = 586; // linkerwand, rechterwand van het veld, buitenwand van de afschietbaan

const onder = [
  // Baan langs de slingshot naar de flipper
  ...line([[58, 756], [58, 880], [186, 962]]),
  ...line([[103, 776], [103, 858], [162, 896]], "rubber"),
  seg(103, 776, 162, 896, "sling", { id: "sling-l" }),
  // Bobbel op de wand, zodat niet elke bal langs de kant in de buitenbaan rolt
  ...line([[L, 684], [34, 706], [34, 716], [L, 730]]),
];

const ROOD = "#e11d0c", VLAM = "#ff6a00", GOUD = "#ffb81c", WIT = "#f7f3ee", WATER = "#2ea8ff";
/** Waar elk hoofdschot zijn pijl en zijn vlam heeft. */
export const ARROWS: Record<Shot, { x: number; y: number; angle: number }> = {
  ladder: { x: 50, y: 470, angle: -0.12 }, slang: { x: 223, y: 502, angle: -0.23 }, haard: { x: 290, y: 440, angle: 0 },
  hydrant: { x: 360, y: 496, angle: 0.25 }, sirene: { x: 519, y: 472, angle: 0.12 },
};
export const RING = { x: 284, y: 682, r: 92 };
const around = (deg: number, r: number) => ({ x: RING.x + r * Math.cos((deg * Math.PI) / 180), y: RING.y + r * Math.sin((deg * Math.PI) / 180) });

const lamps: Lamp[] = [
  ...SHOTS.flatMap((s): Lamp[] => [
    { id: `pijl-${s}`, ...ARROWS[s], shape: "pijl", size: 15, color: VLAM },
    { id: `nat-${s}`, ...ARROWS[s], shape: "pijl", size: 15, color: WATER, double: true },
  ]),
  { id: "combo-slang", x: 200, y: 530, shape: "ruit", size: 10, color: GOUD }, { id: "combo-hydrant", x: 374, y: 527, shape: "ruit", size: 10, color: GOUD },
  ...["B", "L", "U", "S"].map((n, i): Lamp => ({ id: `blus-${n}`, x: 200 + i * 52, y: 170, shape: "rond", size: 14, label: n, color: WATER, ink: "#04213c" })),
  ...["f", "u", "e"].map((n, i): Lamp => ({ id: `fuego-${n}`, x: 56, y: 530 + i * 35, shape: "rond", size: 12, label: n.toUpperCase(), color: ROOD, ink: "#fff4e0" })),
  { id: "fuego-g", x: 464, y: 452, shape: "rond", size: 12, label: "G", color: ROOD, ink: "#fff4e0" },
  { id: "fuego-o", x: 443, y: 426, shape: "rond", size: 12, label: "O", color: ROOD, ink: "#fff4e0" },
  { id: "kelder", x: 143, y: 494, shape: "pijl", size: 12, angle: -0.38, color: GOUD },
  ...[1, 2, 3].map((n): Lamp => ({ id: `slot-${n}`, x: 85 + n * 25, y: 478 - n * 9, shape: "rond", size: 7.5, color: GOUD })),
  ...(["keuken", "zolder", "werkplaats", "kelder", "speelhal"] as const).map((b, i): Lamp => ({ id: `brand-${b}`, ...around(-90 + i * 72, RING.r), shape: "rond", size: 25, color: [GOUD, VLAM, WIT, ROOD, GOUD][i] })),
  { id: "inferno", x: RING.x, y: RING.y, shape: "rond", size: 42, color: ROOD, ink: "#ffd98a" },
  ...Array.from({ length: 10 }, (_, i): Lamp => ({ id: `tank-${i + 1}`, ...around(164 - i * 16.4, 140), shape: "vlam", size: 8.5, color: WATER })),
  ...[2, 3, 4, 5, 6].map((n, i): Lamp => ({ id: `x-${n}`, x: 204 + i * 40, y: 882 - Math.abs(i - 2) * -4, shape: "rond", size: 13, label: `${n}x`, fontSize: 14, color: i === 4 ? ROOD : i > 1 ? VLAM : GOUD })),
  { id: "opnieuw", x: MID, y: 938, shape: "rond", size: 13, color: GOUD },
  { id: "nood", x: 40, y: 838, shape: "driehoek", size: 11, color: "#f7f3ee" },
];

export const layout: Layout = {
  w: W, h: H,
  walls: [
    seg(L, 250, L, H + 40), seg(OUT, 250, OUT, H + 40), seg(R, 268, R, H + 40),
    ...arc(304, 250, 282, 225, 180, 360),
    seg(OUT, 226, R, 268, "gate", { pass: [-0.72, -0.69], id: "baan" }),
    // B-L-U-S
    ...[174, 226, 278, 330, 382].map((x) => seg(x, 100, x, 142, "rubber")),
    // Klepje dat de afgeschoten bal de letters in stuurt
    seg(146, 62, 174, 100, "gate", { id: "wissel", switched: true, pass: [0.8, -0.6] }),
    // Ladderwagen: buitenom links
    ...line([[72, 440], [72, 282]]),
    // Dak van de Kelder, loopt af naar het midden
    ...line([[72, 284], [181, 337]]),
    ...bank(["del-d", "del-e", "del-l"], [79, 446], [157, 417], true),
    seg(157, 417, 177, 414),
    // Vuurhaard
    ...line([[262, 384], [262, 334], [290, 314], [318, 334], [318, 384]]),
    // Sirene: buitenom rechts
    ...line([[496, 440], [496, 300]]),
    ...bank(["fuego-g", "fuego-o"], [492, 446], [450, 398], false),
    seg(496, 440, 492, 446), seg(450, 398, 462, 384), seg(462, 384, 496, 372),
    // F, U, E
    ...bank(["fuego-f", "fuego-u", "fuego-e"], [30, 512], [30, 617], false),
    seg(L, 496, 30, 508), seg(30, 620, L, 636),
    ...onder,
    ...mirror(onder, MID, () => "sling-r"),
  ],
  bumpers: [{ id: "b1", x: 396, y: 212, r: 26 }, { id: "b2", x: 470, y: 206, r: 26 }, { id: "b3", x: 440, y: 280, r: 26 }],
  flippers: [
    { x: 192, y: 975, side: 1, length: 74, button: 0 },
    { x: 376, y: 975, side: -1, length: 74, button: 1 },
  ],
  spinners: [{ id: "spinner", ax: L, ay: 338, bx: 72, by: 338 }],
  sensors: [
    { id: "ladder", ax: L, ay: 300, bx: 72, by: 300, dir: [0, -1] },
    { id: "sirene", ax: 496, ay: 316, bx: R, by: 316, dir: [0, -1] },
    ...["B", "L", "U", "S"].map((n, i) => ({ id: `blus-${n}`, ax: 176 + i * 52, ay: 122, bx: 224 + i * 52, by: 122, dir: [0, 1] as const })),
    { id: "in-l", ax: 58, ay: 806, bx: 103, by: 806, dir: [0, 1] }, { id: "in-r", ax: 465, ay: 806, bx: 510, by: 806, dir: [0, 1] },
    { id: "uit-l", ax: L, ay: 806, bx: 58, by: 806, dir: [0, 1] }, { id: "uit-r", ax: 510, ay: 806, bx: R, by: 806, dir: [0, 1] },
  ],
  holes: [
    { id: "haard", x: 290, y: 358, r: 17, max: 2400, eject: [-70, 330], spread: 0.1 },
    { id: "kelder", x: 116, y: 388, r: 18, max: 2400, eject: [190, 330], spread: 0.12 },
    { id: "nooduitgang", x: 40, y: 900, r: 20, max: 2400, eject: [0, -1500], spread: 0, kicker: true },
  ],
  ramps: [
    {
      id: "slang", half: 27, made: 0.42, outMax: 260, wireFrom: 0.4,
      path: [[212, 456, 0], [200, 402, 15], [186, 342, 36], [174, 284, 52], [150, 236, 60], [112, 218, 61], [84, 246, 58], [80, 310, 54], [82, 420, 50], [84, 560, 44], [82, 700, 32], [81, 764, 18]],
    },
    {
      id: "hydrant", half: 27, made: 0.36, outMax: 260, wireFrom: 0.42, split: [0.4],
      path: [[372, 450, 0], [384, 398, 15], [386, 342, 36], [376, 290, 52], [350, 248, 62], [312, 232, 66], [276, 246, 70], [262, 280, 72], [280, 309, 72], [326, 318, 72], [390, 322, 71], [446, 336, 68], [482, 372, 64], [490, 440, 58], [486, 560, 46], [486, 700, 32], [487, 764, 18]],
    },
  ],
  plunger: { x: 566, y: 1024, left: 548, min: 1180, max: 1980 },
  lamps,
  aims: [
    { shot: "slang", flipper: 0, at: 29 }, { shot: "haard", flipper: 0, at: 42 }, { shot: "hydrant", flipper: 0, at: 52 },
    { shot: "fuego", flipper: 0, at: 63 }, { shot: "sirene", flipper: 0, at: 69 },
    { shot: "hydrant", flipper: 1, at: 26 }, { shot: "haard", flipper: 1, at: 39 }, { shot: "slang", flipper: 1, at: 50 },
    { shot: "del", flipper: 1, at: 61 }, { shot: "ladder", flipper: 1, at: 68 }, { shot: "fuego", flipper: 1, at: 71 },
  ],
};
