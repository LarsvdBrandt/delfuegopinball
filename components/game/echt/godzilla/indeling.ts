// De indeling van Godzilla (Stern, 2021, Pro), opgemeten op foto's van het echte speelveld (vpx/web/leg.mjs): bovenflipper links met de lange lus over de boog,
// de brug naast de linker helling, het gebouw, de spinner in het midden, de stalen helling, en rechts het schild, de robotbaan, het gat en de bumper.
import type { Lamp } from "../../types";
import { bak, bumpers, doel, doelen, gang, gat, helling, indeling, kom, lamp, muur, rij, type Stuk } from "../stukken";
import mik from "./mik.json";

export { mik };
export const GEEL = "#ffd02e", ROOD = "#ff3b28", GROEN = "#4be06a", BLAUW = "#46c8ff", ORANJE = "#ff9326", WIT = "#fff8ea", PAARS = "#d07bff";
export const SCHILD = ["schild-1", "schild-2"], TANKPLEK = ["links", "trap-l", "brug", "draai", "trap-r", "schep"];

/** De rail die de bal uit de lus de boog in stuurt. Een afgeschoten bal komt er van rechts gewoon doorheen. */
export const BOCHT = Array.from({ length: 10 }, (_, i) => { const a = (i * 7 * Math.PI) / 180; return [330 + 216 * Math.cos(a), 268 - 215 * Math.sin(a)] as const; });
type P3 = readonly [number, number, number];
/** Uit het gebouw: links langs de wand en schuin over het veld naar rechts, en rechts een rondje en schuin naar links. */
const NAAR_R: P3[] = [[184, 254, 72], [120, 300, 68], [62, 356, 64], [38, 432, 60], [38, 510, 56], [62, 572, 52], [120, 614, 48], [200, 648, 43], [300, 688, 37], [396, 720, 31], [456, 746, 25], [482, 772, 19], [486, 792, 14]];
const NAAR_L: P3[] = [[282, 262, 82], [330, 300, 80], [384, 340, 77], [440, 356, 74], [500, 340, 71], [538, 292, 68], [528, 236, 65], [474, 208, 62], [420, 224, 59], [394, 270, 56], [404, 326, 53], [436, 374, 50], [442, 424, 47], [408, 470, 44], [330, 530, 39], [240, 598, 33], [160, 660, 27], [108, 708, 22], [86, 756, 17], [82, 792, 13]];

const stukken: Stuk[] = [
  bak(),
  // Het eiland in de boog: links komt de bal bij de bovenflipper, rechts loopt de lus omhoog
  muur([70, 446], [63, 424], [63, 262], [84, 222], [120, 188], [176, 160], [232, 143], [286, 130], [340, 118]), muur([390, 101], [428, 128], [462, 160], [487, 204], [497, 250], [496, 290], [462, 330]),
  { walls: [{ ax: 340, ay: 117, bx: 391, by: 98, r: 3, kind: "gate", id: "boven", pass: [0, -1] }] },
  muur([338, 158], [340, 118]), muur([391, 170], [390, 101]),
  muur([462, 458], [470, 412], [484, 372], [502, 348], [524, 318], [540, 288], [546, 268]),
  { walls: BOCHT.slice(1).map(([bx, by], i) => ({ ax: BOCHT[i][0], ay: BOCHT[i][1], bx, by, r: 2, kind: "gate" as const, id: `bocht-${i}`, pass: [330 - bx, 268 - by] as const, hidden: true })) },
  { sensors: [{ id: "lus", ax: 466, ay: 322, bx: 506, by: 352, dir: [0.7, -0.71] }], schoten: { lus: { x: 470, y: 356, z: 8, r: 50, hoek: 0.95 } } },
  // De bovenflipper. Het klepje leidt de bal ernaartoe; bij het afschieten staat het open en valt de bal erachter
  { flippers: [{ x: 84, y: 543, side: 1, length: 62, button: 0, rest: 1.1, up: 0.05 }], walls: [{ ax: 22, ay: 474, bx: 80, by: 529, r: 2, kind: "gate", id: "wissel", pass: [0.1, -1] }] },
  // Links: de baan achter de bovenflipper, met een spinner, en het schuine doel van de maser
  { ...muur([75, 556], [90, 592]), sensors: [{ id: "links", ax: 22, ay: 576, bx: 82, by: 576, dir: [0, -1] }, { id: "skill", ax: 22, ay: 562, bx: 76, by: 562, dir: [0, 1] }], spinners: [{ id: "draai-l", ax: 22, ay: 594, bx: 88, by: 594 }], schoten: { links: { x: 58, y: 606, z: 8, hoek: -0.5 } } },
  muur([22, 640], [76, 676]), doelen(["maser"], [46, 706], [78, 682], { diep: 6 }), muur([44, 708], [22, 728]),
  helling("trap-l", 106, 432, { hoek: -0.14, lang: 150, top: 64, draad: 0.115, via: [[66, 226, 68], [52, 176, 72], [64, 120, 76], [108, 92, 80], [160, 112, 83], [220, 180, 84]], naar: NAAR_L }),
  // De brug: een vaste bal op de echte kast, hier een doel
  doel("brug", 153, 400, { breed: 34, hoek: -0.3 }), muur([134, 424], [136, 406]), muur([170, 396], [182, 372], [206, 364]),
  // Het gebouw vangt de bal en laat hem links bij de bovenflipper vallen
  kom("gebouw", 233, 350, { breed: 54, diep: 22, naar: [44, 330], uit: [0, 40], spreiding: 0 }), muur([260, 364], [280, 374], [299, 346]),
  gang("draai", 325, 350, { breed: 54, lang: 196, hoek: 0.2, spinner: "draai-m" }),
  muur([351, 356], [374, 344], [402, 316]), helling("trap-r", 428, 325, { hoek: 0.35, lang: 170, top: 58, draad: 0.195, via: [[508, 104, 64], [526, 52, 72], [494, 30, 76], [430, 40, 78], [386, 74, 80], [330, 92, 81], [280, 118, 82], [236, 180, 80]], naar: NAAR_R }), muur([453, 334], [462, 330]),
  // Rechts: twee schilden, de robotbaan die achterlangs weer omlaag loopt, het gat en de bumper
  doelen(SCHILD, [390, 506], [410, 570], { diep: 8, tussen: 3 }), muur([396, 502], [406, 480], [432, 466], [462, 458], [496, 466], [524, 488], [540, 520], [546, 560]),
  { sensors: [{ id: "mecha", ax: 414, ay: 548, bx: 462, by: 548, dir: [0, -1] }], spinners: [{ id: "draai-r", ax: 416, ay: 572, bx: 461, by: 572 }], schoten: { mecha: { x: 438, y: 598, z: 8, hoek: 0.36 } } },
  { ...gat("schep", 482, 630, { r: 16, uit: [-90, 260] }), schoten: { schep: { x: 482, y: 630, z: 6, r: 46, hoek: 0.5 } } }, muur([460, 612], [462, 552], [472, 530], [490, 526], [507, 548], [507, 646], [498, 612], [470, 600], [460, 612]),
  { ...bumpers([494, 699, 24]), schoten: { b1: { x: 494, y: 699, z: 14, r: 48, hoek: 0.7 } } },
];
const TANK = { size: 9, color: GROEN } as const, KLEIN = { size: 8, color: BLAUW } as const;
const lampen: Lamp[] = [
  // Een pijl per schot, met eronder wat daar te halen is
  lamp("pijl-links", 103, 652, { shape: "pijl", size: 13, angle: -0.45, color: WIT }), lamp("pijl-trap-l", 122, 480, { shape: "pijl", size: 13, angle: -0.3, color: WIT }), lamp("pijl-brug", 163, 456, { shape: "pijl", size: 13, angle: -0.32, color: GEEL }),
  lamp("pijl-gebouw", 233, 380, { shape: "pijl", size: 13, angle: 0, color: WIT }), lamp("pijl-draai", 322, 378, { shape: "pijl", size: 13, angle: 0.15, color: WIT }), lamp("pijl-trap-r", 404, 372, { shape: "pijl", size: 13, angle: 0.35, color: WIT }),
  lamp("pijl-lus", 440, 440, { shape: "pijl", size: 13, angle: 0.95, color: WIT }), lamp("pijl-mecha", 424, 622, { shape: "pijl", size: 13, angle: 0.3, color: ROOD }), lamp("pijl-schep", 468, 659, { shape: "pijl", size: 11, angle: 0.5, color: GEEL }),
  ...([["links", 125, 680], ["trap-l", 139, 509], ["brug", 177, 490], ["draai", 318, 406], ["trap-r", 378, 398], ["schep", 453, 686]] as const).map(([s, x, y]) => lamp(`t-${s}`, x, y, TANK)),
  lamp("strijd-1", 152, 537, { size: 11, color: PAARS }), lamp("strijd-2", 372, 424, { size: 11, color: PAARS }), lamp("gevecht", 444, 650, { size: 12, color: GEEL }),
  // De vensters van het gebouw en de brug
  ...[0, 1, 2, 3].flatMap((r) => [0, 1].map((c) => lamp(`raam-${r * 2 + c + 1}`, 217 + c * 38, 424 + r * 18, { shape: "balk", size: 12, color: ROOD }))),
  ...rij("brug", "    ", [182, 527], [212, 514], { shape: "balk", size: 5, color: ORANJE }),
  // In de baan van de spinner: hoe vol de hittestraal is
  ...([[334, 330], [340, 306], [346, 282]] as const).map(([x, y], i) => lamp(`straal-${i + 1}`, x, y, { ...KLEIN, size: 9, label: `${i + 1}` })),
  // Het grote scherm: de rand telt de tanks, de drie vlakken zijn wat er al verslagen is, met de schotels eromheen
  ...Array.from({ length: 10 }, (_, i) => { const a = ((200 + (140 * i) / 9) * Math.PI) / 180; return lamp(`tank-${i + 1}`, 264 + 100 * Math.cos(a), 626 + 100 * Math.sin(a), { size: 7, color: GROEN }); }),
  ...([["stad-1", 254, GEEL], ["stad-2", 298, GROEN], ["stad-3", 342, ORANJE]] as const).map(([id, x, color]) => lamp(id, x, 612, { size: 15, color })),
  ...[-20, 0, 20].map((x, i) => lamp(`schotel-${i + 1}`, 264 + x, 731 + (x ? 0 : 1), { ...KLEIN, size: 7 })),
  // Rechts: het schild, de robot en de bumper
  lamp("schild-1", 372, 538, { ...KLEIN, size: 9, color: WIT }), lamp("schild-2", 382, 574, { ...KLEIN, size: 9, color: WIT }),
  ...[GROEN, GEEL, ROOD].map((color, i) => lamp(`robot-${i + 1}`, 412 - i * 7, 647 + i * 16, { size: 7, color })),
  lamp("tank-klaar", 429, 675, { size: 11, color: GROEN }), lamp("aanval", 430, 756, { size: 12, color: BLAUW }), lamp("maser", 128, 736, { size: 12, color: WIT }),
  ...rij("slag", " ".repeat(8), [231, 948], [337, 948], { shape: "balk", size: 7, color: ROOD }), lamp("opnieuw", 284, 996, { size: 14, color: ROOD }),
];
export const plan = indeling(stukken, lampen, mik);
