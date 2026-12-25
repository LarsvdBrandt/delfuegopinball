// NBA (Stern, 2009): waar alles zit, gemeten op de plattegrond in de handleiding van Stern. Linksboven hangt de ring met het bord, in het midden ligt de draaischijf, en de doorzichtige helling loopt van rechts bovenlangs onder de ring door naar links.
import { seg } from "../../build";
import type { Lamp } from "../../types";
import { bak, doelen, helling, indeling, lamp, muur, paal, type Stuk } from "../stukken";
import mik from "./mik.json";

export const GEEL = "#ffd23e", ORANJE = "#ff8a2c", ROOD = "#ff3a26", BLAUW = "#6cb4ff", WIT = "#fff2dc", GROEN = "#4ade6a", GOUD = "#ffcf4a";
/** De zeven grote schoten, van links naar rechts. */
export const ZEVEN = ["lus-l", "rebound", "links", "allstar", "nba", "rechts", "lus-r"];
export const ALL = ["all-1", "all-2", "all-3"], STAR = ["star-1", "star-2", "star-3", "star-4"], MVP = ["mvp-1", "mvp-2", "mvp-3"];
/** Hoogte van de ring, waar hij hangt, en de draaischijf in het midden. */
export const DEK = 58, RING = [128, 102] as const, SCHIJF = { x: 283, y: 577, r: 54 };
/** De bal die altijd in zijn eigen gang ligt. */
export const VAST = [117, 366, -0.24] as const;

/** Het laatste stuk van de doorzichtige helling: onder de ring door, langs links naar de wissel. */
const ONDER = [[112, 112, 34], [78, 143, 34], [54, 184, 35], [44, 232, 36], [46, 284, 37], [62, 330, 38], [74, 366, 39], [71, 396, 40], [62, 418, 41]] as const;
/** De wissel: hier kiest een klepje tussen de linker en de rechter binnenbaan. */
export const WISSEL = [60, 428] as const;
const splits = (id: string, out: [number, number], eject: [number, number]) => ({ id, x: WISSEL[0], y: WISSEL[1], r: 17, layer: 1, max: 2400, out, eject, spread: 0, outLayer: 1 });

const links = helling("links", 183, 384, { hoek: -0.2, lang: 196, top: 60, half: 29, via: [[137, 160, 60]], naar: [[130, 117, DEK]], outMax: 200, draad: 0.74 });
links.ramps![0] = { ...links.ramps![0], end: 19, outLayer: 1, made: 0.8 };
const rechts = helling("rechts", 459, 414, { hoek: 0.34, lang: 66, top: 26, half: 25, draad: 1, outMax: 260, naar: [[487, 312, 34], [487, 262, 38], [474, 207, 39], [446, 156, 39], [404, 116, 39], [350, 92, 38], [288, 80, 37], [226, 79, 36], [168, 90, 35], ...ONDER] });
rechts.ramps![0] = { ...rechts.ramps![0], outLayer: 1, made: 0.62 };

export const stukken: Stuk[] = [
  bak(),
  // Bovenin loopt de baan rond. Een klepje stuurt de bal die van rechts komt naar de bumpers, van links kan hij erlangs
  muur([68, 276], [66, 226], [82, 164], [124, 122], [200, 88], [290, 76], [316, 108]),
  { walls: [seg(314, 26, 352, 82, "gate", { id: "poort", pass: [0.83, -0.56] }), seg(352, 82, 362, 172, "gate", { pass: [1, 0], hidden: true, id: "poort-2", switched: true })] },
  muur([362, 172], [354, 118], [384, 98], [428, 92], [470, 112], [498, 150], [503, 200], [502, 300], [500, 384], [498, 440], [486, 428]),
  // Links de baan omhoog, met de sensor onder de helling
  { sensors: [{ id: "lus-l", ax: 24, ay: 300, bx: 74, by: 300, dir: [0, -1] }], schoten: { "lus-l": { x: 64, y: 410, z: 8, hoek: -0.35 } } },
  // De gang met de vaste bal: je raakt de bal, en die schiet omhoog langs het lampje
  muur([97, 394], [68, 276]), muur([145, 387], [115, 262], [68, 276]),
  { walls: [seg(100, 366, 138, 357, "target", { id: "rebound", hidden: true }), seg(97, 366, 140, 356, "wall", { hidden: true, r: 1 })], schoten: { rebound: { x: 121, y: 384, z: 8, r: 40, hoek: -0.24 } } },
  // De stalen helling naar de ring. De bal valt erdoor en rolt over de doorzichtige helling terug
  muur([145, 387], [152, 392]), links,
  { holes: [{ id: "ring", x: RING[0], y: RING[1], r: 31, layer: 1, max: 2400, out: [109, 105], eject: [-640, 580], spread: 0, outLayer: 1 }] },
  { ramps: [{ id: "terug", half: 24, path: [[105, 109, 6], [96, 119, 38], ...ONDER.slice(1)], made: 0.5, outMax: 260, wireFrom: 0.98, inLayer: 1, outLayer: 1 }] },
  // Op die hoogte rond de ring en langs de zijkant kan de bal nergens heen
  { walls: [[150, 134, 160, 100], [160, 100, 150, 72], [150, 72, 112, 70], [112, 70, 84, 88], [18, 60, 18, 438]].map(([a, b, c, d]) => seg(a, b, c, d, "wall", { layer: 1, hidden: true })) },
  { holes: [splits("naar-l", [35, 430], [30, 260]), splits("naar-r", [70, 430], [20, 300])] },
  { ramps: [
    { id: "buis", half: 14, path: [[36, 435, 43], [40, 450, 43], [50, 482, 42], [55, 560, 38], [57, 660, 30], [66, 716, 25], [80, 756, 19], [84, 792, 12]], made: 0.5, outMax: 240, wireFrom: 1, inLayer: 1 },
    { id: "rails", half: 17, path: [[70, 435, 44], [72, 452, 44], [84, 484, 44], [112, 506, 44], [250, 583, 40], [388, 660, 36], [426, 684, 34], [450, 712, 28], [462, 742, 21], [472, 776, 14]], made: 0.5, outMax: 260, wireFrom: 0.02, inLayer: 1 },
  ] },
  // De drie valdoelen M-V-P langs de middenbaan, met daarachter de helling
  muur([213, 372], [230, 365]), doelen(MVP, [231, 361], [259, 270], { drop: true, diep: 10, tussen: 3 }), muur([249, 266], [218, 254], [192, 262], [160, 186], [150, 150], [124, 122]),
  // De bumpers, met tussen de bovenste twee het doel voor de superjackpot
  { bumpers: [[246, 133], [224, 232], [343, 210]].map(([x, y], i) => ({ id: `b${i + 1}`, x, y, r: 28, kick: 440 })) },
  { walls: [seg(290, 109, 316, 113, "target", { id: "ster" }), seg(290, 76, 288, 106), seg(316, 108, 318, 112)], schoten: { ster: { x: 303, y: 112, z: 12, r: 34, hoek: 0.06 } } },
  // Het All-Star-gat gooit de bal door de lucht naar de ring
  muur([318, 282], [384, 238], [364, 334]), muur([384, 238], [396, 193], [362, 172]), paal(318, 282, 5),
  { holes: [{ id: "allstar", x: 345, y: 318, r: 17, max: 2400, out: [336, 311], eject: [-810, -810], spread: 0, outLayer: 1 }], schoten: { allstar: { x: 342, y: 336, z: 6, r: 46, hoek: 0.16 } },
    ramps: [{ id: "worp", half: 15, path: [[333, 308, 12], [300, 275, 52], [262, 236, 84], [215, 189, 98], [172, 146, 90], [142, 116, DEK + 6]], made: 0.6, outMax: 160, wireFrom: 0.1, inLayer: 1, outLayer: 1 }] },
  // De lange gang ernaast, met bovenin het N-B-A-gat
  muur([396, 193], [398, 158], [416, 148], [440, 154], [414, 418], [434, 408]),
  { holes: [{ id: "nba", x: 418, y: 178, r: 17, max: 2400, eject: [-50, 420], spread: 0.05 }], schoten: { nba: { x: 392, y: 392, z: 6, r: 44, hoek: 0.12 } } },
  // De doorzichtige helling, en rechts de baan omhoog
  rechts,
  { sensors: [{ id: "lus-r", ax: 502, ay: 330, bx: 545, by: 330, dir: [0, -1] }], schoten: { "lus-r": { x: 522, y: 430, z: 8, hoek: 0.12 } } },
  // De twee rijen doelen: A-L-L links, S-T-A-R rechts, met een rubber eronder
  muur([22, 474], [52, 508], [62, 526]), doelen(ALL, [41, 642], [63, 530], { diep: 9, tussen: 4 }), muur([40, 646], [38, 664], [64, 700], [40, 716], [22, 734]),
  muur([546, 434], [528, 510], [511, 558]), doelen(STAR, [512, 563], [531, 654], { diep: 9, tussen: 3 }), muur([532, 658], [534, 668], [506, 698], [530, 716], [546, 734]),
  // De draaischijf
  { fields: [{ id: "schijf", x: SCHIJF.x, y: SCHIJF.y, r: SCHIJF.r + 4, pull: -900, swirl: 7000 }] },
];

const PIJL = { size: 14, color: ROOD, shape: "driehoek" } as const, MAND = { size: 15, color: ORANJE }, LETTER = { size: 11, color: GEEL, fontSize: 15 }, HOOP = { size: 11, color: WIT, ink: "#c81e1c", fontSize: 14 };
export const lampen: Lamp[] = [
  // Een pijl voor elk van de zeven schoten
  ...([[104, 446, -0.3], [147, 457, -0.24], [204, 434, -0.18], [310, 396, 0.14], [375, 402, 0.12], [436, 484, 0.3], [504, 488, 0.22]] as const).map(([x, y, angle], i) => lamp(`pijl-${ZEVEN[i]}`, x, y, { ...PIJL, angle })),
  // De drie soorten schoten op de ring
  lamp("mand-1", 212, 474, MAND), lamp("mand-2", 300, 436, MAND), lamp("mand-3", 420, 523, MAND),
  lamp("kies", 290, 471, { size: 12, color: GEEL, shape: "ster" }),
  lamp("klaar", 366, 442, { size: 13, color: GROEN, label: "MULTI", fontSize: 9 }), ...["N", "B", "A"].map((label, i) => lamp(`nba-${i + 1}`, 332 + i * 25, 468 + i * 5.5, { size: 10, color: WIT, ink: "#1a2f8a", label, fontSize: 13 })),
  ...([[277, 289], [272, 320], [267, 351]] as const).map(([x, y], i) => lamp(`letter-${i + 1}`, x, y, { size: 13, color: WIT, label: "MVP"[i], fontSize: 16 })),
  ...([[479, 260, WIT], [484, 297, GEEL], [482, 333, ORANJE], [474, 369, ROOD]] as const).map(([x, y, color], i) => lamp(`fire-${i + 1}`, x, y, { size: 13, color, label: "FIRE"[i], fontSize: 17 })),
  lamp("extra", 409, 247, { size: 12, color: ORANJE, shape: "ster" }), lamp("vrij", 401, 293, { size: 12, color: ROOD }),
  lamp("rebound", 99, 314, { size: 12, color: GEEL }), lamp("ster-aan", 286, 176, { size: 13, color: ROOD, shape: "driehoek", angle: 0.12 }),
  // Zes All-Star-spellen rond de draaischijf, met de klok mee
  ...([[242, 512, ORANJE], [325, 512, ROOD], [373, 577, ROOD], [325, 644, GROEN], [242, 644, BLAUW], [193, 577, GEEL]] as const).map(([x, y, color], i) => lamp(`spel-${i + 1}`, x, y, { size: 12, color })),
  ...([[91, 556], [88, 587], [84, 618]] as const).map(([x, y], i) => lamp(`all-l${i + 1}`, x, y, { ...LETTER, label: "ALL"[i] })),
  ...([[483, 569], [487, 600], [489, 632], [492, 662]] as const).map(([x, y], i) => lamp(`star-l${i + 1}`, x, y, { ...LETTER, label: "STAR"[i] })),
  // H-O-O-P in de vier banen onderin
  lamp("hoop-1", 41, 800, { ...HOOP, label: "H" }), lamp("hoop-2", 84, 838, { ...HOOP, label: "O" }), lamp("hoop-3", 484, 838, { ...HOOP, label: "O" }), lamp("hoop-4", 527, 800, { ...HOOP, label: "P" }),
  // De finale, en de zes kampioensringen eromheen
  lamp("finale", 285, 766, { size: 26, color: GOUD }),
  ...([[217, 804], [217, 852], [217, 901], [353, 804], [353, 852], [353, 901]] as const).map(([x, y], i) => lamp(`kring-${i + 1}`, x, y, { size: 13, color: GOUD })),
  lamp("opnieuw", 284, 988, { size: 12, color: ORANJE }),
];
export { mik };
export const plan = { ...indeling(stukken, lampen, mik), deck: DEK };
