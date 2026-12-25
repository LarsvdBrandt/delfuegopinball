// The Party Zone (Bally, 1991): nodig drie gasten uit, vul de raket met brandstof en laat hem knallen.
import { seg } from "../../build";
import type { Lamp } from "../../types";
import type { Kit } from "../kit";
import { bak, bumpers, doel, doelen, gat, indeling, kom, lamp, muur, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const id = (naam: string, n: number) => Array.from({ length: n }, (_, i) => `${naam}-${i + 1}`);
export const BOP = id("bop", 3), HA = id("ha", 3), WILD = id("wild", 4), HAP = id("hap", 5), VRAAG = id("vraag", 2);
/** Midden van de drie baantjes bovenin, de draaitafel, en de zeven lampen van de meter met hun maat. */
export const BAANTJE = [214, 266, 318], PLAAT_ = [265, 498] as const, METER = [[292, 908, 12], [279, 877, 13], [267, 844, 14.5], [254, 806, 16], [238, 766, 17], [222, 720, 18.5], [205, 667, 21]] as const, SCHIJF = [365, 596] as const;

const stukken: Stuk[] = [
  bak(),
  // Bovenin: B-O-P, en rechts ernaast het schuine baantje van de Door Prize
  { walls: [seg(187, 40, 187, 90, "gate", { pass: [1, 0] }), ...[187, 240, 292, 344].map((x) => seg(x, 92, x, 134, "rubber"))],
    sensors: [...BOP.map((x, i) => ({ id: x, ax: BAANTJE[i] - 24, ay: 114, bx: BAANTJE[i] + 24, by: 114, dir: [0, 1] as const })), { id: "prijs", ax: 346, ay: 132, bx: 384, by: 132, dir: [0, 1] as const }],
    schoten: Object.fromEntries(BOP.map((x, i) => [x, { x: BAANTJE[i], y: 114, z: 6, r: 30, hoek: 0 }])) },
  bumpers([212, 198, 25], [322, 198, 25], [266, 296, 25]),
  // Links: de rode raketbaan omhoog, het gat linksbovenin in
  { ramps: [{ id: "raket", half: 33, made: 0.4, outMax: 260, path: [[118, 428, 0], [104, 378, 14], [93, 325, 29], [84, 272, 40], [76, 224, 42], [72, 184, 39], [73, 156, 33]] }],
    holes: [{ id: "ozon", x: 76, y: 138, r: 24, max: 2400, eject: [330, -270], spread: 0, out: [100, 130], outLayer: 1 }], walls: muur([112, 128], [98, 172], [108, 180]).walls },
  // Daar komt de bal er weer uit: een heldere baan om de bumpers heen, en met een grote krul naar de linker inlane
  { ramps: [{ id: "krul", half: 18, inLayer: 1, made: 0.03, outMax: 240, path: [[104, 127, 48], [138, 98, 46], [184, 78, 43], [236, 68, 41], [292, 70, 40], [342, 90, 40], [372, 128, 44], [380, 176, 49], [370, 226, 52], [340, 264, 53], [294, 284, 53], [244, 290, 52], [202, 306, 50], [178, 338, 47], [170, 378, 44], [154, 420, 42], [124, 462, 40], [86, 508, 38], [54, 560, 37], [40, 620, 37], [48, 682, 37], [86, 734, 37], [138, 776, 37], [176, 820, 37], [188, 872, 37], [166, 920, 37], [122, 944, 37], [74, 932, 37], [40, 896, 37], [32, 850, 36], [38, 806, 35], [48, 778, 34], [66, 770, 33], [81, 784, 32], [84, 812, 31]] }], schoten: { raket: { x: 113, y: 402, z: 12, r: 52, hoek: -0.27 } } },
  gat("slot", 122, 456, { uit: [120, 420], r: 17 }), { walls: [...muur([80, 436], [84, 484], [97, 532]).walls!] },
  // Vijf doelen links: Eat, Drink en B. Merry
  doelen(HAP, [86, 678], [100, 536]), muur([84, 684], [58, 716], [22, 734]),
  // Het End Zone doel en de Back-2-Bop baan, die achter B-O-P uitkomt
  doel("eind", 154, 414, { hoek: 0.1, breed: 12 }),
  { walls: [...muur([162, 404], [158, 372], [140, 310], [118, 240], [108, 180], [112, 128], [128, 74]).walls!, ...muur([187, 134], [166, 178], [170, 244], [200, 312], [208, 344], [214, 404]).walls!], sensors: [{ id: "dans", ax: 130, ay: 280, bx: 187, by: 280, dir: [0, -1] }], schoten: { dans: { x: 187, y: 404, z: 8, hoek: -0.05 } } },
  // Midden: verzoeknummers. Wat van de bumpers afrolt gaat over het dak naar rechts
  kom("verzoek", 266, 420, { breed: 46, diep: 16, uit: [50, 360] }), doel(VRAAG[0], 228, 426, { hoek: -0.1, breed: 26 }), doel(VRAAG[1], 304, 426, { hoek: 0.1, breed: 26 }), muur([208, 344], [320, 412], [320, 420]),
  // Rechts: de baan naar de komiek, met drie keer HA ernaast
  doelen(HA, [425, 232], [429, 316]), muur([425, 228], [432, 182], [450, 164], [472, 178], [484, 216], [478, 262], [456, 322], [440, 336], [429, 322]),
  { ...muur([436, 94], [388, 112], [384, 160]), holes: [{ id: "komiek", x: 410, y: 130, r: 23, max: 2400, eject: [-320, 430], spread: 0.01, out: [416, 114], outLayer: 1 }], schoten: { komiek: { x: 406, y: 196, z: 6, r: 46, hoek: 0.05 } } },
  { ramps: [{ id: "draad", half: 17, inLayer: 1, made: 0.03, outMax: 240, path: [[408, 125, 72], [384, 158, 72], [356, 200, 71], [328, 242, 69], [309, 286, 66], [306, 328, 62], [318, 368, 57], [346, 404, 52], [392, 437, 47], [442, 472, 43], [492, 518, 40], [534, 574, 39], [562, 636, 38], [574, 706, 38], [574, 780, 38], [562, 846, 38], [534, 898, 38], [492, 926, 38], [448, 920, 38], [418, 888, 38], [410, 846, 37], [422, 806, 35], [450, 784, 33], [476, 790, 32], [484, 810, 31]] }] },
  // Het huisje: onder het paarse dak door en van achteren naar de komiek. Een zachte afschieter valt hier ook binnen
  { walls: [seg(546, 266, 534, 212, "gate", { pass: [-1, 0] }), ...muur([534, 212], [508, 155], [470, 118], [436, 94]).walls!], sensors: [{ id: "huis", ax: 480, ay: 254, bx: 546, by: 254, dir: [0, -1] }], schoten: { huis: { x: 482, y: 336, z: 8, hoek: 0.33 } } },
  // Rechts: vier doelen, met de Payoff baan er met een bocht achterlangs
  muur([546, 330], [506, 348], [462, 428], [494, 458], [519, 490], [532, 530], [530, 572], [520, 612], [478, 704], [498, 732], [546, 740]),
  doelen(WILD, [443, 488], [447, 602]), muur([443, 482], [462, 494], [484, 516], [490, 548], [478, 584], [450, 612], [447, 608]), { walls: [seg(462, 428, 443, 482, "gate", { pass: [-1, 0] })] },
  { sensors: [{ id: "payoff", ax: 490, ay: 548, bx: 532, by: 542, dir: [0, -1] }], schoten: { payoff: { x: 480, y: 632, z: 8, hoek: 0.52 } } },
];

const GEEL = "#ffd23a", ROZE = "#ff5fa8", CYAAN = "#3fe0d0", ROOD = "#ff3a2a", GROENTJE = "#5fe06a", WIT = "#fff8ea", PAARS = "#c07bff", ORANJE = "#ff8a2a", BLAUW = "#4a8cff", NACHT = "#1c0b3a";
/** De vier woorden op de schijf, in de vorm en kleur van hun doel. */
const VORM = [{ shape: "driehoek", color: ORANJE, size: 13 }, { shape: "balk", color: GROENTJE, size: 17 }, { shape: "rond", color: GEEL, size: 12 }, { shape: "balk", color: BLAUW, size: 20 }] as const;
const lampen: Lamp[] = [
  lamp("pijl-raket", 130, 492, { shape: "pijl", size: 12, angle: -0.3, color: ROOD }), lamp("pijl-dans", 188, 440, { shape: "pijl", size: 12, color: GEEL }), lamp("pijl-komiek", 384, 372, { shape: "pijl", size: 13, angle: 0.15, color: GEEL }), lamp("pijl-huis", 470, 376, { shape: "pijl", size: 14, angle: 0.4, color: ROZE }), lamp("pijl-payoff", 476, 624, { shape: "pijl", size: 12, angle: 0.52, color: GROENTJE }),
  ...BOP.map((x, i) => lamp(x, BAANTJE[i], 68, { size: 13, label: "BOP"[i], color: [GEEL, ROZE, GEEL][i] })), lamp("prijs", 372, 84, { size: 13, shape: "ster", color: GEEL }),
  // Bij de raket: een hap en een extra ball. In de dansbaan de discobal
  lamp("eten", 116, 520, { size: 14, shape: "balk", label: "EAT", fontSize: 11, color: CYAAN }), lamp("extra", 166, 488, { size: 13, color: ROOD }), lamp("vloer", 186, 398, { size: 13, color: CYAAN }),
  ...HAP.map((x, i) => lamp(x, [115, 119, 123, 126, 129][i], [668, 638, 608, 577, 546][i], { size: 10, color: GROENTJE })),
  lamp("zone-l", 41, 776, { size: 11, color: ROOD }), lamp("zone-r", 527, 776, { size: 11, color: ROOD }), lamp("dubbel", 212, 910, { size: 16, label: "2x", color: WIT }),
  // Midden: verzoeknummers rond de draaitafel
  lamp(VRAAG[0], 216, 456, { size: 11, color: GEEL }), lamp(VRAAG[1], 316, 456, { size: 11, color: GEEL }), lamp("noot", PLAAT_[0], PLAAT_[1], { size: 14, color: GEEL }), lamp("dj", 265, 466, { size: 11, shape: "balk", label: "DJ", fontSize: 9, color: ROZE }), lamp("vrolijk", 265, 566, { size: 22, shape: "balk", label: "MERRY", fontSize: 12, color: CYAAN }),
  // De komiek en de drie gasten
  lamp("grap", 378, 226, { size: 13, color: ORANJE }), ...HA.map((x, i) => lamp(x, [406, 406, 406][i], [246, 276, 306][i], { size: 11, label: "HA", fontSize: 10, color: WIT, ink: NACHT })), lamp("drank", 366, 326, { size: 17, shape: "balk", label: "DRINK", fontSize: 10, color: CYAAN }),
  ...["ANIMALS", "MONSTERS", "DUDES"].map((label, i) => lamp(`gast-${i + 1}`, [430, 394, 362][i], [386, 446, 510][i], { size: 25, shape: "balk", label, fontSize: 9.5, color: [GEEL, GROENTJE, GEEL][i], ink: NACHT })), lamp("pas", 436, 422, { size: 15, shape: "balk", label: "PASS", fontSize: 9.5, color: ROZE }),
  // De vier doelen, en dezelfde vier op de schijf
  ...WILD.map((x, i) => lamp(x, [424, 425, 423, 422][i], [500, 530, 558, 588][i], { ...VORM[i], size: [10, 11, 10, 11][i] })), ...["WAY", "OUT", "OF", "CONTROL"].map((label, i) => lamp(`gek-${i + 1}`, [384, 343, 382, 345][i], [577, 584, 608, 622][i], { ...VORM[i], label, fontSize: [7, 10, 10, 8.5][i], ink: NACHT })),
  // De prijzen van de Payoff baan liggen op een rij ernaartoe
  lamp("wat-1", 505, 566, { shape: "pijl", size: 15, angle: 0.3, label: "5M", fontSize: 11, color: ROOD, ink: "#fff" }), lamp("wat-2", 455, 652, { shape: "balk", size: 21, angle: 0.3, label: "BUMPERS", fontSize: 8.5, color: ORANJE }), lamp("wat-3", 427, 698, { size: 15, label: "10x", fontSize: 13, color: GROENTJE }), lamp("wat-4", 396, 748, { size: 18, label: "SPECIAL", fontSize: 8.5, color: ROZE }),
  // De Rock-It meter, met de knal erboven. Rechts de bonus, uit de fles
  ...METER.map(([x, y, size], i) => lamp(`brand-${i + 1}`, x, y, { size, color: ROOD })), lamp("knal", 206, 546, { size: 21, shape: "balk", label: "BIG BANG", fontSize: 9, color: ROOD, ink: "#fff" }),
  ...["2x", "4x", "6x", "8x"].map((label, i) => lamp(`x-${i * 2 + 2}`, [341, 337, 331, 324][i], [778, 750, 717, 680][i], { size: [9.5, 11.5, 13.5, 16][i], label, fontSize: [9, 11, 13, 16][i], color: ROZE })),
  lamp("opnieuw", 284, 1004, { size: 15, color: ORANJE }),
];

export const spel = (k: Kit) => {
  const { g } = k, M = 1_000_000, vast = () => g.locked.slot ?? 0;
  k.bonusPer = 1_000;
  k.maxBonus = 999;
  k.bijBal(() => { k.bonusTel = 10; dubbel = false; duizend = false; tien = 0; });
  let dubbel = false, duizend = false, tien = 0; // na de multiball telt alles dubbel, bumpers van een miljoen, en tot wanneer alles tien keer telt
  k.lamp("dubbel", () => (dubbel ? 1 : 0));
  const tel = () => { k.keer = g.time < tien ? 10 : dubbel ? 2 : 1; };
  k.regel(() => (g.phase === "playing" ? (dj.is ? "MAKE A REQUEST" : `${gasten.n} OF 3 GUESTS`) : null));

  // ---------- Elke schakelaar: de bonus, de Laff Attack en het feest na de Big Bang ----------
  const lach = k.telling("bal");
  k.bij("ozon", () => { k.houd = 0.25; });
  k.bij(["b1", "b2", "b3", ...BOP, ...HA, ...WILD, ...HAP, ...VRAAG, "eind", "dans", "huis", "raket", "komiek", "verzoek", "payoff", "in-l", "in-r"], () => {
    tel();
    k.bonus();
    if (g.time < lach.n) k.punt(100_000);
    if (multi.loopt && geknald) k.punt(250_000);
    if (vast()) pot.n = Math.min(50 * M, pot.n + 100_000);
  });

  // ---------- Afschieten: de Door Prize ----------
  const deur = k.telling("spel");
  k.bij("prijs", () => { if (k.begin) k.prijs("DOOR PRIZE", ++deur.n * M, "skill", true, "flits"); });
  k.lamp("prijs", () => (k.begin ? 3 : 0));

  // ---------- B-O-P, de bonus en de danswedstrijd ----------
  const hoger = () => { k.bonusKeer = k.bonusKeer < 2 ? 2 : Math.min(8, k.bonusKeer + 2); return `BONUS ${k.bonusKeer}X`; };
  const bop = k.rij({ lampen: BOP, bij: BOP, per: "bal", klaar: () => { g.cue("letters"); vloer.aan(); k.zeg(hoger(), "DANCE CONTEST IS LIT", true); } });
  k.bijFlip(() => { bop.vak = [bop.vak[2], bop.vak[0], bop.vak[1]]; });
  const vloer = k.licht({ lamp: "vloer", bij: "dans", per: "bal", doe: () => { dans.n = g.time + 6; g.cue("mode"); k.zeg("DANCE CONTEST", "BUMPERS 100.000", true, "flits"); gedanst = g.time; } }), dans = k.telling("bal"), stap = k.telling("spel");
  let gedanst = -9;
  k.bij("dans", () => {
    if (gedanst !== g.time) k.prijs("BACK-2-BOP", 50_000 * ++stap.n);
    if (multi.loopt) tank();
  });
  k.bij(["b1", "b2", "b3"], () => {
    if (g.time < dans.n) { dans.n = g.time + 5; k.punt(100_000); }
    if (duizend) k.punt(M);
  });
  k.lamp("vloer", () => (g.time < dans.n ? 3 : vloer.stand));

  // ---------- De komiek ----------
  const grap = k.licht({ lamp: "grap", bij: [], doe: () => {} }), ha = k.rij({ lampen: HA, bij: HA, per: "bal", klaar: () => { grap.aan(10); g.cue("letters"); k.zeg("THE COMIC IS LIT", undefined, true); } });
  k.bijSpel(() => grap.aan());
  const mop = () => {
    grap.uit();
    if (drank.is) { drank.uit(); drink(); k.punt(100_000 * k.kies([1, 2, 3, 4, 5, 6, 7, 8, 9])); return; }
    const wat = k.kies(["bonus", "lach", "verrassing", "punten", "punten", "punten", "punten"]);
    if (wat === "bonus") { g.cue("gift"); return k.zeg("BONUS BOOSTER", hoger(), true); }
    if (wat === "lach") { lach.n = g.time + 20; g.cue("mode"); return k.zeg("LAFF ATTACK", "EVERYTHING 100.000", true, "flits"); }
    if (wat === "verrassing" && !multi.loopt) return multi.start();
    k.prijs("HA HA HA", 100_000 * k.kies([1, 2, 3, 4, 5, 6, 7, 8, 9]), "gift", true);
  };
  k.lamp("grap", () => (g.time < lach.n ? 3 : grap.stand));

  // ---------- Het huisje: gasten uitnodigen ----------
  /** `passen`: hoeveel gasten je nog mag uitnodigen. Voor de eerste multiball hoef je er niets voor te doen. */
  const gasten = k.telling("spel"), feesten = k.telling("spel"), passen = k.telling("spel", 3), GAST = ["PARTY ANIMALS", "PARTY MONSTERS", "PARTY DUDES"];
  let binnen = -9;
  k.bij("huis", () => { binnen = g.time; });
  k.bij("komiek", () => {
    k.houd = 1.2;
    const huis = g.time - binnen < 4;
    binnen = -9;
    if (multi.loopt) tank();
    if (!huis) { if (grap.is) return mop(); if (drank.is) { drank.uit(); return drink(); } if (!multi.loopt) k.zeg("HA-HA-HA LIGHTS COMIC"); return; }
    if (multi.loopt) return;
    if (!passen.n) return k.zeg("NO PASS", "MAKE A REQUEST", true);
    passen.n--;
    k.prijs(GAST[gasten.n++], 250_000, "lock", true);
    if (gasten.n < 3) return;
    k.houd = 2.2;
    k.na(1.1, () => { gasten.n = 0; feesten.n++; passen.n = 0; multi.start(); });
  });
  k.lamp(id("gast", 3), (i) => (i < gasten.n ? 1 : i === gasten.n && passen.n && !multi.loopt ? 2 : 0));
  k.lamp("pas", () => (passen.n && !multi.loopt ? 2 : 0));
  k.lamp("pijl-huis", () => (passen.n && !multi.loopt ? 2 : 1));

  // ---------- Verzoeknummers ----------
  const noot = k.licht({ lamp: "noot", bij: "verzoek", doe: () => {
    if (feesten.n === 1 && !gasten.n) passen.n = 3; else if (feesten.n) passen.n = Math.min(3 - gasten.n, passen.n + 1);
    if (!dj.is) return k.prijs("SONG REQUEST", 250_000, "gift", true);
    dj.uit();
    redder.n = Math.min(4, redder.n + 1);
    k.punt(250_000);
    k.prijs("PARTY SAVER", 5 * M * redder.n, "super", true, "flits");
  } }), redder = k.telling("spel"), vraag = k.rij({ lampen: VRAAG, bij: VRAAG, als: () => !noot.is, per: "bal", klaar: () => { noot.aan(); g.cue("letters"); k.zeg("REQUEST IS LIT", undefined, true); } });
  const dj = k.licht({ lamp: "dj", bij: [], per: "bal", doe: () => {} }), plan = () => k.na(20 + g.rng() * 45, () => { dj.aan(25); g.cue("mode"); k.zeg("DJ PLAYS A FAVORITE", "MAKE A REQUEST", true); plan(); });
  k.bijBal(plan);
  k.bij("verzoek", () => { k.houd = 1; if (vrolijk.is) { vrolijk.uit(); k.prijs("B. MERRY", 3 * M, "win", true, "flits"); } });

  // ---------- Eat, Drink, B. Merry ----------
  k.rij({ lampen: HAP, bij: HAP, per: "bal", klaar: () => { eten.aan(); g.cue("letters"); k.zeg("EAT IS LIT", "SHOOT THE ROCK-IT", true); } });
  const eten = k.licht({ lamp: "eten", bij: "raket", doe: () => { drank.aan(12); k.prijs("EAT", M, "win", true); } }), drank = k.licht({ lamp: "drank", bij: [], doe: () => {} }), vrolijk = k.licht({ lamp: "vrolijk", bij: [], doe: () => {} });
  const drink = () => { vrolijk.aan(13); k.prijs("DRINK", 2 * M, "win", true); };

  // ---------- De raket ----------
  const ozon = k.telling("spel"), extra = k.licht({ lamp: "extra", bij: "raket", doe: () => k.extraBal() });
  k.bij("raket", () => {
    if (multi.loopt) { if (!geknald && !kans) k.prijs("ROCK-IT", fuel.n * M, "jackpot", true, "flits"); return; }
    if (haast.is) return;
    ozon.n++;
    k.prijs("OZONE BONUS", 100_000 * Math.min(20, ozon.n));
    if ([6, 14, 25, 39, 57].includes(ozon.n)) { extra.aan(); k.na(1.2, () => k.zeg("EXTRA BALL IS LIT", "SHOOT THE ROCK-IT", true)); }
  });
  /** Is de raket in de multiball niet gelanceerd, dan mag je hem nog een keer raken terwijl de brandstof opraakt. */
  const haast = k.licht({ bij: "raket", per: "bal", doe: () => k.prijs("ROCK-IT", Math.ceil((fuel.n * over()) / 24) * M, "win", true) }), over = () => Math.max(1, 24 - (g.time - klaarOm));
  let klaarOm = 0;

  // ---------- Happy Hour: twee ballen, brandstof en de Big Bang ----------
  const fuel = k.telling("spel"), knallen = k.telling("spel"), pot = k.telling("bal");
  let kans = false, geknald = false;
  const tank = () => {
    if (geknald || kans) return;
    if (fuel.n < 7) { fuel.n++; g.cue("bank"); return k.zeg("MORE FUEL", `ROCK-IT ${fuel.n} MILLION`); }
    kans = true;
    g.cue("super");
    k.zeg("BIG BANG CHANCE", "SHOOT THE ROCK-IT", true, "flits");
  };
  const multi = k.multiball({ ballen: 2, naam: "HAPPY HOUR", redding: 12, begin: () => { kans = geknald = false; fuel.n = knallen.n ? 1 : 4; tien = 0; tel(); }, einde: () => {
    if (kans && !geknald && !pot.n) { klaarOm = g.time; haast.aan(24); }
    kans = geknald = false;
    pot.n = 0;
    dubbel = true;
    tel();
    k.zeg("DOUBLE SCORING", "REST OF THIS BALL", true);
  } });
  k.bijBal(() => { kans = geknald = false; });
  k.alleenAls("slot", () => multi.loopt && kans && !geknald && vast() < 2);
  k.bij("slot", () => {
    if (!vast()) { k.houd = -1; pot.n = 20 * M; g.protect(1); return k.prijs("BALL IN THE ROCK-IT", 10 * M, "lock", true); }
    k.houd = 1.6;
    geknald = true;
    knallen.n++;
    g.release("slot", vast(), 2.4);
    g.protect(8);
    k.prijs("BIG BANG", pot.n, "jackpot", true, "ballen");
    pot.n = 0;
  });
  // Ligt er een bal in de raket en verlies je de andere, dan rolt die weer het spel in. Is die andere nog onderweg, dan wachten we daarop
  let samen = false;
  const waak = () => {
    if (!vast()) samen = false; else if (g.balls.length) samen = true;
    if (multi.loopt && vast() && g.balls.length === 1 && !geknald) g.protect(0.3);
    if (multi.loopt && vast() && !g.balls.length && (samen || !g.inPlay)) { g["pending"] = 0; g.release("slot", vast(), 0.5); g.protect(4); multi.stop(); }
    tel();
    k.na(0.1, waak);
  };
  k.bijBal(waak);
  k.lamp(id("brand", 7), (i) => (multi.loopt && !geknald ? (i < fuel.n ? (i === fuel.n - 1 ? 2 : 1) : 0) : haast.is && i < Math.ceil((fuel.n * over()) / 24) ? 3 : 0));
  k.lamp("knal", () => (geknald ? 1 : kans ? 3 : 0));
  k.lamp("pijl-raket", () => (multi.loopt && !geknald ? (kans ? 3 : 2) : 1));
  k.lamp("pijl-dans", () => (multi.loopt && !kans && !geknald ? 2 : 1));
  k.lamp("pijl-komiek", () => (grap.is || drank.is || (multi.loopt && !kans && !geknald) ? 2 : 1));
  k.lamp("pijl-verzoek", () => (vrolijk.is ? 3 : 0));

  // ---------- End Zone: meer punten in de buitenbanen ----------
  const eind = k.telling("bal");
  k.bij("eind", () => { eind.n++; k.zeg("END ZONE", `OUTLANES ${eind.n * 100}.000`); g.cue("bank"); });
  k.bij(["uit-l", "uit-r"], () => { if (eind.n) k.prijs("END ZONE BONUS", 100_000 * eind.n); });
  k.lamp(["zone-l", "zone-r"], () => (eind.n ? 1 : 0));

  // ---------- Way Out Of Control en de Payoff baan ----------
  const ronde = k.telling("spel"), beurt = k.telling("spel");
  const gek = k.rij({ lampen: WILD, bij: WILD, per: "bal", als: () => !payoff.is, klaar: () => { payoff.aan(ronde.n < 4 ? Infinity : 15); g.cue("super"); k.zeg("WAY OUT OF CONTROL", "PAYOFF IS LIT", true, "flits"); } });
  const payoff = k.licht({ bij: "payoff", per: "bal", doe: () => {
    gepakt = g.time;
    const i = ronde.n++ % 4;
    if (i === 0) return k.prijs("PAYOFF", 5 * M, "super", true, "flits");
    g.cue("super");
    if (i === 1) { duizend = true; return k.zeg("BUMPERS 1 MILLION", "REST OF THIS BALL", true, "flits"); }
    if (i === 2) { tien = g.time + 10; tel(); return k.zeg("10X PLAYFIELD", "10 SECONDS", true, "flits"); }
    k.prijs("SPECIAL", M, "super", true, "flits");
  } });
  let gepakt = -9;
  k.bij("payoff", () => { if (gepakt === g.time) return; beurt.n = Math.min(10, beurt.n + 1); k.prijs("MILLIONS-PLUS", beurt.n * M, "win", true); });
  k.lamp(id("gek", 4), (i) => (payoff.is ? 3 : gek.vak[i] ? 1 : 0));
  k.lamp(id("wat", 4), (i) => (i === ronde.n % 4 ? (payoff.is ? 3 : 1) : 0));

  k.wil(() => {
    if (multi.loopt) return kans ? ["slot", "raket"] : geknald ? ["raket", "verzoek", "komiek"] : fuel.n < 7 ? ["dans", "komiek", "raket"] : ["komiek", "dans", "raket"];
    return [...(payoff.is ? ["payoff"] : []), ...(vrolijk.is || noot.is ? ["verzoek"] : []), ...(grap.is || drank.is ? ["komiek"] : []), ...(vloer.is ? ["dans"] : []), ...(extra.is || eten.is || haast.is ? ["raket"] : []), ...(passen.n ? ["huis"] : VRAAG.filter((_, i) => !vraag.vak[i])), "raket", ...WILD.filter((_, i) => !gek.vak[i]), "payoff", ...HAP];
  });
  return { bop, vloer, dans, ha, grap, gasten, feesten, passen, noot, vraag, dj, eten, drank, vrolijk, ozon, extra, haast, fuel, multi, pot, gek, payoff, ronde, beurt, lach, deur, zetKans: () => { kans = true; fuel.n = 7; }, zetKnal: () => { kans = true; fuel.n = 7; pot.n = 20 * M; } };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "partyzone",
  indeling: indeling(stukken, lampen, mik), mik,
  punten: { bumper: 10_000, sling: 5_000, doel: 10_000, baan: 0, helling: 0, gat: 0, spinner: 0, onder: 10_000 },
  namen: {
    raket: ["DE RAKET", "THE ROCK-IT"], slot: ["DE RAKET", "THE ROCK-IT"], dans: ["DANSVLOER", "BACK-2-BOP"], verzoek: ["VERZOEKJE", "REQUEST"], komiek: ["DE KOMIEK", "THE COMIC"], huis: ["HET HUISJE", "THE COTTAGE"], payoff: ["PAYOFF", "PAYOFF"],
    ...Object.fromEntries([...VRAAG.map((x) => [x, ["MIDDEN", "CENTER"] as const]), ...WILD.map((x) => [x, ["RECHTS", "RIGHT SIDE"] as const]), ...HAP.map((x) => [x, ["LINKS", "LEFT SIDE"] as const])]),
  },
  spel, uitleg,
  vrij: { slot: (s) => { s.multi.loopt = true; s.zetKans(); } },
});
