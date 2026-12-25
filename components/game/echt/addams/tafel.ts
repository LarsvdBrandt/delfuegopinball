// The Addams Family (Bally, 1992): win de kamers van het landhuis via de elektrische stoel, en open de boekenkast voor drie ballen.
import { seg } from "../../build";
import type { Lamp, Point } from "../../types";
import type { Kit } from "../kit";
import { bak, bumpers, doel, doelen, gat, helling, indeling, lamp, magneet, type Mik, muur, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import gemeten from "./mik.json";
import onder from "./mik-onder.json";
import { uitleg } from "./uitleg";

const GEEL = "#ffd23e", ROOD = "#ff4b3e", BLAUW = "#4d9dff", WIT = "#fff6e4", ORANJE = "#ff9b3d", GROEN = "#4fd07a";
const M = 1_000_000;
export const BUMPERS = ["b1", "b2", "b3", "b4", "b5"], IT = ["it-1", "it-2"], NAAST = ["naast-1", "naast-2"];
/** De twaalf kamers van het landhuis, van boven naar onder. De dertiende is de rondleiding. */
export const KAMERS = ["9 MILLION", "BALL TO THING", "RAISE THE DEAD", "EXTRA BALL IS LIT", "6 MILLION", "QUICK MULTIBALL", "TUNNEL HUNT", "SEANCE", "3 MILLION", "GRAVEYARD AT MAX", "HIT COUSIN IT", "THE MAMUSHKA"];

/** mik.mjs onthoudt vooral de bovenste flippers, want die zijn er het snelst. De schoten met de gewone flippers staan apart. */
const BOVEN: Record<string, number> = { lus: 1, zij: 2, trein: 2, "it-1": 2, "it-2": 2, moeras: 3, "naast-1": 3, "naast-2": 3 };
const alles = gemeten as unknown as Mik;
const mik: Mik = { ...alles, ...(onder as unknown as Mik), ...Object.fromEntries(Object.entries(BOVEN).filter(([id]) => alles[id]).map(([id, nr]) => [id, alles[id].filter(([f]) => f === nr)])) };

// ---------- Indeling ----------
// Opgemeten op het echte speelveld. Rechtsboven zit de doos waar de afgeschoten bal langs komt, rechts het moeras, links de vijf bumpers.

/** Hier komen de ballen uit de stoel, de kluis en het moeras weer boven. */
const PUT: Point = [478, 703];
/** De bak met zijn poortje aan het eind van de bocht, en links meer ruimte onder de derde flipper. */
const kaal = bak(), kist: Stuk = { ...kaal, walls: kaal.walls!.filter((w) => w.id !== "baan" && !(w.ax < 34 && w.ay >= 700 && w.ay < 740) && !(w.ax === 60 && w.ay === 770)) };
/** Een helling die na de ingang smaller wordt. */
const smal = (s: Stuk, end: number): Stuk => ({ ...s, ramps: s.ramps!.map((r) => ({ ...r, end })) });
const boogje = (graden: number): Point => [330 + 182 * Math.cos((graden * Math.PI) / 180), 210 + 182 * Math.sin((graden * Math.PI) / 180)];

const stukken: Stuk[] = [
  kist,
  // Rechtsboven: de bocht van de afschietbaan, met een poortje naar het veld
  muur([330, 27], ...[-78, -66, -54, -42, -30].map(boogje)), muur([586, 250], [580, 212], [562, 178], [532, 146], boogje(-30)),
  muur([546, 268], [532, 226], boogje(-2)), muur(boogje(-2), [512, 300], [512, 366], [502, 430]), { walls: [seg(...boogje(-30), ...boogje(-2), "gate", { id: "baan", pass: [-0.94, 0.3] })] },
  gat("doos", 388, 188, { r: 18, max: 620, uit: [280, 60] }), muur([364, 148], [367, 194]),
  { flippers: [{ x: 490, y: 445, side: -1, length: 70, button: 1, rest: 1.15, up: 0.15 }, { x: 60, y: 684, side: 1, length: 56, button: 0, rest: 1.3, up: 0.1 }] },
  // De middelste helling (trap) en de helling opzij
  smal(helling("beer", 330, 335, { lang: 130, top: 50, half: 29, draad: 0.5, outMax: 330,
    via: [[326, 158, 54], [302, 122, 55], [255, 104, 54], [200, 106, 51], [150, 122, 49], [104, 152, 47], [68, 196, 46], [52, 250, 46], [50, 310, 46], [56, 356, 46]], naar: [[84, 404, 46], [160, 463, 46], [250, 520, 46], [340, 576, 46], [402, 620, 46], [442, 660, 46], [466, 714, 46], [478, 762, 44], [485, 800, 42]] }), 18),
  { ramps: [{ id: "zij", half: 22, end: 18, path: [[210, 365, 0], [185, 342, 14], [162, 306, 32], [145, 266, 42], [135, 230, 46], [125, 203, 47], [109, 190, 46], [94, 202, 44], [87, 236, 42], [85, 290, 40], [74, 350, 39], [62, 420, 38], [58, 520, 37], [66, 600, 35], [84, 645, 30]], made: 0.3, outMax: 240, wireFrom: 1 }], schoten: { zij: { x: 196, y: 352, z: 14, r: 50, hoek: -0.9 } } },
  // Tussen de hellingen: het treinspoor en de baan naar de doos
  doelen(["trein"], [226, 291], [208, 321], { diep: -8 }), muur([231, 288], [231, 160], [257, 138], [285, 160], [285, 318]), muur([231, 164], [150, 246], [118, 288], [134, 320], [160, 356], [192, 388]), muur([285, 160], [356, 230]),
  { holes: [{ id: "thing", x: 258, y: 196, r: 18, max: 2400, eject: [280, 60], spread: 0.05, out: [388, 188] }], schoten: { thing: { x: 256, y: 300, z: 6, r: 48, hoek: 0 } } },
  doel("doel-a", 293, 328, { breed: 11 }),
  // De boekenkast met de kluis erachter
  muur([356, 230], [402, 262], [430, 270], [455, 300], [455, 362], [443, 374]), muur([380, 352], [396, 300], [402, 262]), muur([361, 341], [380, 352]),
  { walls: [seg(383, 353, 440, 373, "target", { id: "kast", drop: true })], schoten: { kast: { x: 412, y: 363, z: 12, r: 46, hoek: 0.25 } } },
  gat("kluis", 422, 320, { r: 18, naar: PUT, uit: [-330, 120] }),
  // Rechts: het moeras met een doel aan elke kant, en eronder het gat waar alles weer uit komt
  muur([480, 516], [474, 518], [462, 549], [488, 558], [490, 584], [448, 594]), doelen(["naast-1"], [473, 520], [463, 546], { muur: false, diep: -10 }), doelen(["naast-2"], [447, 598], [437, 626], { muur: false, diep: -10 }), muur([502, 430], [497, 472], [480, 516]),
  gat("moeras", 470, 570, { r: 18, naar: PUT, uit: [-330, 120] }),
  gat("put", ...PUT, { r: 17, uit: [-330, 120] }), muur([448, 594], [436, 632], [502, 672], [502, 732], [480, 740]),
  // Links: vijf bumpers, de stoel, en de doelen van neef It
  bumpers([58, 408, 23], [176, 405, 23], [98, 500, 23], [208, 500, 23], [126, 590, 23]),
  { sensors: [{ id: "lus", ax: 196, ay: 34, bx: 196, by: 190, dir: [1, 0] }], schoten: { lus: { x: 178, y: 590, z: 8, hoek: -0.41 } } },
  muur([192, 388], [232, 422], [240, 434]), doelen(IT, [240, 438], [249, 536], { muur: false, tussen: 14 }), muur([249, 540], [250, 594]), muur([247, 546], [206, 562], [206, 598]),
  gat("stoel", 228, 582, { r: 17, naar: PUT, uit: [-330, 120] }),
  muur([22, 512], [96, 572], [104, 654]), doelen(["doel-g", "doel-r"], [106, 659], [160, 638]), muur([22, 600], [50, 664], [52, 694], [62, 736]), muur([60, 784], [60, 880]),
  { sensors: [{ id: "zwaai", ax: 62, ay: 652, bx: 106, by: 652, dir: [0, 1] }] },
  magneet("kracht", 289, 690, { r: 95, trek: 2600, draai: 5200 }),
];

export const HUIS: Point = [289, 850];
const RAAM = [222, 255, 289, 323], RUIT = ["9", , , , "6", , , , "3", , "IT"];
const lampen: Lamp[] = [
  // Pijlen op het veld
  lamp("pijl-lus", 164, 700, { shape: "pijl", size: 13, angle: -0.45, color: BLAUW }), lamp("lus-x", 188, 680, { shape: "pijl", size: 13, angle: -0.45, color: BLAUW }),
  lamp("pijl-beer", 313, 418, { shape: "pijl", size: 14, angle: 0.02, color: BLAUW }), lamp("beer-2", 310, 453, { size: 13, label: "2X", fontSize: 12, color: WIT }), lamp("beer-flip", 306, 489, { shape: "driehoek", size: 13, angle: 0.02, color: ORANJE }),
  lamp("pijl-thing", 256, 316, { shape: "pijl", size: 12, angle: 0, color: ROOD }), lamp("extra", 256, 284, { shape: "ster", size: 11, color: GEEL }), lamp("thing-bal", 256, 256, { size: 10.5, color: GROEN }),
  lamp("pijl-trein", 276, 348, { shape: "pijl", size: 12, angle: -0.95, color: ROOD }), lamp("pijl-zij", 262, 390, { shape: "pijl", size: 13, angle: -1.1, color: ORANJE }),
  lamp("pijl-stoel", 231, 640, { shape: "pijl", size: 13, color: GEEL }), lamp("stoel-aan", 186, 556, { size: 9, color: GEEL }), lamp("pijl-put", 392, 690, { shape: "pijl", size: 13, angle: 0.95, color: BLAUW }),
  lamp("pijl-kast", 404, 408, { shape: "pijl", size: 12, angle: 0.25, color: ROOD }), lamp("it", 274, 452, { size: 10, color: WIT }),
  ...["G", "R", "E", "E", "D"].map((l, i) => lamp(`greed-${i + 1}`, [350, 361, 372, 383, 394][i], 430 + i * 23.8, { size: 11, label: l, color: WIT })),
  // Het moeras
  lamp("pijl-moeras", 352, 608, { shape: "pijl", size: 13, angle: 1.3, color: GEEL }), lamp("moeras-1", 428, 548, { size: 11, color: ORANJE }), lamp("moeras-2", 390, 622, { size: 12, label: "5X", fontSize: 12, color: ORANJE }), lamp("moeras-3", 411, 647, { size: 11, color: ORANJE }),
  lamp("macht", 289, 713, { size: 21, label: "POWER", fontSize: 11, color: ROOD }),
  // GRAVE: elke letter bij zijn eigen schot
  ...([["g", 124, 686], ["r", 156, 668], ["a", 298, 372], ["v", 337, 378], ["e", 440, 706]] as const).map(([l, x, y], i) => lamp(`graf-${i + 1}`, x, y, { size: 10.5, label: l.toUpperCase(), color: GROEN })),
  // De ramen van het landhuis
  ...KAMERS.map((_, i) => lamp(`kamer-${i + 1}`, i === 10 ? 323 : i === 11 ? 357 : RAAM[i % 4], 827 + Math.floor(i / 4) * 46, { size: 13, color: [WIT, GROEN, ORANJE, ROOD, WIT, GROEN, ORANJE, ORANJE, WIT, GEEL, ORANJE, ORANJE][i], ...(RUIT[i] ? { label: RUIT[i], fontSize: i === 10 ? 13 : 18 } : {}) })), lamp("kamer-13", 289, 781, { size: 13, label: "?", color: ROOD }),
  // Onderin
  lamp("in-l", 83, 772, { size: 10, color: ORANJE }), lamp("in-l2", 83, 797, { size: 10, label: "2X", fontSize: 10, color: WIT }), lamp("in-r", 485, 852, { size: 10, color: WIT }), lamp("uit-l", 41, 786, { size: 10, color: ROOD }), lamp("uit-r", 527, 786, { size: 10, color: ROOD }), lamp("opnieuw", 284, 988, { size: 14, color: ROOD }),
];

// ---------- Spelregels ----------

export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = 100_000;
  k.maxBonus = 200;
  /** Wat de opdrachten op tijd opleveren komt pas bij de bonus, zonder vermenigvuldiging. */
  const later = k.telling("bal");
  k.bonusPunten = () => k.bonusTel * k.bonusPer * k.bonusKeer + later.n;
  const druk = () => multi.loopt || opnieuw.loopt || quick.loopt || ding.loopt;

  // Net hard genoeg afschieten, bij elke bal
  const knap = k.telling("spel");
  k.bij("doos", () => { if (k.begin) k.prijs("SKILL SHOT", Math.min(5, ++knap.n + 1) * M, "skill", true, "flits"); });

  // Extra bal: hoogstens vier per spel
  const ballen = k.telling("spel"), extra = k.licht({ lamp: "extra", bij: "thing", doe: () => { if (++ballen.n > 4) k.prijs("SPECIAL", M, "win", true); else k.extraBal(); } });
  const zetExtra = () => { extra.aan(); k.na(1.4, () => k.zeg("EXTRA BALL IS LIT", "SHOOT CENTER LANE", true)); };

  // ---------- Het landhuis ----------
  const gehad = KAMERS.map(() => false), wijzer = k.telling("spel"), tour = k.telling("bal", -1), rond = k.telling("spel");
  const vol = () => gehad.every(Boolean);
  k.bijSpel(() => { gehad.fill(false); });
  k.bijBal(() => { if (rond.n) { rond.n = 0; gehad.fill(false); wijzer.n = 0; } stoel.aan(); });
  const verder = () => { for (let i = 1; i <= 12; i++) { const j = (wijzer.n + i * 5) % 12; if (!gehad[j]) { wijzer.n = j; return; } } };
  k.lamp(KAMERS.map((_, i) => `kamer-${i + 1}`), (i) => (gehad[i] ? 1 : wijzer.n === i && !vol() ? 2 : 0));
  k.lamp("kamer-13", () => (rond.n ? 1 : vol() ? 3 : 0));

  const dood = k.modus({ naam: "RAISE THE DEAD", sec: 30, schoten: [], punten: 0 }), tikken = [0, 0, 0, 0, 0];
  const it = k.modus({ naam: "HIT COUSIN IT", sec: 20, schoten: [], punten: 0 }), itWaard = k.telling("bal", 200_000);
  const dans = k.modus({ naam: "THE MAMUSHKA", sec: 20, schoten: [], punten: 0 });
  const tunnel = k.modus({ naam: "TUNNEL HUNT", sec: 20, schoten: ["stoel", "put", "kluis"], elk: true, nodig: 3, punten: 5 * M, erbij: 5 * M });
  const seance = k.modus({ naam: "SEANCE", sec: 20, schoten: ["beer", "zij"], nodig: 3, punten: 5 * M, erbij: 5 * M });
  const spaar = (n: number) => { later.n += n; };
  k.bij([...BUMPERS, ...IT, ...NAAST, "doel-g", "doel-r", "doel-a", "trein", "kast", "lus", "beer", "zij", "thing", "stoel", "put", "kluis", "moeras", "zwaai", "in-l", "in-r"], (id) => {
    if (dans.loopt) spaar(250_000);
    if (!it.loopt) return;
    if (!IT.includes(id)) return spaar(itWaard.n);
    spaar(2 * M);
    itWaard.n += 50_000;
    k.zeg("COUSIN IT", 2 * M, true);
    g.cue("bank");
  });
  k.bij(BUMPERS, (id) => {
    if (!dood.loopt) return;
    const i = BUMPERS.indexOf(id);
    spaar(100_000);
    if (++tikken[i] !== 4) return;
    spaar(3 * M);
    k.zeg("BUMPER DONE", 3 * M, true);
    g.cue("bank");
    if (tikken.every((n) => n > 3)) dood.stop();
  });
  k.lamp("it", () => (it.loopt ? 2 : 0));

  // De bal naar de doos: snel zijn, de prijs loopt af. Daarna twee ballen en de kluis.
  const haast = k.telling("bal"), afteller = () => Math.max(3, 15 - Math.floor(haast.n)) * M;
  const naarDoos = k.licht({ bij: "thing", per: "bal", doe: () => { inzet.n = afteller(); k.prijs("BALL TO THING", inzet.n, "win", true); ding.start(); } });
  Object.assign(haast, { tik: (dt: number) => { if (naarDoos.is) haast.n += dt; } });
  const inzet = k.telling("bal", 5 * M);
  const ding = k.multiball({ naam: "THING MULTIBALL", ballen: 2, jackpot: "kluis", get punten() { return inzet.n; } });
  const gauw = k.licht({ bij: "thing", doe: () => { inzet.n = 5 * M; quick.start(); } });
  const quick = k.multiball({ naam: "QUICK MULTIBALL", ballen: 2, jackpot: "kluis", get punten() { return inzet.n; }, raak: () => meer() });
  const meer = () => { inzet.n = Math.min(10 * M, inzet.n + M); };

  const DOE: (() => void)[] = [
    () => k.prijs("9 MILLION", 9 * M, "win", true),
    () => { haast.n = 0; naarDoos.aan(18); k.zeg("BALL TO THING", "SHOOT CENTER LANE", true); g.cue("mode"); },
    () => { tikken.fill(0); spaar(2 * M); dood.start(); },
    zetExtra,
    () => k.prijs("6 MILLION", 6 * M, "win", true),
    () => { gauw.aan(); k.zeg("QUICK MULTIBALL", "SHOOT CENTER LANE", true); g.cue("letters"); },
    () => tunnel.start(),
    () => seance.start(),
    () => k.prijs("3 MILLION", 3 * M, "win", true),
    () => { fel.fill(2); k.zeg("GRAVEYARD AT MAX", undefined, true); g.cue("win"); },
    () => { itWaard.n = 200_000; it.start(); },
    () => dans.start(),
  ];
  function geef(i: number) {
    gehad[i] = true;
    if (i === 4 || i === 8) gehad[4] = gehad[8] = true;
    k.bonus(5);
    k.na(0.5, DOE[i]);
    if (gehad[wijzer.n]) verder();
  }
  /** De kamer die knippert, of met alle kamers op zak de rondleiding. */
  const stoel = k.licht({ lamp: "stoel-aan", bij: ["stoel", "put"], doe: () => {
    if (druk() || rond.n) return;
    k.houd = 1.6;
    if (!vol()) return geef(wijzer.n);
    rond.n = 1;
    k.prijs("TOUR THE MANSION", 50 * M, "win", true, "flits");
    fel.fill(2);
    zetExtra();
    tour.n = 0;
  } });
  // Tijdens de rondleiding komen alle opdrachten op tijd nog eens langs
  const ROUTE = [11, 10, 7, 6, 2, 1];
  Object.assign(tour, { tik: () => {
    if (tour.n < 0 || druk() || naarDoos.is || k.modi.some((m) => m.loopt)) return;
    if (tour.n >= ROUTE.length) { tour.n = -1; return; }
    if (rust.n > 0) return;
    rust.n = 2.5;
    DOE[ROUTE[tour.n++]]();
  } });
  const rust = k.telling("bal", 3);
  Object.assign(rust, { tik: (dt: number) => { if (tour.n >= 0 && !k.modi.some((m) => m.loopt)) rust.n = Math.max(0, rust.n - dt); } });
  k.lamp(["uit-l", "uit-r"], (i) => (rond.n && k.bonusTel % 2 === i ? 2 : 0));

  // ---------- De middelste helling ----------
  const beer = k.telling("spel"), dubbel = k.licht({ lamp: ["in-l2", "beer-2"], bij: "beer", per: "bal", doe: () => kick() });
  function kick() {
    if (beer.n >= 99) return k.prijs("SUPER BEAR BONUS", 5 * M, "win", true);
    beer.n++;
    k.bonus();
    k.zeg("BEAR KICKS", beer.n);
    if (beer.n === 8 || beer.n === 50) zetExtra();
    if (beer.n >= 15 && (beer.n - 15) % 10 === 0 && !vol() && !druk()) k.na(1.2, () => { k.zeg("MANSION ROOM", undefined, true); geef(wijzer.n); });
  }
  k.bij("beer", () => { kick(); if (multi.loopt || opnieuw.loopt) duurder(); else if (quick.loopt) meer(); else if (!druk() && !rond.n) stoel.aan(); });

  // ---------- De boekenkast en drie ballen ----------
  const nr = k.telling("spel"), pot = k.telling("spel", 10 * M);
  const duurder = () => { pot.n = Math.min(25 * M, pot.n + M); };
  const greed = k.rij({ lampen: ["greed-1", "greed-2", "greed-3", "greed-4", "greed-5"], volgende: "kast", blijft: true, als: () => !druk(), raak: (i) => k.zeg("GREED".slice(0, i + 1), "BOOKCASE"), klaar: () => {
    slot.aan();
    if (!nr.n) { slotMidden.aan(); slotMoeras.aan(); }
    k.zeg("LOCK IS LIT", "SHOOT THE VAULT", true);
    g.cue("letters");
  } });
  k.bij("kast", () => { if (multi.loopt || opnieuw.loopt) { duurder(); k.zeg("JACKPOT VALUE", pot.n); } });
  const vast = () => Object.values(g.locked).reduce((s, n) => s + (n ?? 0), 0);
  /** Een bal op slot. De derde begint de multiball. */
  function sluit() {
    if (druk() || tunnel.loopt) return;
    if (vast() >= 2) return begin();
    k.houd = -1;
    g.serve(1);
    k.na(0.1, () => { k.begin = true; });
    k.zeg(`BALL ${vast() + 1} LOCKED`, undefined, true);
    g.cue("lock");
  }
  function begin() { nr.n++; slot.uit(); slotMidden.uit(); slotMoeras.uit(); k.houd = 1.4; multi.start(["kluis", "thing", "moeras"]); }
  const slot = k.licht({ bij: "kluis", blijft: true, doe: sluit }), slotMidden = k.licht({ lamp: "thing-bal", bij: "thing", blijft: true, doe: sluit }), slotMoeras = k.licht({ bij: "moeras", blijft: true, doe: sluit });
  k.bij("stoel", () => { if (slot.is && vast() >= 2 && nr.n < 2 && !druk()) begin(); });
  const jackpot = k.telling("bal");
  const om = { jackpot: "trein", raak: () => { jackpot.n++; pot.n = 10 * M; } } as const;
  const multi = k.multiball({ ...om, get punten() { return pot.n; }, ballen: 3, begin: () => { jackpot.n = 0; groot.aan(); }, einde: () => { groot.uit(); greed.leeg(); if (!jackpot.n) { herstart.aan(20); k.zeg("ONE MORE CHANCE", "SHOOT CENTER LANE", true); } } });
  const opnieuw = k.multiball({ ...om, get punten() { return pot.n; }, ballen: 2, begin: () => groot.aan(), einde: () => { groot.uit(); } });
  const herstart = k.licht({ bij: "thing", per: "bal", doe: () => opnieuw.start() });
  /** De zijhelling: dubbel bij de eerste multiball, daarna driedubbel. De kluis zet hem weer aan. */
  const groot = k.licht({ bij: "zij", per: "bal", doe: () => { jackpot.n++; k.prijs("SUPER JACKPOT", pot.n * (nr.n > 1 ? 3 : 2), "super", true, "flits"); pot.n = 10 * M; } });
  k.bij("kluis", () => { if ((multi.loopt || opnieuw.loopt) && !groot.is) { groot.aan(); k.zeg("SUPER JACKPOT IS LIT", "SHOOT SIDE RAMP", true); g.cue("letters"); } });

  // De kast staat open als er iets te halen is in de kluis
  const open = () => slot.is || tunnel.loopt || quick.loopt || ding.loopt || ((multi.loopt || opnieuw.loopt) && !groot.is);
  k.alleenAls("kluis", open);

  // ---------- THING, GRAVE en de zijhelling ----------
  const rij = k.telling("bal", 2), thing = k.telling("spel"), sterren = k.telling("spel"), keer = k.telling("spel");
  const thingAan = k.licht({ bij: "thing", doe: () => { keer.n = Math.min(3, keer.n + 1); k.prijs("THING", (keer.n * 5 + sterren.n * 5) * M, "win", true); thing.n = sterren.n = 0; } });
  const ster = k.licht({ bij: "zij", per: "bal", doe: () => { sterren.n = Math.min(3, sterren.n + 1); } });
  k.bij("zij", () => {
    if (multi.loopt || opnieuw.loopt) return;
    k.prijs("MILLION PLUS", rij.n * M, "bank", true);
    rij.n = Math.min(10, rij.n + 1);
    graf.volgende();
    if (!druk() && !rond.n) stoel.aan();
    if (thing.n >= 5) return;
    thing.n++;
    k.na(1.2, () => { if (thing.n >= 5) { k.zeg("THING IS LIT", "SHOOT CENTER LANE", true); g.cue("letters"); } else k.zeg("THING".slice(0, thing.n), "SIDE RAMP"); });
    if (thing.n >= 5) thingAan.aan();
  });
  const graven = k.telling("spel"), fel = [0, 0, 0, 0, 0];
  k.bijBal(() => { fel.fill(0); });
  const graf = k.rij({ lampen: [1, 2, 3, 4, 5].map((i) => `graf-${i}`), bij: ["doel-g", "doel-r", "doel-a", "beer", "put"], raak: () => { const i = fel.indexOf(Math.min(...fel)); fel[i] = Math.min(2, fel[i] + 1); }, klaar: () => { k.prijs("GRAVE", Math.min(10, 2 + graven.n++) * M, "win", true); } });

  // ---------- Het kerkhof en het moeras ----------
  const kerkhof = k.telling("spel", M), houd = k.telling("spel"), vijf = k.licht({ lamp: "moeras-2", bij: "moeras", per: "bal", blijft: true, doe: () => {} });
  k.bijBal(() => { if (!houd.n) kerkhof.n = M; houd.n = 0; });
  k.lamp(BUMPERS.map((b) => `bumper-${b}`), (i) => (dood.loopt ? (tikken[i] > 3 ? 0 : 2) : fel[i]));
  k.lamp(["moeras-1", "moeras-3"], () => (vijf.is ? 2 : kerkhof.n >= 2 * M ? 1 : 0));
  k.lamp("pijl-moeras", () => (kerkhof.n > 1.5 * M || vijf.is ? 2 : 0));
  k.bij(BUMPERS, (id) => { kerkhof.n = Math.min(4 * M, kerkhof.n + (1 + fel[BUMPERS.indexOf(id)]) * 10_000); if (!vol()) verder(); });
  k.bij("zwaai", () => { vijf.aan(4); if (auto.n) auto.n = 2; });
  k.bij("moeras", () => { k.prijs(vijf.is ? "5X GRAVEYARD" : "GRAVEYARD", kerkhof.n * (vijf.is ? 5 : 1), "win", true); kerkhof.n = M; vijf.uit(); });
  k.bij(NAAST, () => { if (vijf.is) k.prijs("CLOSE", M); });

  // Links binnendoor: de middelste helling telt dubbel, en de kast slaat zelf met de flipper linksboven
  const flits = k.licht({ lamp: ["in-l", "beer-flip"], bij: "beer", per: "bal", doe: () => { if (!druk()) { auto.n = 1; gok.n = (g.rng() - 0.5) * 10 - 4; k.zeg("THING FLIPS", undefined, true); } } });
  k.bij("in-l", () => { flits.aan(4); dubbel.aan(4); });
  const auto = k.telling("bal"), slag = k.telling("bal");
  Object.assign(auto, { tik: (dt: number) => {
    const f = g.flippers[3];
    if (slag.n > 0 && (slag.n -= dt) <= 0) f.on = false;
    if (auto.n === 1) for (const b of g.balls) if (g.tracks[b.ramp]?.spec.id === "beer" && b.y > 340 && b.y < 430 && b.x < 110) {
      // Het wissel: van de draadbaan naar de baan die bij de flipper linksboven uitkomt
      const nr = g.tracks.findIndex((t) => t.spec.id === "zij"), t = g.tracks[nr];
      let s = 0, best = 1e9;
      for (let i = t.n >> 1; i <= t.n; i++) { const d = Math.hypot(t.x[i] - b.x, t.y[i] - b.y); if (d < best) { best = d; s = i * t.ds; } }
      Object.assign(b, { ramp: nr, s, u: 0, w: 0, v: Math.min(b.v, 300), made: true });
    }
    if (auto.n !== 2) return;
    const at = alles.moeras?.find(([q]) => q === 3)?.[1] ?? 30;
    for (const b of g.balls) if (!b.held && b.ramp < 0 && Math.hypot(b.x - f.x, b.y - f.y) < f.length + 30 && (b.x - f.x) * Math.cos(f.angle) + (b.y - f.y) * Math.sin(f.angle) >= at + gok.n) { f.on = true; slag.n = 0.2; auto.n = 0; }
  } });
  const gok = k.telling("spel");

  // ---------- De trein, de lus en combinaties ----------
  const treinen = k.telling("spel"), bots = k.telling("spel");
  k.bij("trein", () => {
    if (multi.loopt || opnieuw.loopt) return;
    if (++bots.n < Math.min(6, 2 + treinen.n) + 1) return k.prijs("TRAIN", M);
    bots.n = 0;
    houd.n = 1;
    k.prijs("TRAIN WRECK", 5 * M, "win", true);
    if (++treinen.n === 4) zetExtra();
  });
  const keerX = k.licht({ lamp: "lus-x", bij: "lus", per: "bal", doe: () => { if (k.bonusKeer < 5) k.zeg(`BONUS ${++k.bonusKeer}X`, undefined, true); } });
  k.bij("in-r", () => { keerX.aan(4); if (!druk() && !rond.n) stoel.aan(4); });
  k.lamp("in-r", () => (keerX.is ? 2 : 0));
  let spoor: string[] = [];
  const pauze = k.telling("bal");
  Object.assign(pauze, { tik: (dt: number) => { if (pauze.n > 0 && (pauze.n -= dt) <= 0) spoor = []; } });
  k.bij(["beer", "lus", "zij", "moeras"], (id) => {
    if (druk()) return;
    if (id === "lus") ster.aan(6);
    spoor.push(id);
    pauze.n = 7;
    const s = spoor.join(" ");
    if (s.endsWith("beer lus zij")) k.prijs("3 WAY COMBO", 5 * M, "win", true);
    else if (s.endsWith("beer lus zij moeras")) k.prijs("4 WAY COMBO", 10 * M, "win", true);
    else if (s.endsWith("lus zij moeras")) k.prijs("3 WAY COMBO", 5 * M, "win", true);
  });

  // De magneten onder het veld trekken aan de bal als de multiball klaarstaat of loopt
  const magneten = k.telling("bal");
  Object.assign(magneten, { tik: () => {
    g.fieldsOn.kracht = (slot.is || multi.loopt || opnieuw.loopt || seance.loopt) && Math.floor(g.time / 1.5) % 3 === 0;
    const dicht = !open(), staat = !g.isDown("kast");
    if (dicht && !staat) g.gate("kast", true); else if (!dicht && staat) g.gate("kast", false);
  } });
  k.lamp("macht", () => (g.fieldsOn.kracht ? 1 : 0));

  k.regel(() => (naarDoos.is ? `THING ${afteller() / M} MILLION` : `${beer.n} BEAR KICKS`));
  k.wil(() => {
    if (multi.loopt || opnieuw.loopt) return [...(groot.is ? ["zij"] : ["kluis"]), "trein", "lus", "beer"];
    if (quick.loopt || ding.loopt) return ["kluis", "beer"];
    if (herstart.is || naarDoos.is || gauw.is) return ["thing"];
    if (tunnel.loopt) return ["kluis", "stoel", "put"];
    if (seance.loopt) return ["beer", "zij"];
    if (slot.is) return ["kluis", "lus", "moeras", "zij"];
    if (it.loopt) return [...IT, "lus"];
    if (dood.loopt) return ["lus"];
    if (vijf.is) return ["moeras"];
    if (extra.is || thingAan.is) return ["thing", "zij"];
    return k.kies([["kast", "zij", "moeras"], [stoel.is ? "stoel" : "beer", "zij", "moeras"], ["lus", "zij", "moeras"], ["beer", "trein", "moeras"], ["doel-r", "doel-g", "trein"]]);
  });
  return { knap, extra, gehad, wijzer, stoel, tour, rond, dood, it, dans, tunnel, seance, naarDoos, haast, ding, quick, gauw, beer, kick, dubbel, greed, slot, slotMidden, slotMoeras, multi, opnieuw, herstart, groot, pot, nr, thing, thingAan, graf, fel, kerkhof, vijf, flits, auto, trein: bots, keerX, geef, later };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "addams",
  indeling: { ...indeling(stukken, lampen, mik), plunger: { x: 566, y: 1024, left: 548, min: 1240, max: 1900 } }, mik,
  punten: { bumper: 10_000, sling: 5_000, doel: 50_000, baan: 50_000, helling: 50_000, gat: 50_000, spinner: 10_000, onder: 20_000 },
  namen: {
    beer: ["MIDDENHELLING", "CENTER RAMP"], zij: ["ZIJHELLING", "SIDE RAMP"], lus: ["LINKS ROND", "LEFT LOOP"], stoel: ["DE STOEL", "THE CHAIR"], kast: ["BOEKENKAST", "BOOKCASE"], kluis: ["DE KLUIS", "THE VAULT"], thing: ["MIDDENBAAN", "CENTER LANE"],
    moeras: ["HET MOERAS", "THE SWAMP"], put: ["GAT RECHTS", "RIGHT HOLE"], trein: ["DE TREIN", "THE TRAIN"], "it-1": ["NEEF IT", "COUSIN IT"], "it-2": ["NEEF IT", "COUSIN IT"], "doel-g": ["LETTER G", "LETTER G"], "doel-r": ["LETTER R", "LETTER R"], "doel-a": ["LETTER A", "LETTER A"],
  },
  spel, uitleg,
  vrij: { kluis: (s, k) => { s.slot.aan(); k.g.gate("kast", false); } },
});
