// The Who's Tommy Pinball Wizard (Data East, 1994): schiet door een buitenbaan, start in een gat een opdracht van de Union Jack, en spel met de bovenste flipper TOMMY op de spiegel.
import type { Lamp } from "../../types";
import type { Kit, Modus, Multi } from "../kit";
import { baan, bak, bumpers, doel, doelen, gang, gat, helling, indeling, kom, lamp, muur, rij, type Stuk, zijdoelen, zijflipper } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg, VLAG } from "./uitleg";

const M = 1_000_000, ROOD = "#ff3b3b", BLAUW = "#4aa8ff", WIT = "#f4f6ff", GEEL = "#ffd23a", GROEN = "#54e08a", AMBER = "#ffae2b";
export const WIT3 = ["wit-1", "wit-2", "wit-3"], LINKS = ["links-1", "links-2", "links-3"], RECHTS = ["rechts-1", "rechts-2", "rechts-3"];
const LAAG = [...LINKS, ...RECHTS], GATEN = ["scoop-l", "scoop-r"], HELLINGEN = ["ramp-l", "ramp-r"], BANEN = ["baan-l", "baan-r"];
/** De twaalf opdrachten, op hun echte plek op de scheve vlag. */
export const VAKKEN = { kerst: [209, 646], kevin: [163, 676], kamp: [217, 676], extra: [268, 660], fiddle: [302, 692], smash: [264, 699], walker: [186, 713], zilver: [147, 721], dokter: [233, 736], scoring: [284, 737], acid: [183, 757], sally: [241, 767] } as const;
export type Vak = keyof typeof VAKKEN;
export const ALLE = Object.keys(VAKKEN) as Vak[];
const WOORDEN = [["OK", 5], ["WOW", 10], ["GOOD", 15], ["SUPER", 20], ["GENIUS", 25]] as const;

const stukken: Stuk[] = [
  bak(),
  { sensors: [{ id: "in-schiet", ax: 548, ay: 930, bx: 586, by: 930, dir: [0, -1] }] }, gat("skill", 474, 92, { uit: [-20, 300], naar: [486, 760], r: 15 }),
  bumpers([264, 142], [393, 150], [318, 238]),
  // Links: de baan met de spinner, en de derde flipper die dwars over het veld schiet
  baan("baan-l", "l", { breed: 54, boven: 212, onder: 348, melder: 238, spinner: "spin-l" }),
  zijflipper("l", 42, 446, { length: 58, rest: 1.25, up: 0.42 }), muur([22, 446], [36, 470], [43, 500], [62, 530], [82, 566]), muur([22, 480], [40, 490]), muur([22, 505], [48, 512]),
  kom("scoop-l", 54, 568, { hoek: -0.6, uit: [230, 260], breed: 50 }),
  // De linker helling tussen twee witte doelen. Bovenin naar rechts, met een draadlus terug naar links
  doel("wit-1", 113, 392, { breed: 28 }), muur([76, 348], [99, 384]), doel("wit-2", 206, 376, { breed: 26 }),
  helling("ramp-l", 160, 394, { hoek: -0.06, lang: 190, top: 60, via: [[156, 160, 64], [184, 124, 66], [214, 112, 66]], naar: [[232, 88, 66], [214, 66, 66], [176, 78, 65], [116, 146, 63], [58, 236, 60], [36, 330, 57], [32, 460, 52], [36, 600, 42], [54, 700, 30], [80, 770, 18]], draad: 0.33, outMax: 300 }),
  // De gang GENIUS buigt langs de bumpers naar een gat linksboven. Rechts ernaast de zilveren bal
  gat("genius", 140, 148, { uit: [400, 40], naar: [172, 98], r: 16 }), muur([227, 364], [197, 236], [184, 206], [160, 182], [124, 174], [108, 150], [118, 124]), muur([271, 346], [247, 262], [232, 214], [212, 174], [184, 142], [150, 120], [118, 124]),
  muur([74, 212], [108, 150]), muur([247, 262], [314, 306]), doel("bal", 290, 322, { breed: 40 }),
  // Rechts: de zijhelling, een wit doel, en de spiegel met het gat erachter
  helling("ramp-r", 396, 418, { hoek: 1.15, lang: 92, top: 46, half: 25, via: [[504, 344, 56], [516, 276, 62], [516, 200, 64]], naar: [[520, 162, 65], [536, 144, 65], [552, 162, 65], [558, 210, 64], [560, 310, 61], [554, 390, 58], [536, 470, 53], [522, 580, 44], [508, 690, 30], [488, 770, 18]], draad: 0.42, outMax: 300 }),
  doel("wit-3", 382, 374, { hoek: 1.15, breed: 28 }), doelen(["spiegel"], [458, 318], [434, 264], { drop: true, muur: false }), gat("achter", 473, 286, { uit: [-20, 300], naar: [486, 760], r: 18 }),
  muur([392, 352], [458, 320], [474, 312], [489, 302]), muur([434, 262], [493, 246], [494, 268]),
  // De rechter baan, de lift met MORE TIME ernaast, en de gevangen bal
  gang("baan-r", 486, 498, { hoek: 0.14, breed: 50, lang: 232, spinner: "spin-r" }),
  gat("scoop-r", 402, 524, { uit: [-20, 300], naar: [486, 760], r: 16 }), muur([370, 552], [370, 502], [466, 458]), muur([436, 548], [436, 500]), doel("tijd", 362, 524, { hoek: 1.5708, breed: 34 }),
  doel("vang", 528, 526, { hoek: 0.35, breed: 32 }), muur([511, 498], [512, 514]),
  // Onderin twee keer drie doelen, iets schuin
  muur([22, 594], [48, 602]), doelen(LINKS, [36, 692], [48, 608], { diep: 8 }), muur([36, 696], [22, 708]), muur([546, 604], [508, 616]), doelen(RECHTS, [508, 620], [520, 704], { diep: 8 }), muur([520, 708], [546, 722]),
];

const lampen: Lamp[] = [
  lamp("skill", 440, 112, { size: 13, shape: "ster", color: BLAUW }),
  lamp("pijl-baan-l", 64, 396, { shape: "pijl", size: 12, angle: -0.1, color: BLAUW }), lamp("pijl-ramp-l", 163, 424, { shape: "pijl", size: 14, angle: -0.06, color: ROOD }), lamp("pijl-genius", 261, 400, { shape: "pijl", size: 11, angle: -0.23, color: GROEN }), lamp("pijl-bal", 296, 350, { size: 14, color: WIT }),
  lamp("pijl-ramp-r", 350, 436, { shape: "pijl", size: 14, angle: 1.15, color: ROOD }), lamp("pijl-baan-r", 446, 552, { shape: "pijl", size: 12, angle: 0.2, color: BLAUW }), lamp("pijl-scoop-l", 94, 606, { shape: "pijl", size: 13, angle: -0.7, color: GEEL }), lamp("pijl-scoop-r", 396, 580, { shape: "pijl", size: 13, angle: 0.1, color: GEEL }), lamp("pijl-vang", 456, 616, { shape: "pijl", size: 12, angle: 0.4, color: GROEN }),
  lamp("extra", 238, 298, { size: 11, shape: "ster", color: GEEL }), lamp("mystery", 250, 344, { size: 12, label: "?", color: BLAUW }), lamp("genius-l", 224, 246, { size: 11, color: GROEN }),
  ...ALLE.map((id) => lamp(`u-${id}`, VAKKEN[id][0], VAKKEN[id][1], { size: 13, color: AMBER })), lamp("u-wizard", VLAG.x, VLAG.y, { size: 14, color: ROOD }),
  ...rij("tommy", "TOMMY", [254, 436], [354, 364], { size: 12, color: GEEL }),
  lamp("wit-l-1", 116, 418, { size: 9, color: WIT }), lamp("wit-l-2", 212, 402, { size: 9, color: WIT }), lamp("wit-l-3", 352, 402, { size: 9, color: WIT }),
  lamp("jackpot", 168, 456, { size: 11, shape: "ruit", color: ROOD }), lamp("dubbel", 322, 452, { size: 12, label: "2x", color: ROOD }), lamp("multi-l", 222, 436, { size: 11, shape: "driehoek", color: ROOD }),
  ...LINKS.map((id, i) => lamp(`l-${id}`, [108, 104, 100][i], [706, 678, 650][i], { size: 9, color: GEEL })), ...RECHTS.map((id, i) => lamp(`l-${id}`, [458, 459, 460][i], [658, 688, 718][i], { size: 9, color: GEEL })),
  lamp("tijd", 306, 536, { size: 13, color: WIT }),
  lamp("in-l", 83, 796, { size: 10, label: "2x", color: ROOD }), lamp("in-r", 485, 796, { size: 10, label: "2x", color: ROOD }), lamp("opnieuw", 336, 886, { size: 18, color: ROOD }),
];

/** Ballen die nog in de afschietbaan moeten komen. */
const bij = (g: Kit["g"]) => (g as unknown as { pending: number }).pending;

export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = 100_000;
  k.maxBonus = 200;
  // "Elke schakelaar telt" komt op deze kast vaak voor: luister naar alles wat er geraakt wordt.
  const elke: ((id: string) => void)[] = [], hit = k.hit.bind(k), hole = k.hole.bind(k), tick = k.tick.bind(k);
  const tel = (id: string) => elke.forEach((f) => f(id));
  k.hit = (what, id, dir) => { const n = hit(what, id, dir); if (!g.tilted && ["lane", "sling", "bumper", "target", "spin", "ramp"].includes(what) && (what !== "lane" || dir > 0)) tel(id); return n; };
  k.hole = (id) => { const n = hole(id); tel(id); return n; };

  // ---------- Afschieten ----------
  const skill = k.telling("spel", 10 * M), schot = { open: false, vers: false };
  k.bijBal(() => { Object.assign(schot, { open: false, vers: false }); });
  k.bij("in-schiet", () => {
    if (!k.begin) return;
    const b = g.balls.find((x) => x.x > 548), { min, max } = g.layout.plunger, kracht = b ? (-b.vy - min) / (max - min) : 1;
    schot.open = kracht >= 0.28 && kracht <= 0.55;
    schot.vers = true;
    if (!multi1.n) { letters.volgende(); letters.volgende(); }
  });
  k.alleenAls("skill", () => schot.open);
  k.bij("skill", () => { schot.open = false; k.prijs("SKILL SHOT", skill.n, "skill", true, "flits"); skill.n = Math.min(50 * M, skill.n + 5 * M); });
  k.bij("ramp-r", () => { if (schot.vers) k.prijs("SIDE RAMP SKILL", 10 * M, "skill", true); });
  elke.push((id) => { if (id !== "in-schiet" && id !== "spin-l") schot.vers = false; });

  // ---------- De spiegel ----------
  const multi1 = k.telling("spel");
  const letters = k.rij({ lampen: [1, 2, 3, 4, 5].map((n) => `tommy-${n}`), blijft: true, klaar: () => { k.zeg("MULTIBALL IS LIT", undefined, true); g.cue("letters"); } });
  k.bij("spiegel", () => { if (multi.loopt || letters.vol) return; letters.volgende(); if (!letters.vol) { k.zeg("TOMMY", `${5 - letters.n} TO GO`); g.cue("bank"); } });
  /** De spiegel zakt als het gat erachter open is. */
  const open = () => (multi.loopt ? multi.n >= 3 && !multi.superAan : smash.loopt ? smash.n % 6 === 5 : letters.vol && !k.multi?.loopt && !kevin.loopt);
  let dicht = 0;
  k.tick = (dt) => {
    tick(dt);
    if (kevin.loopt && kevin.over < 1.2 && g.balls.length > 1) kevin.over = 1.2;
    const neer = g.isDown("spiegel");
    if (open()) { if (!neer) g.gate("spiegel", false); } else if (neer && (dicht += dt) > 0.4) { dicht = 0; g.raise("spiegel"); }
  };

  // Tommy Multiball: drie jackpots, vijf letters achter de spiegel, en dan de Super Jackpot
  const pot = { ballen: 4, basis: 20 * M, groot: 250 * M, gehad: [] as string[], rondes: 0 };
  const multi: Multi = k.multiball({
    naam: "TOMMY MULTIBALL", get ballen() { return pot.ballen; }, redding: 14,
    jackpot: () => (multi.n < 2 ? HELLINGEN.filter((x) => !pot.gehad.includes(x)) : multi.n === 2 ? HELLINGEN : ["achter"]),
    get punten() { return multi.n < 3 ? pot.basis * (k.laatst === "ramp-r" ? 2 : 1) : 20 * M; },
    super: { na: 8, schot: HELLINGEN, get punten() { return pot.groot * (k.laatst === "ramp-r" ? 2 : 1); } },
    begin: () => { Object.assign(pot, { groot: 250 * M, gehad: [], rondes: 0 }); multi1.n++; letters.leeg(); },
    raak: (id, n) => {
      if (n <= 3) { pot.gehad.push(id); if (!pot.rondes && g.balls.length + bij(g) < 6) g.serve(1); if (n === 3) k.na(1, () => k.zeg("SPELL TOMMY", "BEHIND THE MIRROR", true)); return; }
      letters.zet(n - 3);
      if (n === 8) k.na(1, () => k.zeg("SUPER JACKPOT IS LIT", "BOTH RAMPS", true));
    },
    einde: () => letters.leeg(),
  });
  k.bij(HELLINGEN, () => { if (multi.loopt && !multi.n && pot.gehad.length) { Object.assign(pot, { basis: 20 * M, groot: 250 * M, gehad: [] }); pot.rondes++; letters.leeg(); } });
  elke.push(() => { if (!multi.loopt) return; if (multi.n >= 3) pot.groot += M; else pot.basis += 200_000; });
  const begin = (ballen: number, basis: number) => { Object.assign(pot, { ballen, basis }); multi.start(); };
  k.bij("achter", () => { if (letters.vol && vrij()) begin(4, 20 * M); });

  // ---------- De opdrachten van de Union Jack ----------
  const gespeeld = new Set<Vak>();
  let kies = 0;
  k.bijSpel(() => { gespeeld.clear(); kies = Math.floor(g.rng() * 12); });
  const over = () => ALLE.filter((v) => !gespeeld.has(v)), beurt = () => { const l = over(); return l[kies % Math.max(1, l.length)]; };
  k.bij(["b1", "b2", "b3"], () => { kies++; k.punt(pops.is ? M : 100_000); });
  const pops = k.licht({ bij: [], per: "bal", doe: () => {} });

  const xmas = { n: 300_000 };
  const kerst = k.modus({ naam: "CHRISTMAS", sec: 20, schoten: () => LAAG[Math.floor(g.time * 0.9) % 6], punten: 5 * M });
  k.bij(LAAG, () => { if (kerst.loopt) xmas.n += 100_000; });
  elke.push(() => { if (kerst.loopt) k.punt(xmas.n); });
  const erbij = new Set<string>();
  const kevin: Modus = k.modus({ naam: "COUSIN KEVIN", sec: 20, schoten: WIT3, punten: 5 * M, raak: (id) => { if (!erbij.has(id)) { erbij.add(id); g.serve(1); k.na(0.8, () => k.zeg("BALL ADDED", undefined, true)); } } });
  const kamp: Modus = k.modus({ naam: "HOLIDAY CAMP", sec: 20, schoten: "vang", get punten() { return Math.round((1 + (20 - kamp.over) * 0.95) * 10) * 100_000; } });
  const zilverN = { n: 5 * M };
  const zilver = k.modus({ naam: "SILVER BALL", sec: 20, schoten: [...WIT3, "vang"], get punten() { return zilverN.n + (k.laatst === "vang" ? 5 * M : 0); }, raak: (id) => { if (id === "vang") zilverN.n += 5 * M; } });
  const fid: Record<string, number> = {};
  const fiddle = k.modus({ naam: "FIDDLE ABOUT", sec: 20, schoten: LAAG, get punten() { return (fid[k.laatst] ?? 5) * M; }, raak: (id) => { fid[id] = Math.min(10, (fid[id] ?? 5) + 1); } });
  const acid: Modus = k.modus({ naam: "ACID QUEEN", sec: 20, schoten: ["scoop-l", "scoop-r", "genius"], nodig: 3, elk: true, get punten() { return Math.round((10 + Math.max(0, acid.over - 5)) * 10) * 100_000; }, raak: () => { acid.over = Math.min(30, acid.over + 10); } });
  const dok = { n: 0 };
  const dokter = k.modus({ naam: "DOCTOR", sec: 20, schoten: [], punten: M });
  elke.push((id) => { if (!dokter.loopt || !/^(b\d|sling)/.test(id)) return; k.punt(M); if (++dok.n < 20) return k.zeg("DOCTOR", `${20 - dok.n} TO GO`); dokter.stop(); k.prijs("DOCTOR DONE", 25 * M, "win", true); });
  const sal = { n: 5 * M };
  const sally = k.modus({ naam: "SALLY SIMPSON", sec: 20, schoten: HELLINGEN, get punten() { return sal.n; }, raak: (id) => { sal.n = id === "ramp-r" ? sal.n * 2 : sal.n + 2 * M; } });
  const smash: Multi = k.multiball({ naam: "SMASH THE MIRROR", ballen: 2, jackpot: () => (smash.n % 6 < 5 ? "spiegel" : "achter"), get punten() { const i = smash.n % 6; return (i < 5 ? 5 * (i + 1) : 50) * M; } });
  const scoring = k.multiball({ naam: "TOMMY SCORING", ballen: 3 });
  elke.push(() => { if (scoring.loopt) k.punt(500_000); });
  const extra = k.licht({ lamp: "extra", bij: "genius", doe: () => k.extraBal() });

  const starten: Record<Vak, () => void> = {
    kerst: () => { xmas.n = 300_000; kerst.start(); }, kevin: () => { erbij.clear(); kevin.start(); }, kamp: () => kamp.start(), zilver: () => { zilverN.n = 5 * M; zilver.start(); }, fiddle: () => { for (const x in fid) delete fid[x]; fiddle.start(); },
    acid: () => acid.start(), dokter: () => { dok.n = 0; dokter.start(); }, sally: () => { sal.n = 5 * M; sally.start(); }, smash: () => smash.start(), scoring: () => scoring.start(), extra: () => { extra.aan(); k.zeg("EXTRA BALL IS LIT", undefined, true); },
    walker: () => { k.houd = 3.4; k.zeg("CAPTAIN WALKER", "FLYING", true); g.cue("mode"); k.na(2.4, () => k.prijs("CAPTAIN WALKER", 13 * M, "win", true)); },
  };
  const loopt: Record<Vak, () => boolean> = { kerst: () => kerst.loopt, kevin: () => kevin.loopt, kamp: () => kamp.loopt, zilver: () => zilver.loopt, fiddle: () => fiddle.loopt, acid: () => acid.loopt, dokter: () => dokter.loopt, sally: () => sally.loopt, smash: () => smash.loopt, scoring: () => scoring.loopt, extra: () => false, walker: () => false };
  const vrij = () => !k.multi?.loopt && !kevin.loopt, rustig = () => vrij() && !ALLE.some((v) => loopt[v]()) && !bommen.loopt;
  const wiz = { tel: 0, letter: 0 };
  const wizard = k.multiball({ naam: "PINBALL WIZARD", ballen: 6, redding: 20, lamp: "u-wizard", begin: () => { Object.assign(wiz, { tel: 0, letter: 0 }); }, einde: () => gespeeld.clear() });
  k.lamp("u-wizard", () => (wizard.loopt ? 3 : over().length ? 0 : 2));
  elke.push(() => {
    if (!wizard.loopt) return;
    k.punt(M);
    if (++wiz.tel < 25 * (wiz.letter + 1)) return;
    wiz.tel = 0;
    k.prijs("WIZARD".slice(0, ++wiz.letter), (10 + 10 * wiz.letter) * M, "super", true, "flits");
    if (g.balls.length + bij(g) < 6) g.serve(1);
    if (wiz.letter === 6) wiz.letter = 0;
  });
  const doe = (v: Vak) => { gespeeld.add(v); k.bonus(6); verlengd.clear(); starten[v](); };
  const union = k.licht({ bij: GATEN, doe: () => { if (!vrij()) return; if (over().length) doe(beurt()); else wizard.start(); } });
  // Voor de eerste multiball mag je ook links starten, met een bal minder
  k.bij("scoop-l", () => { if (letters.vol && !multi1.n && vrij()) begin(3, 15 * M); else if (rustig() && !union.is) links.volgende(); });
  k.lamp(ALLE.map((v) => `u-${v}`), (i) => (loopt[ALLE[i]]() ? 3 : gespeeld.has(ALLE[i]) ? 1 : beurt() === ALLE[i] && !wizard.loopt ? 2 : 0));

  // MORE TIME: een keer per opdracht de klok terug op twintig
  const verlengd = new Set<Modus>(), klokken = () => [kerst, kevin, zilver, fiddle, dokter, sally, bommen].filter((m) => m.loopt && !verlengd.has(m));
  k.bij("tijd", () => { const l = klokken(); if (!l.length) return; l.forEach((m) => { m.over = 20; verlengd.add(m); }); k.zeg("MORE TIME", undefined, true); g.cue("gift"); });
  k.lamp("tijd", () => (klokken().length ? 3 : 0));

  // ---------- Banen en spinners ----------
  const lus = { id: "", t: -99, n: 0, vast: false }, spin = k.telling("spel", 25_000), miljoen = k.licht({ bij: [], per: "bal", doe: () => {} }), baanX = { id: "", tot: 0 };
  k.bijSpel(() => { Object.assign(lus, { id: "", t: -99, n: 0, vast: false }); });
  k.bij(BANEN, (id) => {
    lus.n = lus.id === id && g.time - lus.t < 10 ? lus.n + 1 : 0;
    Object.assign(lus, { id, t: g.time });
    if (lus.vast) k.prijs("SUPER LOOPS", 5 * M); else if (lus.n) { k.prijs("LOOP", lus.n * M); if (lus.n >= 4) lus.vast = true; }
    if (vrij() && !union.is) { union.aan(); k.zeg("UNION JACK IS LIT", "SHOOT A SCOOP"); g.cue("letters"); }
  });
  k.bij(["in-l", "in-r"], (id) => Object.assign(baanX, { id: id === "in-l" ? "spin-r" : "spin-l", tot: g.time + 4 }));
  k.lamp(["in-l", "in-r"], (i) => (g.time < baanX.tot && baanX.id === ["spin-r", "spin-l"][i] ? 3 : 0));
  const bomSpin = { n: 100_000, tel: 0 };
  k.bij(["spin-l", "spin-r"], (id) => {
    if (bommen.loopt && ++bomSpin.tel % 10 === 0) bomSpin.n = Math.min(M, bomSpin.n + 100_000);
    k.punt((miljoen.is ? M : bommen.loopt ? bomSpin.n : spin.n) * (g.time < baanX.tot && baanX.id === id ? 2 : 1));
  });

  // Captain Walker: vijf keer de linker helling, dan vallen er bommen
  const walk = { n: 0, nodig: 5 };
  k.bijSpel(() => { Object.assign(walk, { n: 0, nodig: 5 }); });
  const bommen: Modus = k.modus({ naam: "BOMBS AWAY", sec: 20, schoten: HELLINGEN, get punten() { return (k.laatst === "ramp-r" ? 10 : 5) * M; } });
  k.bij("ramp-l", () => { k.bonus(); if (!rustig()) return; if (++walk.n < walk.nodig) return k.zeg("CAPTAIN WALKER", walk.nodig - walk.n === 1 ? "ONE MORE RAMP" : `${walk.nodig - walk.n} MORE RAMPS`); Object.assign(walk, { n: 0, nodig: walk.nodig + 1 }); Object.assign(bomSpin, { n: 100_000, tel: 0 }); verlengd.clear(); bommen.start(); });

  // ---------- Doelen onderin, witte doelen en de zilveren bal ----------
  const bank = k.telling("bal", 5 * M), klaarRij = () => { spin.n = Math.min(M, spin.n + 25_000); k.prijs("TARGETS DONE", bank.n); bank.n = Math.min(20 * M, bank.n + 5 * M); };
  const links = k.rij({ lampen: LINKS.map((x) => `l-${x}`), bij: LINKS, per: "bal", klaar: klaarRij }), rechts = k.rij({ lampen: RECHTS.map((x) => `l-${x}`), bij: RECHTS, per: "bal", klaar: klaarRij });
  const wit = { stand: [0, 0, 0] }, zilverbal = k.licht({ bij: [], doe: () => {} });
  k.bijSpel(() => { wit.stand = [0, 0, 0]; });
  const tik = (i: number) => {
    if (zilverbal.is) return;
    wit.stand[i] = Math.min(2, wit.stand[i] + 1);
    if (wit.stand.some((n) => n < 2)) return;
    wit.stand = [0, 0, 0];
    zilverbal.aan();
    k.zeg("SILVER BALL IS LIT", 20 * M, true);
    g.cue("letters");
  };
  k.bij(WIT3, (id) => tik(WIT3.indexOf(id)));
  k.bij("bal", () => { kies++; if (zilverbal.is) { zilverbal.uit(); k.prijs("SILVER BALL", 20 * M, "win", true, "flits"); } else tik(wit.stand.findIndex((n) => n < 2)); });
  k.lamp(["wit-l-1", "wit-l-2", "wit-l-3"], (i) => (kevin.loopt || zilver.loopt ? 3 : [0, 2, 1][wit.stand[i]]));
  k.lamp("pijl-bal", () => zilverbal.stand);
  k.bij("vang", () => { rechts.volgende(); if (kamp.loopt || zilver.loopt || k.bonusKeer >= 7) return; k.bonusKeer++; k.zeg(`BONUS ${k.bonusKeer}X`); g.cue("bank"); });

  // ---------- Genius: letters en verrassingen ----------
  const woord = { i: 0, n: 0 }, myst = { n: 0, nodig: 2 }, goed = k.telling("spel");
  k.bijSpel(() => { Object.assign(woord, { i: 0, n: 0 }); Object.assign(myst, { n: 0, nodig: 2 }); });
  const mystery = k.licht({ lamp: "mystery", bij: "genius", doe: () => {
    const w = k.kies([() => { pops.aan(); k.zeg("SUPER POPS", M, true); }, () => { miljoen.aan(); k.zeg("MILLION SPINNERS", undefined, true); }, () => { skill.n = 50 * M; k.zeg("MAX SKILL SHOT", 50 * M, true); }, () => { zilverbal.aan(); k.zeg("SILVER BALL IS LIT", 20 * M, true); }, () => { k.bonusKeer = 7; k.zeg("MAX BONUS 7X", undefined, true); }, () => k.dubbel(2, 20)]);
    g.cue("gift");
    w();
  } });
  k.bij("ramp-r", () => { k.bonus(2); if (!mystery.is && ++myst.n >= myst.nodig) { Object.assign(myst, { n: 0, nodig: myst.nodig + 1 }); mystery.aan(); k.zeg("MYSTERY IS LIT"); } });
  k.bij("genius", () => {
    if (!rustig()) return;
    const [w, n] = WOORDEN[woord.i];
    if (++woord.n < w.length) return k.zeg(w.slice(0, woord.n), `${w.length - woord.n} TO GO`);
    woord.n = 0;
    if (woord.i < 4) woord.i++;
    k.prijs(w, n * M, "letters", true);
    if (w === "GOOD" && !goed.n++) k.na(1.2, () => k.extraBal());
  });

  k.lamp(["pijl-baan-l", "pijl-baan-r"], () => (vrij() && !union.is ? 2 : 1));
  k.lamp(["pijl-scoop-l", "pijl-scoop-r"], (i) => (union.is && vrij() ? 2 : !i && letters.vol && !multi1.n && vrij() ? 3 : 0));
  k.lamp("skill", () => (schot.open || k.begin ? 2 : 0));
  k.lamp("genius-l", () => (rustig() ? 1 : 0));
  k.lamp("multi-l", () => (letters.vol && vrij() ? 3 : 0));
  k.lamp("jackpot", () => (multi.loopt ? Math.max(0, multi.wil("ramp-l")) : 0));
  k.lamp("dubbel", () => (multi.loopt ? Math.max(0, multi.wil("ramp-r")) : 0));
  k.regel(() => (letters.vol && vrij() ? "SHOOT THE MIRROR" : union.is ? "SHOOT A SCOOP" : "SHOOT A LOOP"));
  k.wil(() => [...(vrij() ? (letters.vol && !multi1.n ? ["scoop-l"] : []).concat(union.is ? GATEN : BANEN) : []), "achter", "spiegel", "ramp-l", "bal", ...WIT3, "genius", "vang", ...LAAG]);
  return { skill, schot, letters, multi, multi1, pot, begin, union, gespeeld, doe, kerst, kevin, kamp, zilver, zilverN, fiddle, acid, dokter, sally, smash, scoring, wizard, bommen, walk, wit, zilverbal, mystery, extra, woord, kies: (v: Vak) => { kies = over().indexOf(v); }, klok: () => verlengd.clear(), alles: () => ALLE.forEach((x) => gespeeld.add(x)) };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "tommy",
  indeling: indeling(stukken, lampen, mik), mik,
  punten: { bumper: 0, sling: 50_000, doel: 250_000, baan: 500_000, helling: M, gat: 500_000, spinner: 0, onder: 100_000 },
  namen: {
    "baan-l": ["LINKER BAAN", "LEFT ORBIT"], "baan-r": ["RECHTER BAAN", "RIGHT ORBIT"], "ramp-l": ["DE HELLING", "LEFT RAMP"], "ramp-r": ["ZIJHELLING", "SIDE RAMP"], genius: ["GENIUS", "GENIUS LANE"], bal: ["ZILVEREN BAL", "SILVER BALL"],
    spiegel: ["DE SPIEGEL", "THE MIRROR"], achter: ["ACHTER GLAS", "BEHIND GLASS"], "scoop-l": ["GAT LINKS", "LEFT SCOOP"], "scoop-r": ["GAT RECHTS", "RIGHT SCOOP"], vang: ["VASTE BAL", "CAPTIVE BALL"], tijd: ["EXTRA TIJD", "MORE TIME"], skill: ["SKILLGAT", "SKILL HOLE"],
    ...Object.fromEntries(WIT3.map((id) => [id, ["WIT DOEL", "WHITE TARGET"] as const])), ...Object.fromEntries([...LINKS, ...RECHTS].map((id) => [id, ["DOELTJE", "TARGET"] as const])),
  },
  spel, uitleg,
  vrij: { achter: (s) => s.letters.zet(5) },
});
