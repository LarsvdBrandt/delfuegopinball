// Maverick The Movie (Data East, 1994): poker met valdoelen. Maak de hand die knippert, verdien fiches, en leg ballen op slot in het rad van de raderboot.
import type { Lamp, RampSpec } from "../../types";
import type { Kit, Modus } from "../kit";
import { bak, bovenbanen, bumpers, doel, doelen, gat, helling, indeling, lamp, muur, rij, type Stuk, zijflipper } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const GOUD = "#ffc53a", ROOD = "#ff4032", GROEN = "#5fe07a", WIT = "#fff3dc", BLAUW = "#58c4ff", ORANJE = "#ff9430";
const M = 1_000_000, reeks = (voor: string, n: number) => Array.from({ length: n }, (_, i) => `${voor}-${i + 1}`);
/** De vier rijen valdoelen en de twee losse doelen: samen negentien kaarten. */
export const TWEE = ["twee-l", "twee-r"], ACHT = reeks("acht", 3), NEGEN = reeks("negen", 4), STRAAT = reeks("straat", 5), ROYAL = reeks("royal", 5);
const RIJEN = [ACHT, NEGEN, STRAAT, ROYAL], KAARTEN = [...TWEE, ...RIJEN.flat()], BOVEN = reeks("boven", 4), GATEN = reeks("skill", 4);
export const HANDEN = {
  pair: { naam: "PAIR OF DEUCES", kaarten: TWEE, lampen: ["hand-pair"] }, three: { naam: "THREE OF A KIND", kaarten: ACHT, lampen: ["hand-three"] },
  full: { naam: "FULL HOUSE", kaarten: [...TWEE, ...ACHT], lampen: ["hand-pair", "hand-three"] }, four: { naam: "FOUR OF A KIND", kaarten: NEGEN, lampen: ["hand-four"] },
  straight: { naam: "STRAIGHT", kaarten: STRAAT, lampen: ["hand-straight"] }, royal: { naam: "ROYAL FLUSH", kaarten: ROYAL, lampen: ["hand-royal"] },
} as const;
export type Hand = keyof typeof HANDEN;

const banen = bovenbanen(BOVEN, { x: 230, y: 98, stap: 47 });
/** In de afschietbaan: drie gaten boven elkaar en daarboven een vierde. Hoe harder je schiet, hoe hoger het gat dat de bal vangt. */
const SKILL = [586, 500, 404, 336];
/** Een bal op volle kracht gaat over de bocht, langs de bumpers en via een draadbaan naar rechtsonder. */
const SLINGER: RampSpec["path"] = [[567, 322, 0], [567, 286, 22], [562, 235, 40], [545, 170, 52], [508, 114, 54], [450, 78, 52], [380, 62, 50], [310, 62, 50], [256, 84, 50], [222, 122, 50], [224, 162, 52], [262, 192, 50], [334, 200, 48], [382, 226, 46], [366, 260, 44], [306, 276, 42], [283, 302, 40], [304, 332, 38], [352, 364, 36], [416, 408, 34], [454, 460, 32], [476, 524, 30], [485, 604, 27], [487, 690, 23], [486, 740, 20], [485, 782, 16]];

const stukken: Stuk[] = [
  bak({ kickback: true }),
  { ...banen, walls: banen.walls!.slice(1) }, bumpers([248, 190, 30], [366, 204, 30], [294, 282, 30]),
  { sensors: [{ id: "in-schiet", ax: 548, ay: 930, bx: 586, by: 930, dir: [0, -1] }], holes: SKILL.map((y, i) => ({ id: GATEN[i], x: 566, y, r: 13, max: 2400, eject: (i < 3 ? [0, -1500] : [0, 160]) as [number, number], spread: 0, ...(i < 3 ? {} : { out: [526, 330] as const }) })) },
  { ramps: [{ id: "slinger", half: 19, path: SLINGER, made: 0.3, outMax: 260, wireFrom: 0.27 }] },
  // Links: de baan achter de boot langs, met bovenin het rad
  { sensors: [{ id: "baan-l", ax: 22, ay: 372, bx: 68, by: 372, dir: [0, -1] }], schoten: { "baan-l": { x: 76, y: 468, z: 8, hoek: -0.45 } } },
  muur([152, 124], [118, 144], [86, 180], [66, 236], [66, 300], [70, 408], [100, 452], [122, 420]), gat("wiel", 98, 126, { uit: [0, 260], naar: [46, 320], r: 17 }),
  // De vijf kaarten langs de boot, met de gevangen bal erachter
  doelen(STRAAT, [124, 414], [150, 264], { drop: true, muur: false }), doelen(["vang"], [98, 382], [112, 306], { muur: false }), muur([122, 420], [94, 388], [108, 298], [152, 258]),
  // De lift, met een dakje erboven
  gat("lift", 178, 122, { uit: [330, 60], spreiding: 0.25, naar: [204, 166], r: 17 }), muur([152, 258], [152, 108], [176, 82], [234, 93]), muur([206, 98], [206, 140]),
  // Midden: drie achten voor de bumpers
  doelen(ACHT, [262, 330], [350, 380], { drop: true, diep: 12 }),
  // Rechts: de helling tussen de twee tweeën. Bovenlangs naar links, en via een draadbaan naar linksonder
  doel("twee-l", 396, 352, { breed: 26 }), doel("twee-r", 486, 388, { breed: 28 }),
  helling("ramp", 438, 372, { hoek: 0.24, lang: 200, top: 64, via: [[505, 134, 66], [478, 96, 66], [410, 72, 64], [310, 62, 62], [200, 60, 60]], naar: [[112, 84, 60], [58, 134, 60], [34, 200, 62], [32, 300, 57], [38, 400, 52], [60, 446, 50], [80, 486, 48], [72, 520, 46], [50, 556, 44], [62, 586, 42], [80, 612, 40], [70, 642, 37], [58, 674, 34], [74, 704, 30], [85, 732, 26], [85, 782, 18]], draad: 0.404, half: 25 }),
  muur([503, 404], [506, 300], [520, 214], [508, 168], [440, 188], [396, 326]),
  { sensors: [{ id: "baan-r", ax: 506, ay: 300, bx: 546, by: 300, dir: [0, -1] }], schoten: { "baan-r": { x: 522, y: 408, z: 8, hoek: 0.3 } } },
  // De derde flipper, vlak onder de rechter baan
  zijflipper("r", 517, 477, { length: 62, rest: 1.12, up: 0.3 }),
  // De rijen onderin
  doelen(ROYAL, [54, 524], [44, 656], { drop: true, diep: -10 }), muur([22, 498], [52, 518]), muur([44, 662], [22, 682]),
  doelen(NEGEN, [517, 574], [523, 676], { drop: true, diep: 10 }), muur([546, 545], [515, 568]), muur([523, 682], [546, 702]),
];

const OPDRACHT = ["coop", "belle", "bank", "angel", "coach"];
/** De stapels fiches onderin: vijf opdrachten en de hoofdprijs. */
export const STAPELS = [[203, 868], [243, 846], [279, 880], [317, 866], [358, 880]] as const, HOOFDPRIJS = [302, 808] as const;
/** Zwarte fiches bij de vier grote schoten, een gekleurde bij elke hand, en de vijf kaarten op tafel. */
export const DOLLARS = [["baan-l", 104, 514], ["lift", 200, 268], ["ramp", 470, 424], ["baan-r", 512, 430]] as const;
export const HANDFICHES = [["straight", 181, 392, "STRAIGHT", 7.4], ["three", 286, 386, "3 KIND", 10], ["pair", 372, 414, "1 PAIR", 10], ["royal", 100, 557, "ROYAL", 10], ["four", 446, 590, "4 KIND", 10]] as const;
export const KAARTPLEK = [-2, -1, 0, 1, 2].map((i) => [271 + i * 30, 645 + i * i * 2.4, i * 0.13] as const);
const lampen: Lamp[] = [
  // Zwarte fiches met een dollar bij de vier grote schoten
  ...DOLLARS.map(([id, x, y]) => lamp(`pijl-${id}`, x, y, { size: 13, label: "$", color: GROEN })),
  lamp("pijl-vang", 181, 346, { shape: "pijl", size: 13, angle: -1.35, color: ROOD }),
  lamp("eenentwintig", 182, 200, { size: 12, label: "21", color: GOUD }), lamp("raise", 190, 233, { shape: "balk", size: 20, label: "RAISE", fontSize: 11, color: ROOD }),
  ...[[106, 476], [125, 468], [144, 460]].map(([x, y], i) => lamp(`slot-${i + 1}`, x, y, { size: 9, label: `${i + 1}`, color: BLAUW })),
  ...rij("boven", "    ", [253.5, 80], [394.5, 80], { size: 10, color: GOUD }),
  // Een fiche bij elke hand
  ...HANDFICHES.map(([id, x, y, label, fontSize]) => lamp(`hand-${id}`, x, y, { size: 17, label, fontSize, color: GOUD, ink: "#4a1a10" })),
  // De kaarten die je hebt
  ...KAARTPLEK.map(([x, y], i) => lamp(`kaart-${i + 1}`, x, y, { size: 8, color: ORANJE })),
  ...OPDRACHT.map((id, i) => lamp(id, STAPELS[i][0], STAPELS[i][1], { size: 18, label: ["COOP", "BELLE", "HEIST", "ANGEL", "COACH"][i], fontSize: 10, color: [GROEN, GOUD, BLAUW, ORANJE, ROOD][i], ink: "#241a16" })),
  lamp("kampioen", HOOFDPRIJS[0], HOOFDPRIJS[1], { size: 18, shape: "ster", color: GOUD }),
  ...[[203, 916], [241, 922], [279, 926], [317, 922], [355, 926]].map(([x, y], i) => lamp(`fiche-${i + 1}`, x, y, { size: 12, color: ROOD })),
  lamp("jackpot", 398, 448, { size: 12, shape: "ruit", color: ROOD }), lamp("mystery", 424, 470, { size: 12, label: "?", color: BLAUW }),
  ...SKILL.slice(0, 3).map((y, i) => lamp(`gat-${i + 1}`, 566, y - 32, { size: 10, label: `${i + 1}`, color: GOUD })),
  lamp("in-l", 114, 893, { size: 9, color: GOUD }), lamp("in-r", 454, 893, { size: 9, color: GOUD }),
  lamp("kick", 41, 796, { size: 15, color: ORANJE, shape: "vlam" }), lamp("opnieuw", 284, 966, { size: 13, color: ROOD }),
];

export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = 200_000;
  k.maxBonus = 200;
  k.regel(() => (af.eindeloos ? HANDEN[hand.nu].naam : `DISCARDS ${af.n}`));
  const bezig = () => drop.loopt || modi.some((m) => m.loopt), vrij = () => !k.multi?.loopt;

  // ---------- Afschieten: drie gaten met elk een eigen prijs, en een vierde voor de flipper rechtsboven ----------
  const gehad = k.rij({ lampen: ["gat-1", "gat-2", "gat-3"], klaar: () => {} });
  const mik = { gat: -1, soort: "" as "" | "begin" | "slot" };
  k.bijBal(() => { mik.gat = -1; mik.soort = "begin"; });
  k.bij("in-schiet", () => {
    if (!mik.soort || k.multi?.loopt || (mik.soort === "begin" && !k.begin)) return;
    const b = g.balls.find((x) => x.x > 548), { min, max } = g.layout.plunger, kracht = b ? (-b.vy - min) / (max - min) : 1;
    mik.gat = kracht < 0.3 ? 0 : kracht < 0.55 ? 1 : kracht < 0.75 ? 2 : kracht < 0.9 ? 3 : -1;
    if (mik.gat >= 0) return;
    if (mik.soort === "slot") groei(M); else k.prijs("FULL PLUNGE", helling1.n);
    mik.soort = "";
  });
  GATEN.forEach((id, i) => {
    k.alleenAls(id, () => mik.gat === i);
    k.bij(id, () => {
      k.houd = 0.7;
      const soort = mik.soort;
      Object.assign(mik, { gat: -1, soort: "" });
      if (i === 3) { zakken(); poker.klaar = g.time + 9; if (soort === "slot") groei(M); k.zeg("USE UPPER FLIPPER", "SHOOT THE BOAT", true); return g.cue("skill"); }
      if (soort === "slot" && slot.n >= 2) { if (i === 1) { vier.aan = true; k.zeg("FOUR BALLS", undefined, true); k.na(0.8, () => multi.start("wiel")); } else { groei(jackpot.n); k.zeg("JACKPOT DOUBLED", jackpot.n, true); } return g.cue("skill"); }
      if (soort === "slot") { groei((i === 1 ? 10 : 5) * M); k.zeg("JACKPOT GROWS", jackpot.n); return g.cue("skill"); }
      if (gehad.vak[i]) return k.prijs("SKILL SHOT", 5 * M, "skill");
      gehad.raak(i);
      if (i === 0) { slot.nodig = 0; k.prijs("LOCK IS LIT", 5 * M, "skill", true); }
      else if (i === 1) { k.zeg("MODE START", undefined, true, "flits"); g.cue("skill"); while (!bezig() && fiches.n < 5) { reeksWinst.n++; fiche(); if (!fiches.n) break; } }
      else { bumper.n = Math.max(bumper.n, 2 * M); k.prijs("SUPER POPS", 5 * M, "skill", true); }
    });
  });

  // ---------- Poker ----------
  const hand = { nu: "three" as Hand, over: [...ACHT] as string[], fout: 0, raise: false, vraag: true, goed: -9 };
  const reeksWinst = k.telling("spel"), af = { n: 12, eindeloos: false };
  const zetOp = (...ids: string[]) => { const dicht = ids.filter((id) => !TWEE.includes(id)); if (dicht.length) g.raise(...dicht); };
  function geef(nu?: Hand) {
    const was = hand.nu;
    Object.assign(hand, { nu: nu ?? k.kies((Object.keys(HANDEN) as Hand[]).filter((h) => h !== was)), fout: 0, raise: false, vraag: true });
    hand.over = [...HANDEN[hand.nu].kaarten];
    af.n = Math.max(3, 12 - reeksWinst.n);
    zetOp(...RIJEN.flat());
    k.zeg(HANDEN[hand.nu].naam, "HIT THE CARDS");
  }
  k.bijBal(() => { af.eindeloos = false; geef(g.ballNr === 1 && !reeksWinst.n ? "three" : undefined); });
  k.bij(KAARTEN, (id) => {
    k.bonus();
    if (heist.loopt && STRAAT.includes(id) || kamp.loopt || drop.loopt) return;
    if (hand.over.includes(id)) {
      hand.over = hand.over.filter((x) => x !== id);
      hand.goed = g.time;
      if (hand.over.length) { k.prijs(HANDEN[hand.nu].naam, M); return; }
      return win();
    }
    if (HANDEN[hand.nu].kaarten.includes(id as never) || af.eindeloos || multi.loopt || Math.abs(g.time - hand.goed) < 1.6) return; // terugstuiten van een goede kaart kost niets
    hand.fout++;
    if (--af.n > 0) return k.zeg("DISCARD", `${af.n} LEFT`);
    reeksWinst.n = 0;
    k.zeg("HAND LOST", undefined, true);
    g.cue("lose");
    k.na(0.8, () => geef());
  });
  function win() {
    const perfect = !hand.fout, krap = af.n === 1, keer = (perfect ? 3 : krap ? 2 : 1) * (hand.raise ? 2 : 1);
    reeksWinst.n += hand.raise ? 2 : 1;
    k.prijs(perfect ? "PERFECT HAND" : krap ? "CLOSE CALL" : "YOU WIN THE HAND", 5 * M * reeksWinst.n * keer, "win", true, "flits");
    for (let i = hand.raise ? 2 : 1; i > 0; i--) fiche();
    k.na(0.8, () => geef());
  }
  // Van het vierde gat rolt de bal naar de flipper rechtsboven. Raak je dan de boot, dan is twintig tellen lang elke kaart raak.
  const poker = { klaar: 0, waarde: 2 * M };
  const drop = k.modus({ naam: "DROP POKER", sec: 20, schoten: () => RIJEN.flat().filter((id) => !g.isDown(id)), get punten() { return poker.waarde; }, raak: () => { poker.waarde = Math.min(8 * M, poker.waarde + M); }, af: () => zetOp(...hand.over) });
  k.bij("vang", () => { if (g.time > poker.klaar || bezig() || !vrij()) return; Object.assign(poker, { klaar: 0, waarde: 2 * M }); zetOp(...RIJEN.flat()); drop.start(); });
  k.bij(RIJEN.flat(), (id) => { const r = RIJEN.find((x) => x.includes(id))!; if (drop.loopt && r.every((x) => g.isDown(x))) k.na(0.4, () => { k.prijs("BANK COMPLETE", 10 * M, "bank"); zetOp(...r); }); });
  /** De kaarten van je hand: wat je hebt brandt, wat je zoekt knippert. */
  k.lamp(reeks("kaart", 5), (i) => { const n = HANDEN[hand.nu].kaarten.length, plek = i - Math.floor((5 - n) / 2); return kamp.loopt || drop.loopt || plek < 0 || plek >= n ? 0 : plek < n - hand.over.length ? 1 : 2; });
  k.lamp("raise", () => (hand.raise ? 1 : hand.vraag && vrij() && !bezig() ? 2 : 0));
  k.lamp("eenentwintig", () => (!kick.is && !hand.vraag && vrij() && !bezig() ? 2 : 0));
  /** Het lampje bij elke rij die je nodig hebt knippert. */
  for (const l of ["hand-pair", "hand-three", "hand-four", "hand-straight", "hand-royal"]) k.lamp(l, () => (kamp.loopt ? 1 : (HANDEN[hand.nu].lampen as readonly string[]).includes(l) ? 2 : 0));

  // Vijf fiches starten de opdracht die knippert. De bumpers wisselen hem.
  const fiches = k.rij({ lampen: reeks("fiche", 5), klaar: () => start() });
  function fiche() { k.bonus(5); fiches.volgende(); g.cue("letters"); }
  let kies = 0;
  k.bijSpel(() => { kies = Math.floor(g.rng() * 5); });
  const over = () => vijf.filter((m) => !m.gespeeld), beurt = () => { const l = over(); return l[kies % Math.max(1, l.length)]; };
  function start() {
    if (!over().length) { if (vrij()) kamp.start(); return; }
    if (bezig()) return;
    beurt().start();
  }

  // ---------- De lift: Raise of Fold, blackjack, en een kaart cadeau ----------
  const keus = { soort: "" as "" | "hand" | "21", jij: [] as number[], bank: [] as number[] };
  const los = (na: number) => k.na(na, () => { const b = g.balls.find((x) => x.held > 0 && g.layout.holes[x.hole]?.id === "lift"); if (b) b.held = 0.05; });
  k.bijBal(() => { keus.soort = ""; });
  const kaart = () => Math.min(10, 1 + Math.floor(g.rng() * 13));
  /** Een aas telt voor elf zolang dat past, en anders voor een. */
  const som = (l: readonly number[]) => { const n = l.reduce((a, b) => a + b, 0); return l.includes(1) && n + 10 <= 21 ? n + 10 : n; };
  const klaarHand = (raise: boolean) => { keus.soort = ""; if (raise) { hand.raise = true; k.zeg("RAISE", "TWO CHIPS", true); } else { k.zeg("FOLD", undefined, true); geef(); } hand.vraag = false; g.cue("bank"); los(0.6); };
  const pas = () => {
    keus.soort = "";
    while (som(keus.bank) < 17) keus.bank.push(kaart());
    const jij = som(keus.jij), bank = som(keus.bank), stand = `YOU ${jij} DEALER ${bank}`;
    if (jij <= 21 && (bank > 21 || jij >= bank)) { kick.aan(); k.prijs(stand, M * jij, "win", true); } else { k.zeg(stand, "HOUSE WINS", true); g.cue("lose"); }
    los(1.2);
  };
  k.bijFlip((knop) => {
    if (keus.soort === "hand") return klaarHand(knop === 1);
    if (keus.soort !== "21") return;
    if (!knop) return pas();
    keus.jij.push(kaart());
    g.cue("bank");
    if (som(keus.jij) >= 21) pas(); else k.zeg(`YOU HAVE ${som(keus.jij)}`, "L STAY  R CARD", true);
  });
  const spot = k.licht({ lamp: ["in-l", "in-r"], bij: "lift", per: "bal", doe: () => { const c = hand.over[0]; if (c && !kamp.loopt) { if (!TWEE.includes(c)) g.gate(c, false); hand.over.shift(); k.zeg("SPOT CARD"); if (!hand.over.length) win(); } } });
  k.bij(["in-l", "in-r"], () => spot.aan(3));
  let redder = 0;
  k.bij("lift", () => {
    if (bezig() || k.multi?.loopt) { if (!kick.is && ++redder >= 2) { redder = 0; kick.aan(); k.zeg("LASER KICK IS LIT"); } return; }
    if (hand.vraag) { k.houd = 3.4; keus.soort = "hand"; k.zeg("RAISE OR FOLD", "L FOLD  R RAISE", true); k.na(2.6, () => { if (keus.soort === "hand") klaarHand(true); }); return; }
    if (kick.is) return;
    k.houd = 8;
    Object.assign(keus, { soort: "21", jij: [kaart(), kaart()], bank: [kaart()] });
    k.zeg(`YOU HAVE ${som(keus.jij)}`, "L STAY  R CARD", true);
    k.na(5.5, () => { if (keus.soort === "21") pas(); });
  });
  const kick = k.kickback("kick");

  // ---------- Slot en multiball ----------
  const slot = { n: 0, nodig: 1 }, jackpot = k.telling("spel", 5 * M), vier = { aan: false, klein: false }, keerMulti = k.telling("spel");
  const groei = (n: number) => { jackpot.n = Math.min(100 * M, jackpot.n + n); };
  k.bijSpel(() => { Object.assign(slot, { n: 0, nodig: 1 }); vier.aan = false; });
  const slotOpen = () => (slot.nodig <= 0 || her.is) && vrij() && !k.multi?.loopt;
  /** Geen enkele jackpot? Dan mag je het vijftien tellen lang nog eens proberen met twee ballen. */
  const her = k.licht({ bij: "wiel", per: "bal", doe: () => { vier.klein = true; } });
  k.alleenAls("wiel", slotOpen);
  k.bij("ramp", () => { if (!multi.loopt && !kamp.loopt && slot.nodig > 0 && --slot.nodig === 0) { k.zeg("LOCK IS LIT", undefined, true); g.cue("letters"); } });
  k.bij("wiel", () => {
    if (vier.klein) { k.houd = 1.4; return multi.start("wiel"); }
    slot.n++;
    if (slot.n >= 3) { k.houd = 1.4; g.locked.wiel = 2; return multi.start("wiel"); }
    slot.nodig = 1 + keerMulti.n;
    k.houd = -1;
    g.cue("lock");
    k.zeg(`BALL ${slot.n} LOCKED`, undefined, true);
    mik.soort = "slot";
    g.serve(1);
    g.protect(8);
  });
  k.lamp(["slot-1", "slot-2", "slot-3"], (i) => (multi.loopt ? 0 : i < slot.n ? 1 : i === slot.n && slot.nodig <= 0 ? 2 : 0));
  k.lamp("pijl-baan-l", () => (slotOpen() ? 2 : 1));
  let raakt = 0;
  const multi = k.multiball({
    naam: "RIVERBOAT MULTIBALL", get ballen() { return vier.klein ? 2 : vier.aan ? 4 : 3; }, jackpot: "ramp", lamp: "jackpot", get punten() { return jackpot.n; }, redding: 12,
    super: { na: 3, schot: "vang", get punten() { return 245 * M + jackpot.n; } },
    begin: () => { if (!vier.klein) slot.n = 0; raakt = 0; vier.aan = false; mik.soort = ""; }, raak: (_, n) => { raakt++; if (n === 3) { zakken(); k.zeg("SUPER JACKPOT IS LIT", "UNDER THE BOAT", true); } },
    einde: () => {
      zetOp(...hand.over);
      if (!raakt && !vier.klein) { her.aan(15); k.zeg("RESTART IS LIT", "SHOOT THE LEFT LOOP", true); }
      if (!vier.klein) { keerMulti.n++; slot.nodig = 1 + keerMulti.n; }
      vier.klein = false; jackpot.n = 5 * M;
    },
  });
  /** De kaarten langs de boot zakken: de gevangen bal ligt vrij. */
  const zakken = () => STRAAT.forEach((id) => g.gate(id, false));

  // ---------- Opdrachten ----------
  const HOOFD = ["baan-l", "lift", "ramp", "baan-r"], cash = { rest: [...HOOFD], ronde: 1, extra: "" };
  const coop: Modus = k.modus({
    naam: "COOP'S CASH", sec: 30, schoten: () => (cash.extra ? [cash.extra] : cash.rest), get punten() { return (cash.extra ? 50 : 10) * cash.ronde * M; },
    raak: (id) => { if (cash.extra) { Object.assign(cash, { rest: [...HOOFD], extra: "", ronde: 2 }); coop.over = 30; k.zeg("DOUBLE CASH", undefined, true); } else { cash.rest = cash.rest.filter((x) => x !== id); if (!cash.rest.length) cash.extra = k.kies(HOOFD.filter((x) => x !== id)); } },
  });
  const belle = { nodig: 1, tel: 0 };
  const lauren = k.modus({ naam: "LAUREN BELLE", sec: 30, schoten: ["baan-l", "baan-r"], punten: 10 * M, erbij: 10 * M, raak: () => { if (++belle.tel >= belle.nodig) { belle.tel = 0; belle.nodig++; k.na(1, mystery); } } });
  const heist: Modus = k.modus({ naam: "BANK HEIST", sec: 30, schoten: "vang", nodig: 3, punten: 100 * M, erbij: 100 * M, klaar: () => zetOp(...STRAAT), af: () => zetOp(...STRAAT) });
  const wraak = { waarde: 0, pot: 0, n: 0 };
  const angel: Modus = k.modus({ naam: "ANGEL'S REVENGE", sec: 30, schoten: "lift", get punten() { return Math.max(M, wraak.pot); } });
  k.bij([...KAARTEN, "vang", "b1", "b2", "b3", "baan-l", "baan-r", "ramp", ...BOVEN, "in-l", "in-r"], () => {
    if (multi.loopt) jackpot.n = Math.min(100 * M, jackpot.n + 200_000);
    if (!angel.loopt) return;
    if (++wraak.n % 10 === 0) wraak.waarde += 250_000;
    k.punt(wraak.waarde);
    wraak.pot += wraak.waarde;
  });
  const pot = k.telling("spel", 10 * M);
  const coach: Modus = k.modus({ naam: "STAGECOACH", sec: 30, schoten: "ramp", get punten() { return pot.n; }, raak: () => { pot.n += 10 * M; } });
  k.bij(RIJEN.flat(), () => { if (coach.loopt) pot.n += M; });
  const vijf = [coop, lauren, heist, angel, coach], modi = vijf;
  // Alles klaarzetten op het moment dat een opdracht begint
  const begin = new Map<Modus, () => void>([[coop, () => Object.assign(cash, { rest: [...HOOFD], extra: "", ronde: 1 })], [lauren, () => Object.assign(belle, { nodig: 1, tel: 0 })], [heist, () => STRAAT.forEach((id) => g.gate(id, false))], [angel, () => Object.assign(wraak, { waarde: 250_000, pot: 0, n: 0 })], [coach, () => { pot.n = 10 * M; }]]);
  for (const m of vijf) { const echt = m.start.bind(m); m.start = (sec?: number) => { begin.get(m)!(); echt(sec); }; }
  OPDRACHT.forEach((id, i) => k.lamp(id, () => (vijf[i].loopt ? 3 : vijf[i].gespeeld ? 1 : beurt() === vijf[i] ? 2 : 0)));

  // Poker Championship: alle vier de rijen omver, dan de jackpot in de lift
  const beker = { pot: 0, rijen: [] as number[], open: false };
  const kamp = k.multiball({
    naam: "CHAMPIONSHIP", ballen: 4, redding: 30, lamp: "kampioen", jackpot: () => (beker.open ? "lift" : []), get punten() { return beker.pot; },
    begin: () => { Object.assign(beker, { pot: 10 * M, rijen: [], open: false }); zetOp(...RIJEN.flat()); }, raak: () => { Object.assign(beker, { rijen: [], open: false }); zetOp(...RIJEN.flat()); },
    einde: () => { vijf.forEach((m) => { m.gespeeld = false; }); geef(); },
  });
  k.lamp("kampioen", () => (kamp.loopt ? 3 : over().length ? 0 : 2));
  k.bij([...RIJEN.flat(), "vang"], (id) => {
    if (!kamp.loopt) return;
    beker.pot += (id === "vang" ? 100 : g.balls.length) * M;
    RIJEN.forEach((r, i) => { if (!beker.rijen.includes(i) && r.every((x) => g.isDown(x))) { beker.rijen.push(i); beker.pot += 10 * g.balls.length * M; k.zeg("BANK COMPLETE", beker.pot); } });
    if (beker.rijen.length === 4 && !beker.open) { beker.open = true; k.zeg("JACKPOT IS LIT", undefined, true); g.cue("letters"); }
  });

  // ---------- Rondjes, verrassing, bumpers en bonus ----------
  const rondje = { nodig: 3, n: 0 };
  k.bijSpel(() => { Object.assign(rondje, { nodig: 3, n: 0 }); });
  const wat = k.licht({ lamp: "mystery", bij: "ramp", doe: () => mystery() });
  k.bij(["baan-l", "baan-r"], () => { if (!wat.is && !lauren.loopt && ++rondje.n >= rondje.nodig) { rondje.n = 0; rondje.nodig++; wat.aan(); k.zeg("MYSTERY IS LIT"); } });
  function mystery() {
    const w = k.kies(["DISCARDS", "20X", "POPS", "KICK", "50", "50", "EXTRA"]);
    if (w === "DISCARDS") { af.eindeloos = true; k.zeg("INFINITE DISCARDS", undefined, true); }
    else if (w === "20X") { k.bonusKeer = 20; k.zeg("BONUS 20X", undefined, true); }
    else if (w === "POPS") { bumper.n = 3 * M; k.zeg("MEGA POPS", undefined, true); }
    else if (w === "KICK") { kick.aan(); k.zeg("LASER KICK IS LIT", undefined, true); }
    else if (w === "EXTRA" && !extraGehad.n++) return k.extraBal();
    else return k.prijs("MYSTERY", 50 * M, "gift", true);
    g.cue("gift");
  }
  const extraGehad = k.telling("spel");
  const helling1 = k.telling("bal", 5 * M);
  k.bij("ramp", () => { if (multi.loopt || kamp.loopt || bezig()) return; k.prijs("RAMP VALUE", helling1.n); helling1.n = Math.min(8 * M, helling1.n + M); k.bonus(); });
  const bumper = k.telling("bal", 250_000), tikken = k.telling("bal");
  k.bij(["b1", "b2", "b3"], () => { kies++; k.punt(bumper.n); if (++tikken.n % 10 === 0 && bumper.n < M) bumper.n += 250_000; });
  const boven = k.rij({ lampen: BOVEN, bij: BOVEN, schuif: true, klaar: () => { if (k.bonusKeer >= 10) return k.prijs("BONUS MAXED", 20 * M); k.bonusKeer = k.bonusKeer < 2 ? 2 : k.bonusKeer + 2; k.zeg(`BONUS ${k.bonusKeer}X`); g.cue("bank"); } });

  k.lamp(["pijl-ramp", "pijl-lift", "pijl-baan-r"], () => 1);
  k.lamp("pijl-ramp", () => (multi.loopt ? 0 : slot.nodig > 0 || wat.is ? 2 : 1));
  k.lamp("pijl-lift", () => (hand.vraag && vrij() && !bezig() ? 2 : 1));
  k.wil(() => (kamp.loopt ? (beker.open ? ["lift"] : RIJEN.flat().filter((id) => !g.isDown(id))) : multi.loopt ? (multi.superAan ? ["vang"] : ["ramp"]) : slotOpen() && slot.n ? ["baan-l"] : hand.over.length <= 3 ? hand.over : slotOpen() ? ["baan-l", ...hand.over] : slot.n ? ["ramp", ...hand.over] : hand.over));
  return { drop, poker, her, hand, geef, af, reeksWinst, fiches, slot, jackpot, multi, kamp, beker, coop, lauren, heist, angel, coach, vijf, kick, keus, wat, boven, spot, mik, gehad, zakken, zetOp, rondje, laat: (id: string) => g.gate(id, false), kies: (i: number) => { kies = i; } };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "maverick",
  indeling: indeling(stukken, lampen, mik), mik,
  punten: { bumper: 0, sling: 100_000, doel: 500_000, baan: M, helling: M, gat: M, spinner: 100_000, onder: 250_000 },
  namen: {
    "baan-l": ["LINKER BAAN", "LEFT ORBIT"], slinger: ["DE SLINGER", "THE HABITRAIL"], wiel: ["HET RAD", "THE WHEEL"], lift: ["DE LIFT", "UP-KICKER"], ramp: ["DE HELLING", "THE RAMP"], "baan-r": ["RECHTER BAAN", "RIGHT ORBIT"], vang: ["ONDER DE BOOT", "UNDER BOAT"],
    "twee-l": ["EEN TWEE", "A DEUCE"], "twee-r": ["EEN TWEE", "A DEUCE"],
    ...Object.fromEntries(ACHT.map((id) => [id, ["EEN ACHT", "AN EIGHT"] as const])), ...Object.fromEntries(NEGEN.map((id) => [id, ["EEN NEGEN", "A NINE"] as const])),
    ...Object.fromEntries(STRAAT.map((id, i) => [id, [`DE ${i + 3}`, `THE ${i + 3}`] as const])), ...Object.fromEntries(["AAS", "KONING", "VROUW", "BOER", "TIEN"].map((nl, i) => [ROYAL[i], [`DE ${nl}`, `THE ${["ACE", "KING", "QUEEN", "JACK", "TEN"][i]}`] as const])),
  },
  spel, uitleg,
  vrij: { vang: (s) => s.zakken(), wiel: (s) => { s.slot.nodig = 0; } },
});
