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
    ...line([[262, 372], [262, 326], [290, 306], [318, 326], [318, 372]]),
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
  spinners: [{ id: "spinner", ax: L, ay: 372, bx: 72, by: 372 }],
  sensors: [
    { id: "ladder", ax: L, ay: 300, bx: 72, by: 300, dir: [0, -1] },
    { id: "sirene", ax: 496, ay: 316, bx: R, by: 316, dir: [0, -1] },
    ...["B", "L", "U", "S"].map((n, i) => ({ id: `blus-${n}`, ax: 176 + i * 52, ay: 122, bx: 224 + i * 52, by: 122, dir: [0, 1] as const })),
    { id: "in-l", ax: 58, ay: 806, bx: 103, by: 806, dir: [0, 1] }, { id: "in-r", ax: 465, ay: 806, bx: 510, by: 806, dir: [0, 1] },
    { id: "uit-l", ax: L, ay: 806, bx: 58, by: 806, dir: [0, 1] }, { id: "uit-r", ax: 510, ay: 806, bx: R, by: 806, dir: [0, 1] },
  ],
  holes: [
    { id: "haard", x: 290, y: 346, r: 17, max: 2400, eject: [-70, 330], spread: 0.1 },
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
      path: [[372, 450, 0], [384, 398, 15], [386, 342, 36], [374, 288, 52], [346, 244, 62], [306, 230, 66], [270, 250, 70], [264, 294, 72], [292, 330, 72], [346, 342, 72], [416, 346, 70], [470, 370, 64], [490, 430, 58], [486, 560, 46], [486, 700, 32], [487, 764, 18]],
    },
  ],
  plunger: { x: 566, y: 1024, left: 548, min: 1180, max: 1980 },
  lamps: [] as Lamp[],
  aims: [
    { shot: "slang", flipper: 0, at: 29 }, { shot: "haard", flipper: 0, at: 42 }, { shot: "hydrant", flipper: 0, at: 52 },
    { shot: "fuego", flipper: 0, at: 63 }, { shot: "sirene", flipper: 0, at: 69 },
    { shot: "hydrant", flipper: 1, at: 26 }, { shot: "haard", flipper: 1, at: 39 }, { shot: "slang", flipper: 1, at: 50 },
    { shot: "del", flipper: 1, at: 61 }, { shot: "ladder", flipper: 1, at: 68 }, { shot: "fuego", flipper: 1, at: 71 },
  ],
};
