import { arc, bank, line, mirror, seg } from "../../build";
import type { Lamp, Layout } from "../../types";

// Jaren 60: korte flippers, geen binnenbanen, vijf bumpers en een gat in het midden.
export const W = 600, H = 1100, MID = 284;
const L = 22, R = 546, OUT = 586;
export const FACE = { x: 284, y: 560 };

const ROOD = "#e11d0c", GOUD = "#ffb81c", VLAM = "#ff6a00", WIT = "#fff6e2";
const onder = [
  ...line([[61, 792], [61, 876], [196, 958]]),
  ...line([[112, 796], [112, 846], [172, 884]], "rubber"),
  seg(112, 796, 172, 884, "sling", { id: "sling-l" }),
  // Hoek met rubber, waar de bal van de zijkant terugspringt
  ...line([[L, 520], [58, 556], [58, 588], [L, 624]], "rubber"),
  ...line([[L, 700], [36, 722], [36, 730], [L, 744]]),
];
const fakkel = (i: number) => { const a = ((-90 + (i - 2) * 38) * Math.PI) / 180; return { x: FACE.x + Math.cos(a) * 150, y: FACE.y + Math.sin(a) * 150 }; };

const lamps: Lamp[] = [
  ...["a", "b", "c", "d", "e"].map((n, i): Lamp => ({ id: `fakkel-${n}`, ...fakkel(i), shape: "vlam", size: 13, label: n.toUpperCase(), fontSize: 14, color: VLAM })),
  ...["a", "b", "c"].map((n, i): Lamp => ({ id: `boven-${n}`, x: 232 + i * 52, y: 166, shape: "rond", size: 13, label: n.toUpperCase(), color: GOUD })),
  { id: "boven-d", x: 62, y: 415, shape: "rond", size: 13, label: "D", color: GOUD }, { id: "boven-e", x: 506, y: 415, shape: "rond", size: 13, label: "E", color: GOUD },
  ...[100, 200, 300, 500, 1000].map((n, i): Lamp => ({ id: `muil-${i + 1}`, x: FACE.x + (i - 2) * 46, y: 742 + Math.abs(i - 2) * -9, shape: "rond", size: 16, label: String(n), fontSize: n > 500 ? 12 : 14, color: i === 4 ? ROOD : GOUD })),
  { id: "special", x: MID, y: 790, shape: "ster", size: 18, color: ROOD },
  { id: "uit-l", x: 41, y: 836, shape: "rond", size: 12, label: "500", fontSize: 11, color: ROOD }, { id: "poort", x: 526, y: 780, shape: "pijl", size: 12, angle: Math.PI / 2, color: GOUD },
  ...["l", "r"].map((n, i): Lamp => ({ id: `kuil-${n}`, x: i ? 462 : 106, y: 326, shape: "rond", size: 9, color: WIT })),
];

export const layout: Layout = {
  w: W, h: H,
  walls: [
    seg(L, 250, L, H + 40), seg(OUT, 250, OUT, H + 40), seg(R, 268, R, 796), seg(R, 858, R, H + 40),
    seg(R, 798, R, 856, "wall", { id: "poort", switched: true }),
    ...arc(304, 250, 282, 225, 180, 360),
    seg(OUT, 226, R, 268, "gate", { pass: [-0.72, -0.69], id: "baan" }),
    seg(178, 50, 206, 96, "rubber"), // houdt het schot van de plunjer boven de banen
    ...[206, 258, 310, 362].map((x) => seg(x, 96, x, 140, "rubber")),
    // Zijbanen D en E
    ...bank(["doel-d"], [32, 380], [32, 450], false), ...bank(["doel-e"], [536, 380], [536, 450], false),
    seg(L, 362, 32, 380), seg(32, 450, L, 466), seg(R, 362, 536, 380), seg(536, 450, R, 466),
    ...onder,
    ...mirror(onder, MID, () => "sling-r"),
    // Losse palen met rubber
    ...[[150, 690], [418, 690]].map(([x, y]) => seg(x, y, x, y + 0.01, "rubber", { r: 8 })),
  ],
  bumpers: [
    { id: "b1", x: 170, y: 250, r: 30 }, { id: "b2", x: 398, y: 250, r: 30 }, { id: "b3", x: 284, y: 300, r: 32 },
    { id: "b4", x: 158, y: 400, r: 28, kick: 480 }, { id: "b5", x: 410, y: 400, r: 28, kick: 480 },
  ],
  flippers: [
    { x: 200, y: 968, side: 1, length: 62, button: 0, rest: 0.46, up: -0.46 },
    { x: 368, y: 968, side: -1, length: 62, button: 1, rest: 0.46, up: -0.46 },
  ],
  spinners: [],
  sensors: [
    ...["a", "b", "c"].map((n, i) => ({ id: `boven-${n}`, ax: 208 + i * 52, ay: 118, bx: 256 + i * 52, by: 118, dir: [0, 1] as const })),
    { id: "uit-l", ax: L, ay: 830, bx: 61, by: 830, dir: [0, 1] }, { id: "uit-r", ax: 507, ay: 780, bx: R, by: 780, dir: [0, 1] },
    { id: "in-l", ax: 61, ay: 830, bx: 112, by: 830, dir: [0, 1] }, { id: "in-r", ax: 456, ay: 830, bx: 507, by: 830, dir: [0, 1] },
  ],
  holes: [
    { id: "muil", x: FACE.x, y: FACE.y + 34, r: 16, max: 900, eject: [60, 330], spread: 0.5 },
    { id: "kuil-l", x: 78, y: 300, r: 15, max: 1000, eject: [230, 160], spread: 0.2 }, { id: "kuil-r", x: 490, y: 300, r: 15, max: 1000, eject: [-230, 160], spread: 0.2 },
  ],
  ramps: [],
  plunger: { x: 566, y: 1024, left: 548, min: 1180, max: 1980 },
  lamps,
  aims: [
    { shot: "doel-e", flipper: 0, at: 56 }, { shot: "muil", flipper: 0, at: 26 }, { shot: "doel-d", flipper: 1, at: 56 }, { shot: "muil", flipper: 1, at: 26 },
  ],
};
