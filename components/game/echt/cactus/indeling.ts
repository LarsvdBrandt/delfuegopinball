// Cactus Canyon (Bally, 1998). De indeling is van beide uitvoeringen: de gewone en Continued.
import type { Lamp } from "../../types";
import { baan, bak, boog, bovenbanen, bumpers, doel, doelen, gang, helling, indeling, kom, lamp, muur, pijl, rij, type Stuk, zijdoelen } from "../stukken";
import mik from "./mik.json";

export const GEEL = "#ffce3a", ROOD = "#ff3d24", GROEN = "#63dc6c", BLAUW = "#4cbcff", WIT = "#fff4dc", ORANJE = "#ff9430";
/** De vijf grote schoten, van links naar rechts. */
export const GROOT = ["lus", "rivier", "trein", "truc", "bank"], BOEF = ["boef-1", "boef-2", "boef-3", "boef-4"];
export { mik };

export const stukken: Stuk[] = [
  bak(),
  bovenbanen(["boven-1", "boven-2"], { x: 232, y: 96, stap: 56 }),
  bumpers([222, 206], [306, 194], [370, 234]),
  baan("lus", "l", { breed: 58, melder: 370, onder: 436 }),
  helling("rivier", 137, 462, { hoek: -0.2, lang: 160, top: 76, via: [[112, 214, 82], [190, 142, 86], [330, 128, 86], [462, 176, 82]], naar: [[519, 300, 74], [519, 400, 66], [511, 500, 56], [499, 600, 44], [489, 700, 30], [485, 770, 18]] }),
  kom("mijn", 219, 402, { breed: 46, diep: 18, uit: [70, 330] }),
  helling("trein", 280, 446, { hoek: 0.02, lang: 150, top: 66, via: [[288, 236, 66], [232, 186, 66], [146, 192, 64], [80, 268, 62]], naar: "l" }),
  doel("bart", 349, 420, { breed: 42 }),
  gang("truc", 416, 452, { hoek: 0.07, breed: 52, lang: 130 }),
  helling("bank", 488, 458, { hoek: 0.15, lang: 150, top: 60, via: [[496, 236, 66], [430, 158, 70], [300, 104, 72], [160, 130, 72], [84, 214, 72]], naar: [[56, 340, 70], [57, 470, 60], [69, 600, 46], [79, 700, 32], [83, 770, 18]] }),
  // Schuine wanden achter de schoten: daar blijft geen bal liggen
  muur([80, 312], [118, 352]), muur([219, 362], [262, 328], [300, 290], [400, 320]), muur([546, 268], [456, 318]),
  // Vier boeven die opspringen
  ...BOEF.map((id, i): Stuk => doelen([id], [[92, 520], [192, 486], [332, 484], [438, 508]][i] as [number, number], [[126, 514], [226, 486], [366, 486], [472, 516]][i] as [number, number], { drop: true, muur: false, tussen: 2 })),
  zijdoelen(["pistool-l"], "l", 596, 634), zijdoelen(["pistool-r"], "r", 596, 634),
];

const ster = (r: number, i: number, x = 284, y = 690) => { const a = -Math.PI / 2 + (i * Math.PI * 2) / 5; return [x + r * Math.cos(a), y + r * Math.sin(a)] as const; };
export const lampen: Lamp[] = [
  ...GROOT.map((s) => pijl(stukken, s, { color: ORANJE, size: 12, terug: s === "lus" ? 34 : s === "truc" ? 34 : 46 })),
  ...GROOT.flatMap((s, i) => [0, 1, 2].map((n) => { const [x, y, dx] = ([[49, 520, 2], [160, 536, 5], [282, 512, 0], [410, 512, -2], [487, 528, -3]] as const)[i]; return lamp(`${s}-${n + 1}`, x + dx * n, y + n * 17, { size: 6.5, color: WIT }); })),
  pijl(stukken, "mijn", { color: GEEL, size: 11, terug: 44 }), pijl(stukken, "bart", { color: ROOD, size: 11, terug: 42 }),
  ...rij("boven", "  ", [260, 114], [316, 114], { size: 9, color: BLAUW }),
  ...BOEF.map((id, i) => lamp(id, [116, 214, 348, 452][i], [560, 560, 560, 572][i], { size: 11, color: ROOD, shape: "ruit" })),
  lamp("pistool-l", 62, 616, { size: 11, color: GROEN, shape: "ster" }), lamp("pistool-r", 506, 616, { size: 11, color: GROEN, shape: "ster" }),
  ...["goud", "stampede", "showdown", "bart3", "combo"].map((id, i) => lamp(`punt-${id}`, ...ster(104, i), { size: 14, color: GEEL, label: ["$", "5", "4", "3", "10"][i], fontSize: i === 4 ? 12 : 15 })),
  ...boog("rang", ["1", "2", "3", "4"], [284, 690], 52, 200, 340, { size: 10, color: WIT }),
  lamp("noon", 284, 706, { size: 20, color: ROOD, label: "12", ink: "#fff", fontSize: 18 }),
  lamp("extra", 232, 590, { size: 11, color: WIT, shape: "ster" }), lamp("bounty", 336, 590, { size: 11, color: GEEL, label: "$" }),
  lamp("x-2", 236, 862, { size: 12, label: "2x", color: BLAUW }), lamp("x-3", 268, 866, { size: 12, label: "3x", color: BLAUW }), lamp("x-4", 300, 866, { size: 12, label: "4x", color: BLAUW }), lamp("x-5", 332, 862, { size: 12, label: "5x", color: BLAUW }),
  lamp("in-l", 83, 796, { size: 9, color: GROEN }), lamp("in-r", 485, 796, { size: 9, color: GROEN }), lamp("opnieuw", 284, 930, { size: 14, color: ROOD }),
];
export const plan = indeling(stukken, lampen, mik);
