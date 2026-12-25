// Last Action Hero (Data East, 1993): drie woorden zoeken voor zes ballen, een kraan die ballen vasthoudt, en een schot dat je bal keihard terugslaat.
import type { Ball, Lamp } from "../../types";
import type { Kit } from "../kit";
import { bak, bovenbanen, bumpers, doel, doelen, gat, helling, indeling, kom, lamp, muur, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const GEEL = "#ffcf3a", ROOD = "#ff4336", GROEN = "#4fe39a", WIT = "#fff3da", BLAUW = "#59b8ff", ORANJE = "#ff8a34", ZWART = "#000000";
const MILJOEN = 1_000_000;
type Plek = readonly [x: number, y: number];
type Plek3 = readonly [x: number, y: number, z: number];

export const KRAAN = ["kraan-1", "kraan-2", "kraan-3", "kraan-4", "kraan-5"], OOG = ["oog-1", "oog-2", "oog-3"], TOP = ["top-1", "top-2", "top-3"];
/** Rechtsboven liggen twee schuine baantjes naast elkaar: links de Ripper, rechts de vaste bal. `d` is naar voren, `s` naar rechts. */
const SCHUIN = 0.44, baantje = (d: number, s: number) => [525 + Math.sin(SCHUIN) * d + Math.cos(SCHUIN) * s, 271 - Math.cos(SCHUIN) * d + Math.sin(SCHUIN) * s] as const;
/** De wissel in de helling, en de plek waar hij op de draadbaan van de kraan uitkomt. */
const WISSEL: Plek3 = [244, 266, 60], ERBIJ: Plek3 = [564, 446, 45];
/** De twee vaste ballen. Je raakt de bal, niet het doel erachter. */
export const VAST: Record<"bal-l" | "bal-r", readonly [number, number, number]> = { "bal-l": [57, 592, -0.45], "bal-r": [...baantje(-86, 46), SCHUIN] };
const vasteBal = (id: "bal-l" | "bal-r"): Stuk => { const [x, y, hoek] = VAST[id], s = doel(id, x, y, { hoek, breed: 42 }); return { ...s, walls: s.walls!.map((w) => (w.kind === "target" ? { ...w, hidden: true } : w)) }; };

/** Op deze kast komt de schietbaan halverwege rechts het veld op: een bocht stuurt de bal naar de doelen links. */
export const BOCHT = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * 1.08; return [526 + 60 * Math.cos(a), 718 - 60 * Math.sin(a)] as const; });
const kastBak = (): Stuk => {
  const b = bak();
  return { ...b, walls: [...b.walls!.filter((w) => w.id !== "baan").map((w) => (w.ax === 546 && w.ay === 268 ? { ...w, ay: 704 } : w)), ...muur(...BOCHT, [546, 640]).walls!, { ax: 546, ay: 704, bx: 546, by: 640, r: 2, kind: "gate", pass: [-1, 0], id: "afvuur" }] };
};
/** Bovenaan de kraanbaan buigt de wand mee, zodat een goed schot over de boog naar rechts glijdt. */
const DRAAI = Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i / 8) * 1.42; return [267 + 110 * Math.cos(a), 138 + 110 * Math.sin(a)] as const; });
const banen = bovenbanen(TOP, { x: 292, y: 116, stap: 54 });

const stukken: Stuk[] = [
  kastBak(),
  { ...banen, walls: banen.walls!.filter((w) => w.id !== "klep"), schoten: {} },
  // Links: de vaste bal, de vijf doelen van de kraan met de gevarenbalk erachter, en de helling naar het dak
  vasteBal("bal-l"), muur([22, 632], [34, 611]), muur([77, 594], [88, 612], [101, 621]),
  doelen(KRAAN, [101, 617], [121, 465], { drop: true, muur: false, tussen: 3 }),
  { walls: [{ ax: 91, ay: 614, bx: 110, by: 466, r: 2, kind: "target", id: "gevaar", hidden: true }] }, muur([101, 621], [84, 619], [104, 461], [121, 461]), muur([121, 461], [104, 438], [100, 392]),
  helling("dak", 126, 384, {
    hoek: -0.24, half: 25, lang: 150, top: 64, draad: 1, made: 1,
    via: [[80, 180, 66], [86, 122, 67], [110, 80, 67], [152, 55, 67], [210, 47, 66.5], [270, 50, 66], [326, 66, 65.5], [368, 98, 65], [383, 142, 64], [366, 184, 63], [326, 212, 62], [284, 232, 61]],
    naar: [WISSEL, [246, 296, 58.5], [276, 310, 57], [330, 304, 55.5], [396, 296, 54], [458, 300, 52.5], [510, 320, 51], [544, 354, 49], [560, 400, 47], ERBIJ],
  }),
  { ramps: [{ id: "tak", inLayer: 1, half: 22, made: 0.1, outMax: 260, wireFrom: 0.02, path: [WISSEL, [218, 300, 57], [176, 328, 55], [130, 354, 53], [92, 394, 50], [73, 450, 47], [66, 520, 43], [66, 600, 38], [71, 680, 32], [80, 760, 24], [84, 800, 18]] }] },
  // Tussen de helling en het gat: het doel met de kat en de baan achterlangs naar de kraan
  muur([151, 378], [165, 366]), doel("kat", 178, 364, { hoek: -0.1, breed: 22 }),
  muur([191, 363], [178, 290], [165, 215], [159, 157], ...DRAAI), muur([253, 402], [260, 352], [236, 250], [214, 172], [238, 138], [292, 116]),
  { ...gat("kraan", 538, 146, { r: 21 }), walls: muur([454, 116], [492, 146], [522, 172], [546, 176], [568, 168]).walls, schoten: { kraan: { x: 224, y: 392, z: 8, r: 50, hoek: -0.2 } } },
  { ramps: [{ id: "hoog", inLayer: 1, half: 14, made: 0.1, outMax: 260, wireFrom: 0.02, path: [[538, 146, 106], [552, 190, 101], [562, 240, 93], [567, 300, 82], [568, 360, 68], [567, 410, 54], ERBIJ, [558, 502, 43], [536, 554, 41], [502, 592, 39], [482, 642, 36], [477, 712, 29], [484, 800, 18]] }] },
  { sensors: [{ id: "achterom", ax: 150, ay: 176, bx: 214, by: 176, dir: [0, -1] }] },
  // Midden: twee gaten met een spinner ertussen, en de bumpers erboven
  kom("m", 276, 398, { breed: 44, r: 18, uit: [40, 330] }), kom("kip", 372, 392, { breed: 44, r: 18, uit: [-40, 330] }),
  { spinners: [{ id: "spinner", ax: 300, ay: 384, bx: 348, by: 384 }], schoten: { spinner: { x: 324, y: 400, z: 10, r: 40, hoek: 0 } } },
  muur([292, 158], [286, 240], [284, 330], [276, 360]), bumpers([344, 221], [469, 230], [398, 312]), muur([454, 158], [500, 196], [513, 243]),
  { sensors: [{ id: "geheim", ax: 393, ay: 350, bx: 458, by: 350, dir: [0, 1] }] },
  // Rechts: de Ripper slaat je bal terug, ernaast de tweede vaste bal
  { ...gat("ripper", ...baantje(0, 0), { r: 20, uit: [-Math.sin(SCHUIN) * 1300, Math.cos(SCHUIN) * 1300], spreiding: 0.02 }), schoten: { ripper: { x: baantje(-60, 0)[0], y: baantje(-60, 0)[1], z: 8, r: 46, hoek: SCHUIN } } },
  muur(baantje(-118, -23), baantje(20, -23), baantje(30, 0), baantje(20, 23), baantje(-90, 23)), vasteBal("bal-r"), muur(baantje(-95, 69), [586, 302]),
  // Rechts: drie oogdoelen en het gat eronder
  doelen(OOG, [526, 451], [543, 546], { tussen: 3 }), muur(baantje(-95, 69), [526, 447]),
  { ...gat("scoop", 524, 598, { r: 21, uit: [-190, 230] }), schoten: { scoop: { x: 522, y: 600, z: 6, r: 46, hoek: 0.6 } } }, muur([519, 575], [542, 552], [554, 584], [543, 612], [546, 640]),
];

/** De tien Dynamite Features rond de filmrol: naam, plek, tekst en kleur. Daaronder de drie woorden. */
export const FEATURES: readonly (readonly [string, number, number, string, string])[] = [
  ["knal", 248, 833, "BLOW", "#6cc4ff"], ["extra", 311, 834, "EXTRA", ORANJE], ["film", 249, 868, "MOVIE", ORANJE], ["katten", 311, 871, "CATS", GEEL], ["oog", 207, 883, "EYE", "#45b5ff"],
  ["fout", 355, 890, "BIG", "#8be070"], ["danny", 249, 904, "DANNY", GEEL], ["dak", 312, 906, "ROOF", BLAUW], ["ben", 202, 922, "FIND", GROEN], ["super", 366, 931, "CRANE", GEEL],
];
export const WOORDEN = ["LAST", "ACTION", "HERO"], WOORD: readonly Plek[] = [[236, 948], [284, 954], [332, 948]];
const KEUS = [...FEATURES.map(([id]) => id), ...WOORDEN];
/** De vier badges, en hun lampjes. */
const BADGE = ["bal-l", "kraan", "ripper", "scoop"];
export const VIJF: readonly Plek[] = [[100, 708], [226, 426], [456, 392], [416, 710]];
/** De rode letters naast de doelen, van C naar E. */
export const LETTER: readonly Plek[] = [[144, 615], [149, 587], [156, 551], [163, 518], [168, 487]];
export const OGEN: readonly Plek[] = [[479, 488], [482, 518], [484, 548]];

/** Zes lampjes op de voorplaat links. */
export const RIPPER = (i: number) => [46 + i * 22, 926 + i * 13.6] as const;

const lampen: Lamp[] = [
  ...FEATURES.map(([id, x, y, label, color]) => lamp(`op-${id}`, x, y, { size: 16.5, label, color, ink: ZWART, fontSize: 10.5 })),
  ...WOORD.map(([x, y], i) => lamp(`woord-${i + 1}`, x, y, { shape: "balk", size: 22, label: WOORDEN[i], color: ROOD, ink: "#fff", fontSize: 12 })),
  lamp("opnieuw", 284, 992, { size: 16, color: ROOD }), lamp("special-l", 41, 800, { size: 12, label: "S", color: ROOD, ink: "#fff" }), lamp("special-r", 527, 800, { size: 12, label: "S", color: ROOD, ink: "#fff" }),
  lamp("wild", 392, 745, { shape: "ruit", size: 20, label: "2X", color: ROOD, ink: "#fff", fontSize: 14 }), lamp("meer", 126, 693, { size: 12, color: ORANJE }),
  ...VIJF.map(([x, y], i) => lamp(`vijf-${i + 1}`, x, y, { shape: "ster", size: 15, label: "5", color: GEEL, ink: ZWART, fontSize: 11 })),
  ...LETTER.map(([x, y], i) => lamp(`letter-${i + 1}`, x, y, { shape: "balk", size: 13, angle: 0.2, label: "CRANE"[i], color: ROOD, ink: "#fff", fontSize: 14 })),
  lamp("jackpot", 142, 398, { shape: "balk", size: 24, angle: -0.2, label: "JACKPOT", color: ROOD, ink: "#fff", fontSize: 11.5 }), lamp("naar-dak", 152, 434, { size: 12.5, color: BLAUW }),
  lamp("kat-lamp", 192, 418, { shape: "driehoek", size: 13, angle: -0.1, color: GEEL }), lamp("danny-lamp", 215, 391, { size: 11, color: GEEL }), lamp("kraan-klaar", 200, 330, { shape: "driehoek", size: 14, angle: -0.2, color: ROOD }),
  lamp("m-lamp", 284, 459, { shape: "balk", size: 25, label: "M-BALL", color: GROEN, ink: ZWART, fontSize: 12.5 }), lamp("m-geel", 270, 440, { size: 9, color: GEEL }), lamp("m-groen", 298, 440, { size: 9, color: GROEN }),
  lamp("spin-lamp", 339, 440, { shape: "driehoek", size: 13, color: ROOD }), lamp("kip-lamp", 388, 432, { shape: "balk", size: 24, angle: 0.08, label: "CHICKEN", color: GEEL, ink: ZWART, fontSize: 11 }),
  lamp("ripper-lamp", 470, 353, { shape: "driehoek", size: 14, angle: SCHUIN, color: ROOD }), lamp("dubbel", 481, 441, { size: 12, label: "X2", color: ORANJE, ink: ZWART }), lamp("ticket", 339, 510, { shape: "ster", size: 20, color: GEEL }),
  ...OGEN.map(([x, y], i) => lamp(OOG[i], x, y, { size: 12, color: BLAUW })), lamp("pijl-scoop", 443, 674, { shape: "driehoek", size: 17, angle: 0.75, color: ROOD }),
  ...[150, 150, 150].map((y, i) => lamp(`${TOP[i]}-lamp`, 319 + i * 54, y, { size: 9.5, color: WIT })), lamp("slot-1", 52, 234, { size: 11, label: "1", color: GEEL, ink: ZWART }), lamp("slot-2", 52, 263, { size: 11, label: "2", color: GEEL, ink: ZWART }),
  ..."RIPPER".split("").map((l, i) => lamp(`rip-${i + 1}`, ...RIPPER(i), { size: 9.5, label: l, color: ROOD, ink: "#fff" })), lamp("raket", 520, 926, { size: 10, color: ORANJE }),
];

/** Alles wat telt als tik: voor de bonus, de jackpot en de drukke opdrachten. */
const ALLES = [...KRAAN, ...OOG, ...TOP, "kat", "dak", "kraan", "achterom", "m", "kip", "spinner", "ripper", "bal-l", "bal-r", "scoop", "geheim", "b1", "b2", "b3", "in-l", "in-r", "uit-l", "uit-r"];

export const spel = (k: Kit) => {
  const { g } = k, kraanNr = g.layout.holes.findIndex((h) => h.id === "kraan");
  k.bonusPer = 10_000; k.maxBonus = 5_000;

  // ---------- Afschieten: raak de letter die op dat moment brandt ----------
  const toon = k.telling("bal"), wijzer = () => { const i = Math.floor(g.time / 0.3) % 8; return i < 5 ? i : 8 - i; };
  k.bij([...ALLES, "gevaar"], (id) => {
    if (!k.begin) return;
    const n = (Math.min(3, g.ballNr) + 1) * MILJOEN;
    if (KRAAN.indexOf(id) === wijzer() || toon.n > 1) k.prijs("SKILL SHOT", n, "skill", true, "flits"); else k.prijs("MISSED", n / 10);
  });
  const boost = k.telling("bal", 1);
  k.bij(ALLES, () => k.bonus(boost.n));

  // ---------- Wat er steeds meeloopt: de wissel, de draadbanen en alles met een klok ----------
  const druk = () => !!k.multi?.loopt || g.inPlay > 1, links = k.telling("bal"), punt: Record<string, number> = {};
  /** Waar op een baan een plek ligt, gemeten langs de baan. */
  const langs = (nr: number, [x, y]: readonly number[]) => { const t = g.tracks[nr]; let best = 0, d = 1e9; for (let i = 0; i <= t.n; i++) { const q = Math.hypot(t.x[i] - x, t.y[i] - y); if (q < d) { d = q; best = i * t.ds; } } return best; };
  const kijk = () => {
    if (!punt.af) Object.assign(punt, { af: langs(0, WISSEL), bij: langs(2, ERBIJ) });
    for (const b of g.balls) {
      // Uit het gat bij de kraan gaat de bal omhoog, de draadbaan op
      if (b.held > 0 && b.held < 0.03 && b.hole === kraanNr) Object.assign(b, { held: 0, hole: -1, free: 0.45, ramp: 2, s: 2, u: 0, w: 0, v: 400, made: false });
      // Tweede helling op rij: de wissel stuurt de bal naar links
      if (b.ramp === 0 && links.n && b.s >= punt.af && b.s < punt.af + 30) { Object.assign(b, { ramp: 1, s: b.s - punt.af, made: false }); links.n = 0; }
      const rest = g.tracks[0].length - b.s; if (b.ramp === 0 && rest < 45) Object.assign(b, { ramp: 2, s: punt.bij - rest, made: true });
    }
    if (bank.n && !bankTijd.is) omhoog();
    if (fase.n === 1 && !j1.is && !j2.is) j1.aan();
    if (fase.n === 6 && !j2.is) fase.n = 2;
    if (film.n === 2 && g.inPlay <= 1) film.n = 0;
    if (lah.loopt && !lahTijd.is && !lahOp.n) { lahOp.n = 1; k.zeg("TIME IS UP"); g.cue("lose"); }
    if (!bezig() && !film.n) wildcard.n = 0;
    if (katten.loopt) { const p = Math.floor(g.time * 3); katten.o.punten = keer() * Array.from({ length: katten.n + 1 }, (_, i) => 5 + Math.abs(((p + i * 3) % 10) - 5)).reduce((a, b) => a + b, 0) * MILJOEN; }
    if (danny.loopt) danny.o.punten = keer() * Math.round((3 + (17 * danny.over) / 20) * 10) * 100_000;
    if (premiere.loopt) premiere.o.punten = Math.min(20, 1 + Math.floor(20 - premiere.over)) * MILJOEN;
    k.na(0.01, kijk);
  };

  // ---------- De kraan: vijf doelen, en pas op de gevarenbalk ----------
  const bankTijd = k.licht({ bij: [], per: "bal", doe() {} }), omhoog = () => { bank.leeg(); bankTijd.uit(); g.raise(...KRAAN); };
  const bank = k.rij({ lampen: LETTER.map((_, i) => `letter-${i + 1}`), bij: KRAAN, raak: () => { if (bank.n === 1) bankTijd.aan(25); }, klaar: () => {
    omhoog();
    if (superkraan.loopt) { zwaai.aan(); return k.zeg("CRANE IS LIT", undefined, true); }
    if (fase.n || lah.loopt) return k.prijs("CRANE", MILJOEN);
    if (vast() >= 2) return k.prijs("CRANE IS FULL", 7 * MILJOEN, "win", true);
    haast.uit(); haast.aan(20); slot.aan(); k.zeg("CRANE IS READY", "SHOOT THE CRANE LANE", true); g.cue("letters");
  } });
  const zetBank = (n: number) => { bank.zet(n); bankTijd.aan(25); KRAAN.forEach((id, i) => (i < n ? g.drop(id) : g.raise(id))); };
  k.bij("gevaar", () => { if (bank.n) { omhoog(); k.zeg("DANGER BAR", "TARGETS RESET"); g.cue("lose"); } });
  k.lamp(LETTER.map((_, i) => `letter-${i + 1}`), (i) => (k.begin || toon.n ? ((toon.n > 1 ? 3 : wijzer()) === i ? 3 : 0) : bank.vak[i] ? 1 : fout.loopt && !fout.n ? 3 : 0));
  const haast = k.licht({ bij: [], per: "bal", doe() {} }), slot = k.licht({ bij: "kraan", blijft: true, doe() {} }), haastWaard = () => Math.max(10, Math.round(haast.over * 5)) * 100_000;
  const vast = () => g.locked.kraan ?? 0;

  // ---------- Badges: vier keer 5 miljoen ----------
  const badges = k.rij({ lampen: VIJF.map((_, i) => `vijf-${i + 1}`), blijft: true, per: "bal", klaar() {} }), los = k.telling("bal", -1);
  const badge = (id: string) => {
    const i = BADGE.indexOf(id);
    if ((fase.n === 2 || fase.n === 4) && !badges.vak[i]) {
      badges.raak(i); k.prijs("BADGE", 5 * MILJOEN);
      if (badges.vol) { badges.leeg(); fase.n++; k.na(1.2, () => k.zeg(fase.n === 3 ? "SHOOT THE CRANE" : "SHOOT THE RAMP", undefined, true)); }
      return true;
    }
    if (los.n !== i) return false;
    los.n = -1; k.prijs("BADGE", 5 * MILJOEN); return true;
  };
  k.lamp(VIJF.map((_, i) => `vijf-${i + 1}`), (i) => (los.n === i ? 3 : fase.n === 2 || fase.n === 4 ? (badges.vak[i] ? 1 : 2) : 0));

  // ---------- M-Ball en 6-Ball ----------
  /** 1: M-Ball. 2 en 4: badges halen. 3: kraan. 5: helling. 6: kraan binnen tien tellen. */
  const fase = k.telling("bal"), pot = k.telling("bal", 15 * MILJOEN), gepakt = k.telling("bal");
  const j1 = k.licht({ bij: "dak", per: "bal", blijft: true, doe() {} }), j2 = k.licht({ bij: "kraan", per: "bal", blijft: true, doe() {} });
  const tikken = k.telling("spel"), keren = k.telling("spel"), nodig = () => 8 + 4 * keren.n;
  const klaarM = k.licht({ bij: "m", blijft: true, doe() {} }), kans = k.licht({ bij: "m", per: "bal", doe: () => startM(true) });
  const mbal = k.multiball({ naam: "M-BALL", ballen: 3, redding: 10, begin: () => { fase.n = 1; gepakt.n = 0; badges.leeg(); j1.aan(); j2.uit(); klaarM.uit(); slot.uit(); haast.uit(); }, einde: () => {
    const niets = fase.n === 1 && !gepakt.n; fase.n = 0; j1.uit(); j2.uit();
    if (niets && mbal.o.ballen > 2) { kans.aan(10); k.zeg("M-BALL RESTART", "SHOOT M-BALL SCOOP", true); }
  } });
  const startM = (opnieuw = false) => { const n = vast(); if (!opnieuw) { keren.n++; tikken.n = 0; } mbal.o.naam = "M-BALL"; mbal.o.ballen = opnieuw ? 2 : 3 + n; mbal.start("kraan"); pot.n = opnieuw ? 10 * MILJOEN : (15 + 5 * n) * MILJOEN; };
  const zes = () => { fase.n = 2; mbal.o.naam = "6-BALL"; badges.leeg(); if (g.inPlay < 6) g.serve(6 - g.inPlay); k.na(1.4, () => k.zeg("6-BALL", "GET THE 4 BADGES", true, "ballen")); };
  k.bij(ALLES, () => { if (fase.n === 1) pot.n += 100_000; });

  // ---------- Links: de helling naar het dak ----------
  const combo = k.telling("bal"), turbo = k.licht({ bij: [], per: "bal", doe() {} }), frank = k.telling("spel", 3 * MILJOEN), opRij = (id: string) => { let n = 0; for (let i = k.geraakt.length - 1; i >= 0 && k.geraakt[i] === id; i--) n++; return n; };
  k.bij("dak", () => {
    k.punt(100_000);
    const n = opRij("dak");
    links.n = +(n % 2 === 0);
    if (links.n && ++combo.n % 5 === 0) { turbo.aan(); k.zeg("SUPER SPINNER"); }
    if (j1.is) { gepakt.n = 1; j1.uit(); j2.aan(10); k.prijs("JACKPOT", pot.n, "jackpot", true, "flits"); return k.na(1.2, () => { if (j2.is) k.zeg("DOUBLE JACKPOT", "SHOOT THE CRANE LANE"); }); }
    if (fase.n === 5) { fase.n = 6; j2.aan(10); return k.prijs("SUPER JACKPOT", 50 * MILJOEN * g.inPlay, "super", true, "flits"); }
    if (dakM.loopt || druk()) return;
    frank.n += 100_000;
    if (!klaarM.is && !dyn.is) { dyn.aan(); k.zeg("DYNAMITE IS LIT", "SHOOT CENTER SCOOP"); }
  });
  k.bij("geheim", () => { frank.n += 250_000; });

  // ---------- De baan naar de kraan ----------
  k.bij("kraan", () => {
    k.houd = 0.7;
    const kreeg = badge("kraan");
    if (fase.n === 1) {
      if (!j2.is) return;
      j2.uit(); k.prijs("DOUBLE JACKPOT", 2 * pot.n, "super", true, "flits"); return zes();
    }
    if (kreeg) return;
    if (fase.n === 3) { fase.n = 4; k.prijs("JACKPOT", 30 * MILJOEN, "jackpot", true, "flits"); return k.na(1.2, () => k.zeg("GET THE 4 BADGES")); }
    if (fase.n === 6) { fase.n = 2; j2.uit(); return k.prijs("SUPER DOUBLE", 100 * MILJOEN * g.inPlay, "super", true, "flits"); }
    if (haast.is) { k.prijs("CRANE HURRY-UP", haastWaard(), "win", true); haast.uit(); }
    if (druk() || vast() >= 2 || (!slot.is && opRij("kraan") < 5)) return;
    slot.uit(); k.houd = -1; k.zeg(`BALL ${vast() + 1} LOCKED`, "IN THE CRANE", true); g.cue("lock"); g.serve(1); g.protect(6);
  });

  // ---------- De twee vaste ballen ----------
  const twee = k.licht({ lamp: "dubbel", bij: [], per: "bal", doe() {} }), film = k.telling("bal"), gehad = new Set<string>(), terug = k.telling("bal");
  k.bij(["bal-l", "bal-r"], (id) => {
    if (id === "bal-l" && !terug.n && bezig()) { terug.n = 1; klokM.forEach((m) => { if (m.loopt) m.over = 20; }); if (ben.loopt) zoek.aan(20); k.zeg("MORE TIME"); }
    if (badge(id)) return;
    if (film.n === 1 && g.inPlay < 5) { g.serve(1); g.protect(5); return k.zeg("BALL ADDED", undefined, true); }
    if (film.n) { gehad.add(id); if (film.n === 2 && gehad.size === 2) af("film"); return k.prijs("MOVIE STAR", 5 * MILJOEN * keer()); }
    if (klaarM.is || druk()) return;
    tikken.n += k.geraakt.slice(-4).join() === "kraan,dak,dak,bal-r" ? 4 : twee.is ? 2 : 1;
    if (tikken.n >= nodig()) { klaarM.aan(); k.zeg("M-BALL IS LIT", "SHOOT CENTER SCOOP", true); g.cue("letters"); } else k.zeg("M-BALL", `${nodig() - tikken.n} MORE TO GO`);
  });

  // ---------- Dynamite Features ----------
  const wildcard = k.telling("bal"), keer = () => (wildcard.n ? 2 : 1), voltooid = new Set<string>(), af = (id: string) => { voltooid.add(id); };
  const knal = k.modus({ naam: "BLOW OUT", sec: 20, schoten: [], punten: 0, af: () => { if (knalTel.som >= 20 * MILJOEN) af("knal"); } }), knalTel = { n: 0, som: 0 };
  const katten = k.modus({ naam: "CAT MILLIONS", sec: 20, schoten: "kat", nodig: 3, punten: 5 * MILJOEN, klaar: () => af("katten") });
  const oog = k.modus({ naam: "RED EYE", sec: 20, schoten: OOG, nodig: 3, punten: 0, klaar: () => af("oog") });
  const fout = k.modus({ naam: "BIG MISTAKE", sec: 20, schoten: () => [KRAAN, OOG, ["m"]][fout.n] ?? [], nodig: 3, punten: 0, klaar: () => af("fout"), raak: (_, n) => { if (n < 3) k.na(1.2, () => k.zeg(n === 1 ? "NOW AN EYE TARGET" : "NOW THE CENTER SCOOP")); } });
  const danny = k.modus({ naam: "SAVE DANNY", sec: 20, schoten: "kraan", nodig: 1, punten: 0, klaar: () => af("danny") });
  const dakM = k.modus({ naam: "TO THE ROOF", sec: 20, schoten: "dak", nodig: 3, punten: 0, klaar: () => af("dak") });
  const filmM = k.modus({ naam: "THE MOVIES", sec: 20, schoten: [], punten: 0, af: () => { film.n = g.inPlay > 1 ? 2 : 0; gehad.clear(); } });
  const ben = k.modus({ naam: "FIND BENEDICT", sec: 20, schoten: [], punten: 0 }), hier = k.telling("bal"), GATEN = ["m", "kip", "scoop"];
  const zoek = k.licht({ bij: GATEN, per: "bal", blijft: true, doe: (id) => { if (GATEN[hier.n] !== id) return k.zeg("NOT IN HERE"); zoek.uit(); ben.stop(); af("ben"); k.prijs("FOUND HIM", 30 * MILJOEN * keer(), "win", true); } });
  const premiere = k.modus({ naam: "WORLD PREMIERE", sec: 20, schoten: "m", punten: MILJOEN });
  const klokM = [knal, katten, oog, fout, danny, dakM, filmM, ben], bezig = () => klokM.some((m) => m.loopt);
  const start = (m: typeof knal, punten = 0) => { terug.n = 0; m.o.punten = punten * keer(); m.o.erbij = m.o.punten; m.start(); };
  k.bij(ALLES, () => { if (!knal.loopt) return; const n = (250_000 + 50_000 * Math.floor(knalTel.n++ / 10)) * keer(); knalTel.som += n; k.punt(n); k.zeg("BLOW OUT", knalTel.som); });
  // Super Crane: twintig tellen vrij schieten op de kraan, daarna eerst weer de vijf doelen
  const zwaai = k.licht({ bij: "kraan", per: "bal", blijft: true, doe: () => {
    k.prijs("SUPER CRANE", 5 * MILJOEN * ++zwaaien.n, "jackpot", true);
    if (zwaaiTijd.is) return;
    af("super"); zwaai.uit(); k.na(1.2, () => k.zeg("CRANE TARGETS", "RELIGHT THE CRANE"));
  } }), zwaaien = k.telling("bal"), zwaaiTijd = k.licht({ bij: [], per: "bal", doe() {} });
  const superkraan = k.multiball({ naam: "SUPER CRANE", ballen: 6, redding: 12, begin: () => { zwaaien.n = 0; zwaaiTijd.aan(20); zwaai.aan(20); omhoog(); }, einde: () => { zwaai.uit(); zwaaiTijd.uit(); } });
  const extra = k.licht({ bij: "scoop", doe: () => { k.houd = 1.2; k.extraBal(); } });

  // Wat de bumpers kiezen, start in het middelste gat
  const kies = k.telling("spel"), gespeeld = k.rij({ lampen: [...FEATURES.map(([id]) => `op-${id}`), "woord-1", "woord-2", "woord-3"], blijft: true, klaar() {} });
  const verder = () => { for (let i = 0; i < 13; i++) { kies.n = (kies.n + 1) % 13; if (!gespeeld.vak[kies.n]) return; } };
  k.bij(["b1", "b2", "b3"], () => { if (!gespeeld.vol) verder(); });
  const doet: Record<string, () => void> = {
    knal: () => { Object.assign(knalTel, { n: 0, som: 6 * MILJOEN }); start(knal); k.punt(6 * MILJOEN); }, extra: () => { extra.aan(); k.zeg("EXTRA BALL IS LIT", "SHOOT RIGHT SCOOP", true); g.cue("mode"); },
    film: () => { film.n = 1; start(filmM); }, katten: () => start(katten, 5 * MILJOEN), oog: () => start(oog, 5 * MILJOEN), fout: () => start(fout, 5 * MILJOEN), danny: () => start(danny, 20 * MILJOEN), dak: () => start(dakM, 5 * MILJOEN),
    ben: () => { hier.n = Math.floor(g.rng() * 3); start(ben); zoek.aan(20); }, super: () => superkraan.start(),
  };
  const begint = () => {
    dyn.uit(); k.houd = 1.4;
    if (gespeeld.vol) { gespeeld.leeg(); voltooid.clear(); return start(premiere, MILJOEN); }
    const i = kies.n, w = i - 10;
    gespeeld.raak(i); verder();
    if (w < 0) return doet[KEUS[i]]();
    if ([10, 11, 12].every((x) => gespeeld.vak[x])) { lah.start(); return k.punt(10 * MILJOEN); }
    k.prijs(WOORDEN[w], 10 * MILJOEN, "letters", true);
  };
  const dyn = k.licht({ bij: "m", blijft: true, doe() {} });
  k.bij("m", () => { if (mbal.loopt || druk()) return; if (klaarM.is) { k.houd = 1.4; startM(); } else if (dyn.is) begint(); });
  k.bijBal(() => { k.bonusTel = 100; links.n = 0; omhoog(); film.n = 0; if (!klaarM.is) dyn.aan(); kijk(); });
  k.bijSpel(() => { voltooid.clear(); });

  // ---------- Last Action Hero: 25 tellen, en vijftig tikken geven er acht bij ----------
  const lahTijd = k.licht({ bij: [], per: "bal", doe() {} }), lahOp = k.telling("bal"), lahN = k.telling("bal"), lahPot = k.telling("bal", 10 * MILJOEN);
  const lah = k.multiball({ naam: "LAST ACTION HERO", ballen: 6, redding: 25, begin: () => { klokM.forEach((m) => m.stop()); zoek.uit(); lahOp.n = lahN.n = 0; lahPot.n = 10 * MILJOEN; lahTijd.aan(25); k.na(1.6, () => k.prijs("HERO BONUS", (20 + 5 * voltooid.size) * MILJOEN, "win", true)); }, einde: () => { lahTijd.uit(); g.protect(8); } });
  k.bij(ALLES, () => {
    if (!lah.loopt || !lahTijd.is) return;
    lahPot.n += 100_000;
    if (++lahN.n < 50) return;
    lahN.n = 0; lahTijd.aan(lahTijd.over + 8); g.protect(lahTijd.over); k.prijs("50 HITS", lahPot.n, "super", true, "flits");
  });

  // ---------- Binnenbanen, het rechter gat en de kleine dingen ----------
  const wild = k.licht({ lamp: "wild", bij: "scoop", per: "bal", doe: () => { wildcard.n = 1; for (const m of klokM) if (m.loopt) { m.o.punten *= 2; m.o.erbij = (m.o.erbij ?? 0) * 2; } k.zeg("WILD CARD", "MODE SCORES DOUBLE", true, "flits"); g.cue("super"); } });
  k.bij(["in-l", "in-r"], (id) => { twee.aan(2.5); if (!klaarM.is && !druk()) dyn.aan(2.5); if (id === "in-l" && !wildcard.n && bezig()) wild.aan(5); });
  k.bij("scoop", () => {
    if (badge("scoop") || extra.is || bezig() || druk()) return;
    const w = [10, 11, 12].find((i) => !gespeeld.vak[i]);
    if (w !== undefined) { kies.n = w; k.zeg("NEXT FEATURE", WOORDEN[w - 10]); }
  });
  const kip = k.telling("spel");
  k.bij("kip", () => {
    if (k.geraakt.slice(-3).join() === "dak,dak,kip") { k.prijs("COUSIN FRANK", frank.n, "win", true, "flits"); frank.n = 3 * MILJOEN; }
    const n = ++kip.n, prijs = n === 2 ? 5 : n === 5 ? 10 : n === 9 || (n > 9 && (n - 9) % 6 === 0) ? 15 : 0;
    if (prijs) k.prijs("CHICKEN", prijs * MILJOEN, "win", true); else if (!ben.loopt) k.zeg("CHICKEN SCOOP", `${(n < 2 ? 2 : n < 5 ? 5 : n < 9 ? 9 : 9 + 6 * Math.ceil((n - 8.5) / 6)) - n} MORE`);
  });
  const buit = k.telling("spel", 7.5 * MILJOEN), ripper = k.rij({ lampen: [1, 2, 3, 4, 5, 6].map((i) => `rip-${i}`), klaar: () => { k.prijs("THE RIPPER", buit.n, "win", true, "flits"); buit.n = 7.5 * MILJOEN; } });
  k.bij("ripper", () => { k.houd = 0.35; g.protect(4); buit.n += 500_000; if (!badge("ripper")) k.zeg("RIPPER", buit.n); ripper.volgende(); });
  const zien = k.rij({ lampen: OOG, bij: OOG, per: "bal", klaar: () => { boost.n = 2; los.n = Math.floor(g.rng() * 4); k.zeg("BONUS BOOST", "ONE BADGE IS LIT", true); g.cue("letters"); } });
  k.lamp(OOG, (i) => (oog.loopt || (fout.loopt && fout.n === 1) ? 3 : zien.vak[i] ? 1 : 0));
  k.bij("spinner", () => { if (turbo.is) { k.punt(950_000); turbo.over = Math.min(turbo.over, 2.5); } });
  const top = k.rij({ lampen: TOP.map((t) => `${t}-lamp`), bij: TOP, per: "bal", klaar: () => { if (k.bonusTel >= k.maxBonus) return k.prijs("TOP LANES", 10 * MILJOEN, "win", true); k.bonusTel = Math.min(k.maxBonus, k.bonusTel * 2); k.zeg("BONUS DOUBLED", k.bonusTel * k.bonusPer); g.cue("bank"); } });

  // ---------- Lampjes ----------
  const speelt: Record<string, () => boolean> = { knal: () => knal.loopt, extra: () => extra.is, film: () => film.n > 0, katten: () => katten.loopt, oog: () => oog.loopt, fout: () => fout.loopt, danny: () => danny.loopt, dak: () => dakM.loopt, ben: () => ben.loopt, super: () => superkraan.loopt };
  k.lamp([...FEATURES.map(([id]) => `op-${id}`), "woord-1", "woord-2", "woord-3"], (i) => (speelt[KEUS[i]]?.() || (i > 9 && lah.loopt) ? 3 : gespeeld.vak[i] ? 1 : kies.n === i ? 2 : 0));
  k.lamp("jackpot", () => (j1.is || fase.n === 5 ? 3 : 0)); k.lamp("naar-dak", () => (dakM.loopt ? 3 : j1.is ? 2 : 1)); k.lamp("kat-lamp", () => (katten.loopt ? 3 : 0)); k.lamp("danny-lamp", () => (danny.loopt ? 3 : 0));
  k.lamp("kraan-klaar", () => (haast.is || slot.is || j2.is || zwaai.is || fase.n === 3 ? 3 : 0)); k.lamp("m-lamp", () => (klaarM.is || kans.is ? 3 : 0)); k.lamp("m-groen", () => (klaarM.is || kans.is ? 2 : 0)); k.lamp("m-geel", () => (!klaarM.is && !druk() && dyn.is ? 2 : 0));
  k.lamp("spin-lamp", () => (turbo.is ? 3 : 0)); k.lamp("kip-lamp", () => (ben.loopt || opRij("dak") >= 2 ? 3 : 1)); k.lamp("ripper-lamp", () => (ripper.n === 5 ? 3 : 1)); k.lamp("meer", () => (bezig() && !terug.n ? 2 : 0));
  k.lamp("ticket", () => (lah.loopt || premiere.loopt ? 3 : gespeeld.vol ? 2 : 0)); k.lamp(["slot-1", "slot-2"], (i) => (vast() > i ? 1 : slot.is && vast() === i ? 3 : 0)); k.lamp(["special-l", "special-r"], () => 0); k.lamp("raket", () => 1);

  k.wil(() => {
    if (fase.n === 2 || fase.n === 4) return BADGE.filter((_, i) => !badges.vak[i]);
    if (fase.n) return [fase.n === 5 || j1.is ? "dak" : "kraan"];
    if (kans.is || (!druk() && klaarM.is)) return ["m"];
    if (twee.is && !druk()) return ["bal-r", "bal-l"];
    if (!druk() && dyn.is) return ["m"];
    if (film.n) return ["bal-r", "bal-l"];
    if (lah.loopt) return ["spinner", "bal-r"];
    if (superkraan.loopt && !zwaai.is) return KRAAN.filter((_, i) => !bank.vak[i]);
    if (fout.loopt && !fout.n) return KRAAN;
    if (extra.is) return ["scoop"];
    if (slot.is) return ["kraan"];
    return ["bal-r", "bal-l", "dak", ...(bank.n ? KRAAN.filter((_, i) => !bank.vak[i]) : []), "kraan", "ripper"];
  });
  k.regel(() => (kans.is ? `RESTART ${Math.ceil(kans.over)}` : film.n === 2 ? "MOVIES: 5 MILLION" : haast.is ? `HURRY-UP ${haastWaard() / MILJOEN} MIL` : klaarM.is ? "M-BALL IS LIT" : !druk() && dyn.is ? `NEXT: ${gespeeld.vol ? "PREMIERE" : (WOORDEN[kies.n - 10] ?? FEATURES[kies.n][3])}` : null));
  return { toon, bank, zetBank, omhoog, haast, slot, tikken, keren, klaarM, startM, mbal, fase, badges, pot, j1, j2, zes, dyn, kies, gespeeld, voltooid, start, begint, knal, knalTel, katten, oog, fout, danny, dakM, film, filmM, ben, hier, zoek, premiere, superkraan, zwaai, extra, lah, lahTijd, lahN, lahPot, wild, twee, kip, buit, ripper, zien, turbo, frank, links, los, top, kans };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "actionhero", indeling: { ...indeling(stukken, lampen, mik), plunger: { x: 566, y: 1024, left: 548, min: 1235, max: 1660 } }, mik,
  punten: { bumper: 100_000, sling: 20_000, doel: 100_000, baan: 50_000, helling: 0, gat: 100_000, spinner: 50_000, onder: 50_000 },
  namen: {
    dak: ["DE HELLING", "THE RAMP"], kraan: ["KRAANBAAN", "CRANE LANE"], m: ["MIDDELSTE GAT", "CENTER SCOOP"], kip: ["KIPPENGAT", "CHICKEN SCOOP"], ripper: ["DE RIPPER", "THE RIPPER"], scoop: ["RECHTER GAT", "RIGHT SCOOP"], spinner: ["DE SPINNER", "THE SPINNER"], kat: ["DE KAT", "THE CAT"],
    "bal-l": ["VASTE BAL L", "CAPTIVE BALL"], "bal-r": ["VASTE BAL R", "CAPTIVE BALL"], ...Object.fromEntries(KRAAN.map((id) => [id, ["KRAANDOEL", "CRANE TARGET"] as const])), ...Object.fromEntries(OOG.map((id) => [id, ["OOGDOEL", "EYE TARGET"] as const])),
  },
  spel, uitleg,
});
