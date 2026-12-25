// Mousin' Around! (Bally, 1989): spel MOUSE TRAP, zet twee vallen en haal de jackpot in het muizengat.
import type { Lamp } from "../../types";
import type { Kit } from "../kit";
import { baan, bak, boog, bovenbanen, bumpers, doelen, gang, gat, helling, indeling, lamp, muur, pijl, rij, type Stuk, zijdoelen } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const GEEL = "#ffd02e", ROOD = "#ff3b28", BLAUW = "#39b6ff", GROEN = "#5be36a", WIT = "#fff4e0", ROZE = "#ff7ab8";
export const LUIK = ["luik-1", "luik-2", "luik-3"], VALLEN = ["val-l", "val-r"];

const stukken: Stuk[] = [
  bak({ kickback: true }),
  bovenbanen(["boven-1", "boven-2", "boven-3"]),
  bumpers([246, 214], [340, 206], [398, 268]),
  // Links: de grote lus, met een val erin
  baan("lus", "l", { melder: 372 }), gat("val-l", 51, 306, { uit: [0, 240], r: 15 }),
  zijdoelen(["muis-1", "muis-2", "muis-3", "muis-4", "muis-5"], "l", 512, 682),
  helling("trap-l", 146, 466, { hoek: -0.24, naar: "l" }), muur([80, 268], [118, 350]), muur([80, 450], [112, 470]),
  // Midden: het luik met 1-2-3, en daarachter een helling
  doelen(LUIK, [224, 452], [318, 446], { drop: true, muur: false }),
  helling("trap-m", 268, 420, { hoek: -0.02, lang: 150, top: 72, via: [[300, 226, 78], [372, 196, 78], [470, 236, 74], [520, 306, 66]], naar: "r" }),
  // Rechts: de helling met het muizengat gaat terug naar links
  helling("trap-r", 398, 462, { hoek: 0.14, lang: 160, top: 76, via: [[424, 236, 84], [370, 158, 86], [262, 128, 86], [150, 162, 84], [84, 250, 78]], naar: [[56, 360, 74], [57, 480, 62], [69, 600, 48], [79, 700, 34], [83, 770, 20]] }),
  // De steeg loopt dood op een doel, met de tweede val ervoor
  gang("steeg", 519, 462, { breed: 50, lang: 120, doel: "steeg-doel" }), muur([494, 342], [546, 306]), gat("val-r", 519, 388, { uit: [0, 300], r: 15 }),
  zijdoelen(["muis-6", "muis-7", "muis-8", "muis-9"], "r", 540, 676),
];

const lampen: Lamp[] = [
  ...["lus", "trap-l", "trap-m", "trap-r", "steeg"].map((s) => pijl(stukken, s, { color: s === "trap-m" ? GROEN : GEEL, terug: s === "trap-m" ? 86 : s === "steeg" ? 40 : 62 })),
  ...rij("boven", "   ", [243, 156], [347, 156], { size: 10, color: BLAUW }),
  ...rij("muis", "MOUSE", [108, 532], [108, 664], { size: 13, color: ROOD, ink: "#fff" }),
  ...["T", "R", "A", "P"].map((l, i) => lamp(`muis-${i + 6}`, 466, 558 + i * 34, { label: l, size: 13, color: ROOD, ink: "#fff" })),
  ...rij("cijfer", "123", [240, 486], [300, 482], { size: 9, color: GROEN }),
  ...boog("kaas", "CHEESE", [284, 716], 118, 212, 328, { size: 16, color: GEEL }),
  ...boog("miljoen", "MILLION", [284, 640], 152, 142, 38, { size: 12, color: ROZE }),
  lamp("vallen", 284, 640, { size: 25, label: "2", shape: "rond", color: ROOD, ink: "#fff", fontSize: 26 }),
  lamp("val-l", 48, 470, { size: 10, color: ROOD, shape: "ruit" }), lamp("val-r", 521, 526, { size: 10, color: ROOD, shape: "ruit" }),
  lamp("gat", 392, 578, { size: 14, color: GEEL, shape: "ster" }), lamp("jackpot", 372, 614, { size: 13, color: WIT, shape: "ruit" }),
  lamp("extra", 196, 578, { size: 13, color: WIT, shape: "ster" }), lamp("dubbel", 466, 516, { size: 13, label: "2x", color: BLAUW }),
  lamp("x-2", 256, 862, { size: 13, label: "2x", color: BLAUW }), lamp("x-3", 312, 862, { size: 13, label: "3x", color: BLAUW }),
  lamp("in-l", 83, 796, { size: 9, color: ROOD }), lamp("in-r", 485, 796, { size: 9, color: ROOD }),
  lamp("kick", 41, 800, { size: 11, color: GROEN, shape: "driehoek" }), lamp("opnieuw", 284, 930, { size: 14, color: ROOD }),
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
