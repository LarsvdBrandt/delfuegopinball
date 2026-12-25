// Ripley's Believe It or Not! (Stern, 2004): waar alles zit, gemeten op een foto van de echte kast. De middelste helling komt uit in een tempel met drie uitgangen, op een verdieping linksboven.
import { arc, seg } from "../../build";
import type { Lamp, RampSpec } from "../../types";
import { bak, bumpers, doel, gat, helling, indeling, kom, lamp, muur, zijflipper, type Stuk } from "../stukken";
import mik from "./mik.json";

const ROOD = "#ff4a3a", GEEL = "#ffd23a", GROEN = "#6fe05a", BLAUW = "#58c0ff", ORANJE = "#ff9a2e", WIT = "#fff4dc", INKT = "#1c1016";
/** Hoogte van de vloer voor de tempel. */
export const DEK = 64;
export const BOVEN = ["boven-1", "boven-2", "boven-3"], UITGANG = ["tempel-a", "tempel-b", "tempel-c"], STEEN = [1, 2, 3, 4, 5].map((n) => `steen-${n}`);
/** De zeven werelddelen, van boven naar onder in de kolom. */
export const DEEL = ["AFRICA", "ANTARCTICA", "ASIA", "AUSTRALIA", "EUROPE", "NORTH AMERICA", "SOUTH AMERICA"] as const;
export const KOP = ["HEAD KNOWS", "ODDITORIUM", "BIGFOOT", "LIGHT LOCK", "MULTIBALL"] as const;
/** Waar de grote dingen staan: de stenen kop, het afgodsbeeldje en het schuifdoel. */
export const HOOFD = [238, 236] as const, IDOOL = [94, 706] as const, VARI = [386, 341] as const, TEMPEL = { x0: 40, x1: 186 };

const L1 = { layer: 1 }, post = (x: number, y: number) => seg(x, y, x, 256, "rubber", L1);
/** De dubbele ring van draad om de drie bumpers links: graden met de klok mee, 0 is rechts. */
export const RING = { x: 141, y: 505 } as const;
const om = (g: number): [number, number, number] => { const t = (g + 50) / 500, r = 74 + 20 * t, a = (g * Math.PI) / 180; return [RING.x + r * Math.cos(a), RING.y + r * Math.sin(a), 62 - 22 * t]; };
/** Van de tempel in een trechter, twee keer half om de bumpers heen, en dan naar de linker binnenbaan. */
const ring: RampSpec = { id: "ring", half: 24, end: 14, inLayer: 1, made: 0.3, outMax: 260, wireFrom: 0.04, path: [[114, 314, DEK], [115, 328, 64], [118, 344, 64], [136, 388, 63], ...Array.from({ length: 17 }, (_, i) => om(-50 + i * 30)), [84, 612, 38], [54, 648, 34], [46, 700, 26], [60, 748, 20], [83, 786, 14]] };
const omhoog = helling("tempel", 334, 294, { hoek: 0.04, lang: 128, top: 70, half: 25, draad: 1, outMax: 130, naar: [[336, 122, 72], [302, 80, 72], [250, 62, 70], [200, 66, 68], [172, 90, 65], [164, 122, DEK]] });
omhoog.ramps![0].outLayer = 1;
const op1 = (...p: [number, number][]) => p.slice(1).map(([x, y], i) => seg(p[i][0], p[i][1], x, y, "wall", L1));
const tempel: Stuk = {
  walls: [
    ...op1([206, 62], [160, 78], [118, 100], [84, 126], [58, 158], [40, 192], [40, 256], [90, 318]), ...op1([186, 142], [186, 256], [138, 318]), post(137, 192), post(88, 204),
    // De poort: dicht rolt de bal door naar A, open kan hij door B of C
    seg(186, 180, 137, 192, "wall", { id: "poort-c", hidden: true, switched: true, ...L1 }), seg(137, 192, 88, 204, "wall", { id: "poort-b", hidden: true, switched: true, ...L1 }),
  ],
  sensors: UITGANG.map((id, i) => ({ id, ax: [40, 88, 137][i], ay: 232, bx: [88, 137, 186][i], by: 232, dir: [0, 1] as const, ...L1 })),
  ramps: [ring],
};
/** Boven op de rechter helling liggen twee ballen op slot. Daarna een draadbaan boven de afschietbaan langs en het veld over naar links. */
export const SLOT = [570, 372] as const;
const rechts = helling("rechts", 436, 412, { hoek: 0.42, lang: 98, top: 72, half: 24, naar: [[490, 294, 74], [518, 274, 74], [550, 284, 73], [566, 312, 71], [570, 340, 68], [570, 366, DEK]] });
rechts.ramps![0].outLayer = 1;
const draad: RampSpec = { id: "draad", half: 18, end: 14, inLayer: 1, made: 0.9, outMax: 260, wireFrom: 0.02, path: [[570, 378, DEK], [570, 398, 64], [570, 420, 64], [570, 520, 61], [560, 590, 57], [520, 636, 52], [422, 666, 45], [305, 679, 37], [210, 692, 29], [138, 719, 22], [98, 754, 17], [84, 790, 14]] };
const spin = (id: string, ax: number, ay: number, bx: number, by: number): Stuk => ({ spinners: [{ id, ax, ay, bx, by }] });

export const stukken: Stuk[] = [
  bak(),
  // Rechtsboven: drie baantjes en drie bumpers. De vloer loopt af naar de rechterlus
  { walls: [seg(362, 28, 352, 104, "gate", { id: "klep", pass: [0.8, -0.6] }), ...[104, 104, 107, 122].map((y, i) => seg(352 + i * 46, y, 352 + i * 46, 148, "rubber")), seg(352, 151, 490, 151, "gate", { pass: [0, 1], hidden: true })],
    sensors: BOVEN.map((id, i) => ({ id, ax: 354 + i * 46, ay: 128, bx: 396 + i * 46, by: 128, dir: [0, 1] as const })), schoten: Object.fromEntries(BOVEN.map((id, i) => [id, { x: 375 + i * 46, y: 126, z: 6, r: 30, hoek: 0 }])) },
  bumpers([418, 214], [489, 204], [448, 276], [111, 480], [180, 472], [156, 557]), muur([352, 148], [360, 200], [360, 301], [492, 360], [488, 424]),
  // De binnenbocht van de lus om de achterkant
  { walls: arc(304, 250, 240, 184, 180, 262) }, muur([271, 68], [312, 70], [352, 104]),
  // Linkerlus, en de bovenste lus die er schuin van rechts in uitkomt. Twee grafstenen kijken naar de flipper rechtsboven
  muur([73, 414], [73, 358], [106, 381], [152, 406], [196, 432], [224, 440], [224, 516], [206, 532]),
  { sensors: [{ id: "lus-l", ax: 22, ay: 392, bx: 73, by: 392, dir: [0, -1] }], schoten: { "lus-l": { x: 47, y: 420, z: 8, hoek: -0.1 } } },
  { sensors: [{ id: "lus-boven", ax: 150, ay: 404, bx: 160, by: 352, dir: [-0.88, -0.47] }], schoten: { "lus-boven": { x: 192, y: 404, z: 8, hoek: -1.08 } } }, spin("spin-b", 112, 384, 124, 332),
  { walls: STEEN.slice(1, 3).map((id, i) => seg(228, 450 + i * 34, 228, 474 + i * 34, "target", { id })), schoten: Object.fromEntries(STEEN.slice(1, 3).map((id, i) => [id, { x: 228, y: 462 + i * 34, z: 12, r: 40, hoek: -Math.PI / 2 }])) },
  // De superjackpot, vlak boven de bovenste lus
  muur([212, 326], [184, 308], [160, 322], [164, 353], [218, 376]), muur([164, 353], [110, 324], [78, 297], [64, 262], [64, 250]), { ...gat("super", 182, 338, { r: 20, naar: [205, 588], uit: [30, 330] }), schoten: { super: { x: 190, y: 346, z: 8, r: 34, hoek: -1 } } },
  // De baan naar de stenen kop, met een grafsteen ernaast
  muur([212, 326], [208, 250], [214, 214], [238, 200], [262, 214], [271, 300], [276, 354]), gat("hoofd", ...HOOFD, { r: 22, uit: [10, 330], spreiding: 0.1 }), doel(STEEN[3], 291, 322, { breed: 19 }),
  omhoog, tempel,
  // Het schuifdoel
  doel("vari", ...VARI, { hoek: 0.16, breed: 42 }), muur([366, 304], [353, 388]), muur([412, 325], [400, 388]),
  // De rechter helling, met een draadbaan die het veld oversteekt naar links
  rechts, { ramps: [draad], holes: [{ id: "slot", x: SLOT[0], y: SLOT[1], r: 17, max: 900, layer: 1, outLayer: 1, eject: [0, 220], spread: 0 }] },
  // Rechterlus met een draaiend plaatje, en de flipper halverwege
  { sensors: [{ id: "lus-r", ax: 492, ay: 366, bx: 546, by: 366, dir: [0, -1] }], walls: [seg(492, 344, 546, 330, "wall", { id: "stop", hidden: true, switched: true })], schoten: { "lus-r": { x: 512, y: 452, z: 8, hoek: 0.3 } } }, spin("spin-r", 490, 404, 546, 404), zijflipper("r", 534, 506, { length: 62, rest: 1.15, up: 0.1 }),
  // Het luik in het midden: van onderen in, of van rechts door de zijkant
  gat("luik", 205, 562, { uit: [40, 330], spreiding: 0.1 }), muur([180, 604], [180, 546], [206, 532], [228, 540]), muur([230, 594], [230, 606]),
  { sensors: [{ id: "bozo", ax: 231, ay: 542, bx: 231, by: 592, dir: [-1, 0] }], schoten: { bozo: { x: 244, y: 570, z: 6, r: 30, hoek: -Math.PI / 2 } } },
  // Linksonder het beeldje en een grafsteen, rechtsonder de laatste
  kom("idool", ...IDOOL, { hoek: -0.6, breed: 54, diep: 12, r: 19, uit: [150, 280], spreiding: 0.08 }), doel(STEEN[0], 169, 612, { breed: 24, hoek: -0.35 }), doel(STEEN[4], 500, 660, { breed: 36, hoek: 0.6 }), muur([515, 638], [546, 622]),
];

const kol = (ids: readonly string[], p: readonly (readonly [number, number])[], o: Partial<Lamp> = {}): Lamp[] => ids.map((id, i) => lamp(id, ...p[i], o));
const n0 = (n: number, voor: string) => Array.from({ length: n }, (_, i) => `${voor}-${i + 1}`);
export const DEELLAMP = n0(7, "deel"), KOPLAMP = n0(5, "kop"), ZERK = n0(5, "zerk"), CEL = n0(9, "cel"), BLOK = n0(6, "blok"), LETTER = n0(7, "ripley"), BEELD = n0(5, "beeld"), RIJPIJL = n0(3, "rij"), KOLOM = n0(3, "kolom");
/** De kolom met werelddelen loopt schuin over het veld, van het schuifdoel naar het midden. */
export const KOLOMPLEK = [[360, 419], [355, 442], [350, 464], [344, 487], [338, 509], [332, 532], [326, 554], [319, 577], [312, 604], [306, 626]] as const;
/** Het raster van de tempel: drie bij drie. */
export const RASTER = { x: [266, 302, 338], y: [742, 772, 802] } as const;
/** De tekst op de lampjes onder en naast het raster. */
export const lampen: Lamp[] = [
  // Boven de drie baantjes, en de pijl naar de linkerlus
  ...kol(n0(3, "bonusx"), [[375, 82], [421, 84], [464, 96]], { size: 10, color: GEEL }), lamp("pijl-lus-l", 124, 662, { shape: "pijl", size: 12, angle: -0.5, color: WIT }),
  // De werelddelen, met een vraagteken, de extra bal en de special eronder
  ...kol([...DEELLAMP, "raadsel", "extra", "special"], KOLOMPLEK, { size: 9.5, color: GEEL }),
  // Vijf plaatjes op de baan naar de stenen kop
  ...KOPLAMP.map((id, i) => lamp(id, 239.5 + i * 1.9, 270 + i * 24.5, { shape: "balk", size: 22, label: KOP[i], fontSize: 7, color: ORANJE, ink: INKT })),
  // Een lampje bij elke grafsteen
  ...kol(ZERK, [[172, 645], [262, 462], [262, 496], [291, 348], [478, 690]], { shape: "ruit", size: 9, color: WIT }),
  // Middelste helling
  lamp("poort", 324, 318, { shape: "pijl", size: 8.5, angle: 0.1, color: GROEN }), lamp("kop-aan", 318, 354, { shape: "pijl", size: 8.5, angle: 0.12, color: GEEL }), lamp("pijl-tempel", 310, 397, { shape: "pijl", size: 14, angle: 0.12, color: ROOD }),
  // Bovenste lus en superjackpot: die wijzen naar links, voor de flipper rechtsboven
  lamp("miljoen", 252, 420, { shape: "pijl", size: 10, angle: -1.12, color: GEEL }), lamp("pijl-lus-boven", 302, 446, { shape: "pijl", size: 13, angle: -1.12, color: ROOD }), lamp("superbaan", 207, 351, { size: 9, color: GEEL }),
  // Het luik: twee pijlen van rechts, en een van onderen
  lamp("skill", 292, 524, { shape: "pijl", size: 11, angle: -1.75, color: BLAUW }), lamp("bozo-aan", 286, 556, { shape: "pijl", size: 11, angle: -1.5, color: BLAUW }), lamp("pijl-luik", 205, 622, { shape: "pijl", size: 12, color: GEEL }),
  // Rechter helling
  lamp("ripoff", 431, 449, { shape: "pijl", size: 8.5, angle: 0.3, color: GROEN }), lamp("slotpijl", 420, 485, { shape: "pijl", size: 8.5, angle: 0.32, color: GROEN }), lamp("pijl-rechts", 407, 527, { shape: "pijl", size: 14, angle: 0.34, color: ROOD }),
  // Rechterlus
  lamp("stop", 494, 446, { size: 9, color: ROOD }), lamp("pijl-lus-r", 471, 496, { shape: "pijl", size: 13, angle: 0.4, color: ORANJE }), lamp("pinguin", 453, 545, { shape: "pijl", size: 11, angle: 0.44, color: ORANJE }),
  // De beeldjes: samen tellen ze tot vijftien
  ...kol(BEELD, [[152, 785], [167, 760], [184, 736], [189, 784], [205, 759]], { size: 10.5, color: GROEN, ink: INKT }).map((l, i) => ({ ...l, label: `${i + 1}` })),
  ...kol(LETTER, [[252, 696], [280, 692], [308, 691], [336, 694], [364, 700], [390, 709], [414, 721]], { size: 11, color: GEEL, ink: INKT }).map((l, i) => ({ ...l, label: "RIPLEYS"[i] })),
  // Het raster, met de prijs voor elke rij, kolom en schuine lijn
  ...CEL.map((id, i) => lamp(id, RASTER.x[i % 3], RASTER.y[Math.floor(i / 3)], { shape: "ruit", size: 12, color: [ROOD, GEEL, BLAUW][i % 3] })),
  ...["?", "SUPER", "MILLION"].map((label, i) => lamp(RIJPIJL[i], 385, RASTER.y[i], { shape: "balk", size: 24, label, fontSize: 9, color: GROEN, ink: INKT })),
  lamp("schuin-l", 224, 836, { shape: "balk", size: 20, label: "XTRA BALL", fontSize: 6.5, color: GROEN, ink: INKT }), lamp("schuin-r", 380, 836, { shape: "balk", size: 20, label: "SPECIAL", fontSize: 7.5, color: GROEN, ink: INKT }),
  ...["POINTS", "TRIP", "2X"].map((label, i) => lamp(KOLOM[i], RASTER.x[i], 836, { shape: "balk", size: 16, label, fontSize: 8, color: GROEN, ink: INKT })),
  // De zes superjackpots: 1 met special, 2 met extra bal
  ...kol(BLOK, [[284, 870], [218, 880], [251, 896], [284, 914], [317, 896], [350, 880]], { size: 13, color: ROOD, ink: "#fff" }).map((l, i) => ({ ...l, label: `${i + 1}M`, fontSize: 11 })),
  lamp("opnieuw", 284, 967, { shape: "ster", size: 13, label: "AGAIN", color: ROOD, ink: "#fff" }), lamp("special-l", 41, 846, { shape: "ster", size: 11, color: ROOD }), lamp("special-r", 527, 846, { shape: "ster", size: 11, color: ROOD }),
];
export const plan = { ...indeling(stukken, lampen, mik), deck: DEK };
export { mik };
