// Hook (Data East, 1992): de achtbaan links, de schedel in het midden, en een multiball die je zelf op gang schiet.
import type { Ball, Lamp } from "../../types";
import type { Kit } from "../kit";
import { bak, bovenbanen, bumpers, doel, doelen, gat, helling, indeling, kom, lamp, muur, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const GEEL = "#ffc93c", ROOD = "#ff4a34", GROEN = "#54e08a", WIT = "#fff4e0", BLAUW = "#5cc8ff", ORANJE = "#ff9330", PAARS = "#e08cff";
const MILJOEN = 1_000_000;
type Plek = readonly [x: number, y: number];

export const STAD = ["stad-1", "stad-2", "stad-3", "stad-4"], TOP = ["top-1", "top-2", "top-3"], POT = ["pot-1", "pot-2", "pot-3"];
export const NEGEN = ["a-1", "a-2", "a-3", "b-1", "b-2", "b-3", "c-1", "c-2", "c-3"];
/** Drie potten in de schietbaan, van zacht naar hard. Elke pot vangt de bal alleen als hij langzamer gaat dan `max`: zo kies je met je schietkracht. */
export const POTTEN = [[566, 572, 385], [566, 468, 385], [566, 364, 480]] as const;
/** Het gat rechtsonder: daar komt alles weer boven wat in de schedel of in een pot valt. */
const BEURT = [474, 640] as const, SPUW = [-170, 260] as const;
/** Hier komt de draadbaan uit de klokkenwinkel op de achtbaan, en hier komt de achtbaan in de goot van de rechterhelling. */
const ERBIJ = [398, 262, 53] as const, GOOT = [517, 664, 30] as const;

const banen = bovenbanen(TOP, { x: 196, y: 215, stap: 54 });
const stukken: Stuk[] = [
  bak({ kickback: true }),
  { ...banen, walls: banen.walls!.filter((w) => w.id !== "klep") }, muur([152, 59], [168, 150], [196, 215]),
  ...POTTEN.map(([x, y, max], i) => gat(POT[i], x, y, { r: 15, max, naar: BEURT, uit: SPUW })),
  // Links: de achtbaan. Een hele spiraal boven het veld, en dan naar de goot rechts.
  helling("achtbaan", 118, 530, {
    hoek: -0.18, half: 26, lang: 150, top: 86, draad: 0.77, made: 0.55,
    via: [[74, 322, 88], [66, 262, 88], [72, 205, 88], [95, 155, 88], [135, 118, 87.5], [190, 94, 87], [250, 85, 86.5], [315, 88, 86], [375, 104, 85.5], [425, 134, 85], [455, 180, 84], [463, 235, 83], [450, 292, 82], [418, 344, 80.5], [370, 384, 79], [308, 405, 77], [245, 402, 75], [190, 380, 72.5], [150, 340, 70], [132, 290, 67], [135, 240, 64.5], [158, 198, 62], [200, 172, 60], [255, 163, 58], [312, 170, 56.5], [360, 196, 55]],
    naar: [[386, 230, 54], ERBIJ, [406, 300, 50], [415, 350, 46], [429, 408, 42.5], [446, 466, 39.5], [466, 524, 36.5], [486, 578, 34], [504, 622, 32], GOOT],
  }),
  muur([22, 490], [86, 522], [78, 542]), muur([150, 519], [138, 458], [134, 452]),
  // Daarnaast de baan naar de klokkenwinkel, met drie doelen. Een draadbaan brengt de bal weer terug.
  doelen(["c-3", "c-2", "c-1"], [134, 450], [123, 366], { tussen: 2, diep: 7 }),
  { ...gat("klok", 104, 178, { r: 20 }), walls: muur([123, 362], [98, 290], [73, 215], [72, 166], [92, 140], [120, 140], [136, 166], [152, 225], [188, 314]).walls, schoten: { klok: { x: 176, y: 404, z: 8, r: 54, hoek: -0.35 } } },
  { ramps: [{ id: "draad", inLayer: 1, half: 14, made: 0.1, outMax: 260, wireFrom: 0.02, path: [[104, 178, 108], [118, 152, 107], [152, 138, 105], [210, 146, 101], [268, 166, 93], [320, 192, 82], [360, 218, 69], [384, 242, 58], ERBIJ] }] },
  muur([196, 257], [188, 314], [192, 386]),
  // Midden: de schedel, met aan elke kant drie doelen
  doelen(["a-1", "a-2", "a-3"], [238, 462], [262, 536], { tussen: 2, diep: 6 }), doelen(["b-3", "b-2", "b-1"], [340, 538], [383, 438], { tussen: 2, diep: 6 }),
  muur([239, 458], [260, 428], [304, 410], [386, 434]),
  muur([268, 536], [270, 512], [286, 498], [316, 498], [332, 512], [335, 536]), gat("schedel", 301, 522, { r: 18, naar: BEURT, uit: SPUW }),
  bumpers([214, 318], [304, 312], [262, 366]),
  // Rechts: de helling, en daarnaast de baan langs de wand naar boven
  helling("krokodil", 452, 388, {
    hoek: 0.35, half: 25, lang: 125, top: 56, made: 0.6, draad: 1,
    via: [[501, 242, 58], [502, 224, 59], [506.5, 207.5, 59.5], [518.5, 195.5, 60], [535, 191, 60], [551.5, 195.5, 59.5], [563.5, 207.5, 59], [568, 224, 58]],
    naar: [[565, 258, 56], [554, 298, 53], [540, 346, 50], [531, 410, 46], [527, 480, 42], [525, 550, 38], [522, 610, 34], GOOT, [505, 720, 25], [488, 776, 20]],
  }),
  muur([425, 380], [444, 330], [484, 256], [478, 206], [440, 174], [400, 182], [358, 215]), muur([479, 399], [491, 350], [497, 262], [484, 256]),
  { sensors: [{ id: "baan-r", ax: 493, ay: 330, bx: 546, by: 330, dir: [0, -1] }], schoten: { "baan-r": { x: 514, y: 410, z: 8, hoek: 0.45 } } },
  // Links en rechts onder: de piratenstad, het gat waar de opdrachten beginnen, en het doel ernaast
  doelen([...STAD].reverse(), [71, 676], [75, 546], { drop: true }), muur([22, 716], [67, 682]),
  kom("beurt", ...BEURT, { hoek: 0.56, breed: 56, r: 18, uit: SPUW }), muur([546, 566], [494, 608]), muur([490, 667], [499, 679]),
  doel("slinger", 510, 690, { hoek: 0.8, breed: 30 }), muur([521, 701], [546, 730]),
];
export const LADDER = [250_000, 500_000, 750_000, MILJOEN, 2 * MILJOEN, 3 * MILJOEN], X = [2, 4, 6, 8, 10];
/** De zes opdrachten, van boven naar onder zoals ze op de vlag staan. */
export const BEURTEN = ["maalx", "twintig", "snel", "krok", "vijf", "bumpers"] as const;
export const VAKJES: readonly Plek[] = [[395, 733], [380, 757], [364, 780.5], [348.5, 803], [333, 824.5], [318, 846]], SCHUIN = 0.38;
/** De negen schatkisten naast de doelen. */
export const KISTEN: readonly Plek[] = [[212, 500], [222, 526], [233, 552], [383, 492], [377, 522], [365, 550], [165, 386], [170, 415], [174, 445]];
/** De treden van de achtbaan staan op het dek van het schip. */
export const TREDEN = LADDER.map((_, i) => [120 + (i % 2) * 42 + (i >> 1) * 6, 604 - (i % 2) * 6 + (i >> 1) * 25] as Plek);
const KLEUR = { maalx: GROEN, twintig: ROOD, snel: PAARS, krok: ORANJE, vijf: PAARS, bumpers: "#ffe08a" }, TEKST = { maalx: "MAX X", twintig: "20 MIL", snel: "FAST", krok: "CROC", vijf: "5 MIL", bumpers: "BUMPERS" };

const lampen: Lamp[] = [
  ...LADDER.map((n, i) => lamp(`trap-${i + 1}`, ...TREDEN[i], { shape: "balk", size: 17, angle: -0.14, label: n < MILJOEN ? `${n / 1000}K` : `${n / MILJOEN}M`, color: i < 3 ? GEEL : i < 5 ? ORANJE : ROOD, ink: "#000000", fontSize: 11 })),
  lamp("pijl-achtbaan", 114, 566, { shape: "pijl", size: 11, angle: -0.35, color: ROOD }), lamp("pijl-klok", 196, 466, { shape: "pijl", size: 11, angle: -0.35, color: GROEN }),
  lamp("vlam-1", 283, 606, { shape: "vlam", size: 14, color: ROOD }), lamp("vlam-2", 319, 606, { shape: "vlam", size: 14, color: ROOD }),
  ...NEGEN.map((id, i) => lamp(`${id}-lamp`, ...KISTEN[i], { shape: "balk", size: 9.5, color: GEEL })),
  lamp("uur-1", 408, 416, { size: 11.5, label: "AM", color: GEEL, ink: "#000000", fontSize: 11 }), lamp("uur-2", 480, 420, { size: 11.5, label: "PM", color: GEEL, ink: "#000000", fontSize: 11 }), lamp("uur-3", 428, 474, { size: 11.5, color: GEEL, ink: "#000000" }),
  lamp("pijl-krokodil", 402, 527, { shape: "pijl", size: 11, angle: 0.42, color: ROOD }), lamp("pijl-baan-r", 446, 534, { shape: "pijl", size: 11, angle: 0.48, color: ORANJE }),
  ...["1", "2", "3"].map((l, i) => lamp(`slag-${i + 1}`, 433 - i * 14, 561 + i * 27, { size: 11, label: l, color: "#ffe9b0", ink: "#000000", fontSize: 14 })),
  lamp("bangarang", 417, 705, { shape: "pijl", size: 14, angle: 0.55, color: GEEL }),
  ...BEURTEN.map((id, i) => lamp(`be-${id}`, ...VAKJES[i], { shape: "balk", size: 22, angle: SCHUIN, label: TEKST[id], color: KLEUR[id], ink: "#000000", fontSize: TEKST[id].length > 6 ? 9.5 : 12 })),
  lamp("pijl-beurt", 450, 668, { shape: "pijl", size: 11, angle: 0.6, color: GEEL }),
  lamp("kaap-geld", 43, 578, { size: 12, label: "10M", color: GEEL, ink: "#000000" }), lamp("kaap-bal", 43, 612, { size: 12, label: "EB", color: GEEL, ink: "#000000" }),
  ...X.map((x, i) => lamp(`x-${x}`, [244, 254, 314, 324, 284][i], [962, 931, 931, 962, 947][i], { shape: "vlam", size: 13.5, angle: [-0.95, -0.3, 0.3, 0.95, 0][i], label: `${x}X`, color: GROEN, ink: "#000000", fontSize: 10 })),
  ...TOP.map((id, i) => lamp(`${id}-lamp`, 223 + i * 54, 190, { size: 9.5, color: GEEL })), ...POT.map((id, i) => lamp(`${id}-lamp`, 566, POTTEN[i][1] + 34, { size: 11, label: String(i + 1), color: GEEL, ink: "#000000" })),
  lamp("kick", 41, 822, { shape: "pijl", size: 11, color: ROOD }), lamp("knikker-l", 41, 784, { size: 11, color: BLAUW }), lamp("knikker-r", 527, 796, { size: 11, color: BLAUW }),
  lamp("opnieuw", 284, 992, { size: 13, color: ROOD }),
];
const ALLES = ["achtbaan", "krokodil", "klok", "schedel", "baan-r", "beurt", "slinger", ...NEGEN, ...STAD, ...TOP, "b1", "b2", "b3", "in-l", "in-r"];

export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = 2_500; k.maxBonus = 100;
  k.bij(ALLES, () => k.bonus());

  // ---------- Afschieten: drie potten met een nummer ----------
  const klokNr = g.layout.holes.findIndex((h) => h.id === "klok"), mikPot = k.telling("bal", 1), toon = k.telling("bal");
  const af = { los: false, wacht: false };
  /** Verdeelt de start van de multiball: 1 en 2 zijn de twee schoten op een pot. */
  const fase = k.telling("bal");
  const nieuw = (): Ball => ({ x: g.layout.plunger.x, y: g.layout.plunger.y, vx: 0, vy: 0, layer: 0, z: 0, vz: 0, ramp: -1, s: 0, u: 0, v: 0, w: 0, made: false, held: 0, hole: -1, free: 0, onPlunger: true, restX: 0, restY: 0, rest: 0, trail: [] });
  /** Waar op een baan een plek ligt, gemeten langs de baan. */
  const langs = (nr: number, [x, y]: readonly number[]) => { const t = g.tracks[nr]; let best = 0, d = 1e9; for (let i = 0; i <= t.n; i++) { const q = Math.hypot(t.x[i] - x, t.y[i] - y); if (q < d) { d = q; best = i * t.ds; } } return best; };
  let erbij = 0, goot = 0;
  const kijk = () => {
    if (!goot) { erbij = langs(0, ERBIJ); goot = langs(2, GOOT); }
    if (af.wacht && !g.waiting) af.los = true;
    af.wacht = g.waiting;
    for (const b of g.balls) {
      // De bal in de klokkenwinkel wacht tot jij geschoten hebt. Daarna gaat hij omhoog naar de draadbaan.
      if (b.held > 0 && b.hole === klokNr) { if (fase.n || opSlot.is) b.held = 2; else if (b.held < 0.03) Object.assign(b, { held: 0, hole: -1, free: 0.45, ramp: 1, s: 2, u: 0, w: 0, v: 400, made: false }); }
      // Een bal die de kast zelf afschiet, gaat altijd helemaal naar boven
      if (!af.los && !b.onPlunger && b.x > 548 && b.y > 880 && b.vy < 0 && b.vy > -1400) b.vy = -1500;
      for (const [van, naar, s] of [[1, 0, erbij], [0, 2, goot]]) { const rest = g.tracks[van].length - b.s; if (b.ramp === van && rest < 45) Object.assign(b, { ramp: naar, s: s - rest, made: true }); }
    }
    k.na(0.01, kijk);
  };
  k.bijBal(() => { af.los = af.wacht = false; mikPot.n = Math.floor(g.rng() * 3); if (!houdBonus.n) k.bonusTel = 0; houdBonus.n = 0; g.locked = {}; kijk(); });
  for (const p of POT) k.alleenAls(p, () => af.los);
  const mis = () => {
    if (!af.los) return;
    af.los = false;
    if (fase.n) return potKlaar(false);
    if (k.begin) k.prijs("MISSED", 100_000 * g.ballNr);
  };
  k.bij([...TOP, ...NEGEN, "b1", "b2", "b3", "baan-r", "klok", "schedel", "in-l", "in-r", "uit-l", "uit-r"], mis);
  k.bij(POT, (id) => {
    af.los = false;
    const nr = POT.indexOf(id);
    k.houd = 0.8;
    cadeau();
    if (fase.n) return potKlaar(nr === mikPot.n || (fase.n === 1 && nr === 0), id);
    if (nr === mikPot.n) k.prijs("SKILL SHOT", (g.ballNr + 1) * MILJOEN, "skill", true, "flits"); else k.prijs("WRONG POT", 100_000 * g.ballNr);
  });
  k.lamp(POT.map((p) => `${p}-lamp`), (i) => ((fase.n || toon.n || k.begin) && mikPot.n === i ? 3 : 0));

  // ---------- Baantjes bovenin ----------
  const houdBonus = k.telling("spel");
  const zetX = (n: number) => { k.bonusKeer = n; if (n >= 10) houdBonus.n = 1; k.zeg(`BONUS ${n}X`, n >= 10 ? "BONUS IS HELD" : undefined); g.cue("bank"); };
  const boven = k.rij({ lampen: TOP.map((t) => `${t}-lamp`), bij: TOP, schuif: true, per: "bal", klaar: () => (k.bonusKeer >= 10 ? k.prijs("TOP LANES", MILJOEN) : zetX(k.bonusKeer < 2 ? 2 : k.bonusKeer + 2)) });

  // ---------- Links: de achtbaan, en de piratenstad die hem hoger zet ----------
  const trede = k.telling("bal"), sinds = k.licht({ bij: [], per: "bal", doe() {} });
  const hoger = () => { trede.n = Math.min(5, trede.n + 1); sinds.uit(); sinds.aan(15); }, waarde = () => LADDER[trede.n];
  k.bij("achtbaan", () => { if (!jackpot(0)) k.prijs("WINDCOASTER", waarde(), "bank", trede.n > 3); hoger(); });
  k.lamp(LADDER.map((_, i) => `trap-${i + 1}`), (i) => (i < trede.n ? 1 : i === trede.n ? 2 : 0));
  const zakt = () => { if (trede.n && !sinds.is) { trede.n = trede.n === 5 ? 0 : trede.n - 1; if (trede.n) sinds.aan(15); } k.na(0.1, zakt); };
  k.bijBal(zakt);
  const kaap = k.licht({ bij: [], per: "bal", doe() {} }), buit = k.telling("bal");
  const stad = k.rij({ lampen: ["n1", "n2", "n3", "n4"], bij: STAD, klaar: () => {
    g.raise(...STAD); hoger();
    if (kaap.is) { kaap.uit(); if (buit.n) k.extraBal(); else k.prijs("PIRATE TOWN", 10 * MILJOEN, "win", true, "flits"); k.punt(waarde()); } else k.prijs("PIRATE TOWN", waarde(), "win");
    hoger();
  } });
  const zetStad = (n: number) => { stad.zet(n); STAD.forEach((id, i) => (i < n ? g.drop(id) : g.raise(id))); };
  const kaapNu = (wat = +(g.rng() < 0.4)) => { buit.n = wat; kaap.aan(12); k.zeg("PIRATE MODE", wat ? "TARGETS: EXTRA BALL" : "TARGETS: 10 MILLION", true); g.cue("mode"); };
  k.bij(["krokodil", "schedel", ...NEGEN], () => { if (!kaap.is && !fase.n && g.rng() < 0.05) k.na(1.2, () => kaapNu()); });
  k.lamp("kaap-geld", () => (kaap.is && !buit.n ? 3 : 0)); k.lamp("kaap-bal", () => (kaap.is && buit.n ? 3 : 0));

  // ---------- Negen doelen, dan brandt het slot in de klokkenwinkel ----------
  const drie = k.rij({
    lampen: NEGEN.map((id) => `${id}-lamp`), bij: NEGEN, blijft: true, als: () => !multi.loopt && !fase.n,
    raak: (i) => { const r = Math.floor(i / 3) * 3; if (drie.vol || ![0, 1, 2].every((x) => drie.vak[r + x])) return; k.prijs("TARGET BANK", MILJOEN); },
    klaar: () => { k.prijs("LOCK IS LIT", 2 * MILJOEN, "letters", true); slot.aan(); },
  });
  const cadeau = () => { const i = [6, 7, 8, 0, 1, 2, 3, 4, 5].find((n) => !drie.vak[n]); if (i !== undefined) drie.raak(i); };
  const slot = k.licht({ bij: "klok", doe: () => begin() });

  // ---------- De start: een bal in de klokkenwinkel, en jij schiet op een pot ----------
  const kans = k.licht({ bij: "klok", per: "bal", doe: () => begin(true) });
  function begin(opnieuw = false) {
    slot.uit(); drie.leeg(); fase.n = 1; k.houd = 2; mikPot.n = opnieuw ? Math.floor(g.rng() * 3) : 1;
    k.zeg("HIT THE LIT POT", `NUMBER ${mikPot.n + 1}`, true); g.cue("lock");
    k.na(0.6, () => { if (!g.waiting) g.balls.push(nieuw()); });
  }
  function potKlaar(raak: boolean, id?: string) {
    if (fase.n === 1 && raak) {
      fase.n = 2; k.houd = -1; mikPot.n = [0, 1, 2].filter((i) => POT[i] !== id)[Math.floor(g.rng() * 2)];
      k.zeg("3-BALL IS YOURS", `ONE MORE: POT ${mikPot.n + 1}`, true); g.cue("skill");
      return k.na(0.8, () => { if (!g.waiting) g.balls.push(nieuw()); });
    }
    const drieB = fase.n === 2;
    fase.n = 0; k.houd = 0.8;
    multi.o.ballen = drieB ? 3 : 2; multi.o.naam = drieB ? "3-BALL MULTIBALL" : "2-BALL MULTIBALL";
    multi.start(POT); jp.aan = drieB;
    laatLos();
    if (!drieB) k.na(1.6, () => k.zeg("RELOCK A BALL", "IN THE CLOCK SHOP"));
    if (drieB && raak) k.na(1, () => k.prijs("BANGARANG BONUS", 10 * MILJOEN, "super", true, "flits"));
  }
  const laatLos = () => g.balls.forEach((b) => { if (b.held > 0 && b.hole === klokNr) b.held = 0.5; });

  // ---------- Multiball: jackpots om en om op de hellingen ----------
  const jp = { aan: false, zij: 0, paar: 0, extra: 0, n: 0 };
  const jpWaard = () => (5 + 5 * jp.paar + jp.extra) * MILJOEN;
  const opSlot = k.licht({ bij: ["achtbaan", "krokodil"], per: "bal", doe: () => { laatLos(); jp.aan = true; multi.o.naam = "3-BALL MULTIBALL"; g.serve(1); g.protect(8); k.zeg("3-BALL MULTIBALL", undefined, true, "ballen"); g.cue("multiball"); } });
  k.bij("klok", () => {
    if (multi.loopt && !jp.aan && !opSlot.is && g.inPlay > 1) { k.houd = 2; opSlot.aan(12); k.zeg("BALL RELOCKED", "SHOOT A RAMP", true); g.cue("lock"); }
    else if (!multi.loopt && !fase.n && !slot.is) cadeau();
  });
  /** Pakt de jackpot op deze helling, als hij daar brandt. */
  function jackpot(zij: number) {
    if (!multi.loopt || !jp.aan || jp.zij !== zij || opSlot.is) return false;
    k.prijs("JACKPOT", jpWaard(), "jackpot", true, "flits");
    jp.n++; jp.extra = 0; jp.zij = 1 - zij; if (zij) jp.paar++;
    return true;
  }
  k.bij(["b1", "b2", "b3", ...NEGEN], () => { if (multi.loopt && jp.aan) jp.extra++; });
  const multi = k.multiball({
    ballen: 3, redding: 10,
    begin: () => Object.assign(jp, { aan: false, zij: 0, paar: 0, extra: 0, n: 0 }),
    einde: () => { opSlot.uit(); laatLos(); if (jp.aan && !jp.n) { kans.aan(12); k.zeg("MULTIBALL RESTART", "SHOOT CLOCK SHOP"); } jp.aan = false; },
  });
  const jpOp = (zij: number) => (multi.loopt && jp.aan && jp.zij === zij ? 3 : opSlot.is ? 3 : 0);
  k.lamp("pijl-achtbaan", () => jpOp(0)); k.lamp("pijl-krokodil", () => jpOp(1)); k.lamp("pijl-klok", () => (slot.is || kans.is || klokken.loopt || aftellen.loopt ? 3 : 0));

  // ---------- Rechts: AM, PM en Shoot Clocks; en drie slagen in de baan ----------
  const apart = k.telling("bal"), klokken = k.modus({ naam: "SHOOT CLOCKS", sec: 15, schoten: ["klok", "krokodil"], punten: 5 * MILJOEN });
  const uur = k.rij({ lampen: ["uur-1", "uur-2", "uur-3"], raak: (i) => k.zeg(["AM", "PM", "CLOCKS"][i]), klaar: () => { klokken.start(); apart.n += 5 * MILJOEN; } });
  k.bij("krokodil", () => { if (jackpot(1) || klokken.loopt) return; uur.volgende(); });
  const slag = k.rij({ lampen: ["slag-1", "slag-2", "slag-3"], volgende: "baan-r", raak: (i) => { if (i < 2) k.zeg(`STRIKE ${i + 1}`); }, klaar: () => k.prijs("HOME RUN", 5 * MILJOEN, "win", true) });

  // ---------- De schedel zet een opdracht klaar, het gat rechts start hem ----------
  const kies = k.telling("spel"), klaar = k.licht({ bij: "beurt", doe: () => { k.houd = 1.3; start(); } });
  const gedaan = k.rij({ lampen: BEURTEN.map((id) => `be-${id}`), blijft: true, klaar() {} }), pops = k.telling("bal");
  k.bij("beurt", () => { if (!gestart.n) k.prijs("MYSTERY", k.kies([5, 6, 7, 8, 9, 10]) * 50_000); gestart.n = 0; });
  const gestart = { n: 0 };
  const krok = k.modus({ naam: "CROC TIME", sec: 10, schoten: "krokodil", nodig: 1, punten: 15 * MILJOEN });
  const snel = k.modus({ naam: "FAST SCORING", sec: 15, schoten: [], punten: 0 });
  const twintig = k.modus({ naam: "SKULL 20 MIL", sec: 10, schoten: "schedel", nodig: 1, punten: 20 * MILJOEN });
  const aftellen = k.modus({ naam: "BANGARANG", sec: 30, schoten: ["achtbaan", "klok", "schedel", "baan-r"], punten: 5 * MILJOEN });
  const doet: Record<(typeof BEURTEN)[number], () => void> = {
    bumpers: () => { pops.n = 1; k.zeg("BUMPERS ARE LIT", "50.0 EACH", true); g.cue("gift"); }, vijf: () => k.prijs("5 MILLION", 5 * MILJOEN, "gift", true), krok: () => krok.start(),
    snel: () => snel.start(), twintig: () => twintig.start(), maalx: () => zetX(10),
  };
  const verder = () => { for (let i = 0; i < 6; i++) { kies.n = (kies.n + 1) % 6; if (!gedaan.vak[kies.n]) return; } };
  function start() {
    gestart.n = 1;
    if (gedaan.vol) { gedaan.leeg(); return aftellen.start(); }
    const i = kies.n; gedaan.raak(i); doet[BEURTEN[i]](); if (!gedaan.vol) verder();
  }
  k.bij(["b1", "b2", "b3"], () => { if (pops.n) k.punt(50_000); if (!gedaan.vol) verder(); });
  k.bij(ALLES, () => { if (snel.loopt) { apart.n += 500_000; k.zeg("FAST SCORING", apart.n); } });
  k.bij("schedel", () => { k.houd = 0.7; boven.volgende(); if (!twintig.loopt && !klaar.is && !aftellen.loopt) { klaar.aan(); k.zeg(gedaan.vol ? "BANGARANG IS LIT" : "MODE IS LIT", "SHOOT RIGHT SCOOP"); g.cue("bank"); } });
  const modi: Record<string, { loopt: boolean } | undefined> = { krok, snel, twintig };
  k.lamp(BEURTEN.map((id) => `be-${id}`), (i) => (modi[BEURTEN[i]]?.loopt ? 3 : gedaan.vak[i] ? 1 : kies.n === i ? 2 : 0));
  k.lamp(["vlam-1", "vlam-2"], (i) => (twintig.loopt || aftellen.loopt ? 3 : i && !klaar.is ? 2 : 0));
  k.lamp("bangarang", () => (aftellen.loopt ? 3 : gedaan.vol ? 2 : 0));
  /** Krokodiltijd loopt in tien tellen van 15 naar 10 miljoen. */
  const tikt = () => { if (krok.loopt) krok.o.punten = Math.round((10 + krok.over / 2) * 10) * 100_000; k.na(0.1, tikt); };
  k.bijBal(tikt);
  // De punten van Fast Scoring en Shoot Clocks komen pas bij de bonus
  k.bonusPunten = () => k.bonusTel * k.bonusPer * k.bonusKeer + apart.n;

  // ---------- Buitenbanen ----------
  const kick = k.kickback("kick", false), kant = k.telling("spel");
  k.bijBal(() => kick.aan());
  k.bij("slinger", () => { if (!kick.is) { kick.aan(); k.zeg("KICKBACK IS LIT"); g.cue("bank"); } });
  k.bijFlip(() => { kant.n = 1 - kant.n; });
  k.lamp(["knikker-l", "knikker-r"], (i) => +(kant.n === i));
  k.bij(["uit-l", "uit-r"], (id) => { const raak = (id === "uit-l" ? 0 : 1) === kant.n; k.prijs(raak ? "I LOST MY MARBLES" : "BIG SCORE", (raak ? 500_000 : 250_000) * g.ballNr); });

  k.wil(() => {
    if (kaap.is) return STAD.filter((_, i) => !stad.vak[i]);
    if (krok.loopt) return ["krokodil"];
    if (twintig.loopt) return ["schedel"];
    if (slot.is || kans.is) return ["klok"];
    if (multi.loopt) return !jp.aan && !opSlot.is ? ["klok"] : opSlot.is ? ["achtbaan", "krokodil"] : [jp.zij ? "krokodil" : "achtbaan"];
    if (klaar.is) return ["beurt"];
    return ["schedel", ...NEGEN.slice(0, 6).filter((_, i) => !drie.vak[i]), "klok", "achtbaan", "krokodil"];
  });
  k.regel(() => (kaap.is ? `PIRATE MODE ${Math.ceil(kaap.over)}` : opSlot.is ? `SHOOT A RAMP ${Math.ceil(opSlot.over)}` : kans.is ? `RESTART ${Math.ceil(kans.over)}` : slot.is ? "LOCK IS LIT" : klaar.is ? "MODE IS LIT" : null));
  return { af, fase, mikPot, toon, trede, sinds, kaapNu, kaap, buit, zetStad, drie, slot, kans, multi, jp, opSlot, begin, klokken, uur, slag, klaar, gedaan, kies, krok, snel, twintig, aftellen, pops, kick, boven, apart, kant, stad };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "hook", indeling: { ...indeling(stukken, lampen, mik), plunger: { x: 566, y: 1024, left: 548, min: 850, max: 1510 } }, mik,
  punten: { bumper: 10_000, sling: 5_000, doel: 50_000, baan: 50_000, helling: 0, gat: 50_000, spinner: 1_000, onder: 10_000 },
  namen: {
    achtbaan: ["DE ACHTBAAN", "WINDCOASTER"], klok: ["KLOKKENWINKEL", "CLOCK SHOP"], schedel: ["DE SCHEDEL", "THE SKULL"], krokodil: ["RECHTS OMHOOG", "RIGHT RAMP"], "baan-r": ["RECHTER BAAN", "RIGHT ORBIT"], beurt: ["RECHTER GAT", "RIGHT SCOOP"], slinger: ["RECHTER DOEL", "RIGHT TARGET"],
    ...Object.fromEntries(STAD.map((id) => [id, ["PIRATENSTAD", "PIRATE TOWN"] as const])), ...Object.fromEntries(NEGEN.map((id) => [id, ["EEN DOEL", "A TARGET"] as const])),
  },
  spel, uitleg,
});
