// Diner (Williams, 1990): bedien vijf klanten, roer in de koffie en haal Dine-Time voor de klok verder draait.
import { arc, seg } from "../../build";
import type { Lamp } from "../../types";
import type { Kit } from "../kit";
import { bak, bumpers, doel, doelen, gat, helling, indeling, lamp, muur, rij, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const ROOD = "#ff3b3b", GEEL = "#ffd23a", TURKOOIS = "#35d6d0", WIT = "#fff6e6", ROZE = "#ff6fae", ORANJE = "#ff9a2e", GROEN = "#5fe07a";
export const LINKS = ["links-1", "links-2", "links-3"], MIDDEN = ["midden-1", "midden-2", "midden-3"], EAT = ["eat-1", "eat-2", "eat-3"];
export const KLANT = ["HAJI", "BABS", "BORIS", "PEPE", "BUCK"];
/** Wat elke klant bestelt: [links, midden]. Links ijsthee, wortelbier en friet; in het midden hotdog, hamburger en chili. */
const WENS = [[1, 0], [0, 0], [2, 1], [1, 2], [2, 2]] as const;

/** Het midden van de klok: twaalf uren in een boog onder de toonbank. */
export const KLOK = [284, 964] as const;
/** De kop waar de bal in rondtolt. */
export const KOP = [286, 92] as const;
/** Hoogte zo dat de bal vanaf hier vanzelf doorrolt: `p` loopt langs de draad steeds iets af. */
const rolt = (x: number, y: number, p: number) => [x, y, (p + y) / 4.2] as const;
/** De bal komt bovenin binnen en draait linksom, steeds iets verder naar binnen. Graden: 0 is rechts, 90 is onder. */
const tol = (van: number, tot: number, n: number, r0: number, r1: number, p0: number, p1: number) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = ((van + (tot - van) * t) * Math.PI) / 180, r = r0 + (r1 - r0) * t; return rolt(KOP[0] + r * Math.cos(a), KOP[1] + r * Math.sin(a), p0 + (p1 - p0) * t); });

const stukken: Stuk[] = [
  bak(),
  // Bovenin: het bakje waar de afgeschoten bal in valt, en E-A-T onder de kop
  { walls: [...muur([146, 66], [192, 118], [204, 140]).walls!, ...[0, 1, 2, 3].map((i) => seg(205 + i * 54, 140, 205 + i * 54, 182, "rubber"))], sensors: EAT.map((id, i) => ({ id, ax: 207 + i * 54, ay: 162, bx: 257 + i * 54, by: 162, dir: [0, 1] as const })), schoten: Object.fromEntries(EAT.map((id, i) => [id, { x: 232 + i * 54, y: 160, z: 6, r: 30, hoek: 0 }])) },
  gat("boven", 182, 84, { uit: [230, -150], spreiding: 0.35, r: 17 }),
  // Drie bumpers met de grill links
  muur([205, 182], [190, 236], [172, 330], [164, 372]), bumpers([240, 280, 28], [366, 274, 28], [312, 372, 28]),
  doel("grill", 188, 392, { hoek: -0.2, breed: 32 }), muur([164, 372], [172, 384]), muur([172, 398], [168, 434]),
  // Links: drie doelen, de helling langs de kassa en daaronder het slot
  doelen(LINKS, [68, 600], [97, 510], { drop: true }), muur([22, 632], [66, 604]), muur([97, 506], [92, 458]),
  { ramps: [{ id: "kassa", half: 29, wireFrom: 0.42, made: 0.24, outMax: 260, path: [[134, 456, 0], [122, 410, 12], [113, 362, 27], [109, 312, 38], [106, 250, 43], [92, 184, 44], [88, 128, 44], [118, 96, 44], [160, 118, 46], [198, 184, 50], [252, 246, 53], [318, 284, 52], [384, 308, 50], [424, 344, 46], [430, 388, 44], [410, 440, 42], [382, 492, 40], [372, 536, 38], [396, 578, 36], [446, 612, 34], [482, 662, 32], [489, 724, 24], [486, 778, 12]] }], schoten: { kassa: { x: 128, y: 432, z: 14, r: 54, hoek: -0.26 } } },
  gat("slot", 145, 492, { uit: [120, 420], r: 17 }),
  // Drie doelen in het midden, onder de voorste bumper
  doelen(MIDDEN, [243, 452], [340, 485], { drop: true }), muur([246, 444], [272, 404], [312, 392], [340, 400], [354, 424], [343, 477]),
  // De baan met de spinner gaat achter de rechter bumper over de top naar het bakje
  { walls: [...muur([400, 352], [418, 262], [411, 196], [390, 160], [367, 142]).walls!, ...muur([456, 402], [469, 330], [477, 292]).walls!, seg(477, 292, 480, 206, "gate", { pass: [-1, 0] }), ...arc(330, 204, 150, 130, 360, 270), ...muur([546, 268], [477, 292]).walls!],
    sensors: [{ id: "baan", ax: 407, ay: 322, bx: 469, by: 322, dir: [0, -1] }], spinners: [{ id: "spinner", ax: 414, ay: 286, bx: 478, by: 292 }], schoten: { baan: { x: 424, y: 380, z: 8, hoek: 0.22 } } },
  // Rechts: de geblokte helling naar de koffiekop, en Today's Special
  { ramps: [{ id: "kop", half: 28, wireFrom: 0.6, made: 0.33, outMax: 260, path: [[452, 530, 0], [470, 482, 11], [490, 430, 24], [510, 372, 36], [521, 310, 40], [520, 240, 41], [502, 172, 41], [456, 106, 41], [384, 56, 41], ...tol(278, -300, 16, 60, 34, 138, 118), rolt(330, 158, 114), rolt(322, 196, 104), rolt(286, 236, 90), rolt(244, 296, 40), [194, 352, 74], [112, 392, 66], [54, 432, 58], [40, 500, 52], [40, 600, 44], [48, 690, 34], [70, 748, 22], [84, 784, 12]] }], schoten: { kop: { x: 460, y: 506, z: 14, r: 54, hoek: 0.35 } } },
  gat("special", 518, 552, { naar: [441, 270], uit: [90, -1150], spreiding: 0.01, r: 18 }), muur([489, 520], [506, 506], [546, 520]),
];

const cirkel = (n: number, r: number, van: number, stap: number, maak: (i: number) => Lamp) => Array.from({ length: n }, (_, i) => { const h = ((van + stap * i) * Math.PI) / 180; return { ...maak(i), x: KLOK[0] + r * Math.cos(h), y: KLOK[1] + r * Math.sin(h) }; });
/** Vijf plekken aan de toonbank, en waar de lampjes van het eten liggen. */
export const PLEK = [[178, 762], [229, 740], [284, 732], [339, 740], [390, 762]] as const;
export const BORD = { l: [[139, 532], [119, 612], [160, 577]], m: [[222, 490], [262, 520], [309, 512]] } as const;
const lampen: Lamp[] = [
  lamp("pijl-kassa", 173, 484, { shape: "pijl", size: 12, angle: -0.3, color: GEEL }), lamp("slot", 115, 492, { size: 11, shape: "driehoek", angle: 0.1, color: GROEN }),
  lamp("pijl-kop", 436, 578, { shape: "pijl", size: 15, angle: 0.35, color: GROEN }), lamp("roer", 412, 644, { shape: "pijl", size: 17, angle: 0.22, color: TURKOOIS }),
  lamp("pijl-baan", 416, 412, { shape: "pijl", size: 13, angle: 0.24, color: ROOD }), lamp("rush-1", 392, 468, { size: 12, label: "1", color: ORANJE }),
  lamp("vandaag", 497, 612, { shape: "pijl", size: 15, angle: 0.36, color: GEEL }), lamp("rush-2", 452, 694, { shape: "pijl", size: 14, angle: 0.5, color: ROOD }), lamp("pijl-special", 478, 652, { size: 10, color: ROOD }),
  ...rij("eat", "EAT", [232, 202], [340, 202], { size: 12, color: GEEL }),
  // Wat er besteld is: links en in het midden
  ...BORD.l.map(([x, y], i) => lamp(`eten-l-${i + 1}`, x, y, { size: 15, color: ROZE })), ...BORD.m.map(([x, y], i) => lamp(`eten-m-${i + 1}`, x, y, { size: 15, color: ROZE })),
  lamp("grill", 207, 436, { size: 15, shape: "vlam", color: ORANJE }), lamp("extra", 216, 468, { size: 9, shape: "ster", color: WIT }),
  // De neonletters, de klok, de kassa en de bonus
  ...rij("diner", "DINER", [206, 622], [356, 622], { size: 16, color: ROOD, ink: "#fff" }),
  ...cirkel(12, 142, -142, 104 / 11, (i) => lamp(`uur-${i + 1}`, 0, 0, { size: 10.5, label: String(i + 1), color: GEEL })),
  ...([[38, 292], [61, 287], [84, 282], [48, 318], [73, 313]] as const).map(([x, y], i) => lamp(`kassa-${i + 1}`, x, y, { size: 10.5, label: String((i + 1) * 20), color: GROEN })),
  ...rij("x", ["2x", "3x", "4x", "5x"], [218, 666], [344, 666], { size: 11, color: TURKOOIS }).map((l, i) => ({ ...l, id: `x-${i + 2}` })),
  // Vijf gasten aan de toonbank
  ...KLANT.map((_, i) => lamp(`klant-${i + 1}`, PLEK[i][0], PLEK[i][1], { size: 17, color: ROOD })),
  lamp("rush-l", 236, 878, { shape: "pijl", size: 15, angle: -0.2, color: GEEL }), lamp("rush-r", 332, 878, { shape: "pijl", size: 15, angle: 0.2, color: GEEL }),
  ...["25", "50", "75", "150"].map((label, i) => lamp(`skill-${i + 1}`, 566, 440 - i * 34, { size: 12, label, fontSize: i < 3 ? 13 : 11, color: i < 3 ? GEEL : ROOD, ink: i < 3 ? "#220a02" : "#fff" })),
  lamp("dt-l", 83, 770, { size: 12, color: ROZE }), lamp("dt-r", 485, 770, { size: 12, color: ROZE }), lamp("opnieuw", 284, 946, { size: 30, shape: "balk", label: "SERVE AGAIN", fontSize: 8.5, color: ROOD, ink: "#fff" }),
];
const id = (naam: string, n: number) => Array.from({ length: n }, (_, i) => `${naam}-${i + 1}`);
const ETEN = [["ICED TEA", "ROOT BEER", "FRIES"], ["HOT DOG", "BURGER", "CHILI"]], GRILL = [100_000, 250_000, 500_000, 1_500_000];

export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = 1_000;
  k.regel(() => (g.phase === "playing" ? `DINE TIME ${uur.n} MILLION` : null));
  /** Sinds de baan of Today's Special: dan telt het bakje bovenin. Een vers afgeschoten bal telt niet. */
  let gezien = -9;
  const viaBaan = () => g.time - gezien < 4;
  k.bij(["baan", "special"], () => { gezien = g.time; });

  // ---------- Klanten ----------
  const bediend = Array<boolean>(5).fill(false), gedaan = [false, false], fooi = k.telling("spel"), nu = () => bediend.indexOf(false);
  const opnieuw = () => { bediend.fill(false); gedaan.fill(false); };
  k.bijSpel(opnieuw);
  const serveer = () => {
    const i = nu();
    if (i < 0) return;
    bediend[i] = true;
    gedaan.fill(false);
    fooi.n = Math.min(10, fooi.n + 1);
    k.bonus();
    if (nu() >= 0) return k.prijs(`${KLANT[i]} SERVED`, 100_000, "win", true);
    dine.aan(15);
    k.prijs("DINE TIME IS LIT", 100_000, "super", true, "flits");
    k.na(15.2, terug);
  };
  /** Dine-Time gemist: de laatste klant stuurt zijn eten terug. */
  const terug = () => { if (nu() < 0 && !dine.is) { bediend[4] = false; k.zeg("FOOD SENT BACK"); g.cue("lose"); } };
  k.bijBal(() => { dine.uit(); if (nu() < 0) bediend[4] = false; });
  const eten = (kant: number) => {
    if (nu() < 0 || gedaan[kant]) return;
    gedaan[kant] = true;
    if (gedaan.every(Boolean)) serveer(); else k.prijs(ETEN[kant][WENS[nu()][kant]], 50_000, "gift");
  };
  const rek = [LINKS, MIDDEN].map((ids, kant) => k.rij({ lampen: ids.map((x) => `rek-${x}`), bij: ids, klaar: () => { k.na(0.8, () => g.raise(...ids)); k.bonus(); grill.aan(10); eten(kant); } }));
  k.bijBal(() => rek.forEach((r, i) => { r.leeg(); g.raise(...[LINKS, MIDDEN][i]); }));
  k.lamp(id("klant", 5), (i) => (dine.is ? 3 : bediend[i] ? 1 : i === nu() ? 2 : 0));
  ["l", "m"].forEach((x, kant) => k.lamp(id(`eten-${x}`, 3), (i) => (nu() < 0 || WENS[nu()][kant] !== i ? 0 : gedaan[kant] ? 1 : 2)));
  // Fooi: een procent van je score voor elke klant die je dit potje bediende
  const bonus = k.bonusPunten.bind(k);
  k.bonusPunten = () => bonus() + Math.floor(g.score / 10_000) * 100 * fooi.n;

  // ---------- Dine-Time ----------
  const uur = k.telling("spel", 1), later = () => { uur.n = Math.min(12, uur.n + 1); g.cue("bank"); k.zeg(`DINE TIME ${uur.n} MILLION`); };
  const dine = k.licht({ bij: "boven", doe: () => { const n = uur.n; uur.n = 1; opnieuw(); k.prijs("DINE TIME", n * 1_000_000, "jackpot", true, "flits"); } });
  k.lamp(id("uur", 12), (i) => (i + 1 === uur.n ? (dine.is ? 3 : 1) : 0));

  // ---------- E-A-T ----------
  const maal = k.telling("bal"), verder = ["l", "r"].map((x) => k.licht({ lamp: `dt-${x}`, bij: `in-${x}`, doe: later })), hap = ["kassa", "kop"].map((x) => k.licht({ bij: x, doe: () => eten(gedaan[0] ? 1 : 0) }));
  const eat = k.rij({ lampen: EAT, bij: EAT, schuif: true, klaar: () => {
    k.bonus();
    if (k.bonusKeer < 5) { k.bonusKeer++; k.zeg(`BONUS ${k.bonusKeer}X`, "RAMPS SERVE FOOD"); } else { maal.n = Math.min(5, maal.n + 1); k.bonusKeer = Math.min(10, k.bonusKeer + 1); k.prijs("E-A-T BONUS", 100_000 * maal.n); }
    g.cue("letters");
    k.kies(verder).aan();
    hap.forEach((x) => x.aan());
  } });

  // ---------- Linker helling: de kassa ----------
  const kassa = k.telling("bal"), telt = () => g.time - vorige < 10;
  let vorige = -99;
  k.bij("kassa", () => {
    if (spits.n === 2) return k.prijs("RUSH RAMP", 500_000, "jackpot", true);
    kassa.n = telt() ? kassa.n + 1 : 1;
    vorige = g.time;
    k.prijs("CASH REGISTER", kassa.n > 5 ? 300_000 : 20_000 * kassa.n);
    if (kassa.n === 5 && !gehad.n) { gehad.n = 1; extra.aan(); k.zeg("EXTRA BALL AT GRILL", undefined, true); }
    if (kassa.n > 5) later();
  });
  k.lamp(id("kassa", 5), (i) => (telt() && i < kassa.n ? 1 : 0));
  const beurt = k.telling("spel"), grill = k.licht({ lamp: "grill", bij: "grill", per: "bal", doe: () => k.prijs("GRILL", GRILL[beurt.n++ % 4], "bank", true) }), gehad = k.telling("bal"), extra = k.licht({ lamp: "extra", bij: "grill", doe: () => k.extraBal() });

  // ---------- Rechter helling: DINER en de koffiekop ----------
  const wacht = () => (g.locked.slot ?? 0) > 0;
  const slot = k.licht({ lamp: "slot", bij: "slot", doe: () => { k.houd = -1; k.bonus(); g.cue("lock"); k.zeg("BALL LOCKED", "HIT THE SPINNER LANE", true); g.serve(1); g.protect(6); } });
  k.alleenAls("slot", () => slot.is && !multi.loopt && !wacht());
  /** Het slot gaat open, en even mag je in de koffie roeren. */
  const open = () => { if (slot.is || wacht()) return; slot.aan(); roer.aan(10); g.cue("letters"); k.zeg("DINER", "LOCK IS LIT", true); };
  const diner = k.rij({ lampen: id("diner", 5), blijft: true, raak: (i) => k.punt([25, 50, 75, 100, 250][i] * 1_000), klaar: () => open() });
  k.bijSpel(() => { diner.zet(5); slot.aan(); });
  let geroerd = false; // roeren telt niet ook nog als eerste letter
  const roer = k.licht({ lamp: "roer", bij: "kop", doe: () => {
    const n = k.kies([1, 2, 2, 3, 3, 4, 4, 5, 6, 8, 10]);
    diner.leeg();
    geroerd = true;
    k.prijs("STIR THE CUP", n >= 10 ? 2_500_000 : 250_000 + 250_000 * Math.floor(n / 2), "gift", true);
  } });
  
  k.bij("kop", () => {
    if (spits.n === 2) return k.prijs("RUSH RAMP", 500_000, "jackpot", true);
    if (geroerd) { geroerd = false; return; }
    if (!diner.vol) return diner.volgende();
    k.prijs("DINER", 250_000);
    if (!multi.loopt) open();
  });

  // ---------- Twee ballen, en het spitsuur ----------
  const spits = k.telling("bal"), multi = k.multiball({ ballen: 2, naam: "MULTIBALL", redding: 10, begin: () => { spits.n = 0; }, einde: () => { spits.n = 0; haast.uit(); } });
  const haast = k.licht({ lamp: "rush-2", bij: "special", doe: () => { spits.n = 2; k.zeg("YOU BEAT THE RUSH", "RAMPS SCORE 500.000", true, "flits"); g.cue("win"); } });
  k.lamp("rush-1", () => (multi.loopt && !spits.n && !haast.is ? 2 : 0));
  k.bij("boven", () => {
    if (k.begin) return k.prijs("SKILL SHOT", SKILL[tik()] * g.ballNr, "skill", true);
    if (!viaBaan()) return;
    gezien = -9;
    if (wacht() && !multi.loopt) { k.houd = 1.4; return multi.start("slot"); }
    if (multi.loopt && !spits.n && !haast.is) { haast.aan(20); g.cue("mode"); k.zeg("RUSH 1", "NOW HIT RUSH 2", true); }
  });
  const SKILL = [25_000, 50_000, 75_000, 150_000], tik = () => Math.floor(g.time / 0.28) % 4;
  k.lamp(id("skill", 4), (i) => (k.begin && i === tik() ? 3 : 0));

  // ---------- Today's Special ----------
  const vandaag = k.licht({ lamp: "vandaag", bij: "special", doe: () => {
    if (wacht() || multi.loopt) return;
    const wat = k.kies(["25", "50", "75", "100", "250", "klant", "uur", "bal"]);
    if (wat === "klant") serveer(); else if (wat === "uur") later(); else if (wat === "bal") k.extraBal(); else k.prijs("TODAYS SPECIAL", +wat * 1_000, "gift", true);
  } });
  k.bij("in-l", () => vandaag.aan(8));

  k.lamp("pijl-baan", () => (dine.is ? 3 : wacht() || (multi.loopt && !spits.n && !haast.is) ? 2 : 1));
  k.lamp("pijl-kassa", () => (slot.is && !multi.loopt && !wacht() ? 2 : spits.n === 2 ? 3 : 1));
  k.lamp("pijl-kop", () => (spits.n === 2 ? 3 : 1));
  k.lamp("pijl-special", () => (dine.is ? 3 : 0));
  k.lamp(["rush-l", "rush-r"], () => (spits.n === 2 ? 3 : 0));
  k.wil(() => {
    if (dine.is) return ["baan", "special"];
    if (multi.loopt) return spits.n === 2 ? ["kassa", "kop"] : haast.is ? ["special", "kop"] : ["baan", "special"];
    if (wacht()) return ["baan"];
    if (extra.is) return ["grill"];
    if (roer.is) return ["kop"];
    if (slot.is) return ["slot"];
    return [...(vandaag.is ? ["special"] : []), ...[LINKS, MIDDEN].flatMap((ids, i) => (gedaan[i] ? [] : ids.filter((_, j) => !rek[i].vak[j]))), "kop", "kassa"];
  });
  return { bediend, gedaan, rek, dine, uur, eat, verder, hap, kassa, grill, extra, slot, diner, roer, multi, spits, haast, vandaag, zetKassa: (n: number) => { kassa.n = n; vorige = g.time; }, fooi };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "diner",
  indeling: indeling(stukken, lampen, mik), mik,
  punten: { bumper: 1_000, sling: 500, doel: 5_000, baan: 5_000, helling: 10_000, gat: 5_000, spinner: 1_000, onder: 1_000 },
  namen: {
    kassa: ["DE KASSA", "CASH REGISTER"], slot: ["LINKS OMHOOG", "LEFT RAMP"], kop: ["DE KOFFIEKOP", "THE CUP"], baan: ["DE SPINNER", "THE SPINNER"], special: ["SPECIAL", "SPECIAL"], grill: ["DE GRILL", "THE GRILL"],
    ...Object.fromEntries([...LINKS.map((x) => [x, ["LINKER DOELEN", "LEFT TARGETS"] as const]), ...MIDDEN.map((x) => [x, ["MIDDEN", "CENTER"] as const])]),
  },
  spel, uitleg,
  vrij: { slot: (s) => s.slot.aan(), kassa: (s) => s.slot.uit() },
});
