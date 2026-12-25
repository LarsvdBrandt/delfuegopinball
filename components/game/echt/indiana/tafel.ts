// Indiana Jones: The Pinball Adventure (Williams, 1993): spel ADVENTURE voor het pad, leg drie ballen achter het afgodsbeeld en speel alle twaalf opdrachten.
// Alle plekken zijn opgemeten op het echte speelveld, zie LEESMIJ.md.
import { bank, line, seg } from "../../build";
import type { Lamp } from "../../types";
import type { Kit } from "../kit";
import { bak, bumpers, doelen, gat, helling, indeling, lamp, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const GOUD = "#ffc22e", ROOD = "#ff4526", GROEN = "#6fe07a", WIT = "#fff2d6", BLAUW = "#58c2ff", ORANJE = "#ff8f2a", M = 1_000_000;
export const DEK = 62;
export const ENT = ["ent-e", "ent-n", "ent-t"], ADV = ["adv-a", "adv-d", "adv-v"], URE = ["ure-u", "ure-r", "ure-e"], LETTERS = [...ADV, ...ENT, ...URE];
export const INDY = ["indy-1", "indy-2", "indy-3", "indy-4"], PAD = Array.from({ length: 8 }, (_, i) => `pad-${i + 1}`), VIER = ["lus-l", "rl", "rr", "lus-r"];
type Drie = readonly [number, number, number];
/** Het pad: een klein bovenveld linksboven, met vier keer links of rechts en in het midden twee gaten. */
export const BORD = { x0: 62, x1: 170, y0: 84, y1: 430, mid: 116, rij: [134, 215, 305, 396], gaten: [[116, 215], [115, 392]] } as const;
/** De tempel rechts, met het afgodsbeeld waar de ballen uit komen. */
export const TEMPEL = { x: 520, y: 582 };

// ---------- Banen boven het veld ----------
/** De linker helling: bovenlangs rond en als draad terug naar de linker binnenbaan. */
export const LINKS: readonly Drie[] = [[267, 240, 53], [280, 300, 50], [284, 350, 47], [262, 404, 43], [232, 446, 40], [182, 500, 35], [140, 552, 30], [112, 606, 26], [98, 690, 20], [88, 765, 11], [84, 822, 4]];
/** De rechter helling: gewoon terug naar de rechter binnenbaan. */
export const RECHTS: readonly Drie[] = [[466, 122, 78], [440, 94, 77], [405, 92, 76], [376, 120, 74], [362, 170, 71], [354, 200, 69], [344, 240, 67], [352, 285, 64], [364, 340, 60], [348, 400, 55], [322, 445, 51], [315, 500, 46], [322, 555, 41], [342, 605, 36], [374, 655, 31], [410, 706, 25], [450, 758, 16], [476, 797, 9], [485, 824, 4]];
/** Of bovenlangs naar het pad, als ADVENTURE vol is. */
export const NAARPAD: readonly Drie[] = [[470, 118, 78], [450, 82, 77], [412, 63, 75], [362, 58, 74], [240, 57, 72], [120, 57, 70], [74, 60, 69], [50, 74, 68], [50, 93, 67], [78, 101, 66]];
/** Van het pad langs de linkerwand naar de linkerflipper. */
const ONDERAAN: readonly Drie[] = [[44, 616, 49], [42, 700, 42], [42, 790, 32], [52, 842, 25], [84, 876, 18], [122, 899, 11], [152, 915, 5]];
export const PADAF: readonly Drie[] = [[116, 424, 62], [108, 466, 60], [86, 520, 57], [58, 566, 53], ...ONDERAAN], KUILAF: readonly Drie[] = [[76, 540, 55], [55, 574, 52], ...ONDERAAN];
/** Van het afgodsbeeld langs de trap naar de rechterflipper. */
export const IDOOLAF: readonly Drie[] = [[521, 600, 44], [522, 680, 40], [524, 770, 34], [518, 838, 27], [486, 876, 19], [446, 900, 11], [416, 915, 5]];

/** Een gat dat de bal aan het begin van een baan zet. */
const opBaan = (pad: readonly Drie[], v: number) => { const [a, b] = pad, d = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; return { max: 2400, spread: 0, eject: [t[0] * v, t[1] * v] as const, out: [a[0] - t[0] * 0.05, a[1] - t[1] * 0.05] as const, outLayer: 1 }; };
const af = (id: string, path: readonly Drie[]): Stuk => ({ ramps: [{ id, half: 14, path, made: 0.5, outMax: 190, wireFrom: 0.06, inLayer: 1 }] });
const [P0, P1, P2, P3] = BORD.rij, tussen = (y: number, k: number, gat: boolean) => ({ ax: k ? BORD.mid + (gat ? 16 : 0) : BORD.x0, ay: y, bx: k ? BORD.x1 : BORD.mid - (gat ? 16 : 0), by: y });
const pad: Stuk = {
  walls: [
    ...line([[BORD.x0, BORD.y1], [BORD.x0, BORD.y0], [BORD.x1, BORD.y0], [BORD.x1, BORD.y1]], "wall", { layer: 1 }),
    seg(BORD.mid, P0 - 2, BORD.mid, P0 + 14, "rubber", { layer: 1 }), seg(BORD.mid, P2 - 20, BORD.mid, P2 + 14, "rubber", { layer: 1 }),
  ],
  sensors: ([[P0, false], [P1, true], [P2, false], [P3, true]] as const).flatMap(([y, g], i) => [0, 1].map((k) => ({ id: PAD[i * 2 + k], ...tussen(y, k, g), dir: [0, 1] as const, layer: 1 }))),
  holes: (["put", "kuil"] as const).map((id, i) => ({ id, x: BORD.gaten[i][0], y: BORD.gaten[i][1], r: 14, layer: 1, ...opBaan(KUILAF, 160) })),
  ramps: [{ id: "pad-af", half: 52, end: 15, path: PADAF, made: 0.3, outMax: 190, wireFrom: 0.24, inLayer: 1 }],
  // Rustig omlaag, en met de flippers kantelt het bord
  fields: [
    { id: "rustig", x: BORD.mid, y: -1500, r: 3500, pull: 1500, swirl: 0, layer: 1 },
    ...([["kantel-l", -1], ["kantel-r", 1]] as const).map(([id, s]) => ({ id, x: BORD.mid + s * 600, y: 260, r: 1200, pull: 1500, swirl: 0, layer: 1 })),
  ],
};
const RR = { hoek: 0.215, lang: 160, top: 78, made: 0.75 }, OPR: readonly Drie[] = [[470, 238, 79], [478, 176, 79]];
const naarPad: Stuk = { ramps: helling("rr-pad", 416, 484, { ...RR, via: OPR, naar: NAARPAD, outMax: 165 }).ramps!.map((x) => ({ ...x, inLayer: 1, outLayer: 1 })) };

const wand = bak(), KOLOM = [202, 246, 292, 338, 384];
const veld: Stuk = {
  ...wand,
  walls: [
    ...wand.walls!,
    // De linker lus loopt onder het pad door, langs A-D-V
    ...line([[22, 684], [60, 684], [112, 702], [112, 586], [98, 540], [58, 440], [46, 380], [46, 240], [24, 190]]), ...bank(ADV, [117, 590], [117, 690], true),
    ...line([[134, 478], [134, 440], [112, 380], [100, 320], [100, 220], [112, 172], [146, 130], [KOLOM[0], 108]]),
    // Het startgat, tussen de lus en de linker helling
    ...line([[134, 424], [146, 408], [172, 408], [184, 424], [184, 476]]),
    // INDY: vier baantjes bovenin
    seg(174, 46, KOLOM[0], 108, "gate", { id: "klep", pass: [0.8, -0.6] }), ...KOLOM.map((x, i) => seg(x, i === 4 ? 122 : 112, x, 160, "rubber")),
    // Rond de bumpers, en onderlangs naar de blauwe baan van de vaste bal
    ...line([[202, 160], [214, 232], [214, 330], [232, 362], [290, 384], [330, 392], [352, 406], [347, 478], [337, 485], [326, 472]]),
    // Achter E-N-T: een doel en het gat
    ...line([[238, 446], [238, 402], [284, 402], [284, 432]]), ...bank(["verhoog"], [241, 412], [281, 412], false, 0), ...line([[284, 418], [294, 402], [318, 402], [326, 414], [326, 472]]),
    // De vaste bal bovenaan zijn baan, met het valdoel ervoor
    ...line([[384, 160], [396, 178], [396, 224]]), ...line([[396, 178], [434, 178], [436, 262], [430, 330], [410, 412]]), ...bank(["hek"], [396, 226], [434, 226], true, 0), seg(415, 197, 415, 197, "target", { id: "bal", r: 12 }),
    // De rechter lus, tussen de helling en de tempel
    ...line([[466, 414], [482, 330], [496, 250], [502, 192], [492, 150], [462, 118], [420, 104], [384, 114], [384, 122]]),
    ...line([[546, 330], [532, 362], [508, 440], [484, 540], [462, 604], [462, 702], [478, 718], [546, 694]]), ...bank(URE, [457, 608], [457, 698], true),
  ],
  sensors: [
    ...wand.sensors!, { id: "lus-l", ax: 46, ay: 300, bx: 100, by: 300, dir: [0, -1] }, { id: "lus-r", ax: 486, ay: 310, bx: 546, by: 310, dir: [0, -1] },
    ...INDY.map((id, i) => ({ id, ax: KOLOM[i] + 2, ay: 136, bx: KOLOM[i + 1] - 2, by: 136, dir: [0, 1] as const })),
  ],
  holes: [
    ...wand.holes!, { id: "slot", x: 306, y: 422, r: 17, ...opBaan(IDOOLAF, 160) },
  ],
  schoten: {
    "lus-l": { x: 122, y: 500, z: 8, hoek: -0.33 }, "lus-r": { x: 470, y: 490, z: 8, hoek: 0.36 }, slot: { x: 306, y: 424, z: 6, r: 40, hoek: 0.02 }, verhoog: { x: 261, y: 414, z: 12, r: 34, hoek: 0 },
    hek: { x: 414, y: 228, z: 12, r: 36, hoek: 0.18 }, bal: { x: 415, y: 200, z: 12, r: 36, hoek: 0.18 },
    ...Object.fromEntries(ADV.map((id, i) => [id, { x: 119, y: 607 + i * 33, z: 10, r: 28, hoek: -1 }])), ...Object.fromEntries(URE.map((id, i) => [id, { x: 455, y: 623 + i * 30, z: 10, r: 28, hoek: 1 }])),
  },
};
const stukken: Stuk[] = [
  veld, bumpers([241, 258], [340, 231], [311, 324]), doelen(ENT, [240, 438], [324, 479], { drop: true, muur: false, tussen: 2 }),
  gat("start", 159, 432, { uit: [80, 320], r: 17 }),
  helling("rl", 210, 448, { hoek: -0.03, lang: 150, top: 56, half: 25, via: [[204, 242, 57], [202, 196, 58], [212, 152, 58], [244, 128, 58], [271, 150, 57], [270, 196, 55]], naar: LINKS, outMax: 200, made: 0.7 }),
  helling("rr", 416, 484, { ...RR, via: OPR, naar: RECHTS, outMax: 200 }), naarPad, pad, af("kuil-af", KUILAF), af("idool-af", IDOOLAF),
];

/** De kaartjes van de twaalf opdrachten, als een waaier in het midden. */
export const MODI = ["kasteel", "tank", "drie", "kelk", "apen", "stenen", "kar", "brug", "idool", "cairo", "zielen", "bar"].map((m) => `m-${m}`);
export const KAARTEN: readonly Drie[] = [[186, 580, -0.24], [246, 553, -0.09], [313, 552, 0.09], [374, 580, 0.24], [186, 663, -0.24], [246, 633, -0.09], [313, 633, 0.09], [371, 663, 0.24], [186, 746, -0.24], [246, 715, -0.09], [313, 716, 0.09], [371, 747, 0.24]];
export const VLIEG: readonly (readonly [number, number])[] = [[190, 621], [368, 621], [190, 703], [368, 703], [190, 786], [368, 786]], VRIEND: typeof VLIEG = [[211, 912], [220, 842], [278, 806], [336, 842], [345, 912]];
const lampen: Lamp[] = [
  lamp("pijl-lus-l", 128, 532, { shape: "pijl", size: 13, angle: -0.33, color: GOUD }), lamp("pijl-rl", 212, 494, { shape: "pijl", size: 14, angle: -0.03, color: GOUD }), lamp("pijl-rr", 402, 520, { shape: "pijl", size: 14, angle: 0.215, color: GOUD }), lamp("pijl-lus-r", 448, 534, { shape: "pijl", size: 13, angle: 0.36, color: GOUD }),
  lamp("pijl-slot", 301, 450, { size: 11, color: GROEN }), lamp("pijl-bal", 398, 276, { shape: "pijl", size: 12, angle: 0.18, color: GOUD }), lamp("pijl-hek", 388, 330, { size: 10, color: BLAUW, angle: 0.18 }), lamp("super", 368, 440, { size: 13, shape: "ster", color: ROOD }),
  lamp("pijl-start", 165, 476, { size: 13, color: GOUD }), lamp("hand", 170, 508, { size: 13, label: "?", color: WIT }), lamp("extra", 178, 541, { size: 13, color: ORANJE }), lamp("pad", 426, 556, { size: 11, color: GROEN }),
  ...INDY.map((id, i) => lamp(id, KOLOM[i] + 23, 96, { label: "INDY"[i], size: 12, color: GROEN })),
  ...LETTERS.map((id, i) => { const k = i % 3, g = Math.floor(i / 3), [x, y] = g === 1 ? [243 + k * 26, 477 + k * 12.5] : g ? [430, 626 + k * 31] : [147, 600 + k * 32]; return lamp(id, x, y, { label: id.slice(-1).toUpperCase(), size: 12.5, color: GROEN }); }),
  ...MODI.map((id, i) => lamp(id, KAARTEN[i][0], KAARTEN[i][1], { shape: "balk", size: 26, angle: KAARTEN[i][2], color: i % 3 ? GOUD : ORANJE })),
  ...[588, 670, 753].map((y, i) => lamp(`jackpot-${i + 1}`, 279, y, { size: 16, color: GOUD })),
  ...VLIEG.map(([x, y], i) => lamp(`vlieg-${i + 1}`, x, y, { size: 11, color: GROEN })), ...VRIEND.map(([x, y], i) => lamp(`vriend-${i + 1}`, x, y, { size: 13, color: ROOD })),
  ...([[236, 800, -0.5], [320, 800, 0.5], [208, 877, -0.1], [348, 877, 0.1]] as const).map(([x, y, angle], i) => lamp(`x-${(i + 1) * 2}`, x, y, { shape: "balk", size: 13, label: `${(i + 1) * 2}X`, color: WIT, angle })),
  lamp("eeuwig", 284, 1000, { size: 19, color: ORANJE }), lamp("opnieuw", 147, 708, { size: 13, color: ORANJE }),
  lamp("in-l", 83, 796, { size: 9, color: WIT }), lamp("in-r", 485, 796, { size: 9, color: WIT }),
  ...PAD.map((id, i) => lamp(id, ...([[100, 104], [134, 104], [99, 172], [133, 172], [99, 262], [134, 262], [84, 350], [147, 350]][i] as [number, number]), { size: 10, color: GOUD, layer: 1 })),
  lamp("put", 116, 188, { shape: "pijl", size: 9, angle: Math.PI, color: GROEN, layer: 1 }), lamp("kuil", 115, 362, { shape: "pijl", size: 9, angle: Math.PI, color: ROOD, layer: 1 }),
];

export const spel = (k: Kit) => {
  const { g } = k, dicht = (...ids: string[]) => g.raise(...ids), om = (...ids: string[]) => ids.forEach((id) => g.gate(id, false));
  const vrij = () => !k.multi?.loopt && !k.modi.some((m) => m.loopt), groot = (t: string, sub?: string) => { k.zeg(t, sub, true); g.cue("letters"); };
  k.bonusPer = 100_000;

  // Het bord kantelt met de flippers, en veert terug als je loslaat
  let tel = 0;
  const kantel = (s: number) => {
    const nr = ++tel, terug = () => { if (nr !== tel) return; if (g.flippers[s].on) k.na(0.2, terug); else g.fieldsOn = { rustig: true }; };
    g.fieldsOn = { rustig: true, "kantel-l": !s, "kantel-r": !!s };
    k.na(0.6, terug);
  };
  k.bijBal(() => { g.fieldsOn = { rustig: true }; });
  k.bijFlip(kantel);

  // Het gat links: extra bal, dan de Hand of Fate, dan een opdracht
  const extra = k.licht({ lamp: "extra", bij: "start", doe: () => k.extraBal() });
  const hand = k.licht({ lamp: "hand", bij: "start", doe: () => lot() });
  const binnen = k.licht({ lamp: ["in-l", "in-r"], bij: ["in-l", "in-r"], doe: () => hand.aan(10) });
  k.bijSpel(() => binnen.aan());

  // INDY: bonus omhoog, en een vriend erbij. De bonus blijft staan bij de volgende bal, behalve na 8X.
  const vrienden = k.telling("spel"), wacht = k.telling("spel"), maal = k.telling("spel", 1), hoger = () => {
    maal.n = maal.n === 1 ? 2 : Math.min(8, maal.n + 2);
    k.bonusKeer = maal.n;
    if (maal.n === 8) { extra.aan(); maal.n = 1; }
  };
  k.bijBal(() => { k.bonusKeer = maal.n; });
  const vriend = () => { if (vrienden.n + wacht.n < 5) wacht.n++; };
  const indy = k.rij({ lampen: INDY, bij: INDY, schuif: true, klaar: () => { hoger(); vriend(); binnen.aan(); k.zeg(`BONUS ${k.bonusKeer}X`, "A FRIEND JOINS YOU"); g.cue("bank"); } });
  // Een lus na de binnenbaan aan de overkant: meer waard met elke vriend, en met vijf vrienden een jackpot
  const som = k.telling("spel");
  const lus = (["lus-l", "lus-r"] as const).map((id) => k.licht({ bij: id, doe: () => {
    if (wacht.n) { wacht.n--; vrienden.n++; }
    const n = M + 2 * M * vrienden.n;
    som.n += n;
    k.prijs("LOOP", n);
    if (vrienden.n === 5) lusJackpot.aan();
  } }));
  const lusJackpot = k.licht({ bij: "rr", per: "bal", doe: () => { k.prijs("LOOP JACKPOT", Math.min(200 * M, som.n), "jackpot", true, "flits"); som.n = vrienden.n = 0; } });
  k.bijBal(() => { if (vrienden.n === 5) som.n = vrienden.n = 0; });

  // Vliegtuigen: na een binnenbaan de helling aan de overkant
  const vlieg = k.rij({ lampen: Array.from({ length: 6 }, (_, i) => `vlieg-${i + 1}`), raak: () => k.zeg("BIPLANE"), klaar: () => { om(...ENT); gevecht.aan(20); g.cue("mode"); k.zeg("DOGFIGHT", "SHOOT E-N-T", true); } });
  const jacht = (["rl", "rr"] as const).map((id) => k.licht({ bij: id, doe: () => vlieg.volgende() }));
  k.bij("in-l", () => { jacht[1].aan(8); lus[1].aan(10); });
  k.bij("in-r", () => { jacht[0].aan(8); lus[0].aan(10); });
  const gevecht = k.licht({ bij: ["slot", "verhoog"], doe: () => k.prijs("DOGFIGHT", waarde * 40 * M, "win", true, "flits") });
  let waarde = 1; // onthouden voor het raken, dan is het licht al uit
  k.regel(() => (gevecht.is ? `DOGFIGHT ${Math.ceil(gevecht.over * 2)} MILLION` : padAan.is ? "PATH OF ADVENTURE" : null));

  // ADVENTURE: alle negen letters openen het pad op de rechter helling
  const keer = k.telling("spel"), vol = new Set<string>();
  const letters = k.rij({ lampen: LETTERS, als: () => !padAan.is && !opPad.n, raak: () => k.punt(500_000), klaar: () => { keer.n++; padAan.aan(); k.zeg("ADVENTURE", "THE PATH IS OPEN", true); g.cue("letters"); } });
  const padAan = k.licht({ lamp: "pad", bij: "rr", doe: () => { opPad.n = 1; k.zeg("PATH OF ADVENTURE", "FLIP TO TILT", true); g.cue("mode"); } });
  const opPad = k.telling("bal"), open = k.telling("spel", 2), klaar = k.telling("spel");
  let brand: boolean[] = [];
  const vul = () => { const uit = PAD.map((_, i) => i); brand = PAD.map(() => false); for (let i = 0; i < open.n; i++) brand[uit.splice(Math.floor(g.rng() * uit.length), 1)[0]] = true; };
  k.bijSpel(vul);
  k.bij(PAD, (id) => {
    const i = PAD.indexOf(id);
    if (drie.loopt && trio.includes(id)) {
      trio = trio.filter((x) => x !== id);
      k.prijs("THREE CHALLENGES", (3 - trio.length) * 10 * M, trio.length ? "bank" : "win", !trio.length);
      if (!trio.length) drie.stop();
    }
    if (!opPad.n || !brand[i]) return;
    brand[i] = false;
    k.prijs("STONE", (4 + Math.max(1, keer.n)) * M * (snel.loopt ? 2 : 1));
    if (brand.some(Boolean)) return;
    klaar.n++;
    open.n = Math.min(6, open.n + 1);
    vul();
    if (klaar.n === 1) { kuil.aan(); return k.zeg("EXTRA BALL IS LIT", "SECOND HOLE", true); }
    put.n = Math.min(100, put.n + 25);
    k.zeg("THE PIT", `${put.n} MILLION`, true);
  });
  // De twee gaten in het pad: The Pit betaalt uit wat erin zit, het tweede geeft een keer een extra bal
  const put = k.telling("spel"), kuil = k.licht({ lamp: "kuil", bij: "kuil", doe: () => k.extraBal() });
  k.bij("put", () => { if (put.n) { k.prijs("THE PIT", put.n * M, "win", true, "flits"); put.n = 0; } });
  k.lamp("put", () => (put.n ? 2 : 0));
  k.bij(["pad-af", "put", "kuil"], () => { if (opPad.n) { opPad.n = 0; padAan.aan(15); } if (drie.loopt && trio.length) drieKlaar(); });
  k.lamp(PAD, (i) => (stenen.loopt ? (stenen.schoten.includes(PAD[i]) ? 2 : 0) : drie.loopt ? (trio.includes(PAD[i]) ? 2 : 0) : brand[i] ? (opPad.n || padAan.is ? 2 : 1) : 0));

  // Staat het pad open, dan gaat de bal boven op de rechter helling rechtdoor in plaats van terug
  const nummer = (id: string) => g.layout.ramps.findIndex((x) => x.id === id);
  k.bij("rr", () => {
    const b = g.balls.filter((x) => x.ramp === nummer("rr")).sort((p, q) => p.s - q.s)[0];
    if (b && (opPad.n || stenen.loopt || drie.loopt)) { b.ramp = nummer("rr-pad"); b.made = false; }
  });

  // De doelen: letters, en E-N-T gaat open voor het slot
  k.bij(LETTERS, (id) => {
    const i = LETTERS.indexOf(id), bank = [ADV, ENT, URE].find((b) => b.includes(id))!;
    if (letters.vak[i] && vol.has(bank[0])) letters.volgende(); else letters.raak(i);
    if (idool.loopt && bank === ENT) return k.na(0.6, () => { if (idool.loopt) dicht(...ENT); });
    if (!bank.every((b) => g.isDown(b))) return;
    vol.add(bank[0]);
    if (bank === ENT) { if (vrij()) k.zeg("LOCK IS OPEN"); g.cue("bank"); } else k.na(0.8, () => dicht(...bank));
  });
  k.bijSpel(() => { vol.clear(); dicht(...LETTERS, "hek"); });
  const ent = () => ENT.every((b) => g.isDown(b));

  // Drie ballen achter het afgodsbeeld, dan de grote multiball
  const lok = k.telling("spel"), basis = k.telling("spel");
  let was = false, dubbel = 0;
  // Ligt er een bal terug in het gat, dan telt de jackpot 15 tellen lang dubbel
  k.bij("rr", () => { const x = g.time < dubbel ? 2 : 1; Object.assign(multi.o, { punten: basis.n * x, erbij: 5 * M * x }); });
  k.bij("bal", () => { was = multi.superAan; });
  const multi = k.multiball({
    ballen: 3, eerst: true, jackpot: "rr", redding: 10, super: { na: 3, schot: "bal", punten: 80 * M },
    begin: () => { basis.n = 20 * M; dubbel = 0; multi.o.super!.punten = 80 * M; om(...ENT); dicht("hek"); }, einde: () => { dicht(...ENT, "hek"); wachten(0.3); },
    raak: () => { if (multi.superAan) om("hek"); },
  });
  const brandt = () => { if (!multi.loopt || multi.superAan || multi.brandt) return; multi.licht(); groot("JACKPOT IS LIT"); };
  const meer = (n: number) => { if (!multi.loopt) return; if (multi.superAan) multi.o.super!.punten += n; else basis.n += n; k.zeg("JACKPOT RAISED"); g.cue("bank"); };
  k.bij("bal", () => { // na de eerste super blijft de volgende branden
    if (!was || !multi.loopt) return meer(5 * M);
    multi.superAan = true;
    multi.o.super!.punten = Math.min(100 * M, multi.o.super!.punten + 10 * M);
  });
  k.bij("rl", brandt);
  k.bij("verhoog", () => { if (vol.has(ENT[0])) letters.volgende(); meer(2 * M); });
  k.lamp(["jackpot-1", "jackpot-2", "jackpot-3"], (i) => (!multi.loopt ? 0 : multi.superAan || i < multi.n ? 1 : i === multi.n && multi.brandt ? 3 : 0));
  k.lamp("super", () => (multi.superAan ? 3 : 0));
  k.lamp("pijl-slot", () => ((ent() && !k.multi?.loopt) || idool.loopt ? 2 : 0));
  k.lamp("pijl-rl", () => (multi.loopt && !multi.brandt && !multi.superAan ? 3 : 0));
  const buit = k.licht({ bij: "slot", doe: () => k.prijs("GOLDEN IDOL", 20 * M, "win", true) });
  k.bij("slot", () => {
    if (multi.loopt) {
      if (g.balls.some((b) => !b.held && !b.onPlunger)) { k.houd = 15; dubbel = g.time + 15; k.zeg("DOUBLE JACKPOT", "FOR 15 SECONDS", true); }
      return brandt();
    }
    if (zielen.loopt) return k.prijs("WELL OF SOULS", 2 * M * g.balls.length, "bank", true);
    if (!k.multi?.loopt && !idool.loopt) opSlot();
  });
  // De ballen op slot liggen in de tempel. Van daaruit komt er steeds een terug bij de rechterflipper.
  function opSlot() {
    lok.n++;
    k.na(1.2, () => { if (!k.multi?.loopt) dicht(...ENT); });
    if (lok.n >= 3) { lok.n = 0; k.houd = 1.6; return multi.start("slot"); }
    k.houd = -1;
    k.na(buit.is ? 1.4 : 0, () => k.zeg(`BALL ${lok.n} LOCKED`, undefined, true)); g.cue("lock");
    g.locked.slot = lok.n; g.release("slot", 1, 1.8); g.protect(6);
  }

  // De vaste bal: drie keer het doel ervoor, dan blijft het 20 tellen liggen. Raak de bal zelf voor een snelle multiball.
  const snel = k.multiball({ naam: "QUICK MULTIBALL", ballen: 2, jackpot: "bal", redding: 3, begin: () => { Object.assign(snel.o, { punten: 10 * M, erbij: 5 * M }); om("hek"); }, einde: () => dicht("hek"), raak: (_, n) => { if (n >= 5) Object.assign(snel.o, { punten: 40 * M, erbij: 0 }); } });
  const tik = k.telling("spel"), los = k.licht({ bij: "bal", doe: () => snel.start() });
  k.bij("hek", () => {
    meer(3 * M);
    if (vrij() && ++tik.n >= 3) { tik.n = 0; los.aan(20); groot("QUICK MULTIBALL", "HIT THE CAPTIVE BALL"); return k.na(20.2, () => { if (vrij()) dicht("hek"); }); }
    if (vrij()) k.zeg("CAPTIVE BALL", `${3 - tik.n} MORE`);
    k.na(0.6, () => { if (!los.is && !kasteel.loopt && !snel.loopt && !multi.superAan && !eeuwig.loopt) dicht("hek"); });
  });

  // De opdrachten. Drie ervan speel je met de flippers op het scherm: de bal wacht in het gat.
  let antwoord: ((s: number) => void) | null = null;
  k.bijFlip((s) => antwoord?.(s));
  k.bijBal(() => { antwoord = null; });
  const wachten = (sec: number) => g.balls.forEach((b) => { if (b.held > 0) b.held = sec; });
  /** Links of rechts, steeds sneller. */
  const film = (naam: string, doelwit: number, goed: () => void, af: (n: number) => void) => {
    let n = 0;
    const beurt = () => {
      const kant = k.kies([0, 1]), sec = n < 8 ? 1.2 : n < 16 ? 1 : 0.8;
      let ok = false;
      wachten(sec + 1);
      k.zeg(kant ? "RIGHT >" : "< LEFT", naam);
      antwoord = (s) => { antwoord = null; ok = s === kant; if (ok) { goed(); g.cue("bank"); } else g.cue("lose"); };
      k.na(sec, () => { antwoord = null; if (ok && ++n < doelwit) return beurt(); wachten(0.6); af(n); });
    };
    beurt();
  };
  const kar = () => film("ESCAPE IN THE CART", 25, () => k.punt(M), (n) => k.prijs("ESCAPE IN THE CART", n >= 25 ? 30 * M : n >= 10 ? 10 * M : 0, n >= 10 ? "win" : "lose", true));
  const bar = () => film("RAVEN BAR", 20, () => k.punt(M), (n) => { if (n < 20) return g.cue("lose"); extra.aan(); k.prijs("MEDALLION", 15 * M, "win", true); });
  const kelk = () => {
    const plek = ["LEFT", "MIDDLE", "RIGHT"], hussel = Array.from({ length: 5 }, () => k.kies([[0, 1], [1, 2], [0, 2]]));
    let waar = k.kies([0, 1, 2]);
    wachten(10);
    k.zeg(plek[waar], "THE TRUE GRAIL");
    hussel.forEach(([a, b], i) => k.na(1.4 + i, () => { waar = waar === a ? b : waar === b ? a : waar; k.zeg(`${plek[a]} - ${plek[b]}`, "SWAP"); }));
    k.na(6.6, () => {
      let kies = 1;
      k.zeg("CHOOSE WISELY", "LEFT, RIGHT OR WAIT", true);
      antwoord = (s) => { kies = s * 2; antwoord = null; };
      k.na(2.4, () => { antwoord = null; if (kies === waar) k.prijs("YOU CHOSE WISELY", 20 * M, "win", true); else { k.zeg("NOT THIS ONE"); g.cue("lose"); } });
    });
  };
  const sec = 30;
  const kasteel = k.modus({ naam: "CASTLE GRUNEWALD", sec, schoten: "bal", nodig: 3, punten: 5 * M, erbij: 5 * M, klaar: () => dicht("hek"), af: () => dicht("hek") });
  // Tank Chase: 15 miljoen per lus, dat in 15 tellen zakt naar 5 miljoen
  k.bij(["lus-l", "lus-r"], () => { tank.o.punten = Math.round(5 + 10 * Math.max(0, (tank.over - 15) / 15)) * M; });
  const tank = k.modus({ naam: "TANK CHASE", sec, schoten: ["lus-l", "lus-r"], nodig: 5, punten: 5 * M, klaar: () => k.punt(30 * M) });
  let trio: string[] = [];
  const drieKlaar = () => { trio = [0, 1, 2].map((i) => PAD[i * 2 + k.kies([0, 1])]); };
  const drie = k.modus({ naam: "THREE CHALLENGES", sec, schoten: [], punten: 0 });
  const apen = k.modus({ naam: "MONKEY BRAINS", sec, schoten: VIER, punten: 8 * M });
  const stenen = k.modus({ naam: "STEAL THE STONES", sec, schoten: PAD, elk: true, nodig: 8, punten: 5 * M, klaar: () => k.punt(20 * M) });
  const brug = k.modus({ naam: "ROPE BRIDGE", sec, schoten: ["rl", "rr"], nodig: 5, punten: 10 * M, klaar: () => extra.aan() });
  const idool = k.modus({ naam: "GET THE IDOL", sec, schoten: ENT, nodig: 4, punten: 5 * M, klaar: () => { buit.aan(); k.na(0.1, () => om(...ENT)); } });
  let aap = "rl", gevonden = false;
  const cairo = k.modus({ naam: "STREETS OF CAIRO", sec, schoten: () => (gevonden ? "start" : VIER), punten: 10 * M, raak: (id) => {
    if (id === "start") { k.punt(10 * M); cairo.stop(); } else if (id === aap) { gevonden = true; k.na(0.9, () => k.zeg("MONKEY FOUND", "SHOOT THE LEFT HOLE")); }
  } });
  const zielen = k.multiball({ naam: "WELL OF SOULS", ballen: 6, redding: 8, begin: () => om(...ENT), einde: () => dicht(...ENT) });
  const starten = [
    () => { om("hek"); kasteel.start(); }, () => tank.start(), () => { drieKlaar(); drie.start(); }, kelk, () => apen.start(), () => stenen.start(), kar, () => brug.start(),
    () => { dicht(...ENT); idool.start(); }, () => { gevonden = false; aap = k.kies(VIER); cairo.start(); }, () => zielen.start(), bar,
  ];
  const loopt = [kasteel, tank, drie, null, apen, stenen, null, brug, idool, cairo, zielen, null];
  const gespeeld = k.rij({ lampen: MODI, blijft: true, klaar: () => k.na(3, () => k.zeg("ETERNAL LIFE IS LIT", undefined, true)) });
  const nu = k.telling("spel"), verder = () => { if (!gespeeld.vol) do nu.n = (nu.n + 1) % MODI.length; while (gespeeld.vak[nu.n]); };
  k.bij(VIER, () => { if (vrij()) verder(); });
  k.lamp(MODI, (i) => (loopt[i]?.loopt ? 3 : gespeeld.vol ? 2 : gespeeld.vak[i] ? 1 : i === nu.n && vrij() ? 2 : 0));
  k.bij("start", () => { if (!vrij()) return; k.houd = 1.8; k.na(0.9, begin); });
  function begin() {
    if (!vrij()) return;
    if (gespeeld.vol) return eeuwig.start();
    const i = nu.n;
    k.punt(5 * M);
    starten[i]();
    gespeeld.raak(i);
    verder();
  }
  k.lamp("pijl-start", () => (vrij() ? 2 : 0));
  k.lamp(VRIEND.map((_, i) => `vriend-${i + 1}`), (i) => (i < vrienden.n ? 1 : i < vrienden.n + wacht.n ? 2 : 0));
  k.lamp("pijl-hek", () => (los.is ? 3 : vrij() && tik.n ? 1 : 0));

  // Super Jets: na 75 bumpers is elke bumper een miljoen, tot deze bal weg is
  const tikken = k.telling("spel"), doelJets = k.telling("spel", 75), jets = k.telling("bal");
  k.bij(["b1", "b2", "b3"], () => {
    if (jets.n) return k.punt(M);
    if (++tikken.n < doelJets.n) return;
    tikken.n = 0; doelJets.n += 50; jets.n = 1;
    groot("SUPER JETS", "1 MILLION A HIT");
  });

  // Alles gespeeld: Eternal Life. Dertig plekken, elk 10 miljoen, en een miljard als je ze allemaal hebt.
  const ALLES = [...INDY, ...PAD, ...LETTERS, ...VIER, "start", "hek", "bal", "in-l", "in-r"], gehad = new Set<string>();
  const eeuwig = k.multiball({ naam: "ETERNAL LIFE", ballen: 6, redding: 30, begin: () => { gehad.clear(); dicht(...LETTERS, "hek"); }, einde: () => { gespeeld.leeg(); dicht(...ENT, "hek"); } });
  k.bij(ALLES, (id) => {
    if (!eeuwig.loopt || gehad.has(id)) return;
    gehad.add(id);
    k.prijs("ETERNAL LIFE", 10 * M);
    if (gehad.size < ALLES.length) return;
    gehad.clear();
    dicht(...LETTERS, "hek");
    k.prijs("ETERNAL LIFE", 1_000 * M, "super", true, "flits");
  });
  k.lamp("eeuwig", () => (eeuwig.loopt ? 3 : gespeeld.vol ? 2 : 0));

  function lot() {
    const wat = k.kies(["10", "20", "snel", "vriend", "extra", "bonus", "slot", "pad"]);
    if (wat === "snel" && vrij()) return snel.start();
    if (wat === "vriend") { vriend(); return groot("A FRIEND JOINS YOU"); }
    if (wat === "extra") { k.na(1.5, () => extra.aan()); return groot("EXTRA BALL IS LIT"); }
    if (wat === "bonus") { hoger(); return groot(`BONUS ${k.bonusKeer}X`); }
    if (wat === "slot" && vrij()) { om(...ENT); return groot("LOCK IS OPEN"); }
    if (wat === "pad" && !padAan.is) { padAan.aan(); return groot("THE PATH IS OPEN"); }
    k.prijs("HAND OF FATE", wat === "20" ? 20 * M : 10 * M, "gift", true);
  }

  k.bij([...VIER, "start", "slot", "bal", ...LETTERS], () => k.bonus());
  k.lamp("pijl-rr", () => { if (gevecht.is) waarde = gevecht.over / 20; return stenen.loopt || drie.loopt ? 2 : 0; });
  k.wil(() => {
    if (multi.loopt) return multi.superAan ? ["bal"] : multi.brandt ? ["rr"] : ["rl", "slot"];
    if (eeuwig.loopt) return ALLES.filter((id) => !gehad.has(id));
    if (zielen.loopt || gevecht.is) return ["slot", "verhoog"];
    if (k.multi?.loopt || los.is) return ["bal"];
    if (stenen.loopt || drie.loopt || padAan.is) return ["rr"];
    if (k.modi.some((m) => m.loopt)) return [];
    if (ent()) return ["slot", "start"];
    if (tik.n) return ["hek", "start"];
    if ((nu.n + g.ballNr) % 2) return ["start", ...ENT.filter((id) => !g.isDown(id)), "hek"];
    return letters.n > 2 ? [...LETTERS.filter((id, i) => !letters.vak[i] && !g.isDown(id)), "start"] : [...ENT.filter((id) => !g.isDown(id)), "start", "hek"];
  });
  return { extra, hand, binnen, maal, vrienden, wacht, lusJackpot, indy, put, kuil, vlieg, gevecht, letters, padAan, opPad, open, lok, multi, snel, tik, los, buit, kasteel, tank, drie, apen, stenen, brug, idool, cairo, zielen, eeuwig, gespeeld, nu, jacht, lus, om, dicht, kantel };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "indiana",
  indeling: { ...indeling(stukken, lampen, mik), deck: DEK }, mik,
  punten: { bumper: 100_000, sling: 10_000, doel: 250_000, baan: 250_000, helling: 500_000, gat: 250_000, spinner: 10_000, onder: 50_000 },
  namen: {
    "lus-l": ["LINKER LUS", "LEFT LOOP"], start: ["GAT LINKS", "LEFT HOLE"], rl: ["LINKERBAAN", "LEFT RAMP"], slot: ["HET SLOT", "THE LOCK"], hek: ["VASTE BAL", "CAPTIVE BALL"], bal: ["VASTE BAL", "CAPTIVE BALL"], rr: ["RECHTERBAAN", "RIGHT RAMP"], "lus-r": ["RECHTER LUS", "RIGHT LOOP"],
    verhoog: ["DOEL ACHTER E", "BEHIND THE E"], ...Object.fromEntries(LETTERS.map((id) => [id, [`DE ${id.slice(-1).toUpperCase()}`, `THE ${id.slice(-1).toUpperCase()}`] as const])),
  },
  spel, uitleg,
  vrij: { slot: (s) => s.om(...ENT), verhoog: (s) => s.om(...ENT), bal: (s) => s.om("hek") },
});
