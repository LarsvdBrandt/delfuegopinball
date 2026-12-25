import { seg } from "../../build";
import type { Lamp, RampSpec } from "../../types";
import { baan, bak, bovenbanen, bumpers, doel, gat, helling, indeling, lamp, muur, rij, type Stuk } from "../stukken";
import mik from "./mik.json";

const GROEN = "#5fe08a", ROOD = "#ff4a3d", GEEL = "#ffcf3c", BLAUW = "#58c8ff", ORANJE = "#ff9a2e", WIT = "#fff4dc", INKT = "#2a1206";
/** Hoogte van de draaischijf linksboven, en waar hij ligt. Het schip ligt voor de baan van het zeemonster. */
export const DEK = 56, SCHIJF = { x: 126, y: 158, r: 50 }, KOMPAS = { x: 284, y: 793, r: 104 }, SCHIP = [230, 288] as const;
export const PIRAAT = [1, 2, 3, 4, 5, 6].map((n) => `piraat-${n}`), DRAAI = [1, 2, 3, 4].map((n) => `draai-${n}`), SLEUTEL = ["boven-1", "boven-2", "boven-3"];
/** De plaat water waar het schip op ligt: midden, hoogte, hoe schuin en hoe groot. */
export const ZEE = { x: 236, y: 256, z: 94, hoek: 0.38, maat: 0.98 };
/** De acht opdrachten rond het kompas, met de klok mee vanaf noord, en de vier windstreken ertussen. */
export const TAAK = ["ship", "sword", "jones", "heart", "pirates", "port", "kraken", "monkey"], STREEK = ["noord", "oost", "zuid", "west"];
/** Waar elk lampje van een opdracht zit, vanaf het midden van het kompas. */
export const TAAKPLEK = [[-37, -56], [37, -56], [62, -31], [62, 33], [37, 58], [-37, 58], [-62, 33], [-62, -31]] as const;

const L1 = { layer: 1 }, rond = (graden: number, r = SCHIJF.r): [number, number] => [SCHIJF.x + r * Math.cos((graden * Math.PI) / 180), SCHIJF.y + r * Math.sin((graden * Math.PI) / 180)];
/** De rand is open waar de bal eruit gaat, links onder. */
const UIT = 143, GAT = 27, [UX, UY] = rond(UIT, SCHIJF.r + 2), dx = Math.cos((UIT * Math.PI) / 180), dy = Math.sin((UIT * Math.PI) / 180);
const tortuga = helling("tortuga", 156, 444, { hoek: -0.02, lang: 170, top: 66, half: 25, draad: 1, outMax: 300, naar: [[146, 236, 66], [138, 206, 62], [134, 186, DEK]] });
tortuga.ramps![0].outLayer = 1;
/** De doorzichtige goot die van de draaischijf naar de linker binnenbaan kronkelt. */
const goot: RampSpec = { id: "goot", half: 21, inLayer: 1, made: 0.5, outMax: 260, wireFrom: 0.99, path: [[UX, UY, DEK], [UX + dx * 14, UY + dy * 14, 55], [UX + dx * 28, UY + dy * 28, 54], [44, 262, 53], [42, 330, 52], [42, 420, 50], [56, 500, 46], [58, 560, 42], [40, 620, 38], [40, 690, 32], [68, 742, 24], [83, 784, 14]] };
const draaischijf: Stuk = {
  walls: [
    ...Array.from({ length: 48 }, (_, i) => UIT + GAT + i * 6.5).filter((a) => a + 6.5 <= UIT + 360 - GAT + 0.1).map((a) => seg(...rond(a), ...rond(a + 6.5), "wall", L1)),
    ...DRAAI.map((id, i) => { const a = 216 + i * 44; return seg(...rond(a - 16, SCHIJF.r - 4), ...rond(a + 16, SCHIJF.r - 4), "target", { id, ...L1 }); }),
    seg(...rond(UIT - GAT, SCHIJF.r - 1), ...rond(UIT + GAT, SCHIJF.r - 1), "wall", { id: "paal", switched: true, hidden: true, ...L1 }),
  ],
  fields: [{ id: "draai", x: SCHIJF.x, y: SCHIJF.y, r: 104, pull: -1500, swirl: 6500, ...L1 }], ramps: [goot],
};
/** De zijbaan laag op het veld: van onderen in, bovenaan weer uit, schuin het veld over. */
const zijbaan = (kant: "l" | "r"): Stuk[] => {
  const s = (x: number) => (kant === "l" ? x : 568 - x), hoek = kant === "l" ? -0.6 : 0.6;
  return [
    muur([s(22), 488], [s(54), 534], [s(22), 584]), muur([s(74), 594], [s(80), 664]),
    { walls: [seg(s(83), 604, s(88), 652, "target", { id: `schat-${kant}` })], sensors: [{ id: `zij-${kant}`, ax: Math.min(s(24), s(74)), ay: 620, bx: Math.max(s(24), s(74)), by: 620, dir: [0, -1] }],
      schoten: { [`zij-${kant}`]: { x: s(54), y: 674, z: 6, r: 44, hoek }, [`schat-${kant}`]: { x: s(88), y: 630, z: 10, r: 32, hoek: hoek * 2 } } },
  ];
};

export const stukken: Stuk[] = [
  bak(),
  // Rechtsboven het stenen plein: het gat van PARLAY met drie baantjes eronder
  bovenbanen(SLEUTEL, { x: 360, y: 155, stap: 52 }), { walls: [seg(362, 204, 410, 204, "gate", { pass: [0, 1], hidden: true })] }, gat("parlay", 440, 96, { r: 13, max: 900, naar: [438, 214], uit: [-40, 60], spreiding: 0.5 }), { walls: [seg(516, 157, 562, 124, "gate", { id: "plein", pass: [-0.55, -0.83] })] },
  bumpers([394, 272], [485, 252], [456, 334]),
  // Van de bumpers rolt de bal naar links in het gat van de middelste baan, of naar rechts de lus in
  muur([349, 113], [360, 155]), muur([360, 197], [356, 222], [270, 270]), muur([345, 316], [484, 412]), muur([345, 316], [318, 336]),
  // Linkerlus, met het schuine dak boven het schip
  { walls: [seg(74, 418, 74, 292), seg(74, 292, 112, 250), seg(112, 250, 349, 113)], sensors: [{ id: "lus-l", ax: 22, ay: 340, bx: 74, by: 340, dir: [0, -1] }], schoten: { "lus-l": { x: 48, y: 410, z: 8, hoek: 0 } } },
  tortuga, draaischijf,
  // Het schip vaart voor de baan van het zeemonster
  { ...gat("kraken", 230, 244, { uit: [-20, 330], spreiding: 0.1 }), walls: [seg(207, 292, 253, 284, "target", { id: "schip" })], schoten: { kraken: { x: 230, y: 244, z: 4, r: 46, hoek: 0 }, schip: { x: 230, y: 296, z: 24, r: 52, hoek: 0 } } }, muur([205, 372], [205, 236], [230, 212], [255, 236], [255, 372]),
  // De middelste baan, aan de bovenkant open voor ballen van de bumpers
  gat("kompas", 294, 304, { uit: [50, 320], spreiding: 0.14 }), muur([270, 376], [270, 270]), muur([318, 376], [318, 336]),
  // De klaphelling: omhoog, en met een draadbaan over het veld terug naar rechts
  helling("jack", 358, 446, { hoek: 0.02, lang: 104, top: 62, half: 24, naar: [[356, 322, 70], [340, 320, 72], [334, 344, 70], [336, 440, 60], [344, 500, 56], [386, 544, 52], [448, 570, 48], [496, 608, 44], [506, 690, 36], [500, 740, 28], [486, 782, 16]] }),
  doel("kist", 423, 499, { hoek: 0.28, breed: 50 }), muur([404, 488], [404, 356]), muur([467, 498], [484, 424]),
  baan("lus-r", "r", { breed: 62, melder: 370, onder: 426, boven: 412 }),
  // Zes doelen voor de piraten, naast de schoten
  doel(PIRAAT[0], 106, 438, { breed: 28 }), doel(PIRAAT[1], 192, 404, { breed: 24 }), doel(PIRAAT[2], 261.5, 398, { breed: 18 }), doel(PIRAAT[3], 326, 404, { breed: 16 }), doel(PIRAAT[4], 393, 464, { breed: 20, hoek: 0.1 }), doel(PIRAAT[5], 458, 498, { breed: 19, hoek: 0.45 }),
  ...zijbaan("l"), ...zijbaan("r"),
];

const kol = (ids: readonly string[], x: number, y: number, stap: number, o: Partial<Lamp>[]): Lamp[] => ids.map((id, i) => lamp(id, x, y + i * stap, { size: 11, ...o[i] }));
export const lampen: Lamp[] = [
  // Vijf grote pijlen onder de schoten, en de kist
  lamp("pijl-lus-l", 100, 518, { shape: "pijl", size: 13, angle: -0.32, color: ROOD }), lamp("pijl-tortuga", 161, 476, { shape: "pijl", size: 14, color: ROOD }), lamp("pijl-kraken", 230, 432, { shape: "pijl", size: 14, color: WIT }), lamp("pijl-kompas", 288, 432, { shape: "pijl", size: 14, color: ORANJE }),
  lamp("pijl-jack", 324, 518, { shape: "pijl", size: 11, angle: 0.1, color: ORANJE }), lamp("pijl-kist", 424, 588, { shape: "pijl", size: 12, angle: 0.25, color: ROOD }), lamp("pijl-lus-r", 497, 527, { shape: "pijl", size: 12, angle: 0.3, color: ROOD }),
  // Lampjes van de zes piraten
  ...([[118, 468], [192, 436], [259, 436], [312, 462], [397, 573], [474, 513]] as const).map(([x, y], i) => lamp(`lamp-${PIRAAT[i]}`, x, y, { shape: "ruit", size: 8.5, color: GROEN })),
  // Onder de helling: Tortuga
  ...kol(["port", "slot", "tortuga-aan"], 170, 523, 36, [{ color: ROOD }, { color: ORANJE }, { color: GROEN }]),
  // Onder het schip: jackpot, vier schepen en het gevecht op de zeebodem
  ...kol(["jackpot-schip", "schip-1", "schip-2", "schip-3", "schip-4", "jones"], 230, 482, 37, [{ color: ROOD }, { color: WIT }, { color: WIT }, { color: WIT }, { color: WIT }, { color: ROOD, size: 13 }]),
  // Onder het midden: jackpot, extra bal, dobbelstenen en het kompas
  ...kol(["jackpot-midden", "extra", "dobbel", "wind"], 276, 482, 37, [{ color: ROOD }, { color: ORANJE }, { color: GROEN }, { color: BLAUW }]),
  ...rij("aap", "JACK", [330, 552], [322, 634], { size: 12, color: ORANJE, ink: INKT }),
  ...rij("sleutel", "KEY", [368, 602], [424, 622], { size: 12, color: GEEL, ink: INKT }),
  ...rij("hart", "HEART", [354, 656], [434, 656], { size: 9.5, color: ROOD, ink: "#fff" }), lamp("hart-aan", 394, 684, { shape: "balk", size: 34, label: "MULTIBALL", fontSize: 10, color: ROOD, ink: "#fff" }),
  // Het kompas
  ...TAAK.map((t, i) => lamp(`taak-${t}`, KOMPAS.x + TAAKPLEK[i][0], KOMPAS.y + TAAKPLEK[i][1], { size: 10, color: ORANJE })),
  ...STREEK.map((s, i) => lamp(`streek-${s}`, KOMPAS.x + [0, 52, 0, -52][i], KOMPAS.y + [-49, 0, 49, 0][i], { shape: "balk", size: 19, label: ["CREW", "SPECIAL", "JACKPOT", "EXTRA"][i], fontSize: 7.8, color: ROOD, ink: "#fff" })),
  ...rij("boven", "   ", [386, 178], [490, 178], { size: 9, color: GEEL }), ...["P", "A", "R", "L", "A", "Y"].map((label, i) => { const a = Math.PI * (0.93 - i * 0.172); return lamp(`parlay-${i + 1}`, 440 + 41 * Math.cos(a), 97 + 39 * Math.sin(a), { label, size: 9, color: ROOD, ink: "#fff" }); }),
  // De zeven letters van Tortuga, langs de bovenrand
  ...["T", "O", "R", "T", "U", "G", "A"].map((label, i) => lamp(`schijf-${i + 1}`, 196 + i * 19, 78 - i * 4, { label, size: 9, color: ROOD, ink: "#fff" })),
  lamp("bonus-l", 122, 628, { size: 15, color: GEEL }), lamp("bonus-r", 463, 628, { size: 15, color: GEEL }),
  lamp("wind-l", 83, 818, { size: 10, color: BLAUW }), lamp("wind-r", 485, 818, { size: 10, color: BLAUW }), lamp("red-l", 41, 818, { shape: "ster", size: 10, color: ROOD }), lamp("red-r", 527, 818, { shape: "ster", size: 10, color: ROOD }),
  lamp("vier", 284, 914, { shape: "balk", size: 44, label: "FOUR WINDS", fontSize: 12, color: ROOD, ink: "#fff" }), lamp("opnieuw", 284, 956, { size: 14, color: ROOD }),
];
export const plan = { ...indeling(stukken, lampen, mik), deck: DEK };
export { mik };
