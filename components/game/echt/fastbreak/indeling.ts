// NBA Fastbreak (Bally, 1997): waar alles zit, gemeten op de plattegrond in de handleiding. Vijf schoten spellen S-H-O-O-T, bovenin staat de ring met vier plekken eronder, rechts de bumpers.
import { seg } from "../../build";
import type { Lamp } from "../../types";
import { bak, doelen, gat, helling, indeling, lamp, muur, rij, type Stuk } from "../stukken";
import mik from "./mik.json";

export const GEEL = "#ffd23e", ORANJE = "#ff9a3c", ROOD = "#ff4a3c", BLAUW = "#6cc4ff", WIT = "#fff4da", PAARS = "#c9a0ff";
/** De vijf grote schoten, van links naar rechts: S, H, O, O, T. */
export const VIJF = ["lus-l", "links", "midden", "rechts", "lus-r"];
export const DRIE = ["drie-1", "drie-2", "drie-3"], PASS = ["pass-1", "pass-2"], PLEK = ["plek-1", "plek-2", "plek-3", "plek-4"];
/** Hoogte van de ring. */
export const DEK = 62, RING = [269, 190] as const;
/** De vier plekken onder de ring waar de bal blijft liggen. */
export const VLOER = [[100, 230], [200, 288], [338, 288], [420, 226]] as const;
/** Het klepje boven in de lus, en de twee klepjes in de zijbanen. */
const LUS = [[398, 35], [424, 100]] as const;

/** Van een plek schuin omhoog naar de ring. */
const worp = (i: number): Stuk => {
  const [x, y] = VLOER[i], dx = RING[0] - x, dy = RING[1] - y, d = Math.hypot(dx, dy), p = (s: number, z: number) => [x + (dx / d) * s, y + (dy / d) * s, z] as const;
  return { ramps: [{ id: `worp-${i + 1}`, half: 15, path: [p(10, 14), p(d * 0.35, 40), p(d * 0.7, DEK + 6), p(d - 14, DEK)], made: 0.5, outMax: 130, wireFrom: 0.1, inLayer: 1, outLayer: 1 }] };
};
const plek = (i: number) => { const [x, y] = VLOER[i], dx = RING[0] - x, dy = RING[1] - y, d = Math.hypot(dx, dy); return { id: PLEK[i], x, y, r: 19, max: 2400, eject: [(dx / d) * 1050, (dy / d) * 1050] as const, spread: 0, out: [x + (dx / d) * 6, y + (dy / d) * 6] as const, outLayer: 1 }; };

const links = helling("links", 193, 500, { hoek: -0.33, lang: 112, top: 58, half: 29, naar: [[152, 386, 54]], outMax: 260, draad: 1 }), midden = helling("midden", 283, 492, { hoek: -0.02, lang: 214, top: 66, half: 27, naar: [[272, 236, 64], [269, 206, DEK]], outMax: 150, draad: 1 });
links.ramps![0] = { ...links.ramps![0], outLayer: 1, made: 0.7 }; midden.ramps![0] = { ...midden.ramps![0], outLayer: 1, made: 0.8 };
const splits = (id: string, out: [number, number], eject: [number, number]) => ({ id, x: 151, y: 378, r: 18, layer: 1, max: 2400, out, eject, spread: 0, outLayer: 1 });

/** De bocht boven in de rechter helling: een halve cirkel over de bumpers terug naar voren. */
const BOCHT = [0.42, 0.87, 1.32, 1.78, 2.23, 2.69, Math.PI].slice(1).map((f, i) => [484.2 - 29.8 * Math.cos(f), 413.2 - 29.8 * Math.sin(f), 60 - i * 0.6] as const);

export const stukken: Stuk[] = [
  bak(),
  // Links: de kraam van Bob, en daarnaast de linker lus
  muur([22, 262], [46, 363], [73, 463], [106, 595]), muur([73, 470], [50, 484], [39, 506], [37, 568], [61, 647], [100, 704], [22, 722]),
  gat("bob", 63, 513, { uit: [190, 420], r: 17, spreiding: 0.05 }), { schoten: { bob: { x: 76, y: 560, z: 8, r: 36, hoek: -0.45 } } },
  muur([163, 512], [151, 500], [118, 405], [82, 262]), muur([82, 262], [83, 205], [90, 180], [103, 158]),
  { sensors: [{ id: "lus-l", ax: 38, ay: 330, bx: 98, by: 330, dir: [-0.25, -0.97] }], schoten: { "lus-l": { x: 122, y: 500, z: 8, hoek: -0.3 } } },
  { walls: [seg(59, 138, 103, 158, "gate", { id: "poort-l", pass: [0.41, -0.91] })] },
  // De linker helling: rechtdoor met een grote bocht naar de ring, of meteen terug over de lange rails
  links, { holes: [splits("op-ring", [128, 388], [-620, -1370]), splits("op-rail", [160, 368], [30, -820])] },
  { ramps: [
    { id: "haak", half: 20, path: [[123, 379, 28], [119, 368, 52], [108, 342, 61], [92, 290, 64], [74, 228, 68], [67, 178, 70], [88, 128, 70], [124, 98, 70], [175, 72, 70], [245, 54, 70], [318, 60, 70], [366, 96, 70], [382, 146, 68], [360, 184, 65], [318, 197, 63], [282, 191, DEK]], made: 0.93, outMax: 130, wireFrom: 0.02, inLayer: 1, outLayer: 1 },
    { id: "rail", half: 20, path: [[160, 360, 26], [162, 349, 50], [168, 334, 58], [192, 317, 59], [222, 330, 57], [236, 364, 55], [228, 404, 52], [196, 500, 44], [156, 620, 34], [112, 726, 22], [88, 772, 14]], made: 0.3, outMax: 260, wireFrom: 0.02, inLayer: 1 },
  ] },
  // De middelste helling komt recht op de ring uit; de bal valt erdoor en rolt naar de bumpers
  midden, { holes: [{ id: "ring", x: RING[0], y: RING[1], r: 20, layer: 1, max: 2400, out: [288, 326], eject: [140, 60], spread: 0.1 }], walls: [[238, 160, 300, 160], [300, 160, 300, 222], [300, 222, 238, 222], [238, 222, 238, 160]].map(([a, b, c, d]) => seg(a, b, c, d, "wall", { layer: 1, hidden: true })) },
  // Onder de ring: vier plekken op een rij, dicht aan de onderkant
  muur([82, 238], [92, 253], [110, 254], [130, 268], [170, 305], [200, 310], [234, 303], [270, 292], [306, 303], [338, 310], [356, 308], [396, 268], [410, 250], [434, 248], [445, 236], [452, 112]),
  { holes: PLEK.map((_, i) => plek(i)) }, ...PLEK.map((_, i) => worp(i)),
  // Boven de lus: het klepje, en het dak boven de bumpers
  muur([424, 100], [455, 112], [488, 142], [503, 184]),
  { walls: [seg(...LUS[0], ...LUS[1], "gate", { id: "lusklep", pass: [0.93, -0.38] }), seg(...LUS[0], ...LUS[1], "gate", { id: "stop", switched: true }), seg(562, 250, 496, 270, "gate", { id: "poort-r", pass: [-0.3, -0.95] })] },
  // De bumpers, en het gootje van de ring naar de onderste
  { bumpers: [[345, 415, 28], [468, 319, 26], [463, 392, 28]].map(([x, y, r], i) => ({ id: `b${i + 1}`, x, y, r, kick: 470 })) }, muur([250, 306], [264, 334], [300, 362], [326, 380], [312, 402], [312, 442], [342, 474]),
  // De drie doelen om de hellingen heen
  doelen(["drie-1"], [225, 489], [252, 487], { tussen: 0 }), doelen(["drie-2"], [316, 487], [338, 487], { tussen: 0 }), doelen(["drie-3"], [440, 520], [462, 510], { tussen: 0 }),
  // De rechter helling loopt over de bumpers en langs de rechterkant terug
  helling("rechts", 413, 500, { hoek: 0.42, lang: 108, top: 60, half: 21, via: [...BOCHT, [514, 470, 54], [516, 520, 49], [523, 565, 44]], naar: [[541, 612, 39], [547, 658, 33], [534, 716, 25], [513, 760, 18], [484, 796, 12]], draad: 1 }),
  // De rechter lus, met daaronder de twee gele doelen
  muur([462, 508], [484, 452], [496, 420], [496, 372], [488, 355], [499, 338], [499, 282], [505, 268], [458, 283]), muur([546, 430], [532, 490], [508, 552], [496, 576]),
  { sensors: [{ id: "lus-r", ax: 498, ay: 385, bx: 546, by: 385, dir: [0, -1] }], schoten: { "lus-r": { x: 492, y: 516, z: 8, hoek: 0.36 } } },
  doelen(PASS, [498, 582], [531, 654], { tussen: 4 }), muur([534, 660], [535, 722]),
];

const RUND = { size: 12, color: WIT }, LETTER = { size: 16, color: ORANJE, fontSize: 20 }, START = { size: 11, color: BLAUW };
export const lampen: Lamp[] = [
  // S-H-O-O-T op vijf basketballen
  ...([["S", 136, 565], ["H", 209, 544], ["O", 286, 534], ["O", 386, 549], ["T", 461, 582]] as const).map(([label, x, y], i) => lamp(`shoot-${i + 1}`, x, y, { ...LETTER, label })),
  lamp("verf-l", 179, 610, RUND), lamp("alley-l", 186, 641, START),
  lamp("slam", 222, 581, RUND), lamp("snel-l", 231, 611, START), lamp("drie-links", 239, 643, { size: 12, color: GEEL, label: "3", fontSize: 16 }),
  lamp("vrij", 286, 570, { ...RUND, label: "1" }), lamp("alley", 286, 602, RUND), lamp("snel", 286, 634, RUND), lamp("tip", 286, 666, RUND), lamp("drie-midden", 286, 700, { size: 13, color: GEEL, label: "3", fontSize: 17 }),
  lamp("slam-r", 371, 585, START), lamp("snel-r", 360, 616, START), lamp("verf-r", 446, 617, RUND), lamp("tip-r", 433, 647, START),
  ...([["3", 242, 511], ["P", 325, 511], ["T", 441, 540]] as const).map(([label, x, y], i) => lamp(`letter-${i + 1}`, x, y, { size: 9, color: PAARS, label, fontSize: 11 })),
  // De kraam: wat er te halen is
  lamp("extra", 98, 628, { size: 12, color: ORANJE, shape: "ster" }), ...([[143, 703], [155, 733], [175, 762], [195, 792]] as const).map(([x, y], i) => lamp(`eten-${i + 1}`, x, y, { size: 12, color: GEEL, ...(i === 2 ? { label: "?", fontSize: 16 } : {}) })),
  // Vier opdrachten van de bumpers
  ...([[417, 682], [402, 715], [387, 748], [372, 781]] as const).map(([x, y], i) => lamp(`hoops-${i + 1}`, x, y, { size: 12, color: GEEL })),
  // Kampioensringen
  ...([[461, 702], [484, 715], [453, 726], [477, 738]] as const).map(([x, y], i) => lamp(`ring-${i + 1}`, x, y, { size: 9, color: GEEL })),
  lamp("licht-1", 478, 634, { size: 9, color: ROOD, shape: "driehoek", angle: 0.8 }), lamp("licht-2", 503, 676, { size: 9, color: ROOD, shape: "driehoek", angle: 0.8 }),
  // De vier combinaties boven de beker
  ...([[235, 756], [269, 746], [304, 746], [338, 756]] as const).map(([x, y], i) => lamp(`combo-${i + 1}`, x, y, { size: 11, color: BLAUW })),
  // Zes opdrachten rond de beker: combinaties, bumpers, 20 punten, worpen, multiballs, kraam
  ...([[286, 794], [345, 823], [345, 880], [286, 908], [228, 880], [228, 823]] as const).map(([x, y], i) => lamp(`taak-${i + 1}`, x, y, { size: 15, color: ORANJE, ...(i === 2 ? { label: "20", fontSize: 16 } : i === 3 ? { label: "1-2-3", fontSize: 11 } : {}) })),
  lamp("rond-1", 208, 913, { size: 11, color: ROOD }), lamp("rond-2", 188, 938, { size: 11, color: ROOD }),
  lamp("worp-2", 252, 940, { size: 11, color: BLAUW, label: "2" }), lamp("worp-3", 286, 949, { size: 11, color: BLAUW, label: "3" }), lamp("worp-1", 320, 940, { size: 11, color: BLAUW, label: "1" }),
  lamp("in-l", 84, 800, { size: 9, color: WIT }), lamp("in-r", 484, 826, { size: 9, color: WIT }), lamp("uit-l", 41, 846, { size: 10, color: ROOD }), lamp("uit-r", 527, 846, { size: 10, color: ROOD, label: "$", fontSize: 14 }),
  // De vier plekken: geel is raak geweest, rood is de verdediger
  ...([[137, 246], [228, 280], [310, 280], [385, 246]] as const).flatMap(([x, y], i) => [lamp(`vak-${i + 1}`, x, y, { size: 9, color: GEEL }), lamp(`wacht-${i + 1}`, x, y, { size: 9, color: ROOD, double: true })]),
  lamp("opnieuw", 286, 988, { size: 11, color: ORANJE }),
];
export { mik };
export const plan = { ...indeling(stukken, lampen, mik), deck: DEK };
