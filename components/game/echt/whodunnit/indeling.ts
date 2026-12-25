// WHO dunnit (Bally, 1995): waar alles zit, gemeten op een foto van boven. In het midden de lift met drie gangen, links de telefoon, rechts de helling met de treinbaan, de roulette en het riool.
import { seg } from "../../build";
import type { Lamp } from "../../types";
import { bak, bumpers, doelen, helling, indeling, klep, kom, lamp, muur, pijl, rij, type Stuk } from "../stukken";
import mik from "./mik.json";

export const GEEL = "#ffd02e", ROOD = "#ff4a3c", BLAUW = "#5ec8ff", GROEN = "#5fe07a", WIT = "#fff4da", PAARS = "#d78bff";
export const TAXI = ["taxi-1", "taxi-2", "taxi-3", "taxi-4"], LIFT = ["op", "stop", "neer"];
/** De grote schoten, van links naar rechts. */
export const GROOT = ["baan", "telefoon", ...LIFT, "trein", "roulette", "riool"];
/** De verdiepingen van onder naar boven. */
export const ETAGE = ["B", "1", "2", "3", "4", "5", "6", "7", "8", "P", "R"];
/** Hoogte van de liftkooi en de wissel in de treinbaan. */
export const DEK = 52;
/** De paarse platen: tussen de linker baan en de telefoon, achter de TAXI-doelen, tussen de helling en de roulette, en bij het riool. */
export const PLATEN = {
  wig: [[126, 392], [111, 330], [94, 264], [118, 242], [143, 248], [131, 304], [144, 387]],
  taxi: [[24, 240], [36, 264], [49, 330], [57, 390], [62, 442], [97, 577], [111, 606], [123, 640], [118, 666], [99, 698], [62, 724], [22, 732]],
  rechts: [[463, 418], [471, 430], [484, 375], [492, 339], [474, 334]],
  riool: [[546, 408], [521, 441], [491, 504], [510, 480], [546, 480]],
} as const satisfies Record<string, readonly (readonly [number, number])[]>;

/** Een liftgang: helling omhoog, en bovenin een kooi die de bal even vasthoudt en dan een buis in stuurt. */
const lift = (id: string, x: number, out: [number, number], eject: [number, number]): Stuk => {
  const h = helling(id, x, 430, { lang: 84, top: 50, naar: [[x, 332, DEK]], outMax: 240, draad: 1 });
  h.ramps![0] = { ...h.ramps![0], outLayer: 1, made: 0.7 };
  return { ...h, holes: [{ id: `kooi-${id}`, x, y: 310, r: 14, layer: 1, max: 2400, eject, spread: 0, out, outLayer: 1 }] };
};
const trein = helling("trein", 434, 426, { hoek: 0.09, lang: 124, top: 70, via: [[456, 252, 74], [466, 205, 76], [445, 130, 78], [388, 74, 78], [294, 50, 78], [196, 66, 78], [106, 122, 76], [50, 214, 74], [34, 296, 66]], naar: [[40, 356, 57], [48, 384, DEK]] });
trein.ramps![0].outLayer = 1;
const buis = (id: string, half: number, path: [number, number, number][]): Stuk => ({ ramps: [{ id, half, path, made: 0.2, outMax: 260, wireFrom: 0.02, inLayer: 1, ...(id === "buis-l" ? { outLayer: 1 } : {}) }] });

export const stukken: Stuk[] = [
  bak(), klep(236),
  bumpers([228, 140, 28], [360, 140, 28], [297, 226, 28]),
  // Links: de lange baan, met de TAXI-doelen ervoor en daaronder het doel met de verrassing
  muur([24, 240], [36, 264], [49, 330], [57, 390], [63, 442]), doelen([...TAXI].reverse(), [98, 573], [66, 448], { tussen: 2 }), muur([99, 578], [111, 606], [123, 640], [120, 664]),
  doelen(["mysterie"], [101, 695], [118, 668], { tussen: 0 }), muur([98, 699], [62, 724], [22, 732]),
  { sensors: [{ id: "baan", ax: 49, ay: 330, bx: 111, by: 330, dir: [-0.25, -0.97] }], schoten: { baan: { x: 95, y: 398, z: 8, hoek: -0.24 } } },
  // De telefoon, met het rode doel op de punt ernaast
  muur([126, 392], [111, 330], [94, 264], [118, 242], [145, 249]), muur([130, 304], [144, 387]), doelen(["rood"], [126, 396], [144, 391], { muur: false, tussen: 0 }),
  kom("telefoon", 152, 285, { hoek: -0.2, breed: 50, diep: 18, uit: [80, 330] }), muur([179, 294], [204, 420], [212, 438]),
  // Schuine vloer onder de bumpers, naar de rechter baan
  muur([145, 249], [205, 268], [297, 300], [400, 318], [492, 339], [484, 375], [471, 430], [463, 418]),
  // De lift: omhoog, uitstappen en omlaag
  lift("op", 241, [226, 326], [-250, 270]), lift("stop", 297, [226, 326], [-250, 270]), lift("neer", 353, [368, 326], [250, 270]),
  doelen(["zwart"], [386, 432], [404, 428], { muur: false, tussen: 0 }), muur([382, 436], [385, 420], [406, 416]),
  // De treinbaan komt links bij de buis van de lift uit, en gaat samen verder. De wissel is een gat op een plateautje, zodat er ook twee ballen tegelijk kunnen aankomen.
  trein, buis("buis-l", 16, [[212, 340, DEK], [199, 360, 56], [168, 371, 57], [128, 377, 57], [92, 385, 56], [64, 395, DEK]]),
  { holes: [{ id: "wissel", x: 57, y: 396, r: 25, layer: 1, max: 2400, out: [33, 429], eject: [0, 300], spread: 0, outLayer: 1 }], walls: [seg(26, 370, 26, 416, "wall", { layer: 1, hidden: true }), seg(26, 416, 92, 416, "wall", { layer: 1, hidden: true })] },
  { ramps: [{ id: "spoor", half: 20, path: [[33, 436, DEK], [33, 520, 46], [34, 620, 38], [44, 690, 30], [67, 735, 21], [83, 772, 14]], made: 0.3, outMax: 260, wireFrom: 0.02, inLayer: 1 }] },
  buis("buis-r", 16, [[382, 340, DEK], [396, 368, 54], [426, 384, 55], [474, 394, 55], [524, 410, 54], [555, 452, 52], [564, 540, 46], [554, 630, 38], [520, 700, 28], [494, 742, 20], [485, 772, 14]]),
  // Rechts: de roulette met de spinner, het riool en de sleutel
  { sensors: [{ id: "roulette", ax: 490, ay: 346, bx: 546, by: 346, dir: [0, -1] }], spinners: [{ id: "wiel", ax: 485, ay: 372, bx: 541, by: 372 }], schoten: { roulette: { x: 496, y: 446, z: 8, hoek: 0.26 } } },
  muur([546, 405], [521, 441], [489, 506]), kom("riool", 517, 507, { hoek: 0.55, breed: 48, uit: [0, 160], naar: [485, 744] }), muur([530, 532], [546, 548]),
  muur([546, 588], [520, 600]), doelen(["sleutel"], [518, 604], [518, 650], { tussen: 0 }), muur([520, 654], [546, 676]),
];

export const lampen: Lamp[] = [
  { ...pijl(stukken, "baan", { color: ROOD, size: 13 }), x: 88, y: 340 }, lamp("jacht-l", 98, 381, { size: 11, color: WIT }),
  ...rij("t", "TAXI", [116, 475], [134, 549], { size: 11, color: GEEL }).map((l, i) => ({ ...l, id: `lamp-${TAXI[i]}` })),
  { ...pijl(stukken, "telefoon", { color: ROOD, size: 13 }), x: 158, y: 328 }, lamp("wie", 167, 359, { size: 11, color: GEEL, label: "?" }), lamp("extra", 180, 426, { size: 9, color: WIT, shape: "ster" }), lamp("spin-telefoon", 187, 458, { size: 11, color: GROEN, label: "7" }),
  lamp("rood", 147, 428, { size: 8, color: ROOD, shape: "ruit" }), lamp("zwart", 394, 450, { size: 7.5, color: WIT, shape: "ruit" }),
  ...LIFT.map((id, i) => ({ ...pijl(stukken, id, { color: [GEEL, ROOD, WIT][i], size: 15, vorm: "driehoek" }), x: [241, 294, 347][i], y: 484 })),
  { ...pijl(stukken, "trein", { color: ROOD, size: 13 }), x: 413, y: 470, angle: 0.2 }, lamp("combo", 405, 502, { size: 11, color: WIT }), lamp("jacht-r", 398, 531, { size: 11, color: WIT }),
  { ...pijl(stukken, "roulette", { color: ROOD, size: 13 }), x: 494, y: 446 }, lamp("inzet", 482, 478, { size: 11, color: GEEL }), lamp("spin-roulette", 469, 508, { size: 11, color: GROEN, label: "7" }), lamp("pot-1", 456, 537, { size: 10, color: PAARS, shape: "ster" }),
  { ...pijl(stukken, "riool", { color: ROOD, size: 13 }), x: 494, y: 549 }, lamp("pot-2", 474, 580, { size: 10, color: PAARS, shape: "ster" }), lamp("spin-riool", 453, 612, { size: 11, color: GROEN, label: "7" }),
  lamp("sleutel", 494, 627, { size: 13, color: GROEN }), lamp("mysterie", 144, 697, { size: 12, color: PAARS, label: "?" }),
  // De elf verdiepingen, tussen de lift en de gokkast
  ...rij("e", ETAGE, [195, 533.5], [367, 533.5], { size: 8, color: GEEL, fontSize: 10 }).map((l, i) => ({ ...l, id: `etage-${i}`, color: i === 10 ? ROOD : i === 9 ? PAARS : i ? GEEL : BLAUW })),
  ...rij("rol", ["BAR", "BAR", "BAR"], [212, 636], [362, 636], { size: 18, color: GEEL, fontSize: 13 }),
  // Blauw vlak: zaken, aanwijzingen, uitrusting en de vijf kaarten
  ...rij("zaak", "12345", [190, 747], [380, 747], { size: 12, color: GEEL, fontSize: 13 }),
  ...rij("spoor", "     ", [209, 790], [361, 790], { size: 13, color: WIT }),
  ...rij("gerei", ["5M", "", "", ""], [225, 833], [345, 833], { size: 13, color: GROEN, fontSize: 11 }),
  ...rij("verdacht", "     ", [192, 886], [376, 886], { size: 16, color: WIT }).map((l, i) => ({ ...l, y: [882, 893, 897, 893, 882][i] })),
  lamp("in-l", 84, 796, { size: 10, color: GEEL, shape: "driehoek", angle: Math.PI }), lamp("in-r", 484, 796, { size: 10, color: GEEL, shape: "driehoek", angle: Math.PI }), lamp("uit-l", 41, 800, { size: 10, color: GROEN, label: "7" }), lamp("uit-r", 527, 800, { size: 10, color: GROEN, label: "7" }),
  lamp("opnieuw", 284, 962, { size: 12, color: ROOD }),
];
export { mik };
export const plan = { ...indeling(stukken, lampen, mik), deck: DEK };
