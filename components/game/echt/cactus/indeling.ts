// Cactus Canyon (Bally, 1998), opgemeten van de echte kast. De indeling is van beide uitvoeringen: de gewone en Continued.
import { seg } from "../../build";
import type { Lamp, LampShape } from "../../types";
import { baan, bak, boog, bumpers, doel, doelen, gang, helling, indeling, kom, lamp, muur, pijl, rij, rubber, type Stuk } from "../stukken";
import mik from "./mik.json";

const GEEL = "#ffd23c", ROOD = "#ff4a2c", GROEN = "#4fe07a", BLAUW = "#58c4ff", WIT = "#fff4dc", ROZE = "#ff6fc4", ORANJE = "#ff9430";
/** De vijf grote schoten, van links naar rechts. */
export const GROOT = ["lus", "rivier", "trein", "truc", "bank"], BOEF = ["boef-1", "boef-2", "boef-3", "boef-4"], PISTOOL = ["pistool-l", "pistool-l2", "pistool-r", "pistool-r2"];
export { mik };

type Punt3 = [number, number, number];
/** De trein en de bank komen rechts samen en rollen over hetzelfde stuk terug. */
const SAMEN: Punt3[] = [[556, 344, 60], [548, 430, 54], [527, 520, 49], [508, 610, 43], [494, 700, 34], [485, 780, 18]];
/** Een nette halve bocht van links naar rechts (of terug), op hoogte z. */
const keer = (x0: number, x1: number, y: number, z: number): Punt3[] => Array.from({ length: 7 }, (_, i) => { const a = (Math.PI * i) / 6; return [(x0 + x1) / 2 + ((x0 - x1) / 2) * Math.cos(a), y - (Math.abs(x1 - x0) / 2) * Math.sin(a), z]; });
/** Twee doelen op de hoek van de gebouwen naast het veld. */
const pistolen = (kant: "l" | "r"): Stuk[] => {
  const x = (v: number) => (kant === "l" ? v : 568 - v), id = `pistool-${kant}`;
  return [
    muur([x(22), 524], [x(74), 590], [x(76), 596]), doelen([id], [x(78), 600], [x(84), 630], { muur: false, tussen: 0 }), muur([x(85), 634], [x(86), 640]),
    doelen([`${id}2`], [x(87), 644], [x(93), 674], { muur: false, tussen: 0 }), muur([x(94), 678], [x(92), 688], [x(22), 716]),
  ];
};

export const stukken: Stuk[] = [
  bak(),
  // Bovenin links: twee baantjes met een klepje, en de drie bumpers
  { walls: [seg(118, 52, 146, 104, "gate", { id: "klep", pass: [0.8, -0.6] })], sensors: ([[148, 188], [192, 232]] as const).map(([a, b], i) => ({ id: `boven-${i + 1}`, ax: a, ay: 112, bx: b, by: 112, dir: [0, 1] as const })), schoten: { "boven-1": { x: 168, y: 112, z: 6, r: 28, hoek: 0 }, "boven-2": { x: 212, y: 106, z: 6, r: 28, hoek: 0 } } },
  rubber([146, 104], [146, 130]), rubber([190, 94], [190, 126]), rubber([234, 84], [234, 116]),
  bumpers([134, 212, 25], [216, 178, 25], [190, 268, 25]),
  baan("lus", "l", { breed: 58, boven: 250, melder: 380, onder: 452 }), muur([80, 250], [86, 204], [108, 160], [144, 134]),
  helling("rivier", 163, 452, { hoek: -0.42, lang: 130, top: 70, draad: 1, half: 26, via: [[107, 292, 68], ...keer(107, 43, 246, 68), [43, 310, 65]], naar: [[43, 400, 58], [45, 500, 51], [50, 600, 43], [63, 700, 34], [83, 780, 18]] }),
  doel("kroes", 108, 448, { breed: 28 }), muur([80, 452], [94, 448]), muur([122, 448], [134, 456]), muur([80, 336], [129, 373]),
  kom("mijn", 226, 352, { breed: 46, diep: 18, uit: [40, 330] }),
  helling("trein", 291, 330, { lang: 140, top: 84, draad: 1, half: 26, via: [[298, 128, 84], [336, 84, 84], [396, 66, 84], [456, 78, 82], [508, 122, 78], [540, 190, 72], [554, 264, 65]], naar: SAMEN }),
  // De saloon: een deur met de bandiet, en de rechter lus eromheen
  muur([326, 300], [326, 180], [338, 146], [381, 122], [424, 146], [436, 180], [436, 296], [404, 408]),
  doel("bart", 381, 268, { breed: 64 }), muur([326, 292], [349, 268]), muur([413, 268], [436, 292]),
  gang("truc", 429, 412, { hoek: 0.26, breed: 50, lang: 108 }), muur([492, 236], [486, 176], [466, 128], [436, 102]),
  helling("bank", 480, 458, { hoek: 0.12, lang: 120, top: 64, draad: 1, half: 26, via: keer(493, 557, 286, 62), naar: SAMEN }),
  // Schuine wanden achter de schoten: daar blijft geen bal liggen
  muur([326, 214], [262, 264], [228, 312], [203, 334]), muur([546, 268], [483, 312]), muur([546, 424], [511, 453]),
  // Vier boeven die opspringen
  ...BOEF.map((id, i): Stuk => doelen([id], ([[138, 512], [235, 498], [333, 422], [430, 452]] as [number, number][])[i], ([[172, 504], [269, 498], [367, 422], [463, 462]] as [number, number][])[i], { drop: true, muur: false, tussen: 2 })),
  ...pistolen("l"), ...pistolen("r"),
];

/** Per groot schot: de pijl, het combolicht en de drie lampjes van je opdracht, zoals op het echte veld. */
const BIJ: Record<string, { pijl: [x: number, y: number, hoek: number]; combo: [number, number]; drie: [number, number][]; vorm: LampShape; kleur: string }> = {
  lus: { pijl: [120, 531, -0.2], combo: [94, 501], drie: [[142, 584], [148, 609], [155, 634]], vorm: "balk", kleur: ROZE },
  rivier: { pijl: [200, 536, -0.3], combo: [178, 473], drie: [[214, 578], [224, 612], [234, 646]], vorm: "ruit", kleur: GROEN },
  trein: { pijl: [291, 382, 0], combo: [291, 347], drie: [[291, 462], [291, 492], [291, 522]], vorm: "ruit", kleur: GROEN },
  truc: { pijl: [433, 392, 0.26], combo: [444, 355], drie: [[418, 422], [410, 446], [402, 470]], vorm: "balk", kleur: BLAUW },
  bank: { pijl: [463, 524, 0.3], combo: [480, 480], drie: [[446, 562], [428, 594], [410, 626]], vorm: "ruit", kleur: ROZE },
};
const PUNTEN = [["goud", 281, 765], ["combo", 357, 815], ["bart3", 327, 900], ["showdown", 235, 900], ["stampede", 205, 815]] as const;
export const lampen: Lamp[] = [
  ...GROOT.flatMap((s): Lamp[] => { const b = BIJ[s]; return [
    lamp(`pijl-${s}`, b.pijl[0], b.pijl[1], { shape: "pijl", size: 12, angle: b.pijl[2], color: ROOD }), lamp(`combo-${s}`, ...b.combo, { size: 13, color: GEEL, label: "COMBO", fontSize: 7.4 }),
    ...b.drie.map(([x, y], i) => lamp(`${s}-${i + 1}`, x, y, { shape: b.vorm, size: b.vorm === "balk" ? 13 : 11, color: b.kleur, ...(b.vorm === "balk" ? { angle: s === "lus" ? -0.1 : 0.24 } : {}) })),
  ]; }),
  pijl(stukken, "mijn", { color: GROEN, size: 12, terug: 98 }), lamp("extra-mijn", 226, 407, { size: 14, color: ROOD, shape: "ster" }),
  lamp("bounty-bart", 364, 308, { size: 14, color: GEEL, label: "$" }), lamp("pijl-bart", 367, 348, { shape: "pijl", size: 11, color: ROOD }), pijl(stukken, "kroes", { color: GEEL, size: 7, terug: 22, vorm: "driehoek" }),
  ...rij("boven", "  ", [168, 78], [212, 68], { size: 12, color: WIT }),
  ...BOEF.map((id, i) => lamp(id, [161, 252, 350, 440][i], [555, 536, 458, 494][i], { size: 13, color: GEEL, shape: "driehoek", angle: [0, 0, 0, 0.28][i] })),
  ...PISTOOL.map((id, i) => lamp(id, [112, 121, 456, 447][i], [612, 658, 612, 658][i], { size: 9, color: ORANJE, shape: "ster" })),
  lamp("extra", 314, 684, { size: 13, color: WIT, shape: "ster" }), lamp("jackpot", 349, 692, { size: 13, color: ROOD, label: "J", ink: "#fff" }), lamp("bounty", 384, 703, { size: 13, color: GEEL, label: "$" }),
  // De sherifster met vijf punten, en de rangen in een boog erboven
  ...PUNTEN.map(([id, x, y]) => lamp(`punt-${id}`, x, y, { size: 16, color: GEEL, ...(id === "goud" ? { label: "$", fontSize: 20 } : id === "combo" ? { label: "10", fontSize: 17 } : {}) })),
  lamp("noon", 281, 842, { size: 27, color: GEEL, label: "12", fontSize: 30 }),
  ...boog("rang", "     ", [281, 865], 132, 223, 317, { shape: "balk", size: 19, color: ORANJE }).map((l, i) => ({ ...l, angle: ((i - 2) * 23.5 * Math.PI) / 180 })),
  lamp("snel-l", 83, 800, { size: 9, color: ORANJE, shape: "ster" }), lamp("snel-r", 485, 800, { size: 9, color: ORANJE, shape: "ster" }), lamp("in-l", 83, 830, { size: 9, color: ROOD }), lamp("in-r", 485, 830, { size: 9, color: ROOD }),
  lamp("opnieuw", 284, 998, { size: 14, color: ROOD }),
];
export const plan = indeling(stukken, lampen, mik);
