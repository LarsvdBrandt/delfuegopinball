import { seg } from "../../build";
import type { Lamp } from "../../types";
import { bak, bovenbanen, bumpers, doel, doelen, gat, helling, kom, lamp, muur, rij, type Stuk, zijdoelen } from "../stukken";
import { HERT, PLEK, THUIS } from "./plek";

const ROOD = "#ff4a2e", GROEN = "#6fe37a", BLAUW = "#4db4ff", WIT = "#fff4dc", GEEL = "#ffd23c", ORANJE = "#ff9a2e", INKT = "#1a0d05";
/** De vijf schoten met een pijl, van links naar rechts. Bij elk hoort een plek van het hert. */
export const GROOT = ["elk", "moose", "ram", "bird", "rechts"];
export const BUCK = ["buck-b", "buck-u", "buck-c", "buck-k"], PORCH = ["porch-1", "porch-2", "porch-3"];
/** De elf lampjes van Open Season: zes dieren, en vijf op de lijn omhoog. */
export const TAAK = ["buck", "moose", "elk", "ram", "ronde", "bird", "multi", "jackpot", "dubbel", "super", "monster"];

/** Het hert staat evenwijdig aan zijn rails. */
const sta = (id: string, i: number, half = 19): Stuk => { const [x, y] = PLEK[i]; return doelen([id], [x - half, y + half * 0.7], [x + half, y - half * 0.7], { drop: true, muur: false, tussen: 0 }); };
/** Punt in een schuine baan: d naar boven, o naar rechts. */
const in2 = (x: number, y: number, hoek: number) => (d: number, o: number): [number, number] => [x + Math.sin(hoek) * d + Math.cos(hoek) * o, y - Math.cos(hoek) * d + Math.sin(hoek) * o];
const RAM = in2(188, 304, -0.16);

export const stukken: Stuk[] = [
  bak(),
  bovenbanen(["boven-1", "boven-2", "boven-3"], { x: 318, y: 166, stap: 49 }),
  bumpers([338, 272], [462, 275], [405, 364]),
  // Linkerlus: naast de helling omhoog, naar boven toe smaller
  { walls: [[[100, 452], [86, 380]], [[86, 380], [72, 300]], [[72, 300], [66, 246]]].map(([a, b]) => seg(a[0], a[1], b[0], b[1])), sensors: [{ id: "elk", ax: 22, ay: 340, bx: 78, by: 340, dir: [0, -1] }], schoten: { elk: { x: 60, y: 424, z: 8, hoek: -0.05 } } },
  // De helling: plastic, langs de achterwand naar rechts en dan omlaag naar de rechter binnenbaan
  helling("moose", 148, 456, { hoek: -0.2, lang: 160, top: 74, draad: 0.42, via: [[100, 236, 78], [110, 166, 80], [150, 118, 80], [222, 92, 80], [326, 86, 80], [420, 98, 80], [488, 136, 80]], naar: [[526, 200, 80], [532, 300, 78], [532, 440, 74], [530, 580, 68], [524, 676, 62], [508, 736, 42], [486, 780, 20]] }),
  // De ram zit achter in een smalle gang en schopt de bal hard terug
  kom("ram", 188, 304, { hoek: -0.16, breed: 44, diep: 14, uit: [90, 760], spreiding: 0.08 }), muur(RAM(-14, -22), RAM(-84, -22)), muur(RAM(-14, 22), RAM(-74, 22)),
  // De vogelbaan: lang en recht, met het gat helemaal achterin
  gat("bird", 267, 236, { uit: [40, 300], spreiding: 0.12 }), muur([244, 372], [244, 222], [267, 206], [290, 222], [290, 340]), muur([318, 208], [300, 240], [300, 308], [340, 340]), doelen(["bird-2x"], [246, 268], [288, 268], { drop: true, muur: false, tussen: 0 }),
  muur([318, 172], [66, 246]),
  doel("buck-b", 233, 384, { breed: 24 }), doel("buck-u", 317, 348, { breed: 46 }),
  // Rechts het hol van het hert, met de spinner erachter
  doel("buck-c", 390, 424, { breed: 26 }), muur([402, 430], [440, 386], [436, 344]), muur([492, 440], [485, 386]),
  { sensors: [{ id: "hut", ax: 414, ay: 436, bx: 488, by: 410, dir: [0.42, -0.9] }], spinners: [{ id: "kijker", ax: 441, ay: 384, bx: 484, by: 384 }], walls: [seg(436, 344, 492, 318, "gate", { id: "hut-klep", pass: [0, -1] })], schoten: { hut: { x: 436, y: 452, z: 8, r: 46, hoek: 0.42 } } },
  { walls: [seg(492, 318, 492, 440)], sensors: [{ id: "rechts", ax: 494, ay: 322, bx: 546, by: 322, dir: [0, -1] }], schoten: { rechts: { x: 519, y: 412, z: 8, hoek: 0.05 } } },
  muur([492, 440], [450, 505], [413, 546]), doel("buck-k", 427, 556, { breed: 24, hoek: -0.15 }), muur([450, 505], [440, 556]),
  ...HERT.map((id, i) => sta(id, i)), sta(THUIS, 5, 21),
  zijdoelen(PORCH, "l", 548, 652),
  // De plastic hoek boven de rechter binnenbaan
  muur([546, 640], [500, 688], [510, 734], [546, 752]),
  // De klep in de rechterlus die opengaat bij Elk Multiball
  doelen(["klep"], [495, 372], [544, 356], { drop: true, muur: false, tussen: 0 }),
];

const dier = (id: string, label: string, x: number, y: number, color: string): Lamp => lamp(`taak-${id}`, x, y, { label, size: 20, fontSize: 10.5, color, ink: INKT });
export const lampen: Lamp[] = [
  // Elk schot heeft een rode pijl met een roos eronder
  ...([["elk", 84, 476, -0.27], ["moose", 162, 496, -0.24], ["ram", 214, 428, -0.2], ["bird", 270, 402, 0], ["rechts", 466, 527, 0.6]] as const).flatMap(([s, x, y, angle], i) => [
    lamp(`pijl-${s}`, x, y, { shape: "driehoek", size: 14, color: ROOD, angle }), lamp(`roos-${i + 1}`, ([[98, 516], [174, 540], [227, 478], [274, 456], [444, 563]] as const)[i][0], [516, 540, 478, 456, 563][i], { size: 12, color: WIT }),
  ]),
  // Vijf patronen onder de rails
  ...([[148, 764], [203, 724], [262, 684], [320, 644], [377, 603]] as const).map(([x, y], i) => lamp(`patroon-${i + 1}`, x, y - 6, { shape: "balk", size: 21, angle: Math.PI / 2, color: ROOD })),
  lamp("lus-elk", 52, 414, { label: "ELK", size: 15, fontSize: 10, color: BLAUW, ink: INKT }), lamp("dubbel", 197, 352, { label: "2X", size: 13, color: ROOD, ink: "#fff" }), lamp("vogel", 267, 312, { label: "BIRD", size: 16, fontSize: 10, color: ORANJE, ink: INKT }), lamp("bonus", 491, 484, { label: "BONUS", size: 15, fontSize: 8.5, color: BLAUW, ink: INKT }),
  lamp("buck-b", 244, 409, { label: "B", size: 11, color: GROEN }), lamp("buck-u", 322, 382, { label: "U", size: 11, color: GROEN }), lamp("buck-c", 374, 456, { label: "C", size: 11, color: GROEN }), lamp("buck-k", 414, 592, { label: "K", size: 11, color: GROEN }),
  ...rij("boven", "   ", [342.5, 190], [440.5, 190], { size: 9, color: GEEL }),
  ...([[104, 564], [100, 604], [98, 644]] as const).map(([x, y], i) => lamp(`porch-${i + 1}`, x, y, { size: 13, color: ORANJE })),
  lamp("elk-1", 83, 806, { label: "E", size: 11, color: GEEL, ink: INKT }), lamp("elk-2", 473, 812, { label: "L", size: 10, color: GEEL, ink: INKT }), lamp("elk-3", 496, 812, { label: "K", size: 10, color: GEEL, ink: INKT }),
  lamp("elk-jackpot", 430, 706, { label: "ELK", size: 17, fontSize: 11, color: ROOD, ink: "#fff" }),
  lamp("critter-l", 41, 812, { size: 11, color: WIT }), lamp("critter-r", 527, 812, { size: 11, color: WIT }), lamp("extra", 190, 584, { shape: "ster", size: 11, color: WIT }),
  dier("buck", "BUCK", 222, 800, GEEL), dier("elk", "ELK", 236, 851, WIT), dier("ronde", "BONUS", 222, 902, "#46d6b0"), dier("moose", "MOOSE", 346, 800, BLAUW), dier("ram", "RAM", 332, 851, ROOD), dier("bird", "BIRD", 346, 902, "#d66bff"),
  lamp("taak-monster", 284, 762, { label: "MONSTER", size: 27, fontSize: 11.5, color: ORANJE, ink: INKT }), ...(["super", "dubbel", "jackpot", "multi"] as const).map((t, i) => lamp(`taak-${t}`, 284, 818 + i * 34, { label: ["SUPER", "DOUBLE", "JACKPOT", "MULTI"][i], size: 16, fontSize: [8.5, 8, 7.6, 9][i], color: GEEL, ink: INKT })),
  lamp("opnieuw", 284, 960, { size: 13, color: ROOD }),
];
