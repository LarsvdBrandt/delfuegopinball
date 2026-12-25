// F-14 Tomcat (Williams, 1987): spel TOMCAT, zet drie toestellen klaar op het dek en vlieg uit met vier ballen.
import { arc, seg } from "../../build";
import type { Lamp, Point } from "../../types";
import type { Kit } from "../kit";
import { bak, doelen, gat, helling, indeling, lamp, type Mik, muur, rubber, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import gemeten from "./mik.json";
import { uitleg } from "./uitleg";

const ROOD = "#ff3b2e", BLAUW = "#3fb4ff", ORANJE = "#ff9a1f", WIT = "#f4f8ff", GROEN = "#4fe07a", GEEL = "#ffd23a";
export const HOOG = [1, 2, 3, 4, 5, 6].map((i) => `hoog-${i}`), LAAG = [1, 2, 3, 4, 5, 6].map((i) => `laag-${i}`), NRS = [1, 2, 3, 4, 5, 6].map((i) => `nr-${i}`), LUS = ["lus-l", "lus-r"];
const KILL = ["ALPHA", "BRAVO", "CHARLIE", "DELTA", "ECHO", "FOX", "GOLF"];

/** De vlieglus bovenin, om het eiland met TOM en CAT heen. De boog van de bak is de buitenkant; de afgeschoten bal vliegt van rechts naar links mee. */
const EILAND: Point[] = [[188, 240], [178, 243], [163, 224], [163, 162], [178, 130], [215, 98], [270, 80], [350, 78], [410, 96], [455, 124], [478, 165], [482, 212], [462, 243], [432, 243]];
const lus: Stuk = {
  walls: [
    ...arc(304, 185, 199, 160, 180, 270), ...muur([105, 185], [107, 290], [100, 308]).walls!, ...muur(...EILAND).walls!, ...muur([546, 268], [517, 306], [520, 314]).walls!,
    ...rubber([246, 142], [370, 142]).walls!,
  ],
  sensors: [{ id: "lus-l", ax: 105, ay: 172, bx: 163, by: 172, dir: [0, -1] }, { id: "lus-r", ax: 482, ay: 200, bx: 552, by: 200, dir: [0, -1] }],
  spinners: [{ id: "spinner", ax: 484, ay: 218, bx: 550, by: 218 }],
  schoten: { "lus-l": { x: 136, y: 250, z: 8, hoek: -0.15 }, "lus-r": { x: 506, y: 262, z: 8, hoek: 0.2 } },
};
/** De tunnel links: hier komen de gelanceerde ballen aan. Ze wachten er op slot, of gaan meteen over de draadbaan schuin naar rechts. */
const tunnel: Stuk = {
  walls: [...muur([30, 158], [30, 214]).walls!, ...muur([70, 158], [70, 214]).walls!],
  holes: [{ id: "dek", x: 50, y: 196, r: 17, max: 2400, eject: [0, 1150], spread: 0 }],
  ramps: [{ id: "brug", half: 14, wireFrom: 0.05, made: 0.2, outMax: 240, path: [[50, 222, 0], [50, 256, 14], [50, 290, 32], [54, 330, 42], [68, 392, 45], [112, 436, 46], [200, 476, 46], [310, 506, 45], [420, 522, 44], [508, 536, 42], [552, 574, 40], [562, 640, 37], [552, 700, 33], [512, 744, 24], [487, 782, 12]] }],
};

const stukken: Stuk[] = [
  bak({ kickback: true }),
  lus, tunnel,
  doelen(HOOG.slice(0, 3), [191, 235], [243, 150]), doelen(HOOG.slice(3), [373, 150], [428, 238]),
  // Links: de baan naar Yagov, met een uitwerper die de bal recht op de rechter flipper schiet
  muur([100, 308], [62, 318], [44, 346], [44, 432], [58, 468], [22, 524]), muur([100, 308], [99, 346]),
  gat("yagov", 74, 352, { uit: [560, 1300], spreiding: 0.012, r: 20 }),
  // Rescue schiet de bal achter de TOM-doelen langs omhoog, door het klepje het veld weer op
  { walls: [seg(58, 468, 62, 538, "gate", { pass: [1, 0] })] },
  muur([88, 552], [62, 538], [60, 690], [74, 702], [87, 684], [88, 648]), doelen([...LAAG.slice(0, 3)].reverse(), [90, 643], [90, 557], { diep: 6 }),
  muur([546, 520], [510, 546]), doelen(LAAG.slice(3), [508, 552], [508, 642], { diep: 6 }), rubber([508, 648], [520, 700], [546, 742]),
  // Het V-eiland onder het zwaailicht, met 1 tot 6
  muur([217, 436], [256, 384], [303, 364], [350, 384], [391, 436]), doelen(NRS.slice(0, 3), [217, 440], [262, 530]), rubber([264, 536], [344, 536]), doelen(NRS.slice(3), [346, 530], [391, 440]),
  // De lanceerbaan: over de achterkant naar de tunnel links
  { ramps: [{ id: "baan-r", half: 24, wireFrom: 0.13, made: 0.42, outMax: 260, path: [[502, 438, 0], [514, 400, 11], [521, 360, 26], [524, 322, 37], [530, 270, 41], [541, 200, 41], [544, 130, 41], [512, 70, 40], [430, 44, 39], [300, 40, 38], [180, 52, 37], [96, 84, 33], [58, 130, 24], [50, 172, 8]] }], schoten: { "baan-r": { x: 508, y: 418, z: 14, r: 54, hoek: 0.3 } } },
  // De twee flippers bovenaan
  { flippers: [{ x: 110, y: 322, side: 1, length: 65, button: 0, rest: 1.36, up: 0.42 }, { x: 509, y: 322, side: -1, length: 65, button: 1, rest: 1.24, up: 0.42 }] },
];

const spits = (id: string, x: number, y: number, angle: number, color: string, label?: string, o: object = {}) => lamp(id, x, y, { shape: "driehoek", size: 12, angle, color, ...(label ? { label, fontSize: 12 } : {}), ...o });
const reeks = (naam: string, plekken: readonly (readonly [number, number])[], hoek: number | ((i: number) => number), color: string, labels: readonly string[] | string, o: object = {}) => plekken.map(([x, y], i) => spits(`${naam}-${i + 1}`, x, y, typeof hoek === "number" ? hoek : hoek(i), color, labels[i], o));
/** Zeven pijlen schuin omhoog, van onder naar boven: links de bonus maal 2 tot 8, rechts de bonus zelf. */
export const BONUS = { l: [[239, 821], [137, 521]], r: [[325, 821], [455, 521]] } as const, WAARDE = [1, 2, 4, 8, 16, 32, 64];
const baan = ([[ax, ay], [bx, by]]: (typeof BONUS)["l" | "r"], lamp1: (i: number) => [string, string], color: string) => Array.from({ length: 7 }, (_, i) => { const [naam, label] = lamp1(i); return lamp(naam, ax + ((bx - ax) * i) / 6, ay + ((by - ay) * i) / 6, { shape: "pijl", size: 17, angle: Math.atan2(bx - ax, ay - by), label, fontSize: 12, color, ink: "#0b0f18" }); });
const ROND = { size: 15 }, DONKER = { ink: "#12161f" };
const lampen: Lamp[] = [
  // Bovenin: de letters voor de doelen, met daaronder drie ronde lampen
  ...reeks("boven", [[232, 246], [257, 221], [272, 194]], (i) => [-1, -0.75, -0.6][i], ROOD, "TOM", DONKER), ...reeks("boven-r", [[347, 196], [368, 222], [386, 250]], (i) => [0.6, 0.75, 1][i], BLAUW, "CAT", DONKER),
  lamp("heet", 307, 230, { ...ROND, color: WIT }), lamp("tom-af", 281, 269, { ...ROND, color: ROOD }), lamp("cat-af", 333, 269, { ...ROND, color: BLAUW }),
  spits("vlieg-l", 137, 268, -0.12, GEEL), spits("vlieg-r", 474, 292, 0.2, GEEL), spits("spin", 494, 246, 0.2, ROOD),
  // Links: Yagov en de extra ball. Rechts: lock, release en landing in de lanceerbaan
  spits("pijl-yagov", 102, 420, -0.36, WIT), spits("extra", 121, 468, -0.34, ROOD),
  spits("slot", 489, 484, 0.36, ROOD), spits("los", 506, 436, 0.36, WIT), spits("pijl-baan-r", 531, 364, 0.2, BLAUW),
  // In de tunnel: blauw is geland, rood is op slot
  ...[128, 196, 264].flatMap((y, i) => [lamp(`land-${i + 1}`, 85, y, { size: 8, color: BLAUW }), lamp(`plek-${i + 1}`, 85, y + 22, { size: 8, color: ROOD })]),
  // Het V-eiland en de radar
  ...reeks("nr", [[207, 492], [224, 518], [232, 550]], (i) => [0.7, 0.75, 0.6][i], WIT, "123", DONKER), ...reeks("nr-r", [[376, 550], [386, 518], [402, 492]], (i) => [-0.6, -0.75, -0.7][i], WIT, "456", DONKER),
  spits("mid-kill", 301, 600, 0, WIT), spits("mid-red", 279, 616, -0.3, ORANJE), spits("mid-spin", 323, 616, 0.3, ORANJE), lamp("radar", 301, 676, { size: 34, color: GROEN }),
  ...baan(BONUS.l, (i) => [`x-${i + 2}`, `${i + 2}X`], ROOD), ...baan(BONUS.r, (i) => [`bonus-${i + 1}`, `${WAARDE[i]}K`], BLAUW),
  ...reeks("tom", [[124, 682], [119, 640], [115, 598]], -0.45, ROOD, "TOM", DONKER), ...reeks("cat", [[477, 612], [470, 656], [462, 700]], 0.45, BLAUW, "CAT", DONKER),
  // Zeven kills als een waaier, Yagov zelf rond in het midden
  ...reeks("kill", [[208, 916], [226, 884], [257, 896], [284, 870], [311, 896], [342, 884], [360, 916]], (i) => (i - 3) * 0.17, WIT, "ABCDEFG", { size: 13, ...DONKER }), lamp("kill-8", 284, 936, { size: 17, color: ROOD, label: "8", ink: "#fff" }), lamp("opnieuw", 284, 1000, { size: 16, color: ORANJE }),
  lamp("in-l", 83, 770, { size: 12, color: WIT }), lamp("in-r", 485, 770, { size: 12, color: WIT }), lamp("speciaal-l", 41, 800, { size: 12, color: ROOD }), lamp("speciaal-r", 527, 800, { size: 12, color: ROOD }), spits("kick", 41, 838, 0, GEEL),
];
/** De rechter ingang van de lus kan ook met de flipper linksboven, en die is sneller. mik.mjs onthoudt dan alleen die: hier staat de gewone flipper erbij. */
const mik: Mik = {
  ...(gemeten as unknown as Mik),
  // begin-mik
  "lus-r": [[0, 64, 3.3], [2, 55, 3.7]],
  // eind-mik
};

const id = (naam: string, n: number) => Array.from({ length: n }, (_, i) => `${naam}-${i + 1}`);

export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = 1_000;
  k.maxBonus = 127;
  k.bijBal(() => { k.bonusTel = 1; });

  // TOMCAT opent een plek op het dek, op de laatste bal twee
  const plek = k.telling("spel"), vast = () => g.locked.dek ?? 0, open = () => !multi.loopt && (plek.n > 0 || vast() >= 3);
  const letters = k.rij({ lampen: [...id("tom", 3), ...id("cat", 3)], bij: LAAG, als: () => !multi.loopt, klaar: () => {
    plek.n = Math.min(3 - vast(), plek.n + (g.ballNr >= g.table.balls ? 2 : 1));
    g.cue("letters");
    k.zeg("TOMCAT", vast() < 3 ? "LOCK IS LIT" : "RELEASE IS LIT", true);
  } });
  k.bij(HOOG, (x) => letters.raak(HOOG.indexOf(x)));
  k.lamp([...id("boven", 3), ...id("boven-r", 3)], (i) => (heet.is ? 3 : letters.vak[i]));

  k.lamp("tom-af", () => +letters.vak.slice(0, 3).every(Boolean)); k.lamp("cat-af", () => +letters.vak.slice(3).every(Boolean));

  // Elke gelanceerde bal komt aan in de tunnel links. Brandt er een lock, dan blijft hij daar; anders gaat hij meteen over de draadbaan naar rechts.
  const mag = k.telling("bal");
  k.bij("dek", () => {
    if (!mag.n) { k.houd = 0.25; return; }
    mag.n = 0;
    if (vast() >= 3) { plek.n = 0; k.houd = 1.6; return multi.start("dek"); }
    plek.n--;
    k.houd = -1;
    g.cue("lock");
    const n = vast() + 1;
    k.zeg(`LOCK ${n}`, n === 3 ? "RELEASE IS LIT" : undefined, true);
    g.serve(1);
    g.protect(6);
  });
  k.lamp(id("plek", 3), (i) => (open() && vast() >= 3 ? 3 : i < vast() ? 1 : i < vast() + plek.n ? 2 : 0));
  k.lamp("slot", () => (open() && vast() < 3 ? 2 : 0)); k.lamp("los", () => (open() && vast() >= 3 ? 3 : 0));

  // Veilige landingen tijdens de multiball: 150.000, 250.000 en dan de jackpot. De stand blijft bewaard.
  const stap = k.telling("spel"), JACKPOT = 703_850;
  const landing = k.licht({ bij: "baan-r", blijft: true, doe: () => {
    if (stap.n === 2) { stap.n = 0; k.prijs("JACKPOT", JACKPOT, "jackpot", true, "flits"); return; }
    stap.n++;
    k.prijs(`SAFE LANDING ${stap.n}`, stap.n === 1 ? 150_000 : 250_000, "bank", true);
  } });
  const multi = k.multiball({ ballen: 4, redding: 12, begin: () => landing.aan(), einde: () => { landing.uit(); vol.clear(); } });
  k.lamp(id("land", 3), (i) => (i < stap.n ? 1 : multi.loopt && i === stap.n ? 2 : 0));

  // Alle letters boven en onder tijdens een multiball: special in de buitenbanen
  const vol = new Set<string>(), speciaal = k.licht({ lamp: ["speciaal-l", "speciaal-r"], bij: ["uit-l", "uit-r"], doe: () => k.prijs("SPECIAL", 100_000, "win", true) });
  k.bij([...HOOG, ...LAAG], (x) => { if (multi.loopt && vol.size < 12 && vol.add(x).size === 12) { speciaal.aan(); k.zeg("SPECIAL IS LIT", undefined, true); } });

  // De landingsbaan geeft anders een letter. Meteen na de linker binnenbaan is er een bonus.
  const start = k.licht({ bij: "baan-r", doe: () => { keer.n = Math.min(5, keer.n + 1); k.prijs("LAUNCH BONUS", 50_000 * keer.n, "gift", true); } }), keer = k.telling("bal");
  k.bij("baan-r", () => { if (open()) mag.n = 1; else letters.volgende(); });
  k.bij("in-l", () => start.aan(6));

  // Yagov: zeven kills, de achtste is raak
  const kill = k.rij({ lampen: id("kill", 8), volgende: "yagov", raak: (i) => i < 7 && k.prijs(`KILL ${KILL[i]}`, 25_000), klaar: () => { k.prijs("YAGOV KILL", 250_000, "win", true, "flits"); k.extraBal(); } });
  k.bij("yagov", () => { k.houd = 0.8; g.protect(3); });
  k.lamp("pijl-yagov", () => (kill.n === 7 ? 2 : 1));

  // De lus: elke ronde met licht is een hogere bonus
  const vlieg = LUS.map((x, i) => k.licht({ lamp: `vlieg-${"lr"[i]}`, bij: x, per: "bal", doe: () => {
    if (k.bonusKeer >= 8) return;
    k.bonusKeer++;
    k.zeg(`BONUS ${k.bonusKeer}X`);
    g.cue("bank");
    if (k.bonusKeer === 8 && !gehad.n) { gehad.n = 1; extra.aan(); k.zeg("EXTRA BALL IS LIT", undefined, true); }
  } })), gehad = k.telling("spel"), extra = k.licht({ lamp: "extra", bij: "yagov", doe: () => k.extraBal() });
  k.bij(LUS, (x) => { vlieg[LUS.indexOf(x)].aan(); if (!multi.loopt) heet.aan(3); });
  k.bij(["in-l", "in-r"], () => { k.kies(vlieg).aan(); midden.aan(5); });

  // Net een lus gevlogen? Dan zijn de letters bovenin veel waard
  const reeks = k.telling("bal"), heet = k.licht({ bij: HOOG, doe: () => { reeks.n = Math.min(15, reeks.n + 1); k.prijs("HOT STREAK", 10_000 * reeks.n); heet.aan(4); } });

  // Doel 1 tot 6: het lichtje loopt rond
  const wijzer = () => Math.floor(g.time / 1.4) % 6, NR = [...id("nr", 3), ...id("nr-r", 3)];
  const midden = k.licht({ bij: NRS, doe: () => { kill.volgende(); } }), draai = k.licht({ lamp: "spin", bij: "spinner", blijft: true, per: "bal", doe: () => k.punt(2_000) });
  k.bij(NRS, (x) => { if (NRS.indexOf(x) !== wijzer()) return; kick.aan(); draai.aan(); vlieg.forEach((v) => v.aan()); g.cue("bank"); k.zeg("RESCUE IS LIT"); });
  k.lamp(NR, (i) => (midden.is ? 3 : i === wijzer() ? 1 : 0));
  k.lamp("mid-kill", () => (midden.is ? 3 : 0)); k.lamp(["mid-red", "mid-spin"], () => (midden.is ? 0 : 1)); k.lamp("radar", () => (multi.loopt ? 2 : 1)); k.lamp("heet", () => (heet.is ? 3 : 0));
  const kick = k.kickback("kick");
  k.bijBal(() => kick.aan());

  k.bij([...HOOG, ...LAAG, ...NRS, ...LUS, "yagov", "baan-r"], () => k.bonus(2));
  k.lamp(["in-l", "in-r"], () => 1);
  // De bonus staat in zeven blauwe pijlen: 1, 2, 4, 8, 16, 32 en 64 duizend
  k.lamp(id("bonus", 7), (i) => +!!(k.bonusTel & WAARDE[i]));
  k.wil(() => {
    if (multi.loopt) return ["baan-r"];
    const mist = [...HOOG, ...LAAG].filter((_, i) => !letters.vak[i % 6]);
    return open() ? ["baan-r"] : extra.is ? ["yagov"] : heet.is ? HOOG : start.is ? ["baan-r"] : kill.n >= 5 ? ["yagov", ...mist] : [...mist, "yagov"];
  });
  return { letters, plek, multi, landing, stap, start, keer, kill, vlieg, extra, reeks, heet, midden, draai, kick };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "tomcat",
  indeling: indeling(stukken, lampen, mik), mik,
  punten: { bumper: 1_000, sling: 100, doel: 1_000, baan: 5_000, helling: 10_000, gat: 5_000, spinner: 100, onder: 1_000 },
  namen: {
    yagov: ["YAGOV", "YAGOV"], "baan-r": ["RECHTER BAAN", "RIGHT ORBIT"], "lus-l": ["DE LUS", "THE LOOP"], "lus-r": ["DE LUS", "THE LOOP"],
    ...Object.fromEntries([...HOOG, ...LAAG].map((x, i) => [x, [`DE ${"TOMCAT"[i % 6]}`, `THE ${"TOMCAT"[i % 6]}`] as const])),
  },
  spel, uitleg,
});
