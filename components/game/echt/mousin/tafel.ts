// Mousin' Around! (Bally, 1989): spel MOUSE TRAP, zet twee vallen en haal de jackpot in het muizengat.
import { bank, line, seg } from "../../build";
import type { Lamp } from "../../types";
import type { Kit } from "../kit";
import { baan, bak, boog, bovenbanen, bumpers, doelen, gat, helling, indeling, lamp, muur, pijl, rij, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const GEEL = "#ffd02e", ROOD = "#ff3b28", BLAUW = "#39b6ff", GROEN = "#5be36a", WIT = "#fff4e0", ORANJE = "#ffa026";
export const LUIK = ["luik-1", "luik-2", "luik-3"], VALLEN = ["val-l", "val-r"];

type Punt3 = [x: number, y: number, z: number];
/** Ronde bocht van een helling, op hoogte z. Graden: 0 is rechts, 270 is boven. */
const bocht = (x: number, y: number, rx: number, ry: number, van: number, tot: number, z: number): Punt3[] =>
  Array.from({ length: 9 }, (_, i) => { const a = ((van + ((tot - van) * i) / 8) * Math.PI) / 180; return [x + rx * Math.cos(a), y + ry * Math.sin(a), z]; });
/** De linker en de rechter helling rollen over hetzelfde stuk terug, langs de linkerkant. */
const TERUG: Punt3[] = [[55, 470, 56], [59, 590, 45], [68, 690, 33], [83, 780, 17]];

// Alles is opgemeten van de echte kast
const stukken: Stuk[] = [
  bak({ kickback: true }),
  bovenbanen(["boven-1", "boven-2", "boven-3"], { x: 250, y: 178, stap: 46 }),
  bumpers([243, 320], [345, 320], [293, 398]),
  // Links: de grote lus met een val erin, en MOUSE. Achter MOUSE langs komt de bal van de kickback omhoog
  baan("lus", "l", { boven: 262, onder: 334, melder: 360 }), gat("val-l", 51, 300, { uit: [0, 240], r: 15 }), muur([80, 262], [122, 312]), muur([80, 334], [117, 409]),
  { walls: [seg(22, 450, 60, 486, "gate", { id: "klep-duwer", pass: [0.69, -0.73] })] }, muur([60, 486], [102, 544]), muur([106, 704], [103, 712], [60, 712], [60, 486]),
  doelen(["muis-5", "muis-4", "muis-3", "muis-2", "muis-1"], [106, 700], [102, 548], { muur: false }),
  helling("trap-l", 143, 402, { hoek: -0.23, lang: 125, top: 62, draad: 1, half: 24, via: [...bocht(184, 246, 74, 72, 180, 370, 62), [236, 298, 61], [180, 334, 60], [118, 372, 59], [76, 406, 58]], naar: TERUG }),
  // Midden: het luik met 1-2-3, en daarachter de helling met de lange glijbaan naar rechts
  doelen(LUIK, [236, 540], [322, 540], { drop: true, muur: false }), muur([232, 540], [252, 516]), muur([326, 540], [306, 516]),
  helling("trap-m", 279, 516, { lang: 64, top: 60, draad: 1, half: 24, via: [[278, 446, 58], [272, 440, 60], [266, 446, 60], [264, 470, 59], [270, 520, 58], [307, 606, 56], [373, 664, 51], [452, 724, 42]], naar: [[484, 756, 31], [485, 788, 17]] }),
  // Rechts: de helling met het muizengat gaat bovenlangs terug naar links, en TRAP
  helling("trap-r", 398, 404, { hoek: 0.06, lang: 138, top: 68, draad: 1, half: 24, via: bocht(228, 250, 178, 145, 360, 180, 64), naar: [[53, 340, 62], [53, 406, 59], ...TERUG] }),
  doelen(["muis-6", "muis-7", "muis-8", "muis-9"], [417, 436], [417, 576], { muur: false }), muur([424, 406], [417, 432]),
  // De steeg loopt dood op een doel, met de tweede val ervoor. De bal uit de lus komt door een klepje in de zijkant en rolt door de steeg omlaag
  {
    walls: [
      ...line([[428, 326], [508, 491], [501, 524]]), seg(501, 524, 492, 568, "gate", { id: "klep-steeg", pass: [-0.98, -0.2] }), ...line([[546, 545], [492, 568], [482, 617], [546, 650]]),
      ...line([[417, 580], [459, 481], [508, 491]]), ...bank(["steeg-doel"], [460, 492], [503, 501], false, 0),
    ],
    sensors: [{ id: "steeg", ax: 434, ay: 552, bx: 491, by: 564, dir: [0.2, -0.98] }],
    schoten: { steeg: { x: 452, y: 596, z: 8, hoek: 0.36 }, "steeg-doel": { x: 481, y: 497, z: 10, r: 34, hoek: 0.2 } },
  },
  gat("val-r", 477, 520, { uit: [-60, 300], r: 15 }),
];

const lampen: Lamp[] = [
  lamp("pijl-lus", 108, 488, { color: GEEL, shape: "pijl", size: 13, angle: -0.42 }),
  pijl(stukken, "trap-l", { color: GEEL, size: 17 }), pijl(stukken, "trap-m", { color: GEEL, size: 12, terug: 100 }), lamp("pijl-trap-r", 375, 438, { color: GEEL, shape: "pijl", size: 17, angle: 0.18 }), pijl(stukken, "steeg", { color: GEEL }),
  ...rij("boven", "   ", [273, 236], [365, 236], { size: 10, color: BLAUW }),
  ...rij("muis", "MOUSE", [134, 580], [134, 696], { size: 12, color: ROOD, ink: "#fff" }),
  ...["T", "R", "A", "P"].map((l, i) => lamp(`muis-${i + 6}`, 394, 492 + i * 31, { label: l, size: 12, color: ROOD, ink: "#fff" })),
  ...rij("cijfer", "123", [250, 562], [308, 562], { size: 9, color: GROEN }),
  // De kaas onderin: om en om met de punt omhoog en omlaag
  ...([["C", 222, 873], ["H", 222, 797], ["E", 281, 764], ["E", 340, 797], ["S", 340, 873], ["E", 281, 907]] as const).map(([label, x, y], i) => lamp(`kaas-${i + 1}`, x, y, { label, size: 17, color: GEEL, shape: "driehoek", angle: i % 2 ? 0 : Math.PI, fontSize: 15 })),
  // De pijl met MILLION rechts langs de boog
  ...rij("miljoen", "MILLION", [0, 0], [0, 0], { size: 12, color: ORANJE }).map((l, i) => { const a = ((284 + i * 11) * Math.PI) / 180; return { ...l, x: 304 + 246 * Math.cos(a), y: 250 + 189 * Math.sin(a) }; }),
  lamp("vallen", 362, 738, { size: 17, color: ROOD, ink: "#fff" }),
  lamp("val-l", 80, 442, { size: 10, color: ROOD, shape: "ruit" }), lamp("val-r", 466, 556, { size: 10, color: ROOD, shape: "ruit" }),
  lamp("gat", 357, 524, { size: 13, color: GEEL, shape: "ster" }), lamp("jackpot", 365, 488, { size: 12, color: WIT, shape: "ruit" }),
  lamp("extra", 166, 502, { size: 13, color: WIT, shape: "ster" }), lamp("dubbel", 329, 661, { size: 24, label: "2x", color: BLAUW, fontSize: 24 }),
  lamp("x-2", 158, 752, { size: 15, label: "2x", color: ROOD, ink: "#fff" }), lamp("x-3", 408, 752, { size: 15, label: "3x", color: ROOD, ink: "#fff" }),
  lamp("in-l", 83, 800, { size: 9, color: ROOD }), lamp("in-r", 485, 800, { size: 9, color: ROOD }),
  lamp("kick", 41, 800, { size: 11, color: GROEN, shape: "driehoek" }), lamp("opnieuw", 283, 985, { size: 18, color: ROOD, ink: "#fff" }),
];

export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = 5_000;
  k.regel(() => (staat.jackpot.n > 1_000_000 ? `JACKPOT ${staat.jackpot.n.toLocaleString("nl-NL")}` : null));
  const jackpot = k.telling("spel", 1_000_000), hoger = () => { jackpot.n = Math.min(4_000_000, jackpot.n + 500_000); };

  // Baantjes bovenin: alle drie maakt je bonus dubbel, dan driedubbel
  const boven = k.rij({ lampen: ["boven-1", "boven-2", "boven-3"], bij: ["boven-1", "boven-2", "boven-3"], schuif: true, klaar: () => { k.bonusKeer = Math.min(3, k.bonusKeer + 1); k.zeg(`BONUS ${k.bonusKeer}X`); g.cue("bank"); } });
  k.eersteSchot(["boven-1", "boven-2", "boven-3"], ["boven-1", "boven-2", "boven-3"], () => 100_000 * g.ballNr, hoger);

  // MOUSE TRAP zet de twee vallen klaar
  const val = VALLEN.map((id) => k.licht({ lamp: id, bij: id, doe: () => vang(id) }));
  VALLEN.forEach((id, i) => k.alleenAls(id, () => val[i].is));
  const letters = Array.from({ length: 9 }, (_, i) => `muis-${i + 1}`);
  const muis = k.rij({ lampen: letters, bij: letters, als: () => !multi.loopt && !val.some((v) => v.is), klaar: () => { val.forEach((v) => v.aan()); g.cue("letters"); k.zeg("MOUSE TRAP", "TRAPS ARE SET", true); } });
  const binnen = k.licht({ lamp: ["in-l", "in-r"], bij: ["in-l", "in-r"], blijft: true, doe: () => muis.volgende() });
  k.bijSpel(() => binnen.aan());
  const multi = k.multiball({
    ballen: 3, eerst: true, jackpot: "trap-r", lamp: "jackpot", redding: 10,
    begin: () => { binnen.uit(); val.forEach((v) => v.aan()); }, einde: () => val.forEach((v) => v.uit()),
  });
  const gezet = new Set<string>();
  const muizengat = k.licht({ bij: "trap-r", doe: () => { const n = jackpot.n; jackpot.n = 1_000_000; multi.licht(false); k.prijs("JACKPOT", n, "jackpot", true, "flits"); } });
  function vang(id: string) {
    if (multi.loopt) { // onderweg: allebei de vallen, dan staat de jackpot 15 tellen open
      gezet.add(id);
      k.zeg("SET TRAP");
      if (gezet.size < 2) { g.cue("lock"); return; }
      gezet.clear();
      val.forEach((v) => v.aan());
      multi.licht();
      muizengat.aan(15);
      return k.prijs("JACKPOT IS LIT", 50_000, "letters", true);
    }
    if (val.some((v) => v.is)) { k.houd = -1; g.cue("lock"); k.zeg("BALL 1 TRAPPED", undefined, true); g.serve(1); g.protect(6); return; }
    gezet.clear();
    k.houd = 1.6;
    multi.start(VALLEN);
  }

  // CHEESE op de hellingen en in de steeg opent het muizengat
  const kaas = k.rij({ lampen: ["kaas-1", "kaas-2", "kaas-3", "kaas-4", "kaas-5", "kaas-6"], volgende: ["trap-l", "trap-r", "steeg-doel"], raak: (i) => k.punt(10_000 * Math.min(5, i + 1)), klaar: () => { gatOpen.aan(); g.cue("letters"); k.zeg("CHEESE", "MOUSE HOLE IS OPEN", true); } });
  const gatOpen = k.licht({ lamp: "gat", bij: "trap-r", doe: () => {
    hoger();
    const wat = k.kies(["bal", "miljoen", "punten", "punten", "punten", "punten"]);
    if (wat === "bal") k.extraBal();
    else k.prijs("CHEEZY BONUS", wat === "miljoen" ? 1_000_000 : 100_000 + 50_000 * Math.floor(g.rng() * 9), "gift", true);
  } });

  // 1-2-3 op volgorde laat het luik zakken
  let dicht = true;
  const cijfer = k.rij({ lampen: ["cijfer-1", "cijfer-2", "cijfer-3"], klaar: () => { dicht = false; kick.aan(); g.cue("bank"); k.zeg("1-2-3", "CENTER RAMP OPEN"); } });
  const luikDicht = () => { dicht = true; cijfer.leeg(); g.raise(...LUIK); };
  k.bijSpel(luikDicht);
  k.bij(LUIK, (id) => { const i = LUIK.indexOf(id); if (i === cijfer.n) cijfer.raak(i); else if (dicht) k.na(0.7, () => { cijfer.leeg(); g.raise(...LUIK); }); });
  const kick = k.kickback("kick");
  k.bijBal(() => kick.aan());

  // De helling in het midden brengt je bij MILLION
  const letter = k.licht({ bij: ["trap-l", "trap-r"], blijft: true, doe: () => miljoen.volgende() });
  k.bij("trap-m", () => { k.prijs("CENTER RAMP", 100_000); if (!prijs.is) letter.aan(); k.na(1.5, luikDicht); });
  const miljoen = k.rij({ lampen: Array.from({ length: 7 }, (_, i) => `miljoen-${i + 1}`), als: () => letter.is, raak: () => { letter.uit(); k.zeg("MILLION LETTER"); }, klaar: () => { prijs.aan(); k.zeg("MILLION IS LIT", undefined, true); } });
  const prijs = k.licht({ lamp: "gat", bij: "trap-r", doe: () => k.prijs("ONE MILLION", 1_000_000, "super", true, "flits") });

  // De grote lus is steeds meer waard als je hem meteen nog eens haalt
  const lus = k.telling("bal", 0), extra = k.licht({ lamp: "extra", bij: ["trap-l", "trap-r"], doe: () => k.extraBal() });
  let laatste = -9;
  k.bij("lus", () => {
    lus.n = g.time - laatste < 6 ? Math.min(4, lus.n + 1) : 1;
    laatste = g.time;
    k.prijs("BIG LOOP", 50_000 * lus.n);
    if (lus.n === 4) extra.aan();
  });
  // Twee keer achter elkaar de rechter helling: schiet in de steeg voor dubbele punten
  const twee = k.licht({ lamp: "dubbel", bij: "steeg-doel", doe: () => k.dubbel(2, 15) });
  k.bij("trap-r", () => { if (k.geraakt.at(-2) === "trap-r" && k.keer === 1) twee.aan(8); });

  k.bij(["trap-l", "trap-m", "trap-r", "lus", "steeg", ...letters], () => k.bonus());
  k.lamp("vallen", () => (multi.loopt ? 3 : val.some((v) => v.is) ? 2 : 0));
  k.lamp("pijl-trap-m", () => (dicht ? 0 : 2));
  k.lamp(["pijl-trap-l", "pijl-steeg"], () => 1);
  k.wil(() => (multi.loopt ? (multi.brandt ? ["trap-r"] : VALLEN) : val.some((v) => v.is) ? VALLEN.filter((_, i) => val[i].is) : gatOpen.is || prijs.is || kaas.n > 3 ? ["trap-r"] : muis.n > 3 ? letters.filter((_, i) => !muis.vak[i]) : ["trap-r", "trap-l"]));
  const staat = { jackpot, boven, muis, val, multi, kaas, gatOpen, cijfer, kick, miljoen, letter, prijs, lus, twee, extra, muizengat };
  return staat;
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "mousin",
  indeling: indeling(stukken, lampen, mik), mik,
  punten: { bumper: 1_000, sling: 500, doel: 5_000, baan: 5_000, helling: 10_000, gat: 10_000, spinner: 1_000, onder: 1_000 },
  namen: {
    lus: ["GROTE LUS", "BIG LOOP"], "trap-l": ["LINKER TRAP", "LEFT RAMP"], "trap-m": ["MIDDEN", "CENTER RAMP"], "trap-r": ["MUIZENGAT", "MOUSE HOLE"], "steeg-doel": ["STEEG", "RIGHT LANE"],
    "val-l": ["LINKER VAL", "LEFT TRAP"], "val-r": ["RECHTER VAL", "RIGHT TRAP"], ...Object.fromEntries([..."MOUSETRAP"].map((l, i) => [`muis-${i + 1}`, [`DE ${l}`, `THE ${l}`] as const])),
  },
  spel, uitleg,
  vrij: { "trap-m": (_, k) => LUIK.forEach((id) => k.g.gate(id, false)), "val-l": (s) => s.val[0].aan(), "val-r": (s) => s.val[1].aan() },
});
