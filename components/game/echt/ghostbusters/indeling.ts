// De indeling van Ghostbusters (Stern, 2016, Pro), opgemeten op foto's van het echte speelveld (vpx/web/leg.mjs) en op de schakelkaart in het boekje van de maker.
// Links de drie ballen, het gat en de spinnerbaan, dan de helling met twee kleine doelen, de laan achter Slimer, het GHOST-doel, de boeken, en rechts de lus, de kleine helling, de hond en het gat.
import type { Lamp } from "../../types";
import { bak, bumpers, doel, doelen, gat, helling, indeling, kom, lamp, muur, type Stuk } from "../stukken";
import mik from "./mik.json";

export { mik };
export const GEEL = "#ffd23c", ROOD = "#ff3b3b", GROEN = "#54e36b", BLAUW = "#4cc3ff", ORANJE = "#ff9a2e", WIT = "#f4f1ff", PAARS = "#b48cff";
export const PKE = ["pke-p", "pke-k", "pke-e"], MUNT = ["munt-1", "munt-2", "munt-3"], BROER = ["broer-l", "broer-r"];
/** Hier vang je een spook als het lampje brandt. */
export const SPOOK = ["ballen", "links", "trap-l", "lus", "trap-r", "schep"];
/** Deze pijlen kunnen onder het slijm komen. */
export const GROOT = ["bib", "links", "trap-l", "lus", "trap-r", "schep"];

/** Tussenschotjes van de drie baantjes bovenin, met de boog mee. */
const SCHOT = [[322, 88], [372, 92], [422, 104], [472, 124]] as const;
const stukken: Stuk[] = [
  bak(),
  // Bovenin: P, K en E, met het klepje ervoor
  { walls: [{ ax: 294, ay: 34, bx: 322, by: 88, r: 3, kind: "gate", id: "klep", pass: [0.8, -0.6] }, ...SCHOT.map(([x, y]) => ({ ax: x, ay: y, bx: x, by: y + 42, r: 5, kind: "rubber" as const }))],
    sensors: PKE.map((id, i) => ({ id, ax: 324 + i * 50, ay: 122 + i * 6, bx: 370 + i * 50, by: 122 + i * 6, dir: [0, 1] as const })), schoten: Object.fromEntries(PKE.map((id, i) => [id, { x: 347 + i * 50, y: 116 + i * 6, z: 6, r: 30, hoek: 0 }])) },
  // De spinnerbaan links: de bal uit de boog rolt er ook doorheen omlaag
  muur([26, 206], [70, 262], [98, 312], [104, 380], [108, 432]), muur([143, 334], [138, 240], [128, 192], [142, 152], [172, 118], [214, 100], [322, 90]),
  { sensors: [{ id: "links", ax: 84, ay: 288, bx: 140, by: 288, dir: [0, -1] }], spinners: [{ id: "draai", ax: 100, ay: 320, bx: 142, by: 320 }], schoten: { links: { x: 124, y: 352, z: 8, hoek: -0.15 } } },
  // De linker helling met links en rechts een klein doel; doorzichtig plastic, over de boog naar rechts en langs de zijkant omlaag
  doelen(["maal-2x"], [144, 340], [157, 338], { tussen: 2, diep: 6 }), doelen(["maal-3x"], [214, 326], [231, 326], { tussen: 2, diep: 6 }),
  helling("trap-l", 185, 330, { hoek: -0.17, lang: 170, top: 56, draad: 2, half: 24, via: [[148, 108, 60], [147, 80, 65], [154, 56, 69], [172, 40, 72], [198, 33, 74], [238, 36, 74], [310, 58, 73], [390, 86, 72], [468, 122, 70], [534, 176, 68], [566, 246, 66], [573, 340, 63], [572, 480, 58], [568, 596, 52]], naar: [[556, 660, 46], [524, 712, 36], [494, 752, 26], [485, 792, 14]] }),
  // De laan achter Slimer, met helemaal achterin het doel van Gozer. Slimer hangt ervoor als hij er is
  muur([233, 326], [190, 129], [208, 110], [231, 120], [274, 314]), doelen(["gozer"], [195, 129], [227, 122], { tussen: 3, muur: false }), doelen(["slimer"], [234, 332], [273, 328], { drop: true, muur: false, tussen: 2 }),
  doelen(["ghost"], [286, 318], [324, 318]),
  // De bumpers, met de uitgang rechtsonder
  bumpers([278, 182, 24], [394, 214, 24], [306, 256, 24]), muur([266, 280], [286, 304], [324, 304], [342, 314], [370, 336], [377, 392]),
  // De boeken: een vaste bal in een smalle gang
  doel("boeken", 358, 394, { breed: 32, hoek: 0.1 }), muur([328, 318], [341, 340], [342, 394]),
  // De rechterlus loopt schuin omhoog de boog in
  muur([414, 366], [428, 322], [456, 272], [484, 230], [494, 196], [488, 172], [472, 166]), muur([440, 455], [446, 400], [458, 376], [474, 342], [498, 300], [522, 276], [546, 268]),
  { sensors: [{ id: "lus", ax: 430, ay: 318, bx: 476, by: 338, dir: [0.42, -0.9] }], schoten: { lus: { x: 434, y: 360, z: 8, hoek: 0.4 } } },
  // De kleine helling rechts keert om en komt onder de grond bij het gat uit
  helling("trap-r", 466, 458, { hoek: 0.12, lang: 120, top: 52, half: 23, draad: 2, made: 0.8, via: [...Array.from({ length: 9 }, (_, i) => [512 - Math.cos((Math.PI * i) / 8) * 32, 300 - Math.sin((Math.PI * i) / 8) * 32, 55] as const), [541, 370, 49], [533, 460, 40]], naar: [[532, 540, 32], [528, 588, 22]] }),
  { ...gat("onder", 527, 614, { r: 17, naar: [452, 706], uit: [-110, 190] }), schoten: {} }, muur([546, 566], [512, 574]), muur([546, 646], [506, 640]),
  muur([492, 462], [490, 500], [478, 529]), doelen(["hond"], [480, 532], [504, 564], { diep: 8, tussen: 3 }), muur([512, 574], [506, 610], [494, 632], [466, 640]),
  kom("schep", 464, 674, { hoek: 0.56, breed: 48, diep: 14, r: 16, uit: [-150, 260] }), muur([480, 700], [508, 712], [546, 736]),
  // Twee doelen die alleen soms omhoog staan
  doelen(["broer-l"], [202, 500], [238, 495], { drop: true, muur: false, tussen: 1 }), doelen(["broer-r"], [356, 518], [392, 523], { drop: true, muur: false, tussen: 1 }),
  // Links: het gat van de bibliotheek, de drie ballen en drie doelen
  kom("bib", 120, 462, { hoek: -0.38, breed: 46, diep: 14, r: 16, uit: [70, 300] }), muur([104, 484], [112, 518], [117, 533]), doel("ballen", 100, 540, { breed: 34, hoek: -0.3 }), muur([84, 546], [86, 562]),
  doelen(MUNT, [82, 566], [64, 640], { diep: -8, tussen: 4 }), muur([60, 644], [22, 690]),
];
const pijl = (schot: string, x: number, y: number, angle: number): Lamp => lamp(`pijl-${schot}`, x, y, { shape: "pijl", size: 14, angle, color: PAARS });
const spook = (schot: string, x: number, y: number): Lamp => lamp(`spook-${schot}`, x, y, { size: 11, color: WIT }), slijm = (schot: string, x: number, y: number): Lamp => lamp(`slijm-${schot}`, x, y, { size: 7, color: GROEN });
const trede = (nr: number, label: string, x: number, y: number, angle: number): Lamp => lamp(`scene-${nr}`, x, y, { shape: "balk", size: 16, angle, label, color: WIT }), punt = (id: string, x: number, y: number, angle: number, color: string): Lamp => lamp(id, x, y, { shape: "driehoek", size: 17, angle, color });
const lampen: Lamp[] = [
  // Een pijl per schot, met eronder het spook en de scènes
  pijl("links", 150, 384, -0.15), pijl("trap-l", 210, 366, -0.14), pijl("lus", 430, 350, 0.4), pijl("bib", 154, 508, -0.4), pijl("trap-r", 438, 512, 0.42), pijl("ballen", 142, 614, -0.4), pijl("schep", 412, 726, 0.8),
  spook("links", 157, 416), spook("trap-l", 220, 398), spook("lus", 416, 388), spook("trap-r", 420, 546), spook("ballen", 152, 645), spook("schep", 364, 792),
  slijm("links", 172, 392), slijm("trap-l", 234, 374), slijm("lus", 402, 366), slijm("bib", 176, 500), slijm("trap-r", 412, 510), slijm("schep", 386, 716),
  trede(1, "1", 187, 564, -0.42), trede(2, "2", 199, 588, -0.42), trede(3, "1", 226, 426, -0.2), trede(4, "2", 231, 450, -0.2), trede(5, "3", 236, 474, -0.2), trede(6, "1", 408, 416, 0.32), trede(7, "2", 399, 440, 0.32), trede(8, "3", 390, 464, 0.32), trede(9, "4", 381, 488, 0.32),
  // GHOST, Slimer, de boeken en de twee broers
  ...([[307, 345], [297, 370], [303, 395], [293, 420], [301, 445]] as const).map(([x, y], i) => lamp(`ghost-${i + 1}`, x, y, { size: 11, label: "GHOST"[i], color: WIT })),
  lamp("slimer", 264, 421, { size: 12, color: GROEN }), lamp("boeken", 343, 446, { size: 13, color: GEEL }), lamp("gozer", 258, 349, { size: 9, color: ROOD }), lamp("hond", 446, 584, { size: 12, color: ROOD }), lamp("broer-1", 224, 527, { size: 11, color: ROOD }), lamp("broer-2", 370, 552, { size: 11, color: ROOD }),
  // Wat er klaarligt: opslag, superjackpot, gids, extra bal, uitrusting en PKE
  punt("opslag", 263, 512, -0.2, GROEN), punt("super", 283, 568, -0.2, ROOD), punt("gids", 222, 618, -0.42, WIT), punt("extra", 250, 660, -0.42, ORANJE), punt("tas", 122, 692, -0.2, GEEL), punt("pke", 396, 588, 0.42, GEEL),
  lamp("maal-2", 164, 352, { size: 10, label: "2x", color: BLAUW }), lamp("maal-3", 236, 348, { size: 10, label: "3x", color: BLAUW }),
  // Wat de drie ballen opleveren, en de drie doelen ernaast
  ...([["super", 164, 672, ROOD], ["keer", 175, 695, BLAUW], ["bal", 187, 718, WIT], ["opslag", 199, 741, GROEN]] as const).map(([id, x, y, color]) => lamp(`prijs-${id}`, x, y, { shape: "balk", size: 16, angle: -0.42, color })),
  ...([[111, 588], [103, 618], [95, 648]] as const).map(([x, y], i) => lamp(MUNT[i].replace("munt", "m"), x, y, { size: 9, color: GEEL })),
  // De grote finale, de kaarten, en de teller van gevangen spoken
  lamp("finale", 284, 758, { shape: "balk", size: 30, color: ORANJE }), lamp("kaart", 386, 758, { size: 11, color: BLAUW }),
  ...[100, 80, 60, 40, 20].map((n, i) => lamp(`tel-${n}`, 284, 832 + i * 36, { size: 15, label: `${n}`, color: i ? WIT : GROEN })),
  ...PKE.map((id, i) => lamp(id, 347 + i * 50, 104 + i * 9, { shape: "ruit", size: 12, label: "PKE"[i], color: GEEL })), lamp("opnieuw", 284, 1012, { size: 14, color: ORANJE }),
];
export const plan = indeling(stukken, lampen, mik);
