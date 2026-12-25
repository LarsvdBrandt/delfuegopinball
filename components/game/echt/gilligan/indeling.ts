// Gilligan's Island (Bally, 1991): waar alles zit, gemeten op een foto van de echte kast. De helling komt uit op een draaiend eiland, dat de bal om en om links en rechts weer omlaag stuurt.
import { seg } from "../../build";
import type { Lamp } from "../../types";
import { bak, bumpers, doelen, gat, helling, indeling, klep, kom, lamp, muur, pijl, rij, type Stuk } from "../stukken";
import mik from "./mik.json";

export const GEEL = "#ffd23a", ROOD = "#ff4a34", BLAUW = "#3fc4ff", GROEN = "#4fe04a", WIT = "#fff6e0", ORANJE = "#ff9a3a";
/** Hoogte van het eiland, en waar het draait. */
export const DEK = 62, EILAND = [135, 205] as const;
export const ANANAS = ["ananas-1", "ananas-2", "ananas-3"], KOKOS = ["kokos-1", "kokos-2", "kokos-3"], LAGOON = Array.from({ length: 6 }, (_, i) => `lagoon-${i + 1}`);
/** De zeven ingrediënten, op volgorde van de lampjes. */
export const SPUL = ["ananas", "schelp", "touw", "kop", "ei", "banaan", "kokos"] as const;
/** De vormen op het veld waar een plaat op ligt: links met de ananassen, rechts bij het touw, en de hut achter de kokosnoten. */
export const LINKS = [[22, 236], [62, 280], [84, 335], [100, 395], [112, 450], [128, 516], [100, 640], [34, 704], [22, 712]] as const;
export const RECHTS = [[546, 500], [497, 612], [470, 694], [533, 738], [546, 742]] as const;
export const HUT = [[414, 424], [420, 385], [402, 361], [374, 372], [345, 302], [392, 320], [440, 332], [472, 366], [490, 410], [490, 503], [476, 538], [464, 522]] as const;

const omhoog = helling("jungle", 219, 454, { hoek: -0.17, lang: 192, top: 60, naar: [[155, 227, DEK]], outMax: 240, draad: 1 });
omhoog.ramps![0].outLayer = 1;
const [EX, EY] = EILAND, geul = (id: string, vx: number, vy: number): Stuk => ({ holes: [{ id, x: EX, y: EY - 3, r: 13, layer: 1, max: 2400, eject: [vx, vy], spread: 0, outLayer: 1 }] });
const eiland: Stuk = {
  ramps: [
    { id: "glij-l", half: 22, path: [[EX - 14, EY + 26, DEK], [101, 300, 60], [74, 390, 56], [52, 480, 50], [42, 570, 42], [50, 650, 34], [70, 715, 25], [83, 770, 14]], made: 0.2, outMax: 260, wireFrom: 0.04, inLayer: 1 },
    { id: "glij-r", half: 22, path: [[EX + 30, EY + 2, DEK], [260, 220, 66], [352, 256, 68], [432, 290, 66], [484, 348, 62], [507, 430, 56], [512, 520, 48], [505, 610, 38], [492, 700, 27], [485, 770, 14]], made: 0.2, outMax: 260, wireFrom: 0.03, inLayer: 1 },
  ],
};

export const stukken: Stuk[] = [
  bak({ kickback: true }), klep(304),
  // Rechtsboven: het gat met vier prijzen en de drie rode bumpers
  bumpers([390, 248], [492, 195], [500, 292]), gat("top", 437, 128, { uit: [-150, 260], r: 17 }), muur([546, 268], [530, 290], [531, 318], [546, 346]),
  // Links: de baan van de schildpad loopt achter het eiland langs omhoog
  muur([24, 236], [62, 280], [84, 335], [100, 395], [112, 450], [128, 514]), doelen(ANANAS, [104, 630], [130, 522], { tussen: 4 }), muur([98, 638], [34, 704], [22, 712]),
  muur([167, 446], [150, 392], [135, 336], [118, 280], [118, 250], [132, 191], [172, 140], [233, 107], [304, 95]),
  { sensors: [{ id: "schildpad", ax: 84, ay: 335, bx: 135, by: 335, dir: [-0.35, -0.94] }], schoten: { schildpad: { x: 136, y: 446, z: 8, hoek: -0.32 } } },
  doelen(["banaan"], [166, 455], [189, 459], { muur: false, tussen: 0 }), muur([164, 442], [165, 450], [190, 454], [192, 462]),
  omhoog, eiland, geul("eiland-l", -130, 300), geul("eiland-r", 700, 20),
  // Midden: de lagune, een geul met drie blauwe doelen aan elke kant
  kom("lagune", 313, 308, { breed: 62, uit: [6, 330] }), muur([282, 322], [272, 440], [262, 457], [247, 452]), muur([344, 322], [351, 420]),
  doelen(LAGOON.slice(0, 3), [275, 434], [284, 330], { muur: false, tussen: 3 }), doelen(LAGOON.slice(3), [342, 330], [348, 416], { muur: false, tussen: 3 }),
  // Rechts ernaast de ketel, en de hut met de drie kokosnoten
  kom("ketel", 392, 398, { hoek: 0.26, breed: 48, uit: [-90, 330] }), muur([351, 420], [357, 426], [365, 405]),
  doelen(KOKOS, [415, 427], [463, 519], { tussen: 3 }), muur([464, 522], [476, 538], [490, 503], [490, 410], [472, 366], [440, 332], [392, 320], [345, 302], [315, 262], [312, 180], [304, 95]),
  { sensors: [{ id: "touw", ax: 490, ay: 440, bx: 546, by: 440, dir: [0, -1] }], schoten: { touw: { x: 514, y: 500, z: 8, hoek: 0.12 } } },
  muur([546, 500], [497, 612], [470, 694], [533, 738], [546, 742]),
  // De krimpkop zit boven de linker driehoek
  { walls: [...muur([112, 718], [101, 728], [101, 752], [106, 790]).walls!, seg(113, 722, 115, 746, "target", { id: "kop" })], schoten: { kop: { x: 114, y: 734, z: 12, r: 32, hoek: -0.85 } } },
  // Een iets smallere buitenbaan links
  muur([60, 770], [55, 754]),
];

/** Het perkament met het recept. */
export const RECEPT = [300, 696] as const;
export const lampen: Lamp[] = [
  { ...pijl(stukken, "jungle", { color: WIT, size: 17 }), x: 240, y: 556 }, { ...pijl(stukken, "ketel", { color: ORANJE, size: 16 }), x: 362, y: 460, angle: 0.32 },
  { ...pijl(stukken, "lagune", { color: BLAUW, size: 11 }), x: 309, y: 478 }, { ...pijl(stukken, "touw", { color: ORANJE, size: 14 }), x: 452, y: 612, angle: 0.24 },
  // De eieren in de linker baan, en de vier prijzen om het gat
  ...rij("ei", "   ", [148, 496], [118, 412], { size: 10, color: WIT }),
  ...["", "500", "+", "1M"].map((label, i) => lamp(`top-${i + 1}`, [402, 425, 450, 473][i], [87, 75, 75, 87][i], { size: 10, color: GEEL, fontSize: 9.5, ...(label ? { label } : {}) })),
  // Zes driehoeken in de geul
  ...rij("letter", "LAGOON", [313, 336], [309, 446], { size: 10, color: BLAUW, shape: "driehoek", fontSize: 10 }),
  ...ANANAS.map((id, i) => lamp(`lamp-${id}`, [164, 158, 151][i], [566, 597, 628][i], { size: 12, color: GEEL })),
  lamp("lamp-banaan", 191, 490, { size: 12, color: GEEL }),
  ...KOKOS.map((id, i) => lamp(`lamp-${id}`, [385, 399, 413][i], [490, 520, 550][i], { size: 12, color: WIT })),
  // Het recept
  ...SPUL.map((s, i) => lamp(`spul-${s}`, [252, 299, 345, 252, 299, 252, 290][i], [654, 658, 680, 692, 700, 730, 748][i], { size: 16, color: GEEL })),
  // De weg naar de top: 1 tot 5 miljoen, en de schat
  ...["1", "2", "3", "4", "5"].map((label, i) => lamp(`kona-${i + 1}`, [222, 243, 284, 325, 346][i], [850, 810, 802, 810, 850][i], { size: 16, color: GROEN, shape: "driehoek", angle: [-0.6, -0.25, 0, 0.25, 0.6][i], label, fontSize: 15 })),
  lamp("schat", 284, 922, { size: 15, color: GEEL, label: "50", fontSize: 15 }),
  // Wat de duwer waard is, onder elkaar in de linker buitenbaan
  ...["250", "500", "", "2M", ""].map((label, i) => lamp(`duw-${i + 1}`, [44, 41, 41, 41, 41][i], 738 + i * 24, { size: 10.5, color: i > 2 ? ROOD : WIT, fontSize: 9, ...(label ? { label } : {}) })),
  lamp("in-l", 83, 822, { size: 9, color: GEEL }), lamp("in-r", 485, 822, { size: 9, color: GEEL }), lamp("uit-r", 527, 792, { size: 11, color: ROOD, label: "500", fontSize: 9 }),
  lamp("opnieuw", 284, 989, { size: 11, color: ROOD }),
];
export { mik };
export const plan = { ...indeling(stukken, lampen, mik), deck: DEK };
