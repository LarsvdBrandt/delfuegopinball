// Junk Yard (Williams, 1996): zoek tien stukken schroot, bouw er machines van en verzamel vuurwerk voor de reis door de ruimte.
// Alle plekken zijn opgemeten op het echte speelveld, zie LEESMIJ.md.
import { line, seg } from "../../build";
import type { Lamp } from "../../types";
import type { Kit } from "../kit";
import { bak, doelen, indeling, lamp, rij, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const ORANJE = "#ff9a2e", GEEL = "#ffd21f", ROOD = "#ff4030", GROEN = "#6fe04a", BLAUW = "#4cc3ff", WIT = "#f6f4ec", ROZE = "#ff5fa8", M = 1_000_000;
type Drie = readonly [number, number, number];
/** De vijf grote schoten. */
export const VIJF = ["toilet", "bus", "kraan", "dog", "riool"];
export const LO = ["lo-1", "lo-2", "lo-3"], RO = ["ro-1", "ro-2", "ro-3"], LI = ["li-1", "li-2", "li-3"], RE = ["re-1", "re-2", "re-3"];
/** De sloopkogel hangt boven de ster, het gat zit erachter. */
export const KOGEL = { x: 284, y: 248, r: 14 }, GAT = { x: 284, y: 160 };
/** De toiletpot linksboven: hier draait de bal rondjes. */
export const POT = { x: 111, y: 92, z: 62, r: 30 };

// ---------- Banen ----------
/** De bal gaat links de pot in, draait een vol rondje en dan steeds kleinere. Het volle rondje kan herhaald worden. */
const pot: Drie[] = Array.from({ length: 25 }, (_, i) => { const t = i / 8, k = Math.max(0, t - 1.375) / 1.625, r = POT.r - k * 21, a = Math.PI + t * 2 * Math.PI; return [POT.x + Math.cos(a) * r, POT.y + Math.sin(a) * r, POT.z - k * 14]; });
export const TOILET: readonly Drie[] = [[122, 395, 0], [109, 351, 11], [99, 304, 25], [92, 254, 39], [86, 202, 51], [82, 148, 60], ...pot];
/** Achterlangs naar rechts, en als draad terug naar de rechter binnenbaan. */
export const BUS: readonly Drie[] = [[176, 378, 0], [161, 328, 14], [149, 274, 31], [142, 218, 46], [148, 162, 56], [171, 112, 60], [214, 76, 61], [268, 60, 61], [326, 62, 61], [374, 84, 61], [402, 126, 61], [410, 180, 60], [404, 238, 59], [394, 300, 58], [392, 368, 56], [399, 440, 52], [407, 500, 48], [417, 550, 43], [432, 602, 38], [441, 656, 32], [447, 712, 25], [459, 760, 17], [473, 798, 9], [483, 824, 4]];
/** Uit de koelkast over de glijgoot naar de linker binnenbaan. */
export const KOEL: readonly Drie[] = [[84, 528, 42], [90, 586, 37], [102, 646, 31], [112, 702, 25], [111, 748, 18], [100, 788, 10], [86, 824, 4]];
/** Een gat dat de bal aan het begin van een baan zet. */
const opBaan = (pad: readonly Drie[], v: number) => { const [a, b] = pad, d = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; return { max: 2400, spread: 0, eject: [t[0] * v, t[1] * v] as const, out: [a[0] - t[0] * 0.05, a[1] - t[1] * 0.05] as const, outLayer: 1 }; };

const wand = bak();
const veld: Stuk = {
  ...wand,
  walls: [
    // De bak, zonder de stootjes in de zijwanden; de afschietbaan eindigt bij het gat
    ...wand.walls!.filter((w) => w.id !== "baan" && !(w.ay >= 700 && w.by <= 750)), seg(546, 134, 546, 268), seg(546, 498, 586, 498),
    // Links: langs de koelkast, de drie blauwe doelen en schuin naar de buitenbaan
    ...line([[97, 387], [110, 440], [131, 512], [131, 550]]), ...line([[131, 652], [66, 722]]), seg(66, 722, 22, 752, "gate", { hidden: true, pass: [0.56, 0.83] }),
    ...line([[146, 404], [151, 371]]), ...line([[201, 386], [196, 330], [190, 222]]),
    // Achter de kogel: de verhoging met de vijf auto's
    ...line([[240, 162], [241, 136], [327, 136], [328, 162]]),
    // Rechts: de broodrooster, het hondengat en het riool
    ...line([[378, 220], [388, 250], [386, 310], [364, 343]]), ...line([[392, 357], [384, 384], [375, 408]], "rubber"), ...line([[384, 384], [400, 391], [416, 398], [425, 414], [421, 444], [410, 476], [428, 460], [446, 452], [463, 460], [470, 478], [460, 508], [460, 562]]),
    ...line([[460, 652], [502, 704], [546, 744]]),
    seg(KOGEL.x, KOGEL.y, KOGEL.x, KOGEL.y, "target", { id: "kogel", r: KOGEL.r, drop: true }),
  ],
  spinners: [{ id: "propper", ax: 546, ay: 700, bx: 586, by: 700 }],
  holes: [
    { id: "worp", x: 566, y: 522, r: 15, ...opBaan(KOEL, 150) }, { id: "pot", x: POT.x, y: POT.y, r: 24, layer: 1, ...opBaan(KOEL, 150) },
    { id: "kraan", x: GAT.x, y: GAT.y, r: 19, ...opBaan(KOEL, 150) }, { id: "riool", x: 445, y: 483, r: 17, ...opBaan(KOEL, 150) },
    { id: "dog", x: 396, y: 417, r: 17, max: 2400, eject: [-70, 300], spread: 0.08 },
  ],
  ramps: [
    { id: "toilet", half: 24, end: 15, path: TOILET, made: 0.4, outMax: 60, outLayer: 1 },
    { id: "bus", half: 24, end: 15, path: BUS, made: 0.24, outMax: 260, wireFrom: 0.46 },
    { id: "koel", half: 20, end: 15, path: KOEL, made: 0.5, outMax: 200, inLayer: 1 },
  ],
  schoten: {
    toilet: { x: 122, y: 395, z: 12, r: 50, hoek: -0.33 }, bus: { x: 176, y: 378, z: 12, r: 50, hoek: -0.29 }, kraan: { x: GAT.x, y: GAT.y, z: 6, r: 44, hoek: 0 }, kogel: { x: KOGEL.x, y: KOGEL.y, z: 24, r: 40, hoek: 0 },
    dog: { x: 396, y: 417, z: 6, r: 42, hoek: 0.3 }, riool: { x: 445, y: 483, z: 6, r: 42, hoek: 0.39 },
  },
};
export const stukken: Stuk[] = [
  veld,
  doelen(LO, [195, 215], [237, 165], { tussen: 2 }), doelen(RO, [331, 165], [374, 215], { tussen: 2 }), doelen(["toast"], [363, 348], [390, 356], { tussen: 0 }),
  doelen(LI, [131, 648], [131, 552]), doelen(RE, [460, 565], [460, 648]),
];

// ---------- Schroot ----------
/** De tien stukken: naam op het scherm, bonus en plek op de blauwdruk. */
export const SCHROOT = [
  ["klok", "CUCKOO CLOCK", 30_000, 172, 780], ["haan", "WEATHERVANE", 40_000, 148, 690], ["tv", "TELEVISION", 50_000, 148, 730], ["vis", "FISH BOWL", 20_000, 197, 653], ["prop", "PROPELLER", 90_000, 320, 677],
  ["fan", "FAN", 60_000, 416, 738], ["bad", "BATH TUB", 80_000, 378, 800], ["fiets", "BICYCLES", 70_000, 335, 858], ["rooster", "TOASTER", 10_000, 208, 887], ["fohn", "HAIR DRYER", 100_000, 208, 923],
] as const;
export const REIS = ["a-radar", "a-race", "a-toilet", "a-lucht"];
const lampen: Lamp[] = [
  lamp("pijl-toilet", 125, 420, { shape: "pijl", size: 12, angle: -0.33, color: GEEL }), lamp("winkel", 147, 478, { size: 12, color: ROZE }), lamp("kies", 163, 520, { size: 12, color: GROEN }),
  lamp("pijl-bus", 188, 415, { shape: "pijl", size: 12, angle: -0.29, color: GEEL }), lamp("magisch", 206, 479, { size: 12, color: BLAUW }), lamp("haal", 216, 518, { size: 12, color: GROEN }),
  lamp("pijl-kogel", 284, 316, { shape: "pijl", size: 12, color: ROOD }), lamp("pijl-kraan", 284, 368, { size: 12, color: GEEL }), lamp("super", 284, 422, { size: 12, color: ROOD }), lamp("jackpot", 284, 476, { size: 12, color: ORANJE }),
  ...LO.map((id, i) => lamp(id, 214 + i * 14, 224 - i * 16.7, { size: 7.5, color: ROOD })), ...RO.map((id, i) => lamp(id, 326 + i * 14.3, 190.6 + i * 16.7, { size: 7.5, color: ROOD })),
  lamp("pijl-dog", 379, 458, { shape: "pijl", size: 11, angle: 0.3, color: GEEL }), ...rij("hond", "DOG", [366, 496], [352, 566], { size: 13, color: WIT }), lamp("pijl-toast", 345, 452, { shape: "pijl", size: 11, angle: 0.28, color: ORANJE }),
  lamp("pijl-riool", 422, 546, { shape: "pijl", size: 12, angle: 0.39, color: GROEN }), lamp("brood", 403, 588, { size: 11, color: ORANJE }), lamp("extra", 384, 630, { size: 12, color: ROOD }), lamp("avontuur", 367, 665, { size: 12, color: GROEN }), lamp("tijd", 353, 700, { size: 12, color: ROZE }),
  ...REIS.map((id, i) => lamp(id, 191 + i * 34.5, 592 - (i === 1 || i === 2 ? 5 : 0), { size: 13, color: GEEL })), lamp("ruimte", 327, 603, { size: 15, shape: "ster", color: ORANJE }),
  ...SCHROOT.map(([id, , , x, y]) => lamp(id, x, y, { size: 13, color: GEEL })),
  ...LI.map((id, i) => lamp(id, 152, 634 - i * 33, { size: 9, color: BLAUW })), ...RE.map((id, i) => lamp(id, 440, 580 + i * 32, { size: 9, color: BLAUW })),
  lamp("uit-l", 41, 800, { size: 10, color: BLAUW }), lamp("in-l", 83, 846, { size: 10, color: ROOD }), lamp("in-r", 485, 846, { size: 10, color: ROOD }), lamp("uit-r", 527, 800, { size: 10, color: BLAUW }),
  lamp("opnieuw", 284, 1000, { size: 13, color: ROOD }),
];

const ZOEK = "MULTIBALL", ALLES = [...VIJF, "kogel", "toast", "propper", ...LO, ...RO, ...LI, ...RE, "in-l", "in-r", "uit-l", "uit-r"];
/** Magic Bus bij rit 2, 5, 9, 14, 20 enzovoort. */
const magisch = (n: number) => { for (let i = 2, r = 2; r <= n; i++, r += i) if (r === n) return true; return false; };

export const spel = (k: Kit) => {
  const { g } = k, vrij = () => !k.multi?.loopt && !k.modi.some((m) => m.loopt), groot = (t: string, sub?: string) => { k.zeg(t, sub, true); g.cue("letters"); };
  const nummer = (id: string) => g.layout.ramps.findIndex((x) => x.id === id), wachten = (sec: number) => g.balls.forEach((b) => { if (b.held > 0) b.held = sec; });

  // ---------- Vuurwerk en bonus, die houd je van bal op bal ----------
  k.bonusPer = 1_000; k.maxBonus = 999_999;
  const vuur = k.telling("spel"), keer = k.telling("spel", 1), brood = k.telling("spel", 5);
  const telBonus = () => { k.bonusTel = 25 * vuur.n + SCHROOT.reduce((s, [id, , n]) => s + (heb.has(id) ? n / 1000 : 0), 0); k.bonusKeer = keer.n; };
  const vuurwerk = (n = 1) => { vuur.n += n; telBonus(); };
  const hoger = () => { if (keer.n < 6) { keer.n++; telBonus(); k.zeg(`BONUS ${keer.n}X`); } };

  // ---------- Schroot ----------
  const heb = new Set<string>();
  let wijs = 0;
  const volgende = (stap: number) => { if (heb.size >= SCHROOT.length) return; do wijs = (wijs + stap + SCHROOT.length) % SCHROOT.length; while (heb.has(SCHROOT[wijs][0])); };
  k.lamp(SCHROOT.map(([id]) => id), (i) => (heb.has(SCHROOT[i][0]) ? 1 : i === wijs ? (kiezen ? 3 : 2) : 0));
  const alle = (...ids: string[]) => ids.every((id) => heb.has(id));
  const klaar = [() => alle("tv", "haan"), () => alle("fiets", "fan", "bad"), () => alle("fiets", "fan", "bad", "vis"), () => alle("fiets", "fan", "bad", "prop")];
  /** Het knipperende stuk is van jou. */
  const pak = () => {
    if (heb.size >= SCHROOT.length) return k.prijs("JUNK", 100_000);
    const [id, naam] = SCHROOT[wijs], was = klaar.map((f) => f());
    heb.add(id); telBonus();
    k.zeg(naam, "COLLECTED", true); k.punt(50_000); g.cue("win");
    volgende(k.kies([1, 3, 7]));
    if (id === "klok") tijd.aan();
    if (id === "fohn") { video.aan(); k.na(1.4, () => k.zeg("TOASTER GUN")); }
    const nieuw = klaar.findIndex((f, i) => f() && !was[i]);
    if (nieuw >= 0) k.na(1.4, () => groot(["RADAR", "JALOPY", "SUBMERGER", "FLYING MACHINE"][nieuw], "SHOOT THE SEWER"));
    if (heb.size === 5) { extra.aan(); k.na(2.8, () => k.zeg("EXTRA BALL IS LIT")); }
    if (heb.size === SCHROOT.length) k.na(2.8, () => k.zeg("JUNK CHAMPION", undefined, true));
  };

  // ---------- Afschieten: het propellertje kiest een van vijf prijzen ----------
  type Prijs = readonly [string, () => void];
  let worp = false, plek = 0, eerste = true, super1 = 0;
  const pr = {
    schroot: ["COLLECT JUNK", () => pak()], super: ["SUPER SKILL SHOT", () => { super1 = 1; superschot.aan(10); k.zeg("SHOOT THE SEWER", 250_000); }], tijd: ["TIME MACHINE", () => { tijd.aan(); k.zeg("TIME MACHINE IS LIT"); }],
    extra: ["EXTRA BALL", () => { extra.aan(); k.zeg("EXTRA BALL IS LIT"); }], hond: ["SPOT DOG", () => { hond.zet(0); video.aan(); hoger(); k.zeg("DOG IS LIT"); }], keer: ["BONUS X", hoger], vuur: ["3 FIREWORKS", () => { vuurwerk(3); k.zeg("3 FIREWORKS"); }],
    winkel: ["WINDOW SHOPPING", () => etalage()], punten: ["BIG POINTS", () => k.prijs("SKILL SHOT", k.kies([50, 100, 150, 250, 500]) * 1000, "skill")],
  } as const satisfies Record<string, Prijs>;
  let rad: Prijs[] = [];
  k.bijSpel(() => { heb.clear(); heb.add("rooster"); wijs = 0; eerste = true; });
  const draai = () => {
    const schroot = heb.size < SCHROOT.length, rest: Prijs[] = [pr.super, pr.tijd, pr.hond, pr.keer, pr.vuur, pr.winkel, pr.punten, ...(g.ballNr > 1 ? [pr.extra] : [])], a = k.kies(rest), b = k.kies(rest.filter((x) => x !== a));
    rad = eerste ? [pr.schroot, pr.super, pr.schroot, pr.keer, pr.schroot] : schroot ? [pr.schroot, a, pr.schroot, b, pr.schroot] : [a, pr.punten, b, pr.punten, pr.super];
    eerste = false; worp = true; plek = 0;
  };
  k.bijBal(() => { telBonus(); draai(); kiezen = false; sinds = -9; lus(); });
  k.bij("propper", () => { if (worp) { plek = (plek + 1) % 5; g.cue("bank"); } });
  k.bijFlip((s) => { if (kiezen || (worp && g.balls.some((b) => b.onPlunger))) { volgende(s ? 1 : -1); if (kiezen) k.zeg("CHOOSE JUNK", SCHROOT[wijs][1]); } });
  k.bij("worp", () => { k.houd = 0.5; if (!worp) return; k.houd = 2.4; k.na(2, () => { worp = false; const [naam, doe] = rad[plek]; k.zeg(naam, undefined, true); g.cue("skill"); k.na(0.9, doe); }); });
  /** Super Skill Shot: elke keer het riool is 250.000 meer. */
  const superschot = k.licht({ bij: "riool", per: "bal", doe: () => { k.prijs("SUPER SKILL SHOT", 250_000 * super1, "skill", true, "flits"); super1 = Math.min(10, super1 + 1); superschot.aan(12); } });

  // ---------- De kraan ----------
  let raak = -9, sinds = -9;
  const letters = k.telling("spel"), bank = [false, false];
  const kogelOp = () => { if (lucht.loopt || kraanMulti.loopt || haast.is) return false; return letters.n >= 9 || jackpot.is || kreatuur.loopt || kreatuur2.loopt || (ridder.loopt && ridder.n === 3) || (multi.loopt && !multi.superAan); };
  /** De kogel hangt laag of is opgehesen. Na een klap zwaait hij even weg. */
  const lus = () => { k.na(0.12, () => { if (kogelOp() || g.time - raak < 0.7) g.gate("kogel", false); else if (g.isDown("kogel")) g.raise("kogel"); lus(); }); };
  const letter = (n = 1) => {
    if (letters.n >= 9 || k.multi?.loopt) return;
    letters.n = Math.min(9, letters.n + n);
    if (letters.n < 9) return k.zeg(ZOEK.slice(0, letters.n).padEnd(9, "."));
    groot("MULTIBALL IS LIT", "SHOOT THE CRANE");
  };
  k.bij("kogel", () => { raak = g.time; g.cue("spread"); if (kraanMulti.loopt || lucht.loopt || haast.is) return; k.prijs("CAR SMASHED", 25_000); letter(); });
  const banken = [LO, RO].map((ids, nr) => k.rij({ lampen: ids, bij: ids, punten: 10_000, klaar: () => {
    letter(); bank[nr] = true; g.cue("bank");
    if (bank[0] && bank[1]) { bank.fill(false); if (!k.multi?.loopt) { opweg.aan(); k.na(1.2, () => k.zeg("CRANE HURRY-UP", "ROLL OVER A LANE")); } }
  } }));
  k.bijSpel(() => bank.fill(false));
  // Hurry-up: de teller loopt van 50.000 naar 25.000. Raak de kogel en je speelt met twee ballen.
  const opweg = k.licht({ lamp: ["in-l", "in-r"], bij: ["in-l", "in-r"], doe: () => { if (!vrij()) return opweg.aan(); haast.aan(20); groot("HIT THE CRANE"); } });
  const waarde = () => Math.round((25 + 25 * Math.min(1, haast.over / 20)) * 1000);
  let vast = 50_000, nuWaard = 50_000;
  k.bij("kogel", () => { nuWaard = waarde(); });
  const haast = k.licht({ bij: "kogel", per: "bal", doe: () => { if (k.multi?.loopt) return; vast = nuWaard; kraanMulti.start(); k.punt(vast); } });
  const kraanMulti = k.multiball({ naam: "CRANE MULTIBALL", ballen: 2, redding: 10 });
  k.bij(["kogel", ...LO, ...RO], () => { if (kraanMulti.loopt) k.prijs("CRANE", vast); });
  k.bij("kraan", () => { if (kraanMulti.loopt) k.prijs("CRANE", 5 * vast, "jackpot", true); });

  const jp = () => M + 25_000 * vuur.n;
  k.bij("kraan", () => { multi.o.punten = jp(); });
  const multi = k.multiball({ ballen: 3, jackpot: "kraan", punten: M, redding: 12, super: { na: 1, schot: "kraan", punten: 3 * M }, raak: () => k.na(1.5, () => k.zeg("SUPER JACKPOT", "PAST THE BALL")) });
  const jackpot = k.licht({ bij: "kraan", doe: () => { if (k.multi?.loopt) return jackpot.aan(); k.prijs("JACKPOT", jp(), "jackpot", true, "flits"); } });
  k.bij("kraan", () => {
    k.houd = 1;
    if (k.multi?.loopt || kreatuur.loopt || kreatuur2.loopt || ridder.loopt) return;
    if (letters.n >= 9) { letters.n = 0; k.houd = 1.6; return multi.start(); }
    if (g.time - raak < 1.2 || !kogelOp()) { k.prijs("SNEAK IN", 100_000, "win", true); letter(3); }
  });
  k.lamp("pijl-kraan", () => (multi.superAan ? 0 : letters.n >= 9 && !k.multi?.loopt ? 3 : multi.loopt ? 1 : 0)); k.lamp("super", () => (multi.superAan ? 3 : 0)); k.lamp("jackpot", () => (jackpot.is || (multi.loopt && multi.brandt) ? 3 : 0));

  // ---------- Het toilet ----------
  let kiezen = false, rondjes = 0;
  const spoel = k.telling("spel", 35_000), choose = k.licht({ lamp: "kies", bij: [], doe: () => {} }), winkel = k.licht({ lamp: "winkel", bij: [], doe: () => {} });
  const nrT = nummer("toilet"), baanT = g.tracks[nrT];
  /** Waar op de baan het volle rondje begint, en hoe lang het is. */
  const [vanaf, rondje] = (() => { const bij: number[] = []; for (let i = 1; i < baanT.n; i++) if (baanT.y[i - 1] > POT.y && baanT.y[i] <= POT.y && Math.abs(baanT.x[i] - POT.x + POT.r) < 3) bij.push(i * baanT.ds); return [bij[0], bij[1] - bij[0]]; })();
  k.bij("toilet", () => {
    const b = g.balls.filter((x) => x.ramp === nrT).sort((p, q) => q.s - p.s)[0];
    if (choose.is && heb.size < SCHROOT.length) { choose.uit(); kiezen = true; k.zeg("CHOOSE JUNK", SCHROOT[wijs][1]); }
    if (!b) return;
    const hoeveel = k.kies([2, 3, 4, 5]);
    rondjes = 0;
    const rond = () => {
      if (b.ramp !== nrT || !g.balls.includes(b)) return;
      if (b.s > vanaf) b.v = Math.max(340, Math.min(620, b.v));
      if (b.s > vanaf + rondje && rondjes < hoeveel) {
        if (++rondjes < hoeveel) b.s -= rondje;
        spoel.n += 1_000; g.cue("water");
        if (!kiezen) k.zeg(`${rondjes} SPIN${rondjes > 1 ? "S" : ""}`, spoel.n);
      }
      k.na(0.02, rond);
    };
    rond();
  });
  k.bij("pot", () => {
    k.houd = 0.6;
    if (kiezen) { kiezen = false; pak(); }
    else if (winkel.is) { winkel.uit(); etalage(); }
  });
  /** Window Shopping: vijf etalages. Een gratis spel kan hier niet, dus dat zijn punten. */
  const etalage = () => {
    k.zeg("WINDOW SHOPPING", undefined, true);
    k.na(1.2, () => k.kies([
      () => { vuurwerk(3); k.zeg("3 FIREWORKS"); g.cue("gift"); }, () => { jackpot.aan(); k.zeg("JACKPOT IS LIT"); g.cue("gift"); }, () => { extra.aan(); k.zeg("EXTRA BALL IS LIT"); g.cue("gift"); },
      () => k.prijs("FREE GAME", 500_000, "gift"), () => { k.zeg("TOXIC WASTE"); g.cue("lose"); },
    ])());
  };

  // ---------- De bus ----------
  const rit = k.telling("spel");
  k.lamp("magisch", () => (magisch(rit.n + 1) ? 2 : 0)); k.lamp("haal", () => (magisch(rit.n + 2) ? 2 : 0));
  k.bij("bus", () => {
    rit.n++;
    if (rit.n === 32) k.extraBal();
    if (magisch(rit.n + 1)) { pak(); choose.aan(); return; }
    if (magisch(rit.n)) return k.na(0.2, bus);
    if (rit.n > 5 && magisch(rit.n - 1)) { winkel.aan(); return k.zeg("WINDOW SHOPPING", "SHOOT THE TOILET"); }
    k.zeg(`BUS RIDE ${rit.n}`);
  });
  const recycle = () => { if (!terugR.is) terugR.aan(); else terugL.aan(); };
  const bus = () => {
    const los = vrij(), naar = k.kies<Prijs>([
      ["BIG POINTS", () => k.prijs("BIG POINTS", 500_000, "win")], ["LIGHT JACKPOT", () => jackpot.aan()], ["LIGHT RECYCLE", recycle], ["BONUS X", hoger], ["LIGHT TIME MACHINE", () => tijd.aan()], ["AUTOFIRE", () => g.protect(10)],
      ...(heb.size < SCHROOT.length ? [["COLLECT JUNK", pak] as const] : []), ...(los ? [["LIGHT MULTIBALL", () => { letters.n = 9; }] as const, ["MULTIBALL", () => { letters.n = 0; multi.start(); }] as const] : []), ["LIGHT DOG", () => video.aan()], ["WINDOW SHOPPING", etalage],
    ]);
    k.zeg("MAGIC BUS", undefined, true); g.cue("gift");
    k.na(1.3, () => { k.zeg(naar[0], undefined, true); k.na(naar[0] === "BIG POINTS" ? 0 : 0.6, naar[1]); });
  };

  // ---------- De hond: spel DOG, dan een filmpje dat je met de flippers speelt ----------
  let druk: ((s: number) => void) | null = null;
  k.bijFlip((s) => druk?.(s)); k.bijBal(() => { druk = null; });
  const niveau = k.telling("spel"), video = k.licht({ bij: [], doe: () => {} });
  const hond = k.rij({ lampen: ["hond-1", "hond-2", "hond-3"], als: () => !video.is, klaar: () => { video.aan(); hoger(); k.na(1.2, () => k.zeg("VIDEO MODE IS LIT", "SHOOT THE DOG")); } });
  k.lamp(["hond-1", "hond-2", "hond-3"], (i) => (video.is ? 2 : +hond.vak[i]));
  k.bij("dog", () => {
    k.houd = 0.6;
    if (!video.is) return hond.volgende();
    if (!vrij()) return;
    video.uit(); niveau.n++; k.houd = 12;
    if (heb.has("fohn")) redden(); else rennen();
  });
  const rennen = () => {
    let n = 0;
    k.zeg("RUN FROM SPIKE", "PRESS FAST", true);
    k.na(1.4, () => { druk = () => { n++; k.zeg("RUN", Math.min(M, n * 40_000) * niveau.n); }; });
    k.na(6.4, () => { druk = null; wachten(0.8); if (!n) { k.zeg("SPIKE GOT YOU"); return g.cue("lose"); } k.prijs("RUN FROM SPIKE", Math.min(M, n * 40_000) * niveau.n, "win", true); if (n >= 10) k.na(1, pak); });
  };
  const redden = () => {
    let goed = 0, beurt = 0;
    const af = () => { druk = null; wachten(0.8); if (goed >= 3) { k.prijs("SAVE THE GIRL", 500_000 * niveau.n, "win", true); k.na(1, pak); } else k.prijs("SAVE THE GIRL", 100_000 * (1 + goed) * niveau.n, "bank", true); };
    const kijk = () => {
      if (goed >= 3 || beurt >= 6 || !brood.n) return brood.n || goed >= 3 ? af() : (k.zeg("CLICK", "NO MORE TOAST"), k.na(1, af));
      const kant = k.kies([0, 1]); let mis = true;
      beurt++; k.zeg(kant ? "RIGHT >" : "< LEFT", `TOAST ${brood.n}`);
      druk = (s) => { druk = null; brood.n--; mis = s !== kant; if (!mis) { goed++; g.cue("bank"); } else g.cue("lose"); };
      k.na(1.2, kijk); void mis;
    };
    k.zeg("SAVE THE GIRL", "SHOOT SPIKE 3 TIMES", true);
    k.na(1.6, kijk);
  };

  // ---------- Avonturen: vijf keer raken, elke keer 200.000 en vuurwerk ----------
  const raket = () => { vuurwerk(); };
  let blip: string[] = [];
  const nieuwBlip = (weg?: string) => { blip = blip.filter((x) => x !== weg); while (blip.length < 3) blip.push(k.kies(VIJF.filter((x) => x !== weg && !blip.includes(x)))); };
  const punten = 200_000, nodig = 5;
  const radar = k.modus({ naam: "RADAR", sec: 45, schoten: () => blip, nodig, punten, lamp: REIS[0], raak: (id) => { raket(); nieuwBlip(id); } });
  const race = k.modus({ naam: "JALOPY RACE", sec: 20, schoten: VIJF, elk: true, nodig, punten, lamp: REIS[1], raak: raket });
  const riolen = k.modus({ naam: "TOILET ADVENTURE", sec: 25, schoten: ["toilet", "riool"], nodig, punten, lamp: REIS[2], raak: raket });
  const lucht = k.modus({ naam: "AIR COMBAT", sec: 20, schoten: "kogel", nodig, punten: M, erbij: 250_000, lamp: REIS[3], raak: raket });
  const reizen = [radar, race, riolen, lucht];
  k.bij([...ALLES, "pot"], () => { if (riolen.loopt) k.punt(spoel.n); });
  const draaiBlip = (nr: number) => k.na(20, () => { if (!radar.loopt) return; nieuwBlip(blip[nr % 3]); draaiBlip(nr + 1); });
  const klaarVoor = () => reizen.findIndex((m, i) => klaar[i]() && !m.gespeeld), alleKlaar = () => heb.size >= SCHROOT.length && reizen.every((m) => m.gespeeld);
  k.lamp("avontuur", () => (k.multi?.loopt ? 0 : alleKlaar() ? 3 : klaarVoor() >= 0 ? 2 : 0));
  k.lamp(REIS, (i) => (reizen[i].loopt ? 3 : reizen[i].gespeeld ? 1 : klaar[i]() ? 2 : 0));
  const reis = (i: number) => { if (i === 0) { blip = []; nieuwBlip(); draaiBlip(0); } reizen[i].start(); k.na(1.5, () => k.zeg(["SHOOT LIT SHOTS", "HIT ALL 5 SHOTS", "TOILET OR SEWER", "HIT THE CRANE BALL"][i])); };
  // Vijf sneetjes brood ruil je tijdens een avontuur voor vuurwerk
  k.lamp("pijl-toast", () => (reizen.some((m) => m.loopt) && brood.n >= 5 ? 2 : 0));
  k.bij("toast", () => { if (brood.n < 5 || !reizen.some((m) => m.loopt)) return; brood.n -= 5; raket(); k.zeg("TOAST FOR FIREWORK"); g.cue("bank"); });

  // ---------- Tijdmachine: vier reizen naar andere kasten ----------
  const tijd = k.licht({ lamp: "tijd", bij: [], doe: () => {} }), datum = k.telling("spel");
  const feest = k.modus({ naam: "DEC 14 1992", sec: 20, schoten: [], punten: 0 });
  k.bij(ALLES, () => { if (feest.loopt) k.punt(100_000); });
  k.bij("kraan", () => { kreatuur.o.punten = kreatuurNu(); });
  const kreatuurNu = () => Math.round((50 + 200 * Math.min(1, kreatuur.over / 25)) * 1000);
  const kreatuur = k.modus({ naam: "JAN 13 1993", sec: 25, schoten: "kraan", nodig: 1, punten: 250_000, klaar: () => k.na(0.4, () => { Object.assign(kreatuur2.o, { punten: 2 * kreatuur.o.punten, erbij: kreatuur.o.punten }); kreatuur2.start(); }) });
  const kreatuur2 = k.modus({ naam: "JAN 13 1993 X", sec: 20, schoten: "kraan", nodig: 3, punten: 500_000 });
  const RIT = ["dog", "bus", "toilet", "kraan"];
  k.bij(RIT, () => { ridder.o.punten = [250_000, 300_000, 325_000, Math.round(400 + 225 * Math.min(1, ridder.over / 15)) * 1000][ridder.n] ?? 0; });
  const ridder = k.modus({ naam: "FEB 14 1999", sec: 15, schoten: () => (ridder.n < 4 ? RIT[ridder.n] : []), nodig: 4, punten: 250_000, raak: () => { ridder.over = 15; } });
  const schotels = () => {
    let n = 0, i = 0;
    const kijk = () => { if (i++ >= 10) { druk = null; wachten(0.6); return k.prijs("OCT 31 1995", 0, n ? "win" : "lose", true); } const kant = k.kies([0, 1]); wachten(3); k.zeg(kant ? "SAUCER >" : "< SAUCER", `${n} DOWN`); druk = (s) => { druk = null; if (s === kant) { n++; k.punt(50_000); g.cue("bank"); } }; k.na(1, kijk); };
    k.zeg("OCT 31 1995", undefined, true); wachten(3); k.na(1.4, kijk);
  };
  const terug = () => { const i = datum.n = (datum.n + k.kies([1, 2, 3])) % 4; if (i === 2) { k.houd = 3; return schotels(); } k.na(1, () => [feest, kreatuur, feest, ridder][i].start()); };

  // ---------- Het riool ----------
  const extra = k.licht({ lamp: "extra", bij: "riool", doe: () => k.extraBal() });
  k.bij("riool", () => {
    k.houd = 1;
    if (k.multi?.loopt || !vrij()) { if (reizen.some((m) => m.loopt) && !riolen.loopt) boter(); return; }
    if (alleKlaar()) { k.houd = 2; return k.na(1.2, () => ruimte.start()); }
    const i = klaarVoor();
    if (i >= 0) { k.houd = 1.4; return k.na(1.2, () => reis(i)); }
    if (tijd.is) { tijd.uit(); return terug(); }
    if (!superschot.is) boter();
  });
  const boter = () => { const n = k.kies([1, 2, 3, 4, 5]); brood.n += n; k.zeg(`${brood.n} TOAST`); g.cue("bank"); };
  k.lamp("brood", () => (brood.n >= 5 ? 1 : 0));

  // ---------- Buitenbanen: de bal komt terug in de afschietbaan ----------
  const opnieuw = () => { g.protect(5); draai(); k.zeg("RECYCLE"); g.cue("saved"); };
  const terugL = k.licht({ lamp: "uit-l", bij: "uit-l", doe: opnieuw }), terugR = k.licht({ lamp: "uit-r", bij: "uit-r", doe: opnieuw });
  const onder = [LI, RE].map((ids, i) => k.rij({ lampen: ids, bij: ids, punten: 10_000, klaar: () => { [terugL, terugR][i].aan(); k.zeg("RECYCLE IS LIT", i ? "RIGHT OUTLANE" : "LEFT OUTLANE"); g.cue("bank"); } }));

  // ---------- De ruimte in ----------
  let basis = 0, licht = new Set<string>(), gewonnen = false;
  const ruimte = k.multiball({ naam: "OUTER SPACE", ballen: 4, begin: () => {
    basis = Math.max(1, vuur.n) * 50_000; licht = new Set(VIJF); gewonnen = false;
    const duur = Math.max(15, 3 * vuur.n);
    g.protect(duur); k.na(1.5, () => k.prijs("FIREWORKS", basis + (vuur.n >= 20 ? 10 * M : 0), "super", true, "vuur"));
    k.na(duur, () => { if (ruimte.loopt) ruimte.stop(); }); bob();
  }, einde: () => { if (!gewonnen) { k.zeg("CRAZY BOB WINS"); g.cue("lose"); } vuur.n = 0; telBonus(); reizen.forEach((m) => { m.gespeeld = false; }); } });
  // Crazy Bob zet uitgeschoten lampen weer aan, steeds sneller
  const bob = () => k.na(4 + 2 * licht.size, () => { if (!ruimte.loopt) return; const uit = VIJF.filter((x) => !licht.has(x)); if (uit.length) licht.add(k.kies(uit)); bob(); });
  k.bij(VIJF, (id) => {
    if (!ruimte.loopt || !licht.delete(id)) return;
    k.prijs("OUTER SPACE", basis, "jackpot", true, "flits");
    if (licht.size) return;
    gewonnen = true; ruimte.stop(); k.na(1, () => k.prijs("CRAZY BOB IS BEATEN", 10 * M, "super", true, "vuur"));
  });
  k.lamp("ruimte", () => (ruimte.loopt ? 3 : alleKlaar() ? 2 : 0));
  k.lamp(VIJF.filter((x) => x !== "kraan").map((x) => `pijl-${x}`), (i) => (ruimte.loopt && licht.has(["toilet", "bus", "dog", "riool"][i]) ? 3 : 0));

  k.regel(() => (worp ? `> ${rad[plek]?.[0] ?? ""}` : haast.is ? `HIT THE CRANE ${waarde() / 1000}K` : superschot.is ? "SHOOT THE SEWER" : letters.n >= 9 ? "MULTIBALL IS LIT" : null));
  k.wil(() => {
    if (ruimte.loopt) return [...licht];
    if (kraanMulti.loopt || lucht.loopt || haast.is) return ["kogel"];
    if (multi.loopt) return ["kraan"];
    if (superschot.is || extra.is || alleKlaar() || klaarVoor() >= 0) return ["riool", "bus"];
    if (letters.n >= 9 || jackpot.is) return ["kraan"];
    if (choose.is || winkel.is) return ["toilet"];
    if (video.is) return ["dog"];
    return [["bus", "kogel", "dog", "toilet"], ["kogel", LO[1], RO[1], "bus"], ["dog", "bus", LI[1], RE[1]], ["bus", "riool", "toast"]][(rit.n + letters.n + hond.n) % 4];
  });
  return { heb, vuur, keer, brood, pak, letters, banken, opweg, haast, kraanMulti, multi, jackpot, choose, winkel, spoel, rit, hond, video, niveau, extra, tijd, datum, reizen, radar, race, riolen, lucht, feest, kreatuur, ridder, superschot, terugL, terugR, onder, ruimte, etalage, draai: () => { eerste = true; draai(); },
    wijs: (id: string) => { wijs = SCHROOT.findIndex((x) => x[0] === id); }, krijg: (...ids: string[]) => { ids.forEach((id) => heb.add(id)); telBonus(); if (heb.has(SCHROOT[wijs][0])) volgende(1); }, kogelWeg: () => { raak = g.time + 60; g.gate("kogel", false); }, super1: (n: number) => { super1 = n; superschot.aan(12); }, kiesVerder: (stap: number) => { if (kiezen) { volgende(stap); k.zeg("CHOOSE JUNK", SCHROOT[wijs][1]); } }, drukOp: (kant: number) => druk?.(kant),
    /** Klaar voor de ruimte, met zoveel vuurwerk. */
    alles: (n: number) => { SCHROOT.forEach(([id]) => heb.add(id)); reizen.forEach((m) => { m.stop(); m.gespeeld = true; }); vuur.n = n; telBonus(); }, rondjes: () => rondjes, licht: () => licht };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "junkyard",
  // De bal gaat niet verder dan het gat boven in de afschietbaan
  indeling: { ...indeling(stukken, lampen, mik), plunger: { x: 566, y: 1024, left: 548, min: 1030, max: 1500 } }, mik,
  punten: { bumper: 10_000, sling: 1_000, doel: 10_000, baan: 10_000, helling: 25_000, gat: 25_000, spinner: 1_000, onder: 10_000 },
  namen: {
    toilet: ["HET TOILET", "THE TOILET"], bus: ["DE BUS", "THE BUS"], kraan: ["ACHTER KOGEL", "BEHIND CRANE"], kogel: ["DE KOGEL", "CRANE BALL"], dog: ["DE HOND", "THE DOG"], riool: ["HET RIOOL", "THE SEWER"], toast: ["ROOSTER", "TOASTER"],
    ...Object.fromEntries([...LO, ...RO].map((id) => [id, ["RODE DOELEN", "RED TARGETS"]] as const)), ...Object.fromEntries([...LI, ...RE].map((id) => [id, ["BLAUWE DOELEN", "BLUE TARGETS"]] as const)),
  },
  spel, uitleg,
  vrij: { kraan: (s) => s.kogelWeg() },
});
