// Revenge From Mars (Bally, Pinball 2000, 1999): op het scherm achterin vallen marsmannetjes aan. Negen opdrachten, een klep in het midden die omhoog komt, en vier multiballs.
import { seg } from "../../build";
import type { Lamp } from "../../types";
import type { Kit } from "../kit";
import { bak, bumpers, doelen, gat, helling, indeling, lamp, muur, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const ROOD = "#ff3b3b", GROEN = "#5cf07a", GEEL = "#ffd83a", ORANJE = "#ff9a2e", ROZE = "#ff5c8a", WIT = "#f2f6ff", ZEE = "#3fd6c8", INKT = "#0c0f14";
const M = 1_000_000;
/** De draad langs de rechterkant omlaag, van de rechter helling en van de vangbaan. */
const TERUG: readonly (readonly [number, number, number])[] = [[562, 262, 58], [563, 380, 56], [561, 480, 52], [553, 560, 47], [540, 640, 41], [518, 716, 32], [494, 766, 24], [486, 790, 18]];
export const MIDDEN = ["m-1", "m-2", "m-3", "m-4"], MARS = [1, 2, 3, 4, 5, 6, 7].map((n) => `ma-${n}`), RAND = Array.from({ length: 9 }, (_, i) => `schotel-${i + 1}`);
const BANEN = ["baan-l", "baan-r"], HELLINGEN = ["ramp-l", "ramp-r"], BOVEN = ["boven-1", "boven-2"], VIER = ["baan-l", "ramp-l", "ramp-r", "baan-r"], VIJF = [...VIER, "baan-c"], ONDER = ["uit-l", "in-l", "in-r", "uit-r"];
/** De negen opdrachten: naam op het scherm, en een korte voor de regel eronder. */
const NAAM = {
  abductie: ["ALIEN ABDUCTION", "ABDUCTION"], kroeg: ["MARTIAN HAPPY HOUR", "HAPPY HOUR"], wapen: ["SECRET WEAPON", "SECRET WEAPON"],
  parijs: ["PARIS IN PERIL", "PARIS"], straal: ["BIG-O-BEAM", "BIG-O-BEAM"], tv: ["MARS KNEADS WOMEN", "TV SHOWS"],
  toren: ["TOWER STRUGGLE", "TOWER"], vraag: ["MYSTERY MODE", "MYSTERY"], film: ["DRIVE-IN DEMOLITION", "DRIVE-IN"],
} as const;
export type Opdracht = keyof typeof NAAM;
type Groep = "fuel" | "wapens" | "schotel";
const GROEP: Record<Groep, readonly Opdracht[]> = { fuel: ["abductie", "kroeg", "wapen"], wapens: ["parijs", "straal", "tv"], schotel: ["toren", "vraag", "film"] }, ALLE = Object.values(GROEP).flat();

const stukken: Stuk[] = [
  bak(),
  // Linksboven: twee baantjes boven drie bumpers
  { walls: [seg(100, 92, 128, 128, "gate", { id: "klep", pass: [0.8, -0.6] }), seg(192, 126, 192, 166, "rubber")],
    sensors: BOVEN.map((id, i) => ({ id, ax: 142 + i * 52, ay: 148, bx: 190 + i * 52, by: 148, dir: [0, 1] as const })), schoten: Object.fromEntries(BOVEN.map((id, i) => [id, { x: 166 + i * 52, y: 146, z: 6, r: 30, hoek: 0 }])) },
  muur([140, 168], [140, 122], [128, 128], [90, 158], [66, 202], [66, 300], [136, 344], [170, 372]), muur([66, 300], [112, 390]),
  bumpers([122, 182, 28], [194, 232, 28], [106, 284, 28]),
  // Linker baan, drie marsmannetjes, en de helling die langs de linkerkant terugkomt
  { sensors: [{ id: "baan-l", ax: 22, ay: 320, bx: 76, by: 320, dir: [0, -1] }], schoten: { "baan-l": { x: 92, y: 452, z: 8, hoek: -0.32 } } },
  muur([22, 300], [70, 482], [95, 562]), doelen(["ma-3", "ma-2", "ma-1"], [97, 568], [76, 668], { diep: -8 }), muur([75, 673], [64, 702], [36, 742], [22, 750]),
  helling("ramp-l", 161, 420, { hoek: -0.36, lang: 116, top: 56, via: [[108, 262, 58], [98, 214, 58], [84, 190, 58], [66, 184, 58], [50, 200, 58], [44, 236, 57]], naar: [[42, 330, 55], [44, 450, 51], [48, 560, 46], [60, 660, 38], [78, 744, 26], [84, 788, 18]], half: 27, draad: 0.19 }),
  // Midden: vier doelen, met de klep ervoor. Staat die omhoog, dan vliegt de bal eroverheen naar de bumpers
  doelen(["ma-4"], [186, 274], [220, 266], { diep: 7 }), doelen(MIDDEN, [232, 252], [340, 252], { diep: 9, tussen: 3 }),
  { holes: [{ id: "klap", x: 278, y: 384, r: 30, max: 4000, eject: [-210, 60], spread: 0.3, out: [214, 184] }], schoten: { klap: { x: 278, y: 392, z: 6, r: 62, hoek: 0 } } },
  // De vangbaan, met een draad terug naar rechts
  muur([228, 244], [237, 206], [244, 166], [244, 128], [286, 138], [322, 170], [342, 218], [342, 250]), muur([384, 318], [388, 262], [386, 200], [372, 152], [338, 116], [300, 104], [390, 104], [450, 126], [490, 160], [508, 204], [508, 276], [500, 330], [486, 394]),
  { sensors: [{ id: "baan-c", ax: 342, ay: 238, bx: 387, by: 238, dir: [0, -1] }], holes: [{ id: "vang", x: 362, y: 188, r: 20, max: 3000, eject: [30, -950], spread: 0, out: [365, 172], outLayer: 1 }], schoten: { "baan-c": { x: 360, y: 276, z: 6, r: 44, hoek: 0.05 } },
    ramps: [{ id: "terug", half: 17, inLayer: 1, path: [[364, 170, 12], [368, 132, 46], [390, 104, 58], [430, 90, 62], [484, 106, 62], [526, 142, 62], [552, 196, 60], ...TERUG.map((p) => [...p] as [number, number, number])], made: 0.5, outMax: 260, wireFrom: 0.03 }] },
  // Het gat rechtsboven, de rechter helling en de rechter baan
  gat("scoop", 412, 282, { uit: [-88, 330], r: 17 }), muur([388, 262], [404, 250], [440, 252], [438, 290], [424, 346]),
  helling("ramp-r", 471, 314, { hoek: 0.24, lang: 104, top: 58, via: [[500, 194, 60], [512, 176, 60], [532, 170, 60], [550, 184, 60], [560, 214, 59]], naar: TERUG, half: 23, draad: 0.17 }),
  { sensors: [{ id: "baan-r", ax: 507, ay: 290, bx: 546, by: 290, dir: [0, -1] }], schoten: { "baan-r": { x: 508, y: 420, z: 8, hoek: 0.3 } } },
  muur([546, 354], [522, 450], [500, 541]), doelen(["ma-5", "ma-6", "ma-7"], [501, 546], [509, 652], { diep: 8 }), muur([510, 657], [504, 692], [506, 716], [532, 744], [546, 752]),
];

const rond = (id: string, x: number, y: number, color: string, size = 15, o: Partial<Lamp> = {}) => lamp(id, x, y, { size, color, ink: INKT, ...o });
const punt = (id: string, x: number, y: number, angle: number, o: Partial<Lamp> = {}) => lamp(id, x, y, { shape: "driehoek", size: 17, angle, color: ROOD, ...o });
const lampen: Lamp[] = [
  ...BOVEN.map((id, i) => rond(id, 166 + i * 52, 106, WIT, 11)),
  punt("pijl-baan-l", 121, 488, -0.26), rond("raket-baan-l", 141, 548, ROOD), punt("pijl-ramp-l", 173, 460, -0.2), rond("raket-ramp-l", 187, 522, ROOD),
  punt("pijl-ramp-r", 431, 441, 0.28), rond("raket-ramp-r", 410, 502, ROOD), punt("pijl-baan-r", 486, 464, 0.35), rond("raket-baan-r", 462, 522, ROOD),
  lamp("pijl-klap", 282, 496, { shape: "pijl", size: 21, color: ROOD }), rond("ma-4", 214, 300, GROEN, 13),
  punt("pijl-baan-c", 347, 330, 0.09), rond("vang-3", 342, 380, ROOD, 12, { label: "3" }), rond("vang-2", 339, 416, GEEL, 12, { label: "2" }), rond("vang-1", 335, 452, GEEL, 12, { label: "1" }), rond("vang-aan", 331, 488, GROEN, 12),
  punt("pijl-scoop", 392, 380, 0.19), rond("extra", 381, 430, ORANJE), rond("aanval", 371, 476, GROEN), rond("geluk", 361, 524, GEEL),
  ...[[110, 679], [117, 639], [125, 599], [466, 575], [468, 615], [470, 655]].map(([x, y], i) => rond(`ma-${i < 3 ? i + 1 : i + 2}`, x, y, GROEN)),
  lamp("finale", 282, 570, { shape: "balk", size: 34, color: GEEL, ink: INKT, label: "ATTACK MARS", fontSize: 10 }), lamp("moeder", 282, 613, { shape: "balk", size: 31, color: GROEN, ink: INKT, label: "MOTHERSHIP", fontSize: 9.5 }),
  ...[[147, 658], [180, 651], [214, 645], [248, 642], [282, 641], [315, 642], [349, 646], [382, 652], [417, 658]].map(([x, y], i) => rond(RAND[i], x, y, GEEL, 9)),
  lamp("fuel", 212, 674, { shape: "balk", size: 19, color: ROZE, ink: INKT, label: "FUEL", fontSize: 10 }), lamp("schotel", 282, 676, { shape: "balk", size: 25, color: GROEN, ink: INKT, label: "SAUCER", fontSize: 11 }), lamp("wapens", 352, 674, { shape: "balk", size: 23, color: ORANJE, ink: INKT, label: "WEAPONS", fontSize: 8.6 }),
  punt("straal-l1", 176, 712, 0.5, { color: ROZE, size: 13 }), punt("straal-l2", 215, 724, 0.18, { color: ROZE, size: 13 }), punt("straal-m", 282, 728, Math.PI, { color: ZEE, size: 14 }), punt("straal-r1", 349, 724, -0.18, { color: ORANJE, size: 13 }), punt("straal-r2", 395, 712, -0.5, { color: ORANJE, size: 13 }),
  punt("straal-m1", 256, 772, 0.16, { color: ZEE, size: 13 }), punt("straal-m2", 310, 772, -0.16, { color: ZEE, size: 13 }),
  ...([["abductie", 137, 752, ROZE], ["kroeg", 174, 771, ROZE], ["wapen", 216, 780, ROZE], ["toren", 240, 824, ZEE], ["vraag", 282, 835, GROEN], ["film", 324, 824, ZEE], ["parijs", 348, 780, ORANJE], ["straal", 390, 771, ORANJE], ["tv", 431, 752, ORANJE]] as const).map(([id, x, y, c]) => rond(id, x, y, c, 16, id === "vraag" ? { label: "?" } : {})),
  ...([["uit-l", 41, 800], ["in-l", 83, 808], ["in-r", 487, 810], ["uit-r", 527, 800]] as const).map(([id, x, y]) => rond(id, x, y, ORANJE, 11)),
  rond("opnieuw", 284, 996, ROOD, 17),
];
export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = 50_000;
  k.maxBonus = 100;
  const vrij = () => !k.multi?.loopt;

  // ---------- Afschieten ----------
  const skill = k.telling("spel"), supers = k.telling("spel"), hit = k.hit.bind(k);
  const hoger = () => { if (k.bonusKeer < 5) k.bonusKeer++; k.zeg(`BONUS ${k.bonusKeer}X`); g.cue("bank"); };
  k.rij({ lampen: BOVEN, bij: BOVEN, schuif: true, per: "bal", klaar: hoger });
  const eerste = k.eersteSchot(BOVEN, BOVEN, () => 500_000 + 100_000 * skill.n, () => { skill.n++; });
  let knipper = 0;
  k.bijBal(() => { knipper = Math.floor(g.rng() * 2); eerste.zet(knipper); });
  k.bijFlip(() => { knipper = 1 - knipper; eerste.zet(knipper); });
  const super10 = k.licht({ bij: VIER, per: "bal", doe: () => { k.prijs("SUPER SKILL SHOT", M + 200_000 * supers.n++, "super", true, "flits"); raket(3); } });
  k.hit = (what, id, dir) => {
    const n = hit(what, id, dir);
    if (what === "launch" && k.begin) {
      if (!op.id) kiezen.open = false;
      // Linker flipper vast tijdens het afschieten: de bal slaat de baantjes over en komt links omlaag
      if (g.flippers[0].on) { g.gate("klep", false); k.na(1.6, () => super10.aan(10)); }
    }
    return n;
  };

  // ---------- Lampjes op de schotel, extra bal en raketten ----------
  const lichten = k.telling("spel");
  const lichtje = () => { if (lichten.n >= 9) return; lichten.n++; k.na(1, () => { k.zeg("SAUCER LIGHT", `${lichten.n} OF 9`); g.cue("letters"); }); };
  k.lamp(RAND, (i) => i < lichten.n);
  const net = { t: -1 }, eenmaal = (doe: () => void) => { if (net.t === g.time) return false; net.t = g.time; doe(); return true; };
  const extra = k.licht({ lamp: "extra", bij: "scoop", blijft: true, doe: () => eenmaal(() => { extra.uit(); k.extraBal(); }) });
  const raketten = k.telling("spel"), vers = k.telling("bal"), rondjes = new Set<string>();
  const raket = (n = 1) => {
    for (let i = 0; i < n; i++) {
      raketten.n++;
      k.punt(500_000 + 100_000 * vers.n++);
      if (raketten.n === 20 || raketten.n === 50) { extra.aan(); k.zeg("EXTRA BALL IS LIT", undefined, true); }
      if (raketten.n === 30) k.prijs("30 MISSILES", 5 * M, "win", true);
    }
    k.zeg(n > 1 ? `${n} MISSILES` : "MISSILE", `${raketten.n} FIRED`);
    g.cue("gift");
    if (vrij() && op.id && !op.omhoog) schade(0.1 * n);
  };
  k.bijBal(() => rondjes.clear());
  k.bij(VIER, (id) => { k.bonus(); if (rondjes.has(id)) raket(); rondjes.add(id); });
  k.lamp(VIER.map((x) => `raket-${x}`), (i) => (rondjes.has(VIER[i]) ? 2 : 0));

  // ---------- De negen opdrachten ----------
  const op = { id: "" as Opdracht | "", deel: 0, n: 0, omhoog: false, goed: true, t: 0, doel: "ramp-l", soort: 0, gehad: new Set<string>(), vaten: new Set<string>(), pot: 0 };
  const gedaan = new Set<Opdracht>(), kiezen = { open: true, groep: "fuel" as Groep }, golven = k.telling("spel");
  const start = (id: Opdracht) => {
    Object.assign(op, { id, deel: 0, n: 0, omhoog: false, goed: true, t: g.time, doel: k.kies(VIJF), soort: Math.floor(g.rng() * 3), pot: M });
    op.gehad.clear(); op.vaten.clear();
    k.zeg(NAAM[id][0], undefined, true); g.cue("mode");
  };
  k.bijSpel(() => { op.id = ""; op.omhoog = false; gedaan.clear(); Object.assign(kiezen, { open: true, groep: g.rng() < 0.5 ? "fuel" : "wapens" }); });
  k.bijFlip(() => { if (kiezen.open && k.begin) { kiezen.groep = kiezen.groep === "fuel" ? "wapens" : "fuel"; k.zeg(kiezen.groep === "fuel" ? "FUEL FIRST" : "WEAPONS FIRST"); } });
  /** De volgende opdracht van deze groep. Is de groep klaar, dan volgt de Bonus Wave en een nieuwe groep. */
  const verder = () => {
    if (op.id || !vrij() || finaleKlaar()) return;
    const over = GROEP[kiezen.groep].filter((x) => !gedaan.has(x));
    if (over.length) return start(over[0]);
    kiezen.groep = (["fuel", "wapens", "schotel"] as const).find((x) => GROEP[x].some((y) => !gedaan.has(y))) ?? "fuel";
    if (ALLE.every((x) => gedaan.has(x))) gedaan.clear();
    golven.n++;
    golf.start();
  };
  /** Schade aan de opdracht. Is hij vol, dan komt de klep omhoog. */
  function schade(deel: number) {
    op.deel += deel;
    if (op.deel < 0.995 || op.omhoog) return;
    op.omhoog = true;
    k.na(0.9, () => { if (op.omhoog) k.zeg("THE RAMP IS UP", "SHOOT THE CENTER", true); });
    g.cue("letters");
  }
  const klaar = () => {
    if (!op.id) return;
    const id = op.id, goed = op.goed;
    gedaan.add(id);
    Object.assign(op, { id: "", omhoog: false });
    k.bonus(5);
    k.prijs(NAAM[id][0], op.pot + M, "win", true, "flits");
    if (goed) lichtje();
    k.na(2, verder);
  };
  const erbij = (n: number, waard = M) => { op.n++; k.prijs(NAAM[op.id as Opdracht][0], waard); schade(n); };
  /** Per opdracht: waar je op schiet, en wat een treffer doet. */
  const werk: Record<Opdracht, { schoten(): readonly string[]; raak(id: string): void }> = {
    // Red drie dingen voor de straal ze meeneemt: hoe sneller, hoe meer
    abductie: { schoten: () => [op.doel], raak: () => { const w = Math.max(M, Math.round(30 - (g.time - op.t) * 1.2) * 100_000); op.pot += 500_000; Object.assign(op, { t: g.time, doel: k.kies(VIJF.filter((x) => x !== op.doel)) }); erbij(1 / 3, w); } },
    // Vijf marsmannetjes aan de bar, met drie vaten erboven
    kroeg: { schoten: () => [...(op.n < 5 ? MIDDEN : []), ...["ramp-l", "ramp-r", "baan-c"].filter((x) => !op.vaten.has(x))], raak: (id) => {
      if (MIDDEN.includes(id)) return erbij(0.2, 1.5 * M);
      op.vaten.add(id); k.prijs("KEG", (id === "baan-c" ? 6 : 4) * M, "bank", true);
      if (op.vaten.size === 3) { op.goed = op.n >= 5; k.na(1, klaar); }
    } },
    wapen: { schoten: () => [...VIJF, ...MIDDEN], raak: (id) => erbij(MIDDEN.includes(id) ? 0.1 : 0.2, MIDDEN.includes(id) ? 500_000 : M) },
    // Vier doelwitten, elk een keer
    toren: { schoten: () => ["ramp-l", "ramp-r", "baan-c", "ma-4"].filter((x) => !op.gehad.has(x)), raak: (id) => { op.gehad.add(id); erbij(0.25, 2 * M); } },
    vraag: { schoten: () => [HELLINGEN, BANEN, MIDDEN][op.soort], raak: () => erbij(op.soort === 2 ? 0.25 : 0.5, op.soort === 2 ? M : 2 * M) },
    film: { schoten: () => [...VIJF, ...MIDDEN], raak: (id) => erbij(MIDDEN.includes(id) ? 0.1 : 0.2) },
    parijs: { schoten: () => [...MIDDEN, ...BANEN, ...(op.n && op.gehad.size < 4 ? MARS : [])], raak: (id) => {
      if (!MARS.includes(id)) return erbij(BANEN.includes(id) ? 0.34 : 0.2);
      const w = [1, 1.5, 2, 5][op.gehad.size]; op.gehad.add(`para-${op.gehad.size}`); k.prijs("PARACHUTE MARTIAN", w * M);
    } },
    straal: { schoten: () => [...VIER, ...MIDDEN], raak: (id) => { erbij(MIDDEN.includes(id) ? 0.1 : 0.25, MIDDEN.includes(id) ? 2 * M : 4 * M); } },
    // Zes schermen: de banen starten een show, een helling zet de klep meteen omhoog
    tv: { schoten: () => [...BANEN, ...HELLINGEN], raak: (id) => { if (BANEN.includes(id)) { op.pot += 500_000; return erbij(1 / 6, 2 * M + Math.min(5, op.n) * 600_000); } op.goed = op.n >= 6; schade(1); } },
  };
  k.lamp(ALLE.map((x) => x), (i) => (op.id === ALLE[i] ? 3 : gedaan.has(ALLE[i]) ? 1 : 0));
  k.lamp(["fuel", "wapens", "schotel"], (i) => { const x = (["fuel", "wapens", "schotel"] as const)[i]; return GROEP[x].every((y) => gedaan.has(y)) ? 1 : kiezen.groep === x ? (op.id ? 1 : 2) : 0; });
  k.lamp(["straal-l1", "straal-l2"], () => (GROEP.fuel as readonly string[]).includes(op.id) ? 2 : 0);
  k.lamp(["straal-m", "straal-m1", "straal-m2"], () => (GROEP.schotel as readonly string[]).includes(op.id) ? 2 : 0);
  k.lamp(["straal-r1", "straal-r2"], () => (GROEP.wapens as readonly string[]).includes(op.id) ? 2 : 0);

  // ---------- Bonus Wave: na elke groep, met een zwevende 2X ----------
  const buit = k.telling("spel"), zweef = { plek: 0, keer: 2, gehad: new Set<number>() }, PLEK = [MIDDEN, ["ramp-l"], ["ramp-r"], ["baan-c"]];
  const golf = k.multiball({ naam: "BONUS WAVE", ballen: 4, redding: 12, begin: () => { Object.assign(zweef, { plek: 0, keer: 2 }); zweef.gehad.clear(); }, einde: () => { if (buit.n >= 40 && !moeders.n) k.na(1.5, () => moeder.start()); else k.na(1.5, verder); } });
  const pak = () => {
    const n = ++buit.n;
    if ([5, 10, 20, 25, 35].includes(n)) k.prijs("JACKPOT", 5 * M, "jackpot", true, "flits");
    else if (n === 15) lichtje();
    else if (n === 30) { extra.aan(); k.zeg("EXTRA BALL IS LIT", undefined, true); }
    else if (n === 40) { k.zeg("MOTHERSHIP IS READY", undefined, true); g.cue("letters"); }
  };
  const inGolf = (id: string) => {
    const raak = PLEK[zweef.plek].includes(id);
    k.prijs(raak ? `BONUS ITEM ${zweef.keer}X` : "BONUS ITEM", 250_000 * (raak ? zweef.keer : 1));
    pak();
    if (!raak) return;
    pak();
    zweef.gehad.add(zweef.plek);
    if (zweef.gehad.size === 4) { zweef.gehad.clear(); zweef.keer = Math.min(5, zweef.keer + 1); }
    zweef.plek = [0, 1, 2, 3].find((x) => !zweef.gehad.has(x) && x !== zweef.plek) ?? 0;
  };

  // ---------- Mothership: na 40 stuks buit ----------
  const moeders = k.telling("spel"), schip = { deel: 0, maat: 1 };
  const moeder = k.multiball({ naam: "MOTHERSHIP", ballen: 3, redding: 15, begin: () => { moeders.n++; Object.assign(schip, { deel: 0, maat: 1 }); }, einde: () => k.na(1.5, verder) });
  const inMoeder = (id: string) => { schip.deel += (VIJF.includes(id) ? 0.12 : 0.06) / schip.maat; k.prijs("MOTHERSHIP HIT", M); if (schip.deel < 1) return; schip.deel = 0; schip.maat++; k.prijs("SHIP DESTROYED", 10 * M, "super", true, "flits"); };
  k.lamp("moeder", () => (moeder.loopt ? 3 : moeders.n ? 1 : buit.n >= 40 ? 2 : 0));

  // ---------- Vangen: eerst aanzetten, dan vangen ----------
  const vang = k.telling("spel"), slot = k.licht({ lamp: "vang-aan", bij: [], blijft: true, doe: () => {} });
  const salvo = k.multiball({ naam: "CAPTURE MULTIBALL", ballen: 3, redding: 12, einde: () => { vang.n = 0; k.na(1.5, verder); } });
  const inSalvo = () => {
    salvo.n++;
    if (salvo.n <= 10) { k.prijs("JACKPOT", 500_000 + 110_000 * (salvo.n - 1), "jackpot"); if (salvo.n === 10) k.na(1, () => k.zeg("BIG SHIP", "HIT THE CENTER", true)); return; }
    if (salvo.n < 15) return k.prijs("BIG SHIP", M);
    salvo.n = 0; k.prijs("SUPER JACKPOT", 10 * M, "super", true, "flits"); lichtje();
  };
  k.alleenAls("vang", () => slot.is && vrij());
  k.bij("baan-c", () => { if (!slot.is && vrij()) k.na(1.2, () => { slot.aan(); k.zeg("CAPTURE IS LIT"); }); });
  k.bij("vang", () => { slot.uit(); vang.n++; if (vang.n < 3) k.prijs(`CAPTURE ${vang.n}`, 500_000 * vang.n, "lock", true); else salvo.start(); });
  k.lamp(["vang-1", "vang-2", "vang-3"], (i) => (salvo.loopt ? 3 : i < vang.n ? 1 : i === vang.n && slot.is ? 2 : 0));

  // ---------- Zeven marsmannetjes, dan de aanval ----------
  const strijd = { aan: false, n: 0 }, dood = { n: 3, ramp: 0 };
  const zeven = k.rij({ lampen: MARS, bij: MARS, blijft: true, als: () => !strijd.aan && !marsje.loopt, klaar: () => { aanval.aan(); k.zeg("MARTIAN ATTACK", "SHOOT THE SCOOP", true); g.cue("letters"); } });
  const aanval = k.licht({ lamp: "aanval", bij: "scoop", blijft: true, doe: () => { if (vrij()) eenmaal(() => { aanval.uit(); Object.assign(strijd, { aan: true, n: 0 }); k.houd = 1.6; k.zeg("MARTIAN ATTACK", "HIT 2 MARTIANS", true); g.cue("mode"); }); } });
  k.bij(MARS, () => { if (!strijd.aan || strijd.n >= 2) return; k.prijs("MARTIAN DOWN", M, "bank", true); if (++strijd.n === 2) k.na(0.9, () => k.zeg("THE RAMP IS UP", "SHOOT THE CENTER", true)); });
  k.bijSpel(() => { strijd.aan = false; });
  const marsje = k.multiball({ naam: "MARTIAN MULTIBALL", ballen: 2, redding: 12, begin: () => { strijd.aan = false; zeven.leeg(); Object.assign(dood, { n: 3, ramp: 0 }); }, einde: () => k.na(1.5, verder) });
  const inMars = (id: string) => {
    const groot = HELLINGEN.includes(id) && ++dood.ramp % 2 === 0;
    dood.n++;
    k.prijs(groot ? "BIG MARTIAN DOWN" : "MARTIAN DOWN", (groot ? 2 : 1) * M, "jackpot", true);
    if (dood.n === 10) lichtje();
  };

  // ---------- Stroke of Luck: vier banen onderin, dan het gat ----------
  const vier = k.rij({ lampen: ONDER, bij: ONDER, schuif: true, klaar: () => { geluk.aan(); k.zeg("STROKE OF LUCK", "SHOOT THE SCOOP", true); g.cue("letters"); } }), keren = k.telling("spel"), hypnoN = k.telling("spel");
  const geluk = k.licht({ lamp: "geluk", bij: "scoop", blijft: true, doe: () => { if (vrij()) eenmaal(() => {
    geluk.uit();
    k.houd = 1.4;
    if (++keren.n % 3 === 0) return hypno.start();
    k.kies([() => k.prijs("STROKE OF LUCK", 500_000, "gift", true), () => k.prijs("STROKE OF LUCK", 3 * M, "gift", true), () => raket(3), () => { k.zeg("STROKE OF LUCK", undefined, true); lichtje(); }, () => twee.start()])();
  }); } });
  const twee = k.multiball({ naam: "INSTANT MULTIBALL", ballen: 2, redding: 10, jackpot: VIER, punten: M, einde: () => k.na(1.5, verder) });
  const spiraal = { n: 0 }, hypno = k.multiball({ naam: "HYPNO MULTIBALL", ballen: 2, redding: 12, begin: () => { spiraal.n = 0; }, einde: () => k.na(1.5, verder) });
  const inHypno = () => { if (spiraal.n < 15) { spiraal.n++; k.prijs("HYPNO BEAM", 250_000); if (spiraal.n === 15) k.zeg("THE RAMP IS UP", "SHOOT THE CENTER", true); } };

  // ---------- Attack Mars ----------
  const eind = { fase: 0, n: 0, gehad: new Set<string>() };
  const finaleKlaar = () => lichten.n >= 9 && golven.n >= 3 && moeders.n > 0 && vrij();
  const finale = k.multiball({ naam: "ATTACK MARS", ballen: 3, redding: 30, begin: () => { Object.assign(eind, { fase: 1, n: 0 }); eind.gehad.clear(); }, einde: () => { lichten.n = golven.n = moeders.n = buit.n = 0; gedaan.clear(); op.id = ""; k.na(1.5, verder); } });
  const inFinale = (id: string) => {
    if (eind.fase === 1) { k.prijs("SHIP DOWN", 5 * M, "jackpot", true); if (++eind.n >= 3) eind.fase = 2; }
    else if (eind.fase === 2) { eind.gehad.add(id); k.prijs("TARGET LOCKED", 5 * M, "jackpot", true); if (eind.gehad.size === 4) { eind.fase = 3; k.na(1, () => k.zeg("BIG BRAIN", "SHOOT THE CENTER", true)); } }
  };
  k.lamp("finale", () => (finale.loopt ? 3 : finaleKlaar() ? 2 : 0));

  // ---------- De klep in het midden ----------
  const omhoog = () => (finale.loopt ? eind.fase === 3 : hypno.loopt ? spiraal.n >= 15 : vrij() && (finaleKlaar() || (strijd.aan ? strijd.n >= 2 : !!op.id && op.omhoog)));
  k.alleenAls("klap", omhoog);
  k.bij("klap", () => {
    k.houd = 0.5;
    if (finale.loopt) { Object.assign(eind, { fase: 1, n: 0 }); eind.gehad.clear(); return k.prijs("BIG BRAIN", 100 * M, "super", true, "flits"); }
    if (hypno.loopt) { spiraal.n = 0; if (hypnoN.n++) k.prijs("HYPNO BEAM DOWN", 15 * M, "win", true); else k.extraBal(); return; }
    if (finaleKlaar()) return finale.start();
    if (strijd.aan) return marsje.start();
    klaar();
  });

  // ---------- Wat telt er nu ----------
  /** De schoten die nu iets waard zijn. */
  const nu = (): readonly string[] => {
    if (finale.loopt) return eind.fase === 1 ? MIDDEN : eind.fase === 2 ? VIER.filter((x) => !eind.gehad.has(x)) : [];
    if (golf.loopt || moeder.loopt) return [...VIJF, ...MIDDEN];
    if (salvo.loopt) return salvo.n < 10 ? [...VIJF, ...MIDDEN] : MIDDEN;
    if (marsje.loopt) return VIJF;
    if (hypno.loopt) return spiraal.n < 15 ? MIDDEN : [];
    if (twee.loopt) return VIER;
    if (strijd.aan) return strijd.n < 2 ? MARS : [];
    return op.id && !op.omhoog && !finaleKlaar() ? werk[op.id].schoten() : [];
  };
  k.bij([...VIJF, ...MIDDEN, ...MARS], (id) => {
    if (!op.id && vrij() && !k.begin) verder();
    if (!nu().includes(id) || strijd.aan && vrij()) return;
    if (finale.loopt) inFinale(id); else if (golf.loopt) inGolf(id); else if (moeder.loopt) inMoeder(id); else if (salvo.loopt) inSalvo(); else if (marsje.loopt) inMars(id); else if (hypno.loopt) inHypno(); else if (!twee.loopt && op.id) werk[op.id].raak(id);
  });
  k.bij(BOVEN, () => verder());
  // Alien Abduction: ben je te laat, dan is hij weg en krijg je dat lampje niet meer
  const tik = k.tick.bind(k);
  k.tick = (dt) => { tik(dt); if (op.id === "abductie" && vrij() && !op.omhoog && !strijd.aan && g.time - op.t > 22) { Object.assign(op, { goed: false, t: g.time, doel: k.kies(VIJF.filter((x) => x !== op.doel)) }); k.zeg("IT GOT AWAY"); g.cue("lose"); } };

  k.lamp(VIJF.map((x) => `pijl-${x}`), (i) => (super10.is && i < 4 ? 3 : golf.loopt && PLEK[zweef.plek].includes(VIJF[i]) ? 3 : nu().includes(VIJF[i]) || VIJF[i] === "baan-c" && slot.is && vrij() ? 2 : 0));
  k.lamp("pijl-klap", () => (omhoog() || golf.loopt && !zweef.plek ? 3 : MIDDEN.some((x) => nu().includes(x)) ? 2 : 0));
  k.lamp("pijl-scoop", () => (vrij() ? Math.max(extra.stand, aanval.stand, geluk.stand) : 0));
  k.regel(() => (kiezen.open && k.begin && !op.id ? (kiezen.groep === "fuel" ? "FUEL OR WEAPONS" : "WEAPONS OR FUEL") : omhoog() ? "SHOOT THE CENTER" : strijd.aan ? "HIT 2 MARTIANS" : op.id ? `${NAAM[op.id][1]} ${Math.min(99, Math.round(op.deel * 100))}%` : null));
  k.wil(() => { const n = nu(), m = MIDDEN.some((x) => n.includes(x)); return [...(omhoog() ? ["klap"] : []), ...(vrij() && (extra.is || aanval.is || geluk.is) ? ["scoop"] : []), ...n, ...(m ? ["klap"] : []), "baan-c", ...MARS, ...VIER]; });
  return { op, start, schade, klaar, kiezen, gedaan, lichten, raketten, rondjes, golf, golven, buit, zweef, moeder, moeders, vang, slot, salvo, zeven, aanval, strijd, marsje, vier, geluk, extra, twee, hypno, finale, super10, eerste: (i: number) => { knipper = i; eerste.zet(i); } };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "mars",
  indeling: indeling(stukken, lampen, mik), mik,
  punten: { bumper: 10_000, sling: 2_000, doel: 10_000, baan: 20_000, helling: 50_000, gat: 20_000, spinner: 0, onder: 10_000 },
  namen: {
    "baan-l": ["LINKER BAAN", "LEFT ORBIT"], "baan-r": ["RECHTER BAAN", "RIGHT ORBIT"], "ramp-l": ["LINKER RAMP", "LEFT RAMP"], "ramp-r": ["RECHTER RAMP", "RIGHT RAMP"], "baan-c": ["VANGBAAN", "CAPTURE LANE"], scoop: ["HET GAT", "THE SCOOP"], klap: ["HET MIDDEN", "THE CENTER"],
    ...Object.fromEntries(MIDDEN.map((id) => [id, ["HET MIDDEN", "THE CENTER"] as const])), ...Object.fromEntries(MARS.map((id) => [id, ["MARSMANNETJE", "MARTIAN"] as const])),
  },
  spel, uitleg,
  vrij: { klap: (s) => { if (!s.op.id) s.start("film"); s.op.omhoog = true; } },
});
