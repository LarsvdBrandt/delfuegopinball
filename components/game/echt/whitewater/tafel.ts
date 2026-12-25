// White Water (Williams, 1993): raak de gevaren die oranje knipperen om met je vlot de rivier af te zakken. Op het schuine bovenveld zit een eigen flipper, met links de waterval en rechts de draaikolk.
// Alle plekken zijn opgemeten op het echte speelveld, zie LEESMIJ.md.
import { arc, bank, line, seg } from "../../build";
import type { Lamp } from "../../types";
import type { Kit } from "../kit";
import { bak, bumpers, helling, indeling, lamp, pijl, rij, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const ORANJE = "#ff8a1f", GEEL = "#ffd21f", ROOD = "#ff3b2e", GROEN = "#4be08a", BLAUW = "#4cc3ff", WIT = "#f4fbff", M = 1_000_000;
type Punt = readonly [number, number];
type Drie = readonly [number, number, number];
/** Hoogte van het bovenveld, en de kolk waar Bigfoot Bluff in uitkomt. */
export const DEK = 50, KOLK = { x: 438, y: 152, r: 54 };
/** De zeven gevaren, van links naar rechts en dan het bovenveld. */
export const GEVAAR = ["boulder", "spine", "nowayout", "drop", "boomerang", "insanity", "bluff"] as const;
export const RIVER = ["riv-r", "riv-i", "riv-v", "riv-e", "riw-r"], DRIE = ["rood-1", "rood-2", "rood-3"], VOET = ["voet-1", "voet-2"], GROENE = ["groen-1", "groen-2"];

// ---------- Bovenveld: loopt schuin af naar rechts, naar de flipper ----------
/** De onderrand, van de waterval tot vlak voor de flipper. */
export const RAND: readonly Punt[] = [[218, 272], [356, 386], [412, 408]];
/** De rechterrand, van de ingang van Bigfoot Bluff tot de as van de flipper. */
export const ZOOM: readonly Punt[] = [[366, 192], [388, 232], [430, 280], [464, 306], [478, 346]];
/** De linkerrand: onder het bord door, en met een bocht naar de kolk. */
export const HOEK: readonly Punt[] = [[234, 226], [294, 205], [289, 172], [296, 138], [318, 110], [352, 92], [394, 85]];
export const FLIP = { x: 474, y: 362, lang: 60, rust: 1.2 };
const T = (a: number) => (a * Math.PI) / 180;
export const opKolk = (a: number, r = KOLK.r): [number, number] => [KOLK.x + r * Math.cos(T(a)), KOLK.y + r * Math.sin(T(a))];
/** De waterval: boven langs de achterwand, links omlaag, met een grote lus onderin naar de linker binnenbaan. */
export const WATERVAL: readonly Drie[] = [[226, 248, DEK], [202, 206, 51], [172, 150, 52], [142, 98, 52], [114, 60, 52], [82, 48, 52], [55, 68, 52], [46, 116, 51], [46, 200, 49], [46, 330, 46], [43, 450, 43], [40, 580, 40], [38, 700, 36], [39, 800, 33], [50, 880, 31], [76, 938, 29], [112, 958, 28], [150, 940, 27], [178, 894, 25], [186, 842, 22], [176, 796, 19], [146, 767, 16], [113, 767, 13], [91, 784, 9], [83, 814, 5]];
/** Wie boven mist valt langs de flipper op de baan naar de rechter binnenbaan. */
export const UITVAL: readonly Drie[] = [[430, 434, DEK], [424, 488, 48], [446, 552, 43], [490, 606, 37], [512, 660, 30], [506, 720, 21], [489, 768, 12], [485, 802, 5]];
/** Afschieten: rechts omhoog en bovenlangs het bovenveld op. */
export const AFSCHOT: readonly Drie[] = [[566, 430, 0], [566, 360, 15], [562, 304, 32], [546, 264, 46], [510, 250, DEK + 3], [462, 250, DEK + 3], [418, 238, DEK + 2], [382, 216, DEK + 1], [354, 214, DEK]];
const boven: Stuk = {
  walls: [
    ...line(RAND, "wall", { layer: 1 }), ...line(ZOOM, "wall", { layer: 1 }), ...line([[484, 366], [484, 404], [456, 438]], "wall", { layer: 1 }),
    // Onder het bord door: links de waterval, rechts de kolk
    ...line([...HOEK, [KOLK.x, KOLK.y - 68]], "wall", { layer: 1 }),
    ...arc(KOLK.x, KOLK.y, KOLK.r, 68, -90, 0, "wall", { layer: 1 }), ...arc(KOLK.x, KOLK.y, KOLK.r, KOLK.r, 0, 150, "wall", { layer: 1 }),
    ...line([opKolk(150), [366, 192]], "wall", { layer: 1 }),
    // Wat in de kolk zit komt er niet meer uit
    seg(...opKolk(150), 370, 94, "gate", { id: "kolkpoort", layer: 1, hidden: true, pass: [0.9, -0.44] }),
  ],
  flippers: [{ x: FLIP.x, y: FLIP.y, side: -1, length: FLIP.lang, button: 1, layer: 1, rest: FLIP.rust, up: 0.05 }],
  fields: [{ id: "kolk", x: KOLK.x, y: KOLK.y, r: KOLK.r + 14, pull: 7000, swirl: 4200, layer: 1 }],
  holes: [{ id: "bluff", x: KOLK.x, y: KOLK.y, r: 13, max: 560, layer: 1, eject: [40, 60], spread: 0.1, out: [440, 440], outLayer: 0 }],
  ramps: [
    { id: "insanity", half: 25, path: WATERVAL, made: 0.2, outMax: 240, wireFrom: 0.2, inLayer: 1 },
    { id: "uitval", half: 26, end: 15, path: UITVAL, made: 0.3, outMax: 240, wireFrom: 0.5, inLayer: 1 },
    { id: "afschot", half: 18, path: AFSCHOT, made: 0.9, outMax: 170, wireFrom: 1, outLayer: 1 },
  ],
  schoten: { insanity: { x: 226, y: 248, z: DEK + 8, r: 40, hoek: -0.8 }, bluff: { x: 332, y: 196, z: DEK + 6, r: 40, hoek: -0.3 } },
};
/** Spine Chiller: omhoog, rechtsom, en onder de rand van het bovenveld langs naar de flipper. */
const spine = helling("spine", 157, 404, { hoek: -0.12, lang: 160, top: 52, via: [[142, 214, 53], [160, 202, 53], [178, 220, 52], [184, 262, 51]], naar: [[200, 306, 50], [249, 351, 49], [301, 395, 48], [350, 427, 48], [384, 426, 49], [410, 402, 50], [424, 388, DEK]], made: 0.6, outMax: 170, half: 27 });
Object.assign(spine.ramps![0], { outLayer: 1, end: 20 });

// ---------- Het gewone veld ----------
const wand = bak({ kickback: true });
const veld: Stuk = {
  ...wand,
  walls: [
    ...wand.walls!,
    // Boulder Garden: langs de rots links omhoog en bovenlangs naar de bumpers rechts
    ...line([[22, 344], [80, 420], [84, 520], [104, 544]]), ...line([[124, 438], [124, 402], [106, 340], [94, 270], [98, 210], [120, 164], [160, 128]]),
    seg(160, 128, 254, 95, "gate", { id: "terug", pass: [-0.33, -0.94] }), ...line([[254, 95], [330, 92], [402, 104], [462, 142], [490, 200], [496, 262], [496, 396], [470, 416], [384, 420], [352, 444], [336, 452]]),
    ...bank(RIVER, [104, 548], [104, 668], false, 5), ...line([[104, 672], [70, 672], [46, 680]]), ...line([[46, 712], [32, 720], [22, 726]]),
    // No Way Out, met de twee groene doelen
    ...bank([GROENE[0]], [190, 402], [214, 402], false, 0), ...bank([GROENE[1]], [264, 402], [289, 402], false, 0),
    ...line([[214, 402], [214, 340], [226, 326], [252, 326], [264, 340], [264, 402]]),
    // Disaster Drop: omhoog, linksaf achterlangs, en links weer omlaag
    ...line([[289, 402], [289, 196], [270, 160], [230, 142], [160, 128]]), ...line([[336, 452], [336, 190]]), ...arc(254, 190, 82, 95, 0, -90),
    // Rode en witte doelen, en de rots van de bumpers
    ...bank(DRIE, [337, 456], [362, 530], false, 5), ...line([[362, 532], [364, 562], [348, 586]]), ...bank(VOET, [348, 590], [370, 650], false, 5), ...line([[370, 652], [382, 652], [378, 600]]),
    ...line([[428, 688], [438, 708]]), ...bank(["bal"], [440, 712], [456, 738], false, 0), ...line([[458, 740], [478, 728], [546, 690]]), ...line([[428, 688], [450, 700], [546, 660]]),
  ],
  sensors: [
    ...wand.sensors!, { id: "boulder", ax: 22, ay: 300, bx: 100, by: 300, dir: [0, -1] }, { id: "drop", ax: 289, ay: 250, bx: 336, by: 250, dir: [0, -1] }, { id: "boomerang", ax: 496, ay: 350, bx: 546, by: 350, dir: [0, -1] },
  ],
  holes: [
    ...wand.holes!, { id: "nowayout", x: 239, y: 348, r: 16, max: 2400, eject: [60, -20], spread: 0.1, out: [268, 286], outLayer: 1 },
    { id: "mijn", x: 62, y: 694, r: 16, max: 2400, eject: [250, 40], spread: 0.1 },
  ],
  schoten: {
    boulder: { x: 102, y: 426, z: 8, hoek: -0.46 }, nowayout: { x: 239, y: 396, z: 6, r: 44, hoek: 0 }, drop: { x: 312, y: 392, z: 8, hoek: 0 }, boomerang: { x: 400, y: 654, z: 8, hoek: 0.42 },
    mijn: { x: 62, y: 694, z: 6, r: 40, hoek: -0.85 }, "groen-1": { x: 202, y: 402, z: 12, r: 26, hoek: 0 }, "groen-2": { x: 276, y: 402, z: 12, r: 26, hoek: 0 }, bal: { x: 448, y: 725, z: 12, r: 28, hoek: 0.55 },
    ...Object.fromEntries(RIVER.map((id, i) => [id, { x: 106, y: 560 + i * 24, z: 12, r: 28, hoek: -1.1 }])),
    ...Object.fromEntries(DRIE.map((id, i) => [id, { x: 341 + i * 8.3, y: 468 + i * 24.7, z: 12, r: 28, hoek: 0.6 }])), ...Object.fromEntries(VOET.map((id, i) => [id, { x: 353 + i * 11, y: 605 + i * 30, z: 12, r: 30, hoek: 0.6 }])),
  },
};

export const stukken: Stuk[] = [veld, bumpers([394, 570, 24], [467, 650, 24], [414, 476, 24]), spine, boven];

export const KOLKLAMP = ["k-uitdaging", "k-man", "k-extra", "k-vlot", "k-geest", "k-vijf"], GOUD = ["g-lamp", "g-kaart", "g-sleutel"];
/** De rivier: hier drijft het vlot omhoog. Met de stand van elk vlot, in graden. */
export const RIVIER: readonly Drie[] = [[260, 858, 14], [343, 810, 38], [307, 752, 38], [246, 783, 115], [266, 715, 70], [287, 667, 130], [212, 606, 38], [266, 548, 8], [242, 500, 0]];
/** De kolk bij de bumpers, met wat je kunt winnen. */
export const VIJVER: readonly Punt[] = [[438, 602], [420, 628], [406, 656], [368, 684], [356, 714], [344, 744]];
const lampen: Lamp[] = [
  ...GEVAAR.map((s): Lamp => {
    if (s === "insanity") return lamp("pijl-insanity", 276, 262, { shape: "pijl", size: 12, angle: -0.95, color: ORANJE, layer: 1 });
    if (s === "bluff") return lamp("pijl-bluff", 348, 262, { shape: "pijl", size: 12, angle: -0.12, color: ORANJE, layer: 1 });
    const [x, y, angle] = ({ boulder: [122, 474, -0.46], spine: [161, 448, -0.12], nowayout: [239, 451, 0], drop: [312, 440, 0], boomerang: [396, 692, 0.42] } as const)[s];
    return lamp(`pijl-${s}`, x, y, { shape: "pijl", size: 13, angle, color: ORANJE });
  }),
  lamp("geel", 250, 246, { size: 9, color: GEEL, layer: 1 }), lamp("rood", 338, 228, { size: 9, color: ROOD, layer: 1 }), lamp("jp-drie", 359, 318, { size: 11, shape: "ruit", color: ROOD, layer: 1 }), lamp("jp-kolk", 398, 306, { size: 11, shape: "ruit", color: ORANJE, layer: 1 }),
  ...RIVIER.map(([x, y], i) => lamp(`vlot-${i + 1}`, x, y, i === 8 ? { size: 16, shape: "ster", color: GEEL } : { size: 15, label: String(2 + 2 * i), color: GEEL })),
  ...rij("lok", "123", [239, 379], [239, 424], { size: 10, color: GROEN }), lamp(GROENE[0], 202, 434, { size: 9, color: GROEN }), lamp(GROENE[1], 276, 434, { size: 9, color: GROEN }),
  ...RIVER.map((id, i) => lamp(id, 132 + i * 1.5, 560 + i * 26, { size: 12, label: id.slice(-1).toUpperCase(), color: BLAUW })),
  ...rij("klas", "123456", [210, 786], [226, 906], { size: 8.5, color: WIT }),
  ...DRIE.map((id, i) => lamp(id, 321 + i * 5, 494 + i * 23, { size: 8.5, color: ROOD })), ...VOET.map((id, i) => lamp(id, 324 + i * 14, 632 + i * 32, { size: 11, color: WIT })),
  ...VIJVER.map(([x, y], i) => lamp(KOLKLAMP[i], x, y, { size: 13, color: BLAUW })),
  lamp("pijl-mijn", 98, 722, { shape: "pijl", size: 13, angle: -0.9, color: GEEL }), ...GOUD.map((id, i) => lamp(id, 152 + i * 28, 704 + i * 5, { size: 12, color: GEEL })),
  lamp("extra", 408, 748, { size: 14, shape: "pijl", angle: 0.75, color: ORANJE }), lamp("opnieuw", 284, 1000, { size: 13, color: ROOD }), lamp("kickback", 41, 800, { size: 10, shape: "driehoek", color: ROOD }),
  lamp("mm", 184, 512, { size: 11, shape: "ruit", color: WIT }),
  lamp("uit-l", 41, 770, { size: 8, color: BLAUW }), lamp("in-l", 83, 800, { size: 9, color: BLAUW }), lamp("in-r", 485, 800, { size: 9, color: BLAUW }), lamp("uit-r", 527, 800, { size: 9, color: BLAUW }),
];

const NAAM: Record<string, string> = { boulder: "BOULDER GARDEN", spine: "SPINE CHILLER", nowayout: "NO WAY OUT", drop: "DISASTER DROP", boomerang: "BOOMERANG BEND", insanity: "INSANITY FALLS", bluff: "BIGFOOT BLUFF" };
/** Zoveel gevaren per etappe. Na het eindspel zijn het er twee meer. */
const NODIG = [1, 2, 2, 3, 3, 4, 4, 5, 5];
/** Waar het reizende gevaar langs komt, om de drie tellen. */
const REIS = ["drop", "nowayout", "spine", "boulder", "insanity", "bluff", "boomerang"];

export const spel = (k: Kit) => {
  const { g } = k, vrij = () => !k.multi?.loopt && !k.modi.some((m) => m.loopt), groot = (t: string, sub?: string) => { k.zeg(t, sub, true); g.cue("letters"); };
  k.bonusPer = 25_000; k.maxBonus = 9_999;
  k.bijBal(() => { g.fieldsOn = { kolk: true }; });

  // ---------- De rivier: gevaren, etappes en het eindspel ----------
  const vlot = k.telling("spel"), ronde = k.telling("spel"), willie = k.telling("spel"), klasse = k.telling("bal", 1);
  let brandt = new Set<string>(), zes = false, camera = false;
  const nieuw = () => {
    const uit: string[] = [...GEVAAR]; brandt = new Set();
    for (let n = Math.min(7, NODIG[vlot.n] + 2 * ronde.n); n > 0; n--) brandt.add(uit.splice(Math.floor(g.rng() * uit.length), 1)[0]);
  };
  const opnieuw = () => { willie.n = vlot.n = 0; nieuw(); };
  k.bijSpel(() => { zes = false; nu.n = Math.floor(g.rng() * 6); nieuw(); });
  k.bijBal(() => { camera = false; if (willie.n === 2) opnieuw(); });
  /** Een brandend gevaar gehaald, of cadeau gekregen. */
  const gevaar = (id: string) => {
    if (!brandt.has(id)) return;
    brandt.delete(id);
    k.bonus(2);
    if (willie.n) k.prijs("WET WILLIE'S", 10 * M); else k.prijs(NAAM[id], 500_000 * klasse.n);
    if (man.loopt) { man.stop(); k.prijs("MAN RESCUED", redt() * M, "win", true, "water"); }
    if (brandt.size) return;
    if (willie.n) { willie.n = 2; ronde.n++; reis.start(); return; }
    verder(1, true);
  };
  const verder = (n: number, punten: boolean) => {
    for (; n > 0; n--) {
      k.bonus(3);
      if (++vlot.n === 9) { willie.n = 1; brandt = new Set(GEVAAR); k.zeg("WET WILLIE'S", "SHOOT ALL 7 HAZARDS", true, "water"); return g.cue("mode"); }
      const stip = vlot.n === 8 ? 20 : 2 + 2 * vlot.n;
      if (punten) k.punt(stip * M);
      k.zeg(vlot.n === 8 ? "RAFT TO WET WILLIE'S" : `RAFT ${stip}`, punten ? stip * M * k.keer : undefined, true, "water");
    }
    g.cue("bank");
    nieuw();
  };
  const cadeau = (n = 1) => { for (; n > 0 && brandt.size && !reis.loopt; n--) gevaar(k.kies([...brandt])); };
  const vooruit = (n: number, punten: boolean) => { const kan = Math.min(n, 8 - vlot.n); if (kan > 0) verder(kan, punten); };
  const reis = k.modus({ naam: "TRAVELING HAZARD", sec: 25, schoten: () => REIS[Math.floor((25 - reis.over) / 3) % 7], nodig: 1, punten: 100 * M, klaar: opnieuw, af: opnieuw });
  // Man Overboard: van 20 miljoen zakt het naar 3 miljoen
  const redt = () => Math.max(3, Math.ceil(man.over));
  const man = k.modus({ naam: "MAN OVERBOARD", sec: 20, schoten: [], punten: 0 });
  k.lamp(GEVAAR.map((id) => `pijl-${id}`), (i) => (reis.loopt ? 0 : man.loopt && brandt.has(GEVAAR[i]) ? 3 : brandt.has(GEVAAR[i]) ? 2 : 0));
  k.lamp(RIVIER.map((_, i) => `vlot-${i + 1}`), (i) => (willie.n ? (i === 8 ? 3 : 1) : i < vlot.n ? 1 : i === vlot.n ? 2 : 0));

  // R-I-V-E-R: hogere rivierklasse, dus meer punten per gevaar en meer bonus
  const letters = k.rij({ lampen: RIVER, bij: RIVER, raak: () => k.punt(150_000), klaar: () => hoger(klasse.n + 1) });
  const hoger = (n: number) => { klasse.n = Math.min(6, n); k.bonusKeer = klasse.n; zes ||= klasse.n === 6; groot(`CLASS ${klasse.n} RIVER`); };
  k.lamp([1, 2, 3, 4, 5, 6].map((n) => `klas-${n}`), (i) => i < klasse.n);
  // Een van de vier banen onderin brandt. De flippers schuiven het lampje op.
  const BAAN = ["uit-l", "in-l", "in-r", "uit-r"], schuif = k.telling("spel", 2);
  k.bijFlip(() => { schuif.n = (schuif.n + 1) % 4; });
  k.lamp(BAAN, (i) => i === schuif.n);
  k.bij(BAAN, (id) => {
    const i = BAAN.indexOf(id), aan = i === schuif.n, binnen = i === 1 || i === 2;
    if (!binnen) return k.punt(aan ? 200_000 : 25_000);
    if (id === "in-r") miljoen.aan(10);
    if (!aan) return;
    if (letters.n === 4) k.punt(350_000);
    letters.volgende();
  });
  // De rechter binnenbaan zet miljoenen klaar op de linker helling
  const mm = k.telling("spel", 2), miljoen = k.licht({ lamp: "mm", bij: "spine", per: "bal", doe: () => { k.prijs("MULTI MILLIONS", mm.n * M); mm.n = Math.min(6, mm.n + 1); } });

  // Extra bal: het kleine doel rechts
  const extra = k.licht({ lamp: "extra", bij: "bal", doe: () => k.extraBal() }), extraAan = () => { extra.aan(); groot("EXTRA BALL IS LIT"); };
  // Drie rode doelen: de duwer links, en staat die al klaar dan een gevaar cadeau
  const duw = k.kickback("kickback", false);
  const rood = k.rij({ lampen: DRIE, bij: DRIE, klaar: () => { if (duw.is) return cadeau(); duw.aan(); groot("BOUNCEBACK IS LIT"); } });
  // Boulder Garden: bumpers steeds meer waard, en na elke derde keer 20 tellen lang nog eens 500.000 per tik
  const steen = k.telling("spel", 1), keren = k.telling("spel"), regen = k.licht({ bij: [], per: "bal", doe: () => {} });
  k.bij("boulder", () => { steen.n = Math.min(6, steen.n + 1); if (++keren.n % 3 === 0) { regen.aan(20); k.zeg("BOULDER BASH", "SHOOT THE BUMPERS", true); g.cue("mode"); } else k.zeg("BUMPERS", steen.n * 50_000); });
  k.bij(["b1", "b2", "b3"], () => { k.punt(50_000 * (steen.n - 1) + (regen.is ? 500_000 : 0)); });
  // Disaster Drop: bij de derde, zesde, negende keer een cadeau
  const val = k.telling("spel");
  k.bij("drop", () => {
    const n = ++val.n;
    if (n === 12 || n === 60) return extraAan();
    if (n === 9) return willie.n ? undefined : vooruit(1, true);
    if (n % 3 === 0 && n !== 6) return k.na(0.6, () => cadeau());
    if (n < 12) k.zeg("DISASTER DROP", `${n < 3 ? 3 - n : n < 9 ? 9 - n : 12 - n} MORE`);
  });

  // ---------- Bovenveld ----------
  // Eerste schot: de waterval, elke keer een miljoen meer
  const eerst = k.telling("spel", 1);
  let vers = false;
  k.bij("afschot", () => { vers = k.begin; });
  k.bij("insanity", () => { if (!vers) return; k.prijs("SKILL SHOT", eerst.n * M, "skill", true, "water"); eerst.n = Math.min(5, eerst.n + 1); });
  // Geel op de waterval zet rood aan. Rood op Bigfoot Bluff start wat er knippert in de draaikolk.
  const rust = () => !k.multi?.loopt && !man.loopt && !vijf.is && !reis.loopt;
  const rode = k.telling("spel"), nu = k.telling("spel");
  const geelAan = () => !rode.n && rust();
  k.bij("insanity", () => { if (!geelAan()) return; rode.n = 1; k.na(vers ? 1.3 : 0, () => k.zeg("BIGFOOT BLUFF", "IS LIT")); });
  k.lamp("geel", () => (geelAan() ? 2 : 0));
  k.lamp("rood", () => ((rode.n && rust()) || voeten.loopt || kolk.loopt ? 2 : 0));
  k.lamp("jp-drie", () => (multi.loopt ? 3 : 0));
  k.lamp("jp-kolk", () => (kolk.loopt ? 3 : 0));
  const vol = k.rij({ lampen: KOLKLAMP, blijft: true, klaar: () => {} });
  const verderop = () => { for (let i = 0; i < 6; i++) { nu.n = (nu.n + 1) % 6; if (!vol.vak[nu.n]) return; } };
  k.bij(["b1", "b2", "b3"], verderop);
  k.lamp(KOLKLAMP, (i) => (kolk.loopt && !i ? 3 : i === nu.n && rust() && (rode.n || !vol.vak[i]) ? 2 : vol.vak[i] ? 1 : 0));
  const kolk = k.multiball({ naam: "WHIRLPOOL CHALLENGE", ballen: 2, jackpot: "bluff", punten: 5 * M, erbij: 2 * M, redding: 10, begin: () => { kolk.o.punten = 5 * M; kolk.o.erbij = 2 * M; }, raak: (_, n) => {
    if (n >= 24) Object.assign(kolk.o, { punten: 53 * M, erbij: 0 });
    if (n % 6 === 0) k.na(1, () => k.prijs("WHIRLPOOL BONUS", Math.min(100, (n / 6) * 20) * M, "win", true, "water"));
  } });
  const vijf = k.licht({ bij: [], per: "bal", doe: () => {} });
  const geest = () => {
    const wat = k.kies(["5", "6", "8", "bal", "zes", "drie"]);
    if (wat === "bal") return extraAan();
    if (wat === "zes") return hoger(6);
    if (wat === "drie" && !willie.n && vlot.n < 8) return vooruit(3, false);
    k.prijs("SPIRIT OF THE RIVER", (+wat || 5) * M, "gift", true, "water");
  };
  const start = [
    () => kolk.start(), () => man.start(), extraAan, () => { if (willie.n || vlot.n >= 8) k.prijs("ADVANCE RAFT", 20 * M); else vooruit(3, true); }, geest,
    () => { vijf.aan(25); k.dubbel(5, 25); },
  ];
  k.bij("bluff", () => {
    if (voeten.loopt || k.multi?.loopt || !rode.n || !rust()) return;
    const i = nu.n;
    rode.n = 0;
    k.bonus(4);
    k.houd = 1.8;
    if (vol.vol) vol.leeg();
    vol.raak(i);
    k.na(0.9, () => { start[i](); if (vol.vol) k.na(2, () => k.zeg("ALL MODES PLAYED")); else verderop(); });
  });

  // ---------- Bigfoot Hotfoot en Gold Rush ----------
  const spul = k.telling("spel"), voetTel = k.telling("spel");
  const pak = () => { if (spul.n >= 3) return false; k.zeg(["FLASHLIGHT", "MAP", "KEY"][spul.n++], "GOLD RUSH", true); return true; };
  k.lamp(GOUD, (i) => (koorts.loopt ? 3 : i < spul.n ? 1 : 0));
  const wit = k.rij({ lampen: VOET, bij: VOET, als: () => !k.multi?.loopt && !voeten.loopt, klaar: () => { if (++voetTel.n < 4) return k.zeg("HOTFOOT", `${4 - voetTel.n} MORE`); voetTel.n = 0; voeten.start(); } });
  let koe = false;
  const voeten = k.modus({ naam: "BIGFOOT HOTFOOT", sec: 20, schoten: "bluff", punten: 10 * M, raak: () => k.na(1.2, () => { if (pak()) return; if (!camera) { camera = true; k.zeg("CAMERA", "HAZARDS 3 MILLION", true); } else if (!koe) { koe = true; k.zeg("A COW", undefined, true); } }) });
  const mijnOpen = () => vrij() && !vijf.is;
  k.bij("mijn", () => { if (!mijnOpen()) return; if (spul.n < 3) pak(); else k.zeg("LOST MINE"); if (spul.n < 3) return; spul.n = 0; k.houd = 1.8; k.na(0.8, () => koorts.start()); });
  k.lamp("pijl-mijn", () => (mijnOpen() ? (spul.n >= 2 ? 3 : 2) : 0));
  const koorts = k.multiball({ naam: "GOLD RUSH", ballen: 2, redding: 10 });

  // ---------- Drie ballen op slot ----------
  const lok = k.telling("spel"), open = k.telling("spel"), keer = k.telling("spel"), tik = [0, 0], vaak = () => (keer.n ? 2 : 1);
  let snel = 0;
  k.bijSpel(() => { tik[0] = tik[1] = 0; });
  k.bij(GROENE, (id) => {
    const i = GROENE.indexOf(id);
    if (k.multi?.loopt || lok.n + open.n >= 3 || tik[i] >= vaak()) return;
    tik[i]++;
    if (tik[0] >= vaak() && tik[1] >= vaak()) { tik[0] = tik[1] = 0; snel++; open.n++; return groot("LOCK IS LIT", "SHOOT NO WAY OUT"); }
    k.zeg("LOCK", `${2 * vaak() - tik[0] - tik[1]} MORE`);
    // Vanaf de derde keer moet het tweede doel binnen tien tellen
    if (keer.n >= 2 && tik[i] === 2) { const nr = ++snel; k.na(10, () => { if (nr === snel) tik[0] = tik[1] = 0; }); }
  });
  k.lamp(GROENE, (i) => (k.multi?.loopt || lok.n + open.n >= 3 ? 0 : tik[i] >= vaak() ? 1 : tik[i] ? 3 : 2));
  k.lamp(["lok-1", "lok-2", "lok-3"], (i) => (multi.loopt || i < lok.n ? 1 : i < lok.n + open.n || weer.is ? 2 : 0));
  // De jackpot is de waterval. Wie de eerste ballen er meteen in schiet speelt voor dubbel of driedubbel.
  const maal = k.telling("bal", 1), basis = () => Math.min(70, 10 + 20 * ronde.n + 2 * Math.min(8, vlot.n)) * M;
  let vroeg = false;
  k.bij("insanity", () => {
    if (!multi.loopt) return;
    if (vroeg) maal.n = Math.min(3, multi.n + 1);
    multi.o.punten = (basis() * Math.max(maal.n, k.keer)) / k.keer;
  });
  const multi = k.multiball({ ballen: 3, jackpot: "insanity", redding: 14, einde: () => { if (!multi.n && multi.o.ballen === 3) { weer.aan(20); k.zeg("MULTIBALL RESTART", "SHOOT NO WAY OUT", true); } } });
  const weer = k.licht({ bij: "nowayout", per: "bal", doe: () => { if (k.multi?.loopt) return; vroeg = false; maal.n = 1; multi.o.ballen = 2; k.houd = 1.4; multi.start(); } });
  k.bij("nowayout", () => {
    if (k.multi?.loopt || !open.n) return;
    open.n--;
    if (++lok.n < 3) { k.houd = -1; g.cue("lock"); k.zeg(`BALL ${lok.n} LOCKED`, undefined, true); g.serve(1); return g.protect(6); }
    lok.n = 0; keer.n++; vroeg = true; maal.n = 1; k.houd = 2.2;
    // De ballen komen een voor een boven
    multi.o.ballen = g.balls.length;
    multi.start();
    multi.o.ballen = 3;
    k.na(5, () => g.release("nowayout", 1, 0.1)); k.na(8, () => g.release("nowayout", 1, 0.1)); k.na(14, () => { vroeg = false; });
    if (ronde.n && vol.vol && zes) { ronde.n = 0; vol.leeg(); zes = false; k.na(2, () => k.prijs("VACATION BONUS", 200 * M, "super", true, "flits")); }
  });

  // Combo's: helling, waterval, en door
  let combo = 0, laatst = 0;
  k.bijBal(() => { combo = 0; });
  k.bij(GEVAAR, (id) => {
    if (k.multi?.loopt) { combo = 0; return; }
    const stap = id === "spine" ? 1 : id === "insanity" ? (combo === 1 ? 2 : combo === 4 ? 5 : 0) : combo === 2 && id === "nowayout" ? 4 : combo === 2 && ["drop", "boomerang"].includes(id) ? 3 : combo === 5 && ["drop", "boomerang"].includes(id) ? 6 : 0;
    if (g.time - laatst > 9 && stap !== 1) { combo = 0; return; }
    laatst = g.time; combo = stap;
    const n = [0, 0, 2, 5, 5, 8, 10][stap];
    if (n) k.na(0.7, () => k.prijs("COMBO", n * M));
  });
  // Alle gevaren, als laatste: dan weten de regels hierboven nog wat er brandde
  k.bij(GEVAAR, (id) => { if (camera && id !== "nowayout" && !willie.n) k.punt(3 * M); gevaar(id); });
  const ALLES = [...GEVAAR, ...RIVER, ...DRIE, ...VOET, ...GROENE, ...BAAN, "bal", "mijn", "b1", "b2", "b3", "uitval", "afschot"];
  k.bij(ALLES, (id) => { if (id !== "afschot") vers = false; if (koorts.loopt) k.punt(250_000); });

  k.regel(() => (weer.is ? `RESTART ${Math.ceil(weer.over)}` : man.loopt ? null : vijf.is ? `5X PLAYFIELD ${Math.ceil(vijf.over)}` : regen.is ? `BOULDER BASH ${Math.ceil(regen.over)}` : willie.n ? `WET WILLIE'S: ${brandt.size} TO GO` : `RAFT ${vlot.n === 8 ? "20" : 2 + 2 * vlot.n}: ${brandt.size} TO GO`));
  k.wil(() => {
    const boven = geelAan() ? ["insanity", "spine", "nowayout"] : rode.n && rust() ? ["bluff", "spine", "nowayout"] : [], gevaren = GEVAAR.filter((id) => brandt.has(id));
    if (weer.is) return ["nowayout"];
    if (multi.loopt) return ["insanity", "spine", "nowayout", ...gevaren];
    if (kolk.loopt || voeten.loopt) return ["bluff", "spine", "nowayout"];
    if (extra.is && g.ballNr === 3) return ["bal", ...boven, ...gevaren];
    if (open.n) return ["nowayout", ...boven, ...gevaren];
    if (lok.n || (val.n + g.ballNr) % 3 === 0) return [...boven.slice(0, 1), ...GROENE.filter((_, i) => tik[i] < vaak()), ...gevaren];
    if (spul.n && (val.n + g.ballNr) % 3 === 1) return [...boven.slice(0, 1), "mijn", ...VOET, ...gevaren];
    return [...boven, ...gevaren, "spine"];
  });
  return { vlot, ronde, willie, klasse, letters, hoger, schuif, extra, duw, rood, wit, steen, keren, regen, val, rode, nu, vol, kolk, man, vijf, spul, voetTel, voeten, koorts, tik, lok, open, keer, maal, multi, weer, reis, miljoen, start,
    zet: (...ids: string[]) => { brandt = new Set(ids); }, vroeg: (v: boolean) => { vroeg = v; }, vers: () => { vers = true; }, alles: () => { zes = true; vol.zet(6); ronde.n = 1; }, brandt: () => brandt };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "whitewater",
  indeling: { ...indeling(stukken, lampen, mik), deck: DEK, plunger: { x: 566, y: 1024, left: 548, min: 1490, max: 1640 } }, mik,
  punten: { bumper: 50_000, sling: 10_000, doel: 25_000, baan: 50_000, helling: 50_000, gat: 50_000, spinner: 0, onder: 50_000 },
  namen: {
    boulder: ["BOULDER", "BOULDER"], spine: ["SPINE CHILLER", "SPINE CHILLER"], nowayout: ["NO WAY OUT", "NO WAY OUT"], drop: ["DISASTER DROP", "DISASTER DROP"], boomerang: ["BOOMERANG", "BOOMERANG"], insanity: ["WATERVAL", "WATERFALL"], bluff: ["DRAAIKOLK", "WHIRLPOOL"],
    mijn: ["LOST MINE", "LOST MINE"], bal: ["KLEIN DOEL", "SMALL TARGET"],
    ...Object.fromEntries([...GROENE.map((id) => [id, ["GROEN DOEL", "GREEN TARGET"]] as const), ...DRIE.map((id) => [id, ["ROOD DOEL", "RED TARGET"]] as const), ...VOET.map((id) => [id, ["WIT DOEL", "WHITE TARGET"]] as const), ...RIVER.map((id) => [id, [`DE ${id.slice(-1).toUpperCase()}`, `THE ${id.slice(-1).toUpperCase()}`]] as const)]),
  },
  spel, uitleg,
});
