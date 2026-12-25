// Star Trek (Data East, 1991): verzamel acht kristallen, straal een bal omhoog onder de linkerhelling en haal steeds grotere jackpots.
import type { Ball, Lamp } from "../../types";
import type { Kit } from "../kit";
import { bak, bovenbanen, bumpers, doel, doelen, gat, helling, indeling, kom, lamp, muur, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const GEEL = "#ffd23e", ROOD = "#ff4038", GROEN = "#52e88a", WIT = "#f2f8ff", IJS = "#8fe6ff", BLAUW = "#4aa0ff", DONKER = "#10204f";
const MILJOEN = 1_000_000;

const MIDX = 290, STAM = 300;
/** Beide hellingen komen achterin samen en gaan in het midden omlaag. Hier komt de rechter erbij, en hier splitst het. */
const SAMEN = [[STAM, 130, 62], [STAM, 154, 61], [STAM, 178, 60], [STAM, 200, 59]] as const, SPLITS = [STAM, 288, 55] as const;
export const STER = ["ster-1", "ster-2", "ster-3", "ster-4"], TREK = ["trek-1", "trek-2", "trek-3", "trek-4"], TOP = ["top-1", "top-2", "top-3"];

/** Het klepje bovenin blijft dicht: er is hier geen baan die van links komt. */
const altijdDicht = (s: Stuk): Stuk => ({ ...s, walls: s.walls?.map((w) => (w.id === "klep" ? { ...w, id: "klepje" } : w)) });

const stukken: Stuk[] = [
  bak({ kickback: true }),
  altijdDicht(bovenbanen(TOP, { x: 214, y: 118, stap: 56 })),
  // Links: de helling die omhoog kan, met de transporter eronder. Hij loopt door tot in de rechter binnenbaan.
  helling("links", 108, 311, { hoek: -0.1, half: 26, lang: 134, top: 58, draad: 1, made: 0.9, via: [[122, 140, 63], [158, 98, 65], [206, 76, 65], [252, 76, 64], [286, 96, 63], ...SAMEN, [STAM, 240, 57]], naar: [SPLITS, [326, 326, 53], [366, 366, 51], [414, 402, 49], [466, 436, 47], [508, 470, 44], [528, 520, 41], [527, 590, 37], [524, 656, 33], [510, 716, 28], [488, 770, 22], [485, 800, 18]] }),
  { ...gat("transporter", 104, 262, { uit: [10, 380], spreiding: 0.05, r: 17 }), schoten: { transporter: { x: 106, y: 290, z: 6, r: 50, hoek: -0.32 } } },
  muur([138, 254], [134, 170], [156, 136], [186, 118], [214, 118]), muur([76, 320], [22, 350]),
  // Rechts: de andere helling, met de vlammenbaan ernaast
  helling("rechts", 443, 326, { hoek: 0.3, half: 26, lang: 136, top: 58, draad: 1, made: 0.7, via: [[484, 150, 63], [444, 100, 65], [394, 76, 65], [348, 76, 64], [314, 96, 63]], naar: SAMEN.map(([x, y, z]) => [x, y, z - 2.5] as const) }),
  { ramps: [{ id: "tak", inLayer: 1, half: 25, made: 0.1, outMax: 260, path: [SPLITS, [274, 326, 53], [234, 366, 51], [186, 402, 49], [130, 438, 47], [82, 472, 44], [52, 520, 41], [46, 590, 37], [47, 656, 33], [60, 716, 28], [80, 770, 22], [83, 800, 18]] }] },
  muur([474, 334], [500, 250], [520, 188], [512, 154], [488, 122], [446, 94], [384, 115]), muur([516, 194], [462, 217]),
  { sensors: [{ id: "baan-r", ax: 494, ay: 266, bx: 546, by: 266, dir: [0, -1] }], schoten: { "baan-r": { x: 516, y: 346, z: 8, hoek: 0.38 } } },
  bumpers([243, 274], [372, 294], [290, 374]),
  // Midden: het schommelende doel met de schacht erachter onder de piramide, en een vast doel aan elke kant
  muur([242, 486], [242, 446], [258, 430], [290, 416], [322, 430], [338, 446], [338, 486]),
  doel("schommel", MIDX, 492, { breed: 30 }), gat("schacht", MIDX, 444, { r: 18, naar: [80, 422], uit: [150, 260] }),
  doel("doel-l", 224, 495, { hoek: -0.3, breed: 28 }), muur([242, 446], [216, 469]), doel("doel-r", 356, 495, { hoek: 0.3, breed: 28 }), muur([338, 446], [364, 469]),
  // Links en rechts: een kom met daaronder vier valdoelen
  kom("kristal", 80, 422, { hoek: -0.5, breed: 50, r: 18, uit: [150, 260] }), muur([22, 356], [62, 389]), muur([66, 446], [22, 430]),
  doelen([...STER].reverse(), [84, 684], [84, 548], { drop: true }), muur([22, 514], [82, 543]), muur([22, 712], [80, 690]),
  kom("scanner", 498, 496, { hoek: 0.52, breed: 52, r: 18, uit: [-150, 260] }), muur([546, 432], [517, 463]), muur([513, 520], [546, 508]),
  doelen(TREK, [495, 552], [495, 684], { drop: true }), muur([546, 514], [498, 547]), muur([546, 712], [499, 690]),
];
const KRISTAL = ["kr-1", "kr-2", "kr-3", "kr-5", "kr-6", "kr-7", "kr-8", "kr-9"], X = [2, 4, 6, 8, 10];
/** De kristallen: rode ruiten op een groene knal. */
export const RUIT: Record<number, readonly [number, number, number]> = { 1: [140, 374, 13], 2: [466, 374, 13], 3: [225, 554, 13], 4: [MIDX, 566, 17], 5: [356, 554, 13], 6: [83, 790, 12], 7: [138, 612, 14], 8: [442, 612, 14], 9: [485, 790, 12] };
export const POOT = [[272, 740], [261, 712.5], [250, 685], [239, 657.5], [228, 630]] as const;

const lampen: Lamp[] = [
  ...Object.entries(RUIT).map(([nr, [x, y, size]]) => lamp(`kr-${nr}`, x, y, { shape: "ruit", size, label: nr, color: ROOD, ink: "#fff" })),
  lamp("pijl-links", 98, 348, { shape: "pijl", size: 11, angle: -0.2, color: GROEN }), lamp("rood-l", 123, 344, { size: 9.5, label: "1M", color: ROOD, ink: "#fff", fontSize: 9 }),
  lamp("pijl-rechts", 422, 352, { shape: "pijl", size: 11, angle: 0.24, color: GROEN }), lamp("rood-r", 447, 350, { size: 9.5, label: "1M", color: ROOD, ink: "#fff", fontSize: 9 }),
  lamp("open", 251, 592, { shape: "balk", size: 17, label: "OPEN", color: GEEL, ink: "#000000", fontSize: 10 }), lamp("jackpot", 329, 592, { shape: "balk", size: 17, label: "JACKPOT", color: GEEL, ink: "#000000", fontSize: 8.5 }),
  lamp("pijl-schommel", MIDX, 528, { shape: "pijl", size: 12, color: GEEL }), lamp("pijl-kristal", 116, 484, { shape: "pijl", size: 12, angle: -0.5, color: GEEL }), lamp("pijl-scanner", 466, 542, { shape: "pijl", size: 12, angle: 0.52, color: ROOD }),
  lamp("pijl-baan-r", 526, 320, { shape: "driehoek", size: 14, angle: 0.1, color: ROOD }),
  ..."STAR".split("").map((l, i) => lamp(STER[i].replace("ster", "s"), 108, 565 + i * 34, { size: 10.5, label: l, color: GEEL, ink: "#000000" })),
  ..."TREK".split("").map((l, i) => lamp(TREK[i].replace("trek", "t"), 471, 569 + i * 33, { size: 10.5, label: l, color: GEEL, ink: "#000000" })),
  lamp("ijs-l", 170, 664, { size: 25, label: "EXTRA", color: BLAUW, ink: DONKER, fontSize: 15 }), lamp("ijs-r", 410, 664, { size: 25, label: "10M", color: BLAUW, fontSize: 19, ink: DONKER }),
  ...POOT.flatMap(([x, y], i) => [lamp(`fl-${i + 1}`, x, y, { size: 9.5, color: i === 4 ? GROEN : ROOD }), lamp(`fr-${i + 1}`, 2 * MIDX - x, y, { size: 9.5, color: i === 4 ? GROEN : ROOD })]),
  lamp("miljoenen", MIDX, 636, { size: 21, label: "MILLIONS", color: GEEL, ink: DONKER, fontSize: 10 }), lamp("schip", MIDX, 822, { size: 14, color: IJS }),
  ...X.map((x, i) => lamp(`x-${x}`, 206 + i * 42, [916, 930, 935, 930, 916][i], { shape: "balk", size: 17, label: `${x}X`, color: GROEN, ink: "#000000", fontSize: 12, angle: [0.32, 0.14, 0, -0.14, -0.32][i] })),
  ...TOP.map((id, i) => lamp(`${id}-lamp`, 242 + i * 56, 98, { size: 10, color: GROEN })),
  lamp("kick", 41, 822, { shape: "driehoek", size: 13, color: ROOD }), lamp("schild-l", 41, 778, { size: 11, color: GEEL }), lamp("schild-r", 527, 778, { size: 11, color: GEEL }),
  lamp("opnieuw", 284, 986, { size: 15, color: ROOD }),
];

const ALLES = ["links", "rechts", "baan-r", "transporter", "schommel", "schacht", "doel-l", "doel-r", "kristal", "scanner", ...STER, ...TREK, ...TOP, "b1", "b2", "b3", "in-l", "in-r"];

export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = 5_000; k.maxBonus = 100;
  k.bij(ALLES, () => k.bonus());

  // ---------- Loopt steeds mee: de wissel, de linkerhelling en het afschieten ----------
  const kant = new WeakMap<Ball, number>(), wissel = k.telling("spel"), op = { is: false, was: false };
  /** Waar op een baan een plek ligt, gemeten langs de baan. */
  const langs = (nr: number, [x, y]: readonly number[]) => { const t = g.tracks[nr]; let best = 0, d = 1e9; for (let i = t.n >> 2; i <= t.n; i++) { const q = Math.hypot(t.x[i] - x, t.y[i] - y); if (q < d) { d = q; best = i * t.ds; } } return best; };
  let wacht = false, samen = 0, splits = 0;
  const kijk = () => {
    // De rechterhelling loopt achterin de linker in. Daarna stuurt de wissel de bal om en om naar links en naar rechts.
    if (!samen) { samen = langs(0, SAMEN[3]); splits = langs(0, SPLITS); }
    for (const b of g.balls) {
      if (b.ramp < 0) { kant.delete(b); continue; }
      const eind = g.tracks[1].length;
      if (b.ramp === 1 && b.s > eind - 45) { b.ramp = 0; b.s += samen - eind; b.made = true; }
      if (b.ramp === 0 && kant.get(b) === 0 && b.s >= splits && b.s < splits + 30) { b.ramp = 2; b.s -= splits; b.made = false; }
    }
    if (millions.over > 0 && !g.balls.some((b) => b.ramp >= 0) && (millions.over -= 0.01) <= 0) millions.uit();
    // Omhoog: de ingang van de helling pakt de bal niet, zodat hij eronderdoor rolt
    op.is = straal.is || g.balls.some((b) => b.ramp < 0 && Math.abs(b.x - 104) < 34 && b.y > 200 && b.y < 298);
    const t = g.tracks[0], laag = op.is ? 9 : 0;
    if ((t.spec.inLayer ?? 0) !== laag) g.tracks[0] = { ...t, spec: { ...t.spec, inLayer: laag } };
    if (op.was && !straal.is) teLaat();
    op.was = straal.is;
    if (wacht && !g.waiting && k.begin) schiet();
    wacht = g.waiting;
    k.na(0.01, kijk);
  };
  k.bijBal(() => { k.bonusTel = 0; wacht = op.was = false; millions.uit(); kijk(); });

  // ---------- Afschieten: het lampje moet in het midden staan ----------
  const toon = k.telling("bal"), zoekt = () => toon.n > 0 || (k.begin && g.waiting), loop = () => [0, 1, 2, 3, 4, 3, 2, 1][Math.floor(g.time / 0.2) % 8];
  function schiet() {
    const ver = Math.abs(loop() - 2);
    if (!ver) k.prijs("DIRECT HIT", MILJOEN * g.ballNr, "skill", true, "flits"); else k.prijs(ver === 1 ? "GLANCING HIT" : "MISSED", (ver === 1 ? 250_000 : 100_000) * g.ballNr);
  }
  k.lamp(X.map((x) => `x-${x}`), (i) => (zoekt() ? (loop() === i ? 1 : 0) : +(k.bonusKeer >= X[i])));

  // ---------- Baantjes bovenin: bonus maal 2, 4, 6, 8, 10 ----------
  const hoger = () => { if (k.bonusKeer >= 10) return k.prijs("MAX MULTIPLIER", MILJOEN); k.bonusKeer = k.bonusKeer < 2 ? 2 : k.bonusKeer + 2; k.zeg(`BONUS ${k.bonusKeer}X`); g.cue("bank"); };
  const boven = k.rij({ lampen: TOP.map((t) => `${t}-lamp`), bij: TOP, schuif: true, per: "bal", klaar: hoger });

  // ---------- De acht kristallen ----------
  const gehad = k.telling("spel");
  const kristallen = k.rij({
    lampen: KRISTAL, blijft: true, als: () => !multi.loopt,
    raak: () => { const n = 8 - kristallen.n; if (n) k.zeg("DILITHIUM CRYSTAL", `${n} TO GO`); },
    klaar: () => { kern.aan(); g.cue("letters"); k.zeg("PRIMARY CRYSTAL", "HIT THE CENTER TARGET", true); },
  });
  k.lamp(KRISTAL, (i) => (kristallen.vak[i] ? 1 : multi.loopt ? 0 : 2));
  k.lamp("kr-4", () => (multi.loopt ? (kern.is ? 3 : 0) : kern.is ? 3 : straal.is ? 1 : 0));
  (["links", "rechts", "doel-l", "doel-r", "in-l"] as const).forEach((id, i) => k.bij(id, () => kristallen.raak(i)));
  // De linker kom geeft er een cadeau: altijd voor de eerste multiball, daarna even na de rechter binnenbaan, daarna niet meer
  const flits = k.licht({ bij: [], doe() {} }), gul = () => !multi.loopt && !kristallen.vol && (!gehad.n || (gehad.n === 1 && flits.is));
  k.bij("in-r", () => { kristallen.raak(7); if (gehad.n === 1) flits.aan(5); });
  k.bij("kristal", () => { if (gul()) { k.houd = 1.2; kristallen.raak([5, 6, 2, 3, 4, 7, 0, 1].find((i) => !kristallen.vak[i])!); } });
  k.lamp("pijl-kristal", () => (gul() ? 2 : 0));

  // ---------- S-T-A-R en T-R-E-K ----------
  const bank = (ids: string[], voor: string, nr: number, ijs: () => { is: boolean; uit(): void }, prijs: () => void) => k.rij({
    lampen: [1, 2, 3, 4].map((i) => `${voor}-${i}`), bij: ids, raak: () => {},
    klaar: () => { g.raise(...ids); kristallen.raak(nr); if (ijs().is) { ijs().uit(); prijs(); } else if (kristallen.vak[nr] && !kristallen.vol) g.cue("letters"); },
  });
  const ijsL = k.licht({ lamp: "ijs-l", bij: [], per: "bal", doe() {} }), ijsR = k.licht({ lamp: "ijs-r", bij: [], per: "bal", doe() {} });
  const ster = bank(STER, "s", 5, () => ijsL, () => k.extraBal()), trek = bank(TREK, "t", 6, () => ijsR, () => k.prijs("ICE PLANET", 10 * MILJOEN, "win", true));
  /** Voor de voorbeelden: de eerste n doelen liggen om. */
  const zetBank = (welke: "ster" | "trek", n: number) => { const [r, ids] = welke === "ster" ? [ster, STER] as const : [trek, TREK] as const; r.zet(n); ids.forEach((id, i) => (i < n ? g.drop(id) : g.raise(id))); };

  // ---------- De transporter onder de linkerhelling ----------
  const jackpots = k.telling("bal"), rampEerst = k.telling("bal"), prijzen = [5, 10, 15, 20, 25, 50];
  const waard = () => (prijzen[jackpots.n] ?? 100) * MILJOEN;
  const kern = k.licht({ bij: "schommel", doe: () => { straal.aan(multi.loopt ? 15 : 30); g.cue("mode"); k.zeg("RAMP IS UP", "SHOOT UNDER IT", true); } });
  k.lamp("open", () => (kern.is ? 3 : 0)); k.lamp("jackpot", () => (multi.loopt ? (straal.is ? 3 : kern.is ? 1 : 0) : 0)); k.lamp("pijl-schommel", () => (kern.is ? 3 : 0));
  k.lamp("schip", () => (multi.loopt ? 2 : straal.is ? 3 : kristallen.vol ? 1 : 0));
  function teLaat() {
    if (!multi.loopt) return kern.aan();
    // Voor de zesde jackpot en verder moet je eerst weer een helling halen
    if (jackpots.n < 5) kern.aan(); else rampEerst.n = 1;
  }
  const straal = k.licht({ bij: "transporter", per: "bal", doe: () => {
    op.was = false; k.houd = 1.6;
    if (!multi.loopt) return multi.start();
    const n = ++jackpots.n; jackpots.n--;
    k.prijs(n < 6 ? "JACKPOT" : n === 6 ? "SUPER JACKPOT" : "SUPER DUPER JACKPOT", waard(), n < 6 ? "jackpot" : "super", true, "flits");
    jackpots.n = n; rampEerst.n = 1;
  } });
  k.alleenAls("transporter", () => op.is);
  k.bijBal(() => { if (kristallen.vol && !multi.loopt) kern.aan(); });
  const multi = k.multiball({
    ballen: 3, redding: 12,
    begin: () => { gehad.n++; jackpots.n = rampEerst.n = 0; kristallen.leeg(); kern.uit(); kern.aan(); },
    einde: () => { kern.uit(); straal.uit(); op.was = false; rampEerst.n = 0; },
  });

  // ---------- Hellingen: Ramp Millions, en de lichten naar Unlimited Millions ----------
  const millions = { groen: "", rood: false, over: 0, uit() { this.groen = ""; this.rood = false; this.over = 0; } };
  k.bij(["links", "rechts"], (id) => {
    const nr = id === "links" ? 0 : 1, b = g.balls.find((x) => x.ramp === nr && x.made && !kant.has(x));
    if (b) { wissel.n = 1 - wissel.n; kant.set(b, wissel.n); }
    k.punt(100_000);
    if (multi.loopt) { k.prijs("RAMP", 500_000); if (rampEerst.n) { rampEerst.n = 0; kern.aan(); } }
    if (millions.rood) k.prijs("RAMP MILLIONS", MILJOEN);
    else if (millions.groen && millions.groen !== id) { millions.rood = true; k.zeg("RAMP MILLIONS", "1 MILLION PER RAMP", true); g.cue("mode"); }
    else millions.groen = id;
    millions.over = 5;
    (nr ? fasR : fasL).volgende(); start();
  });
  k.lamp("pijl-links", () => (millions.rood || !millions.groen ? 0 : millions.groen === "links" ? 1 : 3)); k.lamp("pijl-rechts", () => (millions.rood || !millions.groen ? 0 : millions.groen === "rechts" ? 1 : 3));
  k.lamp(["rood-l", "rood-r"], () => (millions.rood ? 2 : 0));
  const vijf = [1, 2, 3, 4, 5], fas = (z: string) => k.rij({ lampen: vijf.map((i) => `${z}-${i}`), blijft: true, als: () => !veel.loopt, klaar() {} });
  const veel = k.modus({ naam: "UNLIMITED MILLIONS", sec: 20, schoten: "schommel", punten: 3 * MILJOEN, erbij: MILJOEN });
  const fasL = fas("fl"), fasR = fas("fr"), start = () => { if (fasL.vol && fasR.vol) { fasL.leeg(); fasR.leeg(); veel.start(); } };
  k.bij("schacht", () => { k.houd = 1.5; if (veel.loopt) return k.prijs("MILLION", MILJOEN); (fasL.n <= fasR.n ? fasL : fasR).volgende(); start(); });
  k.lamp("miljoenen", () => (veel.loopt ? 3 : 0));

  // ---------- De scanner: altijd een verrassing ----------
  const extra = k.licht({ bij: "rechts", per: "bal", doe: () => k.extraBal() }), pops = k.telling("bal");
  const beestjes = k.modus({ naam: "TRIBBLE TROUBLE", sec: 20, schoten: ALLES.filter((x) => x !== "scanner"), punten: 200_000 });
  k.bij(["b1", "b2", "b3"], () => { if (pops.n) k.punt(100_000); });
  const verrassing: Record<string, () => void> = {
    x: hoger, tien: () => { k.bonusKeer = 10; k.zeg("BONUS 10X", undefined, true); g.cue("gift"); }, vol: () => { k.bonusTel = k.maxBonus; k.zeg("MAXIMUM BONUS", undefined, true); g.cue("gift"); },
    extra: () => { extra.aan(); k.zeg("EXTRA BALL IS LIT", "SHOOT THE RIGHT RAMP", true); g.cue("gift"); },
    links: () => { ijsL.aan(15); k.zeg("LEFT ICE PLANET", "FINISH S-T-A-R", true); g.cue("mode"); }, rechts: () => { ijsR.aan(15); k.zeg("RIGHT ICE PLANET", "FINISH T-R-E-K", true); g.cue("mode"); },
    beestjes: () => { beestjes.start(); k.punt(100_000); }, pops: () => { pops.n = 1; k.zeg("SUPER BUMPERS", undefined, true); g.cue("gift"); },
  };
  const scan = (wat?: string) => {
    const lijst = ["x", "x", ...(k.bonusKeer < 10 ? ["tien"] : []), ...(k.bonusTel < k.maxBonus ? ["vol"] : []), ...(extra.is ? [] : ["extra"]), ...(ijsL.is ? [] : ["links"]), ...(ijsR.is ? [] : ["rechts"]), ...(beestjes.loopt || veel.loopt ? [] : ["beestjes"]), ...(pops.n ? [] : ["pops"])];
    verrassing[wat ?? k.kies(lijst)]();
  };
  k.bij("scanner", () => { k.houd = 1.6; scan(gekozen.wat); gekozen.wat = undefined; });
  /** Voor de voorbeelden: wat de scanner straks geeft. */
  const gekozen: { wat?: string } = {};
  k.lamp("pijl-scanner", () => 1);

  // ---------- Buitenbanen ----------
  const kick = k.kickback("kick", false);
  k.bijBal(() => kick.aan());
  k.bij("baan-r", () => { if (!kick.is) { kick.aan(); k.zeg("LASER KICK IS LIT"); g.cue("bank"); } });
  k.lamp("pijl-baan-r", () => (kick.is ? 0 : 2));
  k.bij(["uit-l", "uit-r"], () => k.prijs("BIG VALUE", k.kies([5, 6, 7, 8, 9, 10]) * 50_000));
  k.lamp(["schild-l", "schild-r"], () => (g.saveLeft > 0 ? 2 : 0));

  k.wil(() => {
    if (straal.is) return ["transporter"];
    if (kern.is) return ["schommel"];
    if (multi.loopt) return ["links", "rechts"];
    if (ijsL.is) return STER.filter((_, i) => !ster.vak[i]);
    if (ijsR.is) return TREK.filter((_, i) => !trek.vak[i]);
    if (millions.groen || millions.rood) return [millions.groen === "links" ? "rechts" : "links", "rechts"];
    const mis = (["links", "rechts", "doel-l", "doel-r"] as const).filter((_, i) => !kristallen.vak[i]);
    if (gul()) return ["kristal", ...mis];
    return [...mis, ...(kristallen.vak[5] ? [] : STER.filter((_, i) => !ster.vak[i])), ...(kristallen.vak[6] ? [] : TREK.filter((_, i) => !trek.vak[i])), "scanner"];
  });
  k.regel(() => (straal.is ? `SHOOT UNDER THE RAMP ${Math.ceil(straal.over)}`.slice(-21) : ijsL.is ? `LEFT ICE PLANET ${Math.ceil(ijsL.over)}` : ijsR.is ? `RIGHT ICE PLANET ${Math.ceil(ijsR.over)}` : kern.is ? "PRIMARY CRYSTAL IS LIT" .slice(0, 21) : null));
  return { toon, kristallen, kern, straal, multi, jackpots, rampEerst, gehad, millions, fasL, fasR, veel, extra, ijsL, ijsR, zetBank, gekozen, beestjes, kick, boven, wissel, op };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "startrek", indeling: indeling(stukken, lampen, mik), mik,
  punten: { bumper: 10_000, sling: 5_000, doel: 50_000, baan: 50_000, helling: 0, gat: 50_000, spinner: 1_000, onder: 30_000 },
  namen: {
    links: ["LINKS OMHOOG", "LEFT RAMP"], rechts: ["RECHTS OMHOOG", "RIGHT RAMP"], transporter: ["TRANSPORTER", "TRANSPORTER"], schommel: ["MIDDENDOEL", "CENTER TARGET"], schacht: ["MIDDENGAT", "CENTER HOLE"],
    "doel-l": ["KRISTAL 3", "CRYSTAL 3"], "doel-r": ["KRISTAL 5", "CRYSTAL 5"], kristal: ["LINKER GAT", "LEFT SCOOP"], scanner: ["SCANNER", "SCANNER"], "baan-r": ["RECHTER BAAN", "RIGHT ORBIT"],
    ...Object.fromEntries([...STER, ...TREK].map((id) => [id, [id.startsWith("s") ? "S-T-A-R" : "T-R-E-K", id.startsWith("s") ? "S-T-A-R" : "T-R-E-K"] as const])),
  },
  spel, uitleg,
  vrij: { transporter: (s) => s.straal.aan(99) },
});
