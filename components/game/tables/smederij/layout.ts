import { arc, bank, line, mirror, seg } from "../../build";
import type { Lamp, Layout, Segment } from "../../types";

// Begin jaren 80: geen hellingen, wel valdoelen achter elkaar, twee spinners en een derde flipper.
export const W = 600, H = 1100, MID = 284;
const L = 22, R = 546, OUT = 586;
const LETTERS = ["i", "j", "z", "e", "r"];

/** De baan naar de Oven loopt schuin: van voor naar achter staan er drie valdoelen in. */
const AX = -0.334, AY = -0.943;
const oven = (along: number, off: number): [number, number] => [160 + AX * along - AY * off, 470 + AY * along + AX * off];
const slab = (id: string, along: number): Segment => seg(...oven(along, -17), ...oven(along, 17), "target", { id, drop: true });

const onder = [
  ...line([[60, 770], [60, 880], [186, 962]]),
  ...line([[106, 790], [106, 862], [160, 898]], "rubber"),
  seg(106, 790, 160, 898, "sling", { id: "sling-l" }),
  ...line([[L, 700], [33, 722], [33, 732], [L, 746]]),
];

const STAAL = "#f7f3ee", VLAM = "#ff6a00", GOUD = "#ffb81c", ROOD = "#e11d0c";
/** De ladder van de bonus: een rij vonken om het aambeeld. */
const ladder = (i: number) => { const a = ((200 - i * 24.5) * Math.PI) / 180; return { x: 284 + Math.cos(a) * 118, y: 690 + Math.sin(a) * 118 }; };

const lamps: Lamp[] = [
  ...[0, 1, 2].map((i): Lamp => ({ id: `baan-${i}`, x: 243 + i * 52, y: 158, shape: "rond", size: 13, label: ["2", "3", "5"][i] + "x", fontSize: 14, color: GOUD })),
  ...LETTERS.map((n, i): Lamp => ({ id: `ijzer-${n}`, x: 482, y: 299 + i * 36, shape: "driehoek", size: 9, angle: Math.PI / 2, color: VLAM })),
  ...[1, 2, 3].map((n, i): Lamp => { const [x, y] = oven(-22 - i * 19, 0); return { id: `blok-${n}`, x, y, shape: "balk", size: 13, angle: -0.34, color: [GOUD, VLAM, ROOD][i] }; }),
  { id: "slot-oven", x: 208, y: 545, shape: "pijl", size: 12, angle: -0.42, color: ROOD }, { id: "slot-aambeeld", x: 295, y: 475, shape: "pijl", size: 13, color: ROOD },
  { id: "schoorsteen", x: 424, y: 430, shape: "pijl", size: 13, angle: 0.12, color: GOUD }, { id: "blaasbalg", x: 48, y: 500, shape: "pijl", size: 13, color: GOUD },
  ...Array.from({ length: 10 }, (_, i): Lamp => ({ id: `bonus-${i + 1}`, ...ladder(i), shape: "rond", size: 12, label: String(i + 1), fontSize: 14, color: i > 6 ? ROOD : i > 3 ? VLAM : GOUD })),
  { id: "bonus-20", x: 252, y: 840, shape: "ster", size: 17, label: "20", fontSize: 13, color: STAAL }, { id: "bonus-40", x: 316, y: 840, shape: "ster", size: 17, label: "40", fontSize: 13, color: STAAL },
  ...[2, 3].map((n, i): Lamp => ({ id: `keer-${n}`, x: 248 + i * 72, y: 895, shape: "balk", size: 22, label: `${n}x`, fontSize: 16, color: i ? ROOD : VLAM })),
  { id: "opnieuw", x: MID, y: 945, shape: "rond", size: 12, color: GOUD },
  { id: "vonk-1", x: 56, y: 598, shape: "rond", size: 9, color: VLAM }, { id: "vonk-2", x: 56, y: 640, shape: "rond", size: 9, color: VLAM },
  { id: "ster-1", x: 170, y: 610, shape: "ster", size: 12, color: STAAL }, { id: "ster-2", x: 398, y: 610, shape: "ster", size: 12, color: STAAL },
  { id: "extra", x: 40, y: 846, shape: "ster", size: 11, color: ROOD }, { id: "speciaal", x: 528, y: 846, shape: "ster", size: 11, color: ROOD },
];

export const layout: Layout = {
  w: W, h: H,
  walls: [
    seg(L, 250, L, H + 40), seg(OUT, 250, OUT, H + 40), seg(R, 268, R, H + 40),
    ...arc(304, 250, 282, 225, 180, 360),
    seg(OUT, 226, R, 268, "gate", { pass: [-0.72, -0.69], id: "baan" }),
    seg(189, 46, 217, 92, "gate", { id: "klep", pass: [0.8, -0.6] }), // vanaf de plunjer dicht, vanaf de blaasbalg open
    ...[217, 269, 321, 373].map((x) => seg(x, 92, x, 134, "rubber")),
    // Blaasbalg: lange baan links met spinner
    ...line([[74, 450], [74, 268]]),
    // Baan naar de Oven, met het dak erboven
    ...line([oven(-12, -37), oven(18, -24), oven(196, -23)]), ...line([[74, 268], [150, 300], oven(150, 23), oven(18, 24), oven(-12, 37)]),
    slab("blok-1", 24), slab("blok-2", 70), slab("blok-3", 116),
    // Aambeeld
    ...line([[270, 432], [270, 398], [295, 380], [320, 398], [320, 432]]),
    // Schoorsteen: spinnerbaan rechts van het midden
    ...line([[398, 392], [398, 262]]), ...line([[450, 392], [450, 270]]),
    // IJZER
    ...line([[R, 262], [522, 276], [522, 468], [R, 484]]), ...bank(LETTERS.map((n) => `ijzer-${n}`), [512, 280], [512, 462], true),
    // Aanloop naar de derde flipper
    ...line([[R, 548], [478, 588]]),
    ...bank(["vonk-1", "vonk-2"], [30, 576], [30, 662], false), seg(L, 562, 30, 572), seg(30, 666, L, 676),
    ...onder,
    ...mirror(onder, MID, () => "sling-r"),
  ],
  bumpers: [{ id: "b1", x: 240, y: 226, r: 28 }, { id: "b2", x: 344, y: 226, r: 28 }, { id: "b3", x: 292, y: 306, r: 28 }],
  flippers: [
    { x: 192, y: 975, side: 1, length: 74, button: 0 },
    { x: 376, y: 975, side: -1, length: 74, button: 1 },
    { x: 468, y: 602, side: -1, length: 62, button: 1 },
  ],
  spinners: [{ id: "blaasbalg", ax: L, ay: 372, bx: 74, by: 372 }, { id: "schoorsteen", ax: 398, ay: 352, bx: 450, by: 352 }],
  sensors: [
    ...[0, 1, 2].map((i) => ({ id: `baan-${i}`, ax: 219 + i * 52, ay: 114, bx: 267 + i * 52, by: 114, dir: [0, 1] as const })),
    { id: "in-l", ax: 60, ay: 820, bx: 106, by: 820, dir: [0, 1] }, { id: "in-r", ax: 462, ay: 820, bx: 508, by: 820, dir: [0, 1] },
    { id: "uit-l", ax: L, ay: 820, bx: 60, by: 820, dir: [0, 1] }, { id: "uit-r", ax: 508, ay: 820, bx: R, by: 820, dir: [0, 1] },
    { id: "ster-1", ax: 160, ay: 610, bx: 180, by: 610, dir: [0, 1] }, { id: "ster-2", ax: 388, ay: 610, bx: 408, by: 610, dir: [0, 1] },
  ],
  holes: [
    { id: "oven", x: oven(166, 0)[0], y: oven(166, 0)[1], r: 17, max: 2400, eject: [150, 420], spread: 0.05 },
    { id: "aambeeld", x: 295, y: 418, r: 16, max: 2400, eject: [70, 330], spread: 0.1 },
  ],
  ramps: [],
  plunger: { x: 566, y: 1024, left: 548, min: 1180, max: 1980 },
  lamps,
  aims: [
    { shot: "aambeeld", flipper: 0, at: 43 }, { shot: "schoorsteen", flipper: 0, at: 57 }, { shot: "ijzer", flipper: 0, at: 66 },
    { shot: "aambeeld", flipper: 1, at: 39 }, { shot: "oven", flipper: 1, at: 59 }, { shot: "blaasbalg", flipper: 1, at: 68 },
    { shot: "ijzer", flipper: 2, at: 12 }, { shot: "schoorsteen", flipper: 2, at: 30 }, { shot: "aambeeld", flipper: 2, at: 52 },
  ],
};
