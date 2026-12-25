// World Cup Soccer (Bally, 1994): schiet langs de keeper, reis langs negen steden en win de finale.
// Alle plekken zijn opgemeten op het echte speelveld, zie LEESMIJ.md.
import { line, seg } from "../../build";
import type { Lamp, Point } from "../../types";
import type { Kit } from "../kit";
import { bak, bumpers, gat, helling, indeling, lamp, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const GEEL = "#ffd21f", ROOD = "#ff3b2e", GROEN = "#5fe07a", BLAUW = "#4cb4ff", WIT = "#f8fbff", PAARS = "#c08cff", M = 1_000_000;
export const MUNT = ["munt-1", "munt-2", "munt-3"], BOVEN = ["boven-1", "boven-2"], STER = ["ster-1", "ster-2", "ster-3", "ster-4"], HOND = ["striker1", "striker2", "striker3"], KEEPER = [1, 2, 3, 4, 5].map((i) => `keeper${i}`);
type Drie = readonly [number, number, number];
/** Het doel staat een beetje schuin: de palen links en rechts. */
export const DOEL = { l: [187, 200], r: [297, 178], x: 242, y: 189 } as const;
/** De grote voetbal op het veld. */
export const BAL = { x: 412, y: 392, r: 55 };
/** De gaten van de Coin Toss, in de afschietbaan. */
export const WORP = [632, 680, 728];
export const STERREN: readonly Point[] = [[317, 573], [287, 487], [270, 403], [270, 315]];
/** De beker linksonder, waar een bal op slot gaat. */
export const BEKER = { x: 82, y: 600 };

// ---------- Banen boven het veld ----------
/** Bovenlangs, van rechts naar links. */
export const BOOG: readonly Drie[] = [[528, 262, 62], [523, 190, 65], [491, 122, 66], [432, 74, 64], [362, 51, 61], [290, 44, 58], [218, 48, 56]];
/** Linksboven rond en langs de beker naar de linker binnenbaan. */
export const LINKS: readonly Drie[] = [[104, 58, 54], [66, 70, 53], [46, 116, 51], [42, 200, 48], [47, 300, 43], [60, 384, 40], [86, 446, 36], [112, 510, 32], [131, 580, 27], [139, 650, 23], [136, 716, 18], [118, 772, 13], [96, 804, 8], [84, 826, 4]];
/** Rechts omlaag en onderin rond, naar de rechterflipper. */
export const RECHTS: readonly Drie[] = [[491, 122, 57], [540, 190, 56], [557, 270, 55], [558, 370, 53], [549, 460, 49], [527, 545, 44], [497, 620, 39], [480, 690, 34], [487, 756, 29], [520, 812, 24], [543, 868, 20], [530, 924, 17], [482, 950, 14], [444, 934, 10], [430, 910, 5]];
/** De draad van het doel, over de grote voetbal naar de rechter binnenbaan. */
export const DRAAD: readonly Drie[] = [[299, 136, 54], [303, 114, 60], [320, 101, 64], [339, 111, 65], [351, 140, 66], [372, 186, 66], [402, 240, 66], [437, 292, 66], [455, 335, 66], [450, 376, 65], [420, 420, 64], [380, 460, 62], [358, 505, 59], [353, 555, 54], [368, 612, 47], [408, 662, 38], [440, 708, 29], [452, 750, 20], [466, 790, 11], [482, 818, 4]];
/** Van het slot bij de beker naar de linker binnenbaan. */
export const UITSLOT: readonly Drie[] = [[62, 690, 34], [50, 722, 31], [48, 752, 27], [60, 786, 18], [80, 822, 4]];

const boven = (id: string, path: readonly Drie[], outMax = 200): Stuk => ({ ramps: [{ id, half: 14, path, made: 0.5, outMax, wireFrom: 0.06, inLayer: 1 }] });
const over = (id: string, x: number, y: number, h: number) => ([-1, 1] as const).map((k) => ({ id, ax: x - h, ay: y, bx: x + h, by: y, dir: [0, k] as const }));
/** Een gat dat de bal aan het begin van een baan zet. */
const opBaan = (pad: readonly Drie[], v: number) => { const [a, b] = pad, d = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; return { max: 2400, spread: 0, eject: [t[0] * v, t[1] * v] as const, out: [a[0] - t[0] * 0.05, a[1] - t[1] * 0.05] as const, outLayer: 1 }; };
const worp = WORP.map((y): Drie[] => [[552, y, 26], [524, y + 14, 24], [494, Math.max(720, y + 40), 18], [484, 780, 3]]);

/** De helling omhoog; daarna gaat de bal een van de banen op. In het slot: alleen als de spelregels dat zeggen. */
const RL = { hoek: -0.14, lang: 150, top: 56 }, RR = { hoek: 0.39, lang: 155, top: 58 }, OPL: readonly Drie[] = [[160, 250, 56], [152, 180, 56]], OPR: readonly Drie[] = [[516, 340, 59]];
const NAARSLOT: readonly Drie[] = [...LINKS.slice(0, 5), [60, 380, 44], [72, 460, 40], [80, 530, 37], [82, 586, 35]];
const hoger = (s: Stuk): Stuk => ({ ramps: s.ramps!.map((r) => ({ ...r, inLayer: 1 })) });

const keeper = (i: number): Point => { const t = 0.5 + (i - 2) * 0.165; return [DOEL.l[0] + (DOEL.r[0] - DOEL.l[0]) * t, DOEL.l[1] + (DOEL.r[1] - DOEL.l[1]) * t]; };
const wand = bak({ kickback: true });
const veld: Stuk = {
  walls: [
    ...wand.walls!.filter((w) => w.id !== "baan" && !(w.ax > 530 && w.bx > 530 && w.ay > 690 && w.by < 750)),
    // Rechterwand tot aan de boog, en de afschietbaan dicht boven de Coin Toss
    seg(546, 134, 546, 268), seg(546, 588, 586, 588),
    // Links: het gangetje van de duwer, en de beker
    ...line([[22, 444], [46, 396], [46, 240], [22, 190]]), seg(46, 396, 84, 478, "gate", { hidden: true, pass: [0.91, -0.42] }),
    ...line([[58, 692], [58, 500], [84, 478], [104, 560], [113, 602], [113, 718], [58, 692]]), seg(118, 676, 118, 708, "target", { id: "hoek" }),
    // Tussen de linker lus en het doel, met de bovenste baantjes
    ...line([[154, 480], [141, 392], [117, 292], [112, 215], [126, 155], [162, 112], [216, 88], [288, 80], [330, 88], [381, 116], [381, 152], [352, 186]]),
    seg(429, 118, 429, 152, "rubber"), seg(477, 106, 477, 136, "rubber"),
    // Het doel, en links ervan het kuiltje voor de voorzet
    ...line([[DOEL.l[0], DOEL.l[1]], [193, 176], [214, 150], [262, 138], [288, 152], [DOEL.r[0], DOEL.r[1]]]), ...line([[222, 452], [213, 380], [206, 322], [193, 308], [194, 280], [187, 250], [DOEL.l[0], DOEL.l[1]]]),
    ...KEEPER.map((id, i) => { const [x, y] = keeper(i); return seg(x - 10.8, y + 2.2, x + 10.8, y - 2.2, "target", { id, drop: true }); }),
    // De schuilplaats en het Striker-doel onder de bumpers
    ...line([[DOEL.r[0], DOEL.r[1]], [299, 146], [322, 132], [345, 146], [352, 186]]),
    ...line([[386, 238], [347, 240], [347, 256]]), seg(351, 261, 372, 276, "target", { id: HOND[2] }), ...line([[376, 280], [404, 282], [406, 260], [386, 238]]),
    // De grote voetbal, de vrije trap en de tv
    seg(BAL.x, BAL.y, BAL.x, BAL.y, "rubber", { r: BAL.r, hidden: true }), ...line([[373, 431], [344, 446]]), seg(349, 449, 368, 457, "target", { id: "vrije" }), ...line([[374, 458], [392, 452], [424, 468], [428, 496], [420, 512], [415, 541]]),
    ...line([[460, 402], [499, 446], [502, 470]]),
    // Rechts: langs de kuil naar beneden
    ...line([[546, 520], [492, 628], [470, 652], [456, 676], [456, 718], [508, 694], [546, 688]]), seg(451, 680, 451, 712, "target", { id: "redder" }),
    // De twee Striker-doelen naast de linkerhelling
    seg(157, 488, 163, 488, "target", { id: HOND[0], r: 6 }), seg(222, 452, 222, 458, "target", { id: HOND[1], r: 6 }),
  ],
  flippers: wand.flippers, sensors: [
    ...wand.sensors!, { id: "lus", ax: 46, ay: 300, bx: 118, by: 300, dir: [0, -1] }, ...STERREN.flatMap(([x, y], i) => over(STER[i], x, y, 24)),
    ...BOVEN.map((id, i) => ({ id, ax: 384 + i * 48, ay: 136, bx: 426 + i * 48, by: 136, dir: [0, 1] as const })),
  ],
  spinners: [{ id: "spin", ax: 46, ay: 340, bx: 128, by: 340 }],
  holes: [
    ...wand.holes!,
    { id: "goal", x: 240, y: 166, r: 22, ...opBaan(DRAAD, 420) }, { id: "hide", x: 323, y: 164, r: 17, ...opBaan(DRAAD, 420) },
    { id: "voorzet", x: 214, y: 294, r: 13, max: 2400, eject: [60, -515], spread: 0.03 },
    { id: "tv", x: 403, y: 478, r: 17, max: 2400, eject: [-190, 260], spread: 0.06 },
    ...MUNT.map((id, i) => ({ id, x: 566, y: WORP[i], r: 14, ...opBaan(worp[i], 160), max: 250 })),
    // De magneet boven de linker flipper, en het slot bij de beker
    { id: "magneet", x: 246, y: 924, r: 34, max: 2400, eject: [-150, -60], spread: 0.05, kicker: true },
    { id: "bewaar", x: BEKER.x, y: BEKER.y, r: 18, kicker: true, ...opBaan(UITSLOT, 120) },
  ],
  schoten: {
    lus: { x: 122, y: 470, z: 8, hoek: -0.35 }, goal: { x: DOEL.x, y: DOEL.y, z: 10, r: 66, hoek: -0.05 }, hide: { x: 323, y: 168, z: 6, r: 34, hoek: 0.07 }, tv: { x: 400, y: 481, z: 6, r: 40, hoek: 0.5 }, vrije: { x: 358, y: 453, z: 12, r: 28, hoek: 0.2 },
    [HOND[0]]: { x: 160, y: 488, z: 12, r: 26, hoek: 0 }, [HOND[1]]: { x: 222, y: 458, z: 12, r: 26, hoek: 0 }, [HOND[2]]: { x: 361, y: 269, z: 12, r: 28, hoek: 0.12 },
    hoek: { x: 120, y: 692, z: 10, r: 30, hoek: -1 }, redder: { x: 449, y: 696, z: 10, r: 30, hoek: 1 },
  },
};
export const stukken: Stuk[] = [
  veld, bumpers([373, 205, 22], [480, 178, 22], [472, 265, 22]),
  helling("rl", 190, 470, { ...RL, via: OPL, naar: LINKS, outMax: 200 }), helling("rr", 440, 553, { ...RR, via: [...OPR, ...BOOG], naar: LINKS, outMax: 200 }),
  hoger(helling("rl-hard", 190, 470, { ...RL, via: OPL, naar: [[164, 118, 60], [204, 74, 61], [262, 51, 60], [340, 48, 59], [424, 74, 58], ...RECHTS], outMax: 120 })),
  hoger(helling("rl-slot", 190, 470, { ...RL, via: OPL, naar: NAARSLOT })), hoger(helling("rr-slot", 440, 553, { ...RR, via: [...OPR, ...BOOG], naar: NAARSLOT })),
  boven("draad", DRAAD), boven("uitslot", UITSLOT), ...worp.map((p, i) => boven(`worp-${i + 1}`, p, 150)),
  gat("kuil-l", 133, 630, { uit: [205, 60], spreiding: 0.35, r: 15 }), gat("kuil-r", 461, 611, { uit: [-222, 60], spreiding: 0.35, r: 16 }),
];

/** De steden staan op het veld als letters van onder naar boven, met Los Angeles als laatste bovenaan. */
export const STEDEN: readonly (readonly [letter: string, stad: string, x: number, y: number])[] = [["P", "CHICAGO", 254, 877], ["U", "DALLAS", 243, 842], ["C", "BOSTON", 231, 807], ["D", "NEW YORK", 220, 772], ["L", "ORLANDO", 209, 737], ["R", "D.C.", 199, 702], ["O", "S.F.", 189, 667], ["W", "DETROIT", 180, 632], ["LA", "LOS ANGELES", 172, 590]];
export const KRACHT = ["kr-kracht", "kr-snel", "kr-lucht", "kr-geest", "kr-talent"], ULTRA = ["ul-helling", "ul-spinner", "ul-bumper", "ul-keeper"], GOALS = ["goals-1", "goals-2", "goals-3", "goals-4"];
export const HART = { x: 277, y: 674, r: 58 };
const krachtPlek: Point[] = [[244, 676], [279, 708], [262, 640], [313, 690], [310, 648]], ultraPlek: Point[] = [[362, 777], [387, 718], [377, 747], [347, 804]];
const lampen: Lamp[] = [
  lamp("pijl-lus", 143, 508, { shape: "pijl", size: 10, angle: -0.35, color: WIT }), lamp("reis", 160, 548, { shape: "pijl", size: 12, angle: -0.35, color: GEEL }),
  lamp("pijl-rl", 196, 508, { shape: "pijl", size: 11, angle: -0.14, color: WIT }), lamp("lock-rl", 205, 552, { size: 11, color: GROEN }), lamp("pijl-rr", 420, 602, { shape: "pijl", size: 11, angle: 0.39, color: WIT }), lamp("lock-rr", 402, 645, { size: 11, color: GROEN }),
  lamp("pijl-goal", 258, 268, { shape: "pijl", size: 12, color: ROOD }), lamp("doel", 247, 230, { shape: "balk", size: 26, angle: -0.12, color: GEEL, label: "GOAL", fontSize: 14 }),
  lamp("pijl-hide", 319, 212, { shape: "pijl", size: 11, color: WIT }), lamp("extra", 317, 258, { shape: "pijl", size: 11, color: ROOD }), lamp("pijl-tv", 372, 508, { shape: "pijl", size: 11, angle: 0.5, color: BLAUW }), lamp("vrije", 338, 474, { size: 11, color: GEEL }),
  ...STERREN.map(([x, y], i) => lamp(STER[i], x, y, { shape: "ster", size: 14, color: ROOD })),
  ...BOVEN.map((id, i) => lamp(id, 405 + i * 48, 164, { size: 8, color: BLAUW })), ...MUNT.map((id, i) => lamp(id, 566, WORP[i] + 24, { shape: "balk", size: 14, color: GEEL })),
  lamp("kaart-1", 264, 600, { shape: "balk", size: 12, angle: -0.06, color: PAARS }), lamp("kaart-2", 295, 600, { shape: "balk", size: 12, angle: 0.06, color: PAARS }),
  ...KRACHT.map((id, i) => lamp(id, ...(krachtPlek[i] as [number, number]), { size: 14, color: WIT })), ...GOALS.map((id, i) => lamp(id, 286, 830 - i * 29, { shape: "balk", size: 27, color: i === 3 ? GEEL : ROOD, label: `${i + 1} GOAL${i ? "S" : ""}`, fontSize: 11 })),
  ...STEDEN.map(([letter, , x, y], i) => lamp(`stad-${i + 1}`, x, y, { size: i === 8 ? 15 : 12.5, color: i === 8 ? ROOD : BLAUW, label: letter, fontSize: i === 8 ? 14 : 17 })),
  ...ULTRA.map((id, i) => lamp(id, ...(ultraPlek[i] as [number, number]), { size: 10, color: WIT })),
  lamp("kickback", 41, 806, { size: 10, shape: "driehoek", color: ROOD }), lamp("hoek", 136, 706, { size: 9, color: ROOD }), lamp("redder", 430, 696, { size: 9, color: ROOD }), lamp("magneet", 154, 918, { size: 10, color: ROOD }),
  lamp("opnieuw", 284, 945, { size: 12, color: ROOD }),
];

/** Per stad: naam op het scherm en miljoenen. */
const REIS = [["CHICAGO", 10], ["DALLAS", 10], ["BOSTON", 10], ["NEW YORK", 15], ["ORLANDO", 15], ["WASHINGTON DC", 15], ["SAN FRANCISCO", 20], ["DETROIT", 20], ["LOS ANGELES", 20]] as const;
const TEGEN: Record<number, string> = { 14: "RUSSIA", 3: "AUSTRALIA", 2: "FRANCE", 1: "GERMANY" };
/** Wat een zege waard is, in miljoenen. */
const HARD = 1230;
const waarde = (rang: number) => (rang === 1 ? 250 : rang === 2 ? 100 : 20 + 5 * (14 - rang));

export const spel = (k: Kit) => {
  const { g } = k, vrij = () => !k.multi?.loopt && !k.modi.some((m) => m.loopt), groot = (t: string, sub?: string) => { k.zeg(t, sub, true); g.cue("letters"); };
  k.bonusPer = M; k.maxBonus = 99_999;

  // ---------- De keeper loopt heen en weer ----------
  let plek = 0, kant = 1, nr = 0, stil = false;
  const zet = (i: number) => { KEEPER.forEach((id, j) => { if (j !== i) g.gate(id, false); }); if (i >= 0) g.raise(KEEPER[i]); };
  const inKuil = () => g.balls.find((b) => b.held > 0 && g.layout.holes[b.hole]?.id === "voorzet");
  const loop = (wacht = 0.32) => {
    const ik = ++nr;
    k.na(wacht, () => {
      if (ik !== nr || stil) return;
      if (straf.is) plek = 0; else { if (plek + kant > 4 || plek + kant < 0) kant = -kant; plek += kant; }
      zet(plek);
      // In een multiball schiet de kast de voorzet zelf, als de keeper aan de kant staat
      const b = inKuil(); if (b && k.multi?.loopt && plek >= 3) b.held = Math.min(b.held, 0.05);
      loop();
    });
  };
  k.bijBal(() => { stil = false; zet(plek); loop(); });
  k.bij(KEEPER, () => loop(0.8));

  // ---------- Goals ----------
  const goals = k.telling("spel"), stad = k.telling("spel"), bezocht = k.telling("spel");
  const ultra = [false, false, false, false], som = [0, 0, 0, 0];
  let bank = 0, kies = 0, voorzet = -9, fiets = -9;
  const telBonus = () => { k.bonusTel = 5 * goals.n + 5 * bezocht.n + bank; };
  k.bijBal(() => { ultra.fill(false); som.fill(0); bank = 0; telBonus(); });
  /** Ultra: elke keer raken spaart voor de bonus, tot 30 miljoen. */
  const spaar = (i: number, n: number) => {
    if (!ultra[i]) return;
    som[i] += n; bank += n; telBonus();
    if (som[i] >= 30) { ultra[i] = false; k.prijs(["ULTRA RAMPS DONE", "ULTRA SPINNER DONE", "ULTRA JETS DONE", "ULTRA GOALIE DONE"][i], 10 * M, "win"); }
  };
  k.lamp(ULTRA, (i) => (ultra[i] ? 2 : som[i] ? 1 : 0));
  k.bij(["rl", "rr"], () => spaar(0, 5)); k.bij("spin", () => spaar(1, 1)); k.bij(["b1", "b2", "b3"], () => spaar(2, 2)); k.bij(KEEPER, () => spaar(3, 5));
  const doel = k.licht({ bij: [], doe: () => {} });
  k.bijBal(() => { doel.aan(); tvAan.aan(); prijs.aan(); });
  const sterren = k.rij({ lampen: STER, bij: STER, als: () => !doel.is && !k.multi?.loopt, klaar: () => { doel.aan(); k.zeg("GOAL IS LIT"); g.cue("bank"); } });
  k.lamp(STER, (i) => (doel.is || k.multi?.loopt ? 1 : sterren.vak[i] ? 1 : 2));
  const scoor = () => {
    goals.n++;
    const i = [0, 1, 2, 3].map((x) => (kies + x) % 4).find((x) => !ultra[x]);
    if (i !== undefined) { ultra[i] = true; som[i] = 0; kies = i + 1; k.na(1.5, () => k.zeg(["ULTRA RAMPS", "ULTRA SPINNER", "ULTRA JETS", "ULTRA GOALIE"][i])); }
    telBonus();
    if (goals.n % 4 === 0) { tvAan.aan(); k.na(2.8, () => k.zeg("TV IS LIT")); }
  };
  k.bij("goal", () => {
    const pass = g.time - voorzet < 3.3;
    k.houd = 0.6;
    if (finale.loopt) return wij();
    if (multi.loopt) { scoor(); return; }
    if (g.time - fiets < 4) { fiets = -9; k.na(1.2, () => k.prijs("BICYCLE KICK", 10 * M, "win")); }
    if (big.loopt) { scoor(); return; }
    if (straf.is) { straf.uit(); scoor(); return k.prijs("PENALTY KICK", 30 * M, "win", true, "flits"); }
    if (!doel.is && !pass) return k.zeg("GOAL IS NOT LIT", "ROLL OVER THE STARS");
    if (doel.is) doel.uit();
    scoor();
    k.prijs("GOAL", 10 * M, "win", true, "flits");
  });
  k.lamp("pijl-goal", () => (straf.is || finale.loopt ? 3 : 0)); k.lamp("doel", () => (doel.is && !k.multi?.loopt ? 2 : 0));
  k.lamp(GOALS, (i) => (i < goals.n % 4 ? 1 : i === 3 && tvAan.is ? 2 : 0));
  // Voorzet: de bal ligt klaar, druk op een flipper en hij gaat op doel
  k.bij("voorzet", () => { voorzet = g.time; k.houd = 2.5; if (!k.multi?.loopt) k.zeg("ASSIST", "PRESS A FLIPPER"); });
  k.bijFlip(() => { const b = inKuil(); if (b) { b.held = 0.02; voorzet = g.time; } });

  // ---------- Reis langs negen steden ----------
  const kaart = new Set<string>();
  k.bijSpel(() => { kaart.clear(); wacht = false; });
  const reis = k.licht({ lamp: "reis", bij: "lus", doe: () => verder() });
  const magReis = () => { if (stad.n >= 9 || reis.is) return; kaart.clear(); reis.aan(); groot("TRAVEL IS LIT", "SHOOT THE LEFT LOOP"); };
  k.bij(["rl", "rr"], (id) => { if (k.multi?.loopt) return; kaart.add(id); if (kaart.size === 2) magReis(); });
  k.lamp(["kaart-1", "kaart-2"], (i) => (k.multi?.loopt || stad.n >= 9 ? 0 : reis.is || kaart.has(["rl", "rr"][i]) ? 1 : 2));
  const boven = k.rij({ lampen: BOVEN, bij: BOVEN, als: () => !k.multi?.loopt, schuif: true, klaar: magReis });
  const verder = () => {
    if (stad.n >= 9) return;
    const [naam, n] = REIS[stad.n++];
    bezocht.n++; telBonus();
    k.prijs(naam, n * M, "win", true);
    if (stad.n === 3) { thee.aan(20); k.na(1.5, () => k.zeg("TEA PARTY", "SHOOT THE SPINNER", true)); }
    if (stad.n === 6) { extra.aan(); k.na(1.5, () => k.zeg("EXTRA BALL IS LIT")); }
    if (stad.n === 9) k.na(1.5, () => groot("FINAL MATCH IS LIT", "SHOOT THE TV"));
  };
  k.lamp(STEDEN.map((_, i) => `stad-${i + 1}`), (i) => (i < stad.n ? 1 : i === stad.n && reis.is ? 2 : 0));
  // Boston: 40 miljoen dat terugloopt naar 10
  const theeNu = () => Math.round(10 + 30 * (thee.over / 20));
  let theeWaard = 0;
  k.bij("spin", () => { theeWaard = theeNu(); });
  const thee = k.licht({ bij: "spin", per: "bal", doe: () => k.prijs("TEA PARTY", theeWaard * M, "win", true) });

  // Eerste schot: drie gleuven, elke nieuwe is meer waard
  const munt = [false, false, false];
  k.bijSpel(() => munt.fill(false));
  k.lamp(MUNT, (i) => (munt[i] ? 1 : k.begin ? 2 : 0));
  k.bij(MUNT, (id) => {
    if (!k.begin) return;
    const i = MUNT.indexOf(id);
    if (munt[i]) return k.prijs("COIN TOSS", M, "skill");
    munt[i] = true;
    const n = munt.filter(Boolean).length;
    k.prijs("COIN TOSS", [5, 10, 30][n - 1] * M, "skill", true, "flits");
    if (n === 3) { munt.fill(false); k.na(1.5, verder); }
  });

  // ---------- De voetbal vol, dan een bal op slot en de loting ----------
  let open = false, wacht = false;
  const kan = () => !k.multi?.loopt && !lock.is && !wacht;
  const kracht = k.rij({ lampen: KRACHT, blijft: true, raak: (i) => k.zeg(["STRENGTH", "SPEED", "STAMINA", "SPIRIT", "SKILL"][i]), klaar: () => { lock.aan(); groot("LOCK IS LIT", "SHOOT A RAMP"); } });
  const lock = k.licht({ lamp: ["lock-rl", "lock-rr"], bij: ["rl", "rr"], doe: () => { if (k.multi?.loopt) return lock.aan(); open = true; } });
  k.bij(["lus", "rl", "rr", "hide"], () => { if (kan() && !open) kracht.volgende(); });
  k.lamp(["pijl-lus", "pijl-rl", "pijl-rr"], () => (kan() && !open ? 2 : 0));
  k.bijBal(() => { if (open) { open = false; lock.aan(); } });
  k.bij("bewaar", () => { open = false; wacht = true; k.houd = -1; g.cue("lock"); k.zeg("BALL LOCKED", "NOW SHOOT THE TV", true); g.serve(1); g.protect(8); });

  // Final Draw: versla de landen een voor een. Goal is de jackpot, daarna zet een helling de volgende wedstrijd klaar.
  let zege = -9;
  const rang = k.telling("spel", 14), vorig = k.telling("spel", 99), ronde = k.telling("bal", -1);
  k.bij("goal", () => { if (multi.loopt) multi.o.punten = waarde(rang.n) * M; });
  const multi = k.multiball({ naam: "MULTIBALL", ballen: 2, eerst: true, jackpot: "goal", redding: 12, begin: () => {
    rang.n = Math.max(1, Math.min(14 - (goals.n >> 1), vorig.n - 2)); ronde.n = -1; doel.uit(); wedstrijd();
  }, einde: () => { vorig.n = ronde.n >= 0 ? 1 : rang.n; doel.aan(); }, raak: () => {
    if (rang.n === 1) { ronde.n = 0; zege = g.time; return k.na(1.6, () => groot("VICTORY LAP", "50 MILLION A SHOT")); }
    k.na(1.6, () => k.zeg("NEXT GAME", "SHOOT A RAMP"));
  } });
  const wedstrijd = () => { multi.licht(); k.na(1.2, () => k.zeg(`BEAT ${TEGEN[rang.n] ?? `NUMBER ${rang.n}`}`, `${waarde(rang.n)} MILLION`)); };
  const rondje = () => (ronde.n < 5 ? ["rl", "rr", "goal"] : [ronde.n % 2 ? "goal" : "rl"]);
  k.bij(["rl", "rr", "goal"], (id) => {
    if (!multi.loopt) return;
    if (ronde.n >= 0) { if (rang.n === 1 && !multi.brandt && rondje().includes(id) && g.time - zege > 0.5) { ronde.n++; k.prijs("VICTORY LAP", 50 * M, "jackpot", true, "flits"); } return; }
    if (id !== "goal" && !multi.brandt) { rang.n = Math.max(1, rang.n - 1); wedstrijd(); }
  });

  // ---------- De tv: vier rondes van 20 tellen, op volgorde ----------
  const tvNu = k.telling("spel"), tvAan = k.licht({ bij: [], doe: () => {} });
  k.bij("goal", () => { big.o.punten = (big.n === 2 ? 30 : 15) * M; if (raakKeeper.loopt) { raakKeeper.o.punten += 10 * M; k.zeg("GOALIE VALUE UP"); } });
  k.bij(HOND, () => { waar.o.punten = (waar.n >= 2 ? 25 : 15) * M; });
  const big = k.modus({ naam: "BIG GOAL ROUND", sec: 20, schoten: "goal", nodig: 3, punten: 15 * M });
  const rondeExtra = k.modus({ naam: "EXTRA BALL ROUND", sec: 20, schoten: [], punten: 0 });
  const raakKeeper = k.modus({ naam: "HIT THE GOALIE", sec: 20, schoten: KEEPER, punten: 10 * M });
  const waar = k.modus({ naam: "WHERE'S STRIKER", sec: 20, schoten: HOND, punten: 15 * M });
  const rondes = [big, rondeExtra, raakKeeper, waar];
  let gehad = false;
  k.bij("tv", () => {
    if (k.multi?.loopt) return;
    if (stad.n === 9) { k.houd = 2; return k.na(1, () => finale.start()); }
    if (wacht) { wacht = false; kracht.leeg(); k.houd = 2.4; k.zeg("FINAL DRAW", undefined, true); return k.na(1.2, () => multi.start("bewaar")); }
    if (!tvAan.is || !vrij()) return;
    tvAan.uit(); k.houd = 1.2;
    const i = tvNu.n++ % 4; gehad = false; raakKeeper.o.punten = 10 * M;
    k.na(0.7, () => rondes[i].start());
  });
  k.lamp("pijl-tv", () => (k.multi?.loopt ? 0 : stad.n === 9 || wacht ? 3 : tvAan.is && vrij() ? 2 : 0));

  // ---------- De schuilplaats: extra bal en een verrassing ----------
  const extra = k.licht({ bij: "hide", doe: () => k.extraBal() }), prijs = k.licht({ bij: [], doe: () => {} });
  // STRIKER spel je op het scherm: zeven keer raken
  const letters = k.telling("spel");
  k.bij(HOND, () => { if (prijs.is) return; if (++letters.n < 7) { if (!k.multi?.loopt && !waar.loopt) k.zeg([..."STRIKER"].map((c, i) => (i < letters.n ? c : ".")).join(" ")); return; } letters.n = 0; prijs.aan(); groot("STRIKER", "AWARD IS LIT"); });
  k.bij(HOND[2], () => sterren.volgende());
  k.lamp("extra", () => (extra.is || (rondeExtra.loopt && !gehad) ? 3 : 0));
  k.bij("hide", () => {
    k.houd = 1;
    if (rondeExtra.loopt) { if (gehad) k.prijs("STRIKER", 50 * M, "win", true); else { gehad = true; k.extraBal(); } return; }
    if (!prijs.is || k.multi?.loopt) return;
    prijs.uit(); k.houd = 1.8;
    k.na(0.8, () => geef(k.kies(["20", "extra", "steden", "goals", "trap", "straf", "duw", ...(g.ballNr === 3 && !multis.n ? ["multi", "multi"] : [])])));
  });
  k.lamp("pijl-hide", () => (extra.is || rondeExtra.loopt ? 3 : (prijs.is || kan()) && !k.multi?.loopt ? 2 : 0));
  const multis = k.telling("spel"), straf = k.licht({ bij: [], per: "bal", doe: () => {} });
  let altijd = false;
  k.bijBal(() => { altijd = false; });
  k.bij("tv", () => { if (wacht) multis.n++; });
  const geef = (wat: string) => {
    if (wat === "extra") return k.extraBal();
    if (wat === "steden" && stad.n < 9) { k.zeg("SPOT 3 CITIES", undefined, true); for (let i = 0; i < 3; i++) k.na(1.6 + i * 1.6, verder); return; }
    if (wat === "goals") { for (let i = 0; i < 3; i++) scoor(); return k.prijs("3 GOALS", 30 * M, "win", true); }
    if (wat === "trap") return trap.start();
    if (wat === "straf") { straf.aan(12); return groot("PENALTY KICK", "GOALIE STANDS STILL"); }
    if (wat === "duw") { altijd = true; duw.aan(); return groot("UNLIMITED KICKBACK"); }
    if (wat === "multi") { multis.n++; return multi.start(); }
    k.prijs("STRIKER", 20 * M, "gift", true);
  };
  const trap = k.modus({ naam: "SUPER FREE KICK", sec: 25, schoten: "vrije", punten: 10 * M, erbij: 5 * M, raak: (_, n) => { if (n >= 7) Object.assign(trap.o, { punten: 40 * M, erbij: 0 }); } });
  k.bij("hide", () => { Object.assign(trap.o, { punten: 10 * M, erbij: 5 * M }); });

  // ---------- Vrije trap, duwer en magneet ----------
  const vrije = k.licht({ lamp: "vrije", bij: "vrije", per: "bal", doe: () => k.prijs("FREE KICK", 10 * M, "win") });
  k.bij(["kuil-l", "kuil-r"], () => { k.houd = 0.4; vrije.aan(10); k.zeg("FREE KICK IS LIT"); });
  const duw = k.kickback("kickback");
  k.bij("kickback", () => { fiets = g.time; if (altijd) k.na(0.4, () => duw.aan()); });
  const magneet = k.licht({ lamp: "magneet", bij: "magneet", doe: () => { k.houd = 0.9; k.zeg("MAGNA SAVE"); g.cue("saved"); } });
  k.bijSpel(() => magneet.aan());
  k.alleenAls("magneet", () => magneet.is && g.balls.some((b) => b.vy > 160 && Math.hypot(b.x - 246, b.y - 924) < 34));
  const hoek = k.licht({ lamp: "hoek", bij: "hoek", per: "bal", doe: () => { if (!duw.is) { duw.aan(); k.zeg("KICKBACK IS LIT"); } } }), redder = k.licht({ lamp: "redder", bij: "redder", per: "bal", doe: () => { if (!magneet.is) { magneet.aan(); k.zeg("MAGNA SAVE IS LIT"); } } });
  k.bij("in-r", () => { if (!duw.is) hoek.aan(6); }); k.bij("in-l", () => { if (!magneet.is) redder.aan(6); });

  // ---------- De finale: 45 tellen tegen Duitsland ----------
  const stand = [0, 0];
  let extraTijd = false;
  const bord = () => { finale.o.naam = `YOU ${stand[0]} GERMANY ${stand[1]}`; };
  const finale = k.multiball({ naam: "FINAL MATCH", ballen: 5, redding: 45, begin: () => {
    stand.fill(0); extraTijd = false; bord();
    const zij = () => { if (!finale.loopt) return; stand[1]++; bord(); k.zeg("GERMANY SCORES", `${stand[0]} - ${stand[1]}`); g.cue("lose"); if (extraTijd) return klaar(); if (stand[1] < 5) k.na(k.kies([9, 10, 11]), zij); };
    k.na(10, zij);
    k.na(45, () => { if (!finale.loopt) return; if (stand[0] !== stand[1]) return klaar(); extraTijd = true; stand[1] -= 0; g.protect(12); groot("SUDDEN DEATH", "NEXT GOAL WINS"); k.na(9, () => { if (finale.loopt && extraTijd) zij(); }); });
  }, einde: () => { finale.o.naam = "FINAL MATCH"; stad.n = 0; } });
  const wij = () => { stand[0]++; goals.n++; telBonus(); bord(); k.zeg("GOAL", `${stand[0]} - ${stand[1]}`, true, "flits"); g.cue("jackpot"); if (extraTijd) klaar(); };
  const klaar = () => {
    const win = stand[0] > stand[1];
    finale.stop();
    k.prijs(win ? "WORLD CHAMPION" : "FINAL MATCH", (75 * stand[0] + (win ? 500 : 0)) * M, win ? "super" : "bank", true, "flits");
  };

  // ---------- Boven op de helling ----------
  k.bij(["rl", "rr"], () => k.punt(250_000));
  // Links hard geschoten gaat bovenlangs naar rechts, anders linksom. Brandt Lock, dan gaat de bal naar de beker.
  const nummer = (id: string) => g.layout.ramps.findIndex((x) => x.id === id);
  k.bij(["rl", "rr"], (id) => {
    const nu = nummer(id), b = g.balls.filter((x) => x.ramp === nu).sort((p, q) => p.s - q.s)[0];
    if (!b) return;
    if (open) b.ramp = nummer(`${id}-slot`); else if (id === "rl" && b.v > HARD) b.ramp = nummer("rl-hard"); else return;
    b.made = false;
  });

  k.regel(() => (thee.is ? `TEA PARTY ${theeNu()} MILLION` : straf.is ? "PENALTY KICK" : wacht ? "SHOOT THE TV" : lock.is ? "LOCK IS LIT" : `GOALS ${goals.n}`));
  k.wil(() => {
    if (finale.loopt) return ["goal"];
    if (multi.loopt) return ronde.n >= 0 ? rondje() : multi.brandt ? ["goal"] : ["rl", "rr"];
    if (stad.n === 9 || wacht) return ["tv"];
    if (raakKeeper.loopt || straf.is) return ["goal"];
    if (rondeExtra.loopt || extra.is) return ["hide"];
    if (thee.is || reis.is) return ["lus"];
    if (vrije.is) return ["vrije", "rl"];
    if (lock.is) return ["rl", "rr"];
    const over = ["rl", "rr"].filter((id) => !kaart.has(id));
    return (goals.n + g.ballNr) % 2 ? [...(doel.is ? ["goal"] : []), ...(tvAan.is ? ["tv"] : []), ...over, "goal"] : [...(tvAan.is ? ["tv"] : []), ...over, ...(prijs.is ? ["hide"] : []), "goal"];
  });
  return { goals, stad, ultra, som, doel, sterren, reis, kaart, boven, thee, munt, kracht, lock, rang, multi, ronde, tvAan, tvNu, big, rondeExtra, raakKeeper, waar, extra, prijs, letters, straf, trap, vrije, duw, magneet, hoek, redder, finale, stand, geef, verder,
    wacht: (v: boolean) => { wacht = v; }, vrijDoel: () => { stil = true; zet(-1); }, wacht2: () => wacht, inKuil };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "worldcup",
  // De bal gaat niet verder dan de drie gaten van de Coin Toss
  indeling: { ...indeling(stukken, lampen, mik), plunger: { x: 566, y: 1024, left: 548, min: 735, max: 925 } }, mik,
  punten: { bumper: 250_000, sling: 10_000, doel: 250_000, baan: 250_000, helling: 250_000, gat: 250_000, spinner: 100_000, onder: 50_000 },
  namen: {
    lus: ["LINKER LUS", "LEFT LOOP"], rl: ["LINKERBAAN", "LEFT RAMP"], rr: ["RECHTERBAAN", "RIGHT RAMP"], goal: ["HET DOEL", "THE GOAL"], tv: ["DE TV", "THE TV"], hide: ["SCHUILPLAATS", "THE HIDEOUT"], vrije: ["VRIJE TRAP", "FREE KICK"],
    "kuil-l": ["KUIL LINKS", "LEFT SAUCER"], "kuil-r": ["KUIL RECHTS", "RIGHT SAUCER"], hoek: ["DOEL LINKS", "LEFT TARGET"], redder: ["DOEL RECHTS", "RIGHT TARGET"], ...Object.fromEntries(HOND.map((id) => [id, ["STRIKER", "STRIKER"]] as const)),
  },
  spel, uitleg,
  vrij: { goal: (s) => s.vrijDoel() },
});
