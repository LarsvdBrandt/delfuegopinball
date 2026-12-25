// Jurassic Park (Data East, 1993): start opdrachten in de Control Room, maak de zes dino's af en voer de T-Rex.
import type { Lamp } from "../../types";
import type { Kit } from "../kit";
import { bak, bumpers, doel, doelen, gat, helling, indeling, kom, lamp, muur, type Stuk, zijflipper } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const GEEL = "#ffd02e", ROOD = "#ff3b28", GROEN = "#5be36a", WIT = "#fff4e0", ORANJE = "#ff9a2e", BLAUW = "#46b4ff", INKT = "#16120c", CREME = "#f2d28e";
const MILJOEN = 1_000_000;
/** Plek langs een schuine lijn: `d` naar voren, `s` opzij. */
const langs = (x: number, y: number, h: number, d: number, s = 0) => [x + Math.sin(h) * d + Math.cos(h) * s, y - Math.cos(h) * d + Math.sin(h) * s] as const;
const KUIL = 0.2, KX = 364, KY = 318;
/** Waar de ramp zich splitst: rechtdoor naar links, of over de draadbaan schuin over het veld naar rechts. */
const SPLITS = [48, 318, 74] as const;
const DOK = [520, 166] as const;

/** De doelen per dino, in de volgorde van de lampjes op de kaart. */
export const DINOS = [["spit-1", "spit-2", "spit-3"], ["tri"], ["her-1", "her-2"], ["bra-1", "bra-2"], ["bar"], ["gal"]];
export const DOELEN = DINOS.flat();
const MIDDEN = ["tri", "her-1", "her-2", "bra-1"];

const stukken: Stuk[] = [
  bak(),
  // De grote lus om de T-Rex, met binnenwand. Links onderaan een wissel: een bal die omlaag komt valt op de bumpers.
  muur([500, 354], [507, 316], [506, 250], [492, 190], [450, 134], [384, 104], [304, 94], [228, 100], [162, 124], [114, 164], [86, 212], [112, 256], [170, 294], [237, 332]),
  { walls: [{ ax: 22, ay: 212, bx: 82, by: 292, r: 2, kind: "gate", id: "wissel", pass: [0.8, -0.6] }], sensors: [{ id: "lus", ax: 22, ay: 200, bx: 90, by: 200, dir: [0, -1] }], schoten: { lus: { x: 176, y: 334, z: 8, r: 50, hoek: -1.1 } } },
  muur([82, 292], [165, 346], [240, 384], [257, 386]),
  zijflipper("r", 536, 432, { length: 58, rest: 1.15, up: 0.1 }), muur([546, 512], [504, 542], [488, 566], [494, 616]),
  // Links: spitter-doelen, bunker, baan naar de bumpers, Control Room
  doelen(["spit-1", "spit-2", "spit-3"], [78, 700], [98, 608]), muur([22, 716], [74, 704]),
  kom("bunker", 126, 578, { hoek: -0.4, breed: 48, uit: [110, 270] }), muur([22, 486], [111, 541]),
  { sensors: [{ id: "baan-l", ax: 148, ay: 566, bx: 200, by: 566, dir: [0, -1] }], schoten: { "baan-l": { x: 176, y: 574, z: 8, hoek: -0.3 } } },
  kom("controle", 226, 566, { hoek: -0.3, uit: [15, 290] }), muur([240, 384], [238, 440], [230, 512], [197, 553]),
  bumpers([163, 412], [88, 484], [194, 498]),
  // Het rijtje dino's in het midden kijkt naar rechts
  doelen(MIDDEN, [262, 572], [267, 476], { tussen: 1 }), doel("bra-2", 253, 401, { hoek: -1.15, breed: 26 }), muur([246, 414], [256, 444], [257, 472]),
  // Midden: T-Rex, het ei en de raptorkuil
  kom("trex", 266, 318, { hoek: -0.05, breed: 52, uit: [90, 260] }),
  doel("ei", 319, 288, { hoek: 0.05, breed: 28 }), muur([293, 331], [298, 322], [304, 292]), muur([334, 292], [338, 312], langs(KX, KY, KUIL, 0, -20)),
  muur(langs(KX, KY, KUIL, 0, -20), langs(KX, KY, KUIL, 100, -20), langs(KX, KY, KUIL, 116, 0), langs(KX, KY, KUIL, 100, 20), langs(KX, KY, KUIL, 0, 20), [402, 352]),
  { ...gat("kuil", ...langs(KX, KY, KUIL, 88), { uit: [-Math.sin(KUIL) * 1400, Math.cos(KUIL) * 1400], spreiding: 0.06, r: 15 }), schoten: { kuil: { x: KX + 4, y: 298, z: 6, r: 48, hoek: KUIL } } },
  // Rechts: de helling helemaal in plastic, de stroomschuur en de steiger
  helling("helling", 430, 350, { hoek: 0.18, half: 25, lang: 140, top: 74, draad: 1, made: 0.5, via: [[458, 146, 82], [404, 80, 86], [300, 56, 86], [180, 74, 84], [92, 140, 82], [54, 224, 78]], naar: [SPLITS, [47, 420, 69], [48, 540, 61], [50, 650, 52], [62, 726, 38], [80, 784, 22]] }),
  { ramps: [{ id: "oversteek", inLayer: 1, half: 20, wireFrom: 0.02, made: 0.1, outMax: 260, path: [SPLITS, [54, 350, 73], [86, 380, 71], [142, 408, 68], [240, 480, 60], [340, 554, 52], [420, 612, 45], [464, 660, 38], [482, 718, 29], [485, 778, 20]] }] },
  kom("schuur", 483, 338, { hoek: 0.2, breed: 40, r: 15, uit: [-90, 260] }),
  { ...gat("dok", ...DOK, { uit: [0, 170], spreiding: 0.03, r: 18 }), schoten: { dok: { x: 524, y: 330, z: 8, r: 50, hoek: 0.1 } } },
  // Rechts onder de derde flipper: twee dino's
  doelen(["bar", "gal"], [494, 618], [538, 660]), muur([542, 662], [546, 696]),
];

export const OPDRACHTEN = ["storm", "eiland", "bot", "voer", "mug", "extra-bal", "raptor", "boot", "spuug", "hek", "twee"] as const;
/** De beeldschermen in de Control Room: naam, plek, tekst en kleur. */
export const SCHERM: readonly (readonly [string, number, number, string, string])[] = [
  ["twee", 198, 872, "2 BALL", CREME], ["raptor", 241, 884, "RAPTOR", BLAUW], ["extra-bal", 284, 884, "EXTRA", ROOD], ["voer", 327, 884, "T-REX", GEEL], ["storm", 370, 872, "HERD", CREME],
  ["spuug", 198, 902, "SPIT", ROOD], ["boot", 241, 914, "BOOT", GROEN], ["mug", 327, 914, "BUGS", CREME], ["eiland", 370, 902, "ESCAPE", BLAUW],
  ["hek", 198, 932, "FENCE", ROOD], ["bot", 370, 932, "BONES", ROOD],
];
const CHAOS = ["bunker", "baan-l", "controle", "helling", "schuur"];
/** C en H en A links, O voor de helling en S voor de schuur. */
export const LETTERS: readonly (readonly [number, number])[] = [[138, 630], [184, 617], [237, 611], [425, 380], [492, 376]];
/** De zes dino's op de kaart, en wat er verder op de kaart brandt. */
export const KAART: readonly (readonly [number, number])[] = [[247, 648], [278, 722], [343, 662], [325, 560], [370, 641], [320, 770]];
const HELI = ["baan-l", "lus", "dok"];

const lampen: Lamp[] = [
  ...LETTERS.map(([x, y], i) => lamp(`chaos-${i + 1}`, x, y, { size: 14, label: "CHAOS"[i], color: GEEL, ink: INKT })),
  lamp("pijl-helling", 418, 420, { shape: "driehoek", size: 17, angle: 0.12, color: ROOD }), lamp("pijl-lus", 352, 418, { shape: "driehoek", size: 17, angle: -0.95, color: ROOD }),
  lamp("pijl-kuil", 356, 346, { shape: "driehoek", size: 14, angle: KUIL, color: ROOD }), lamp("pijl-dok", 526, 300, { shape: "driehoek", size: 13, color: ROOD }), lamp("dok-twee", 522, 362, { size: 11, label: "2", color: WIT, ink: INKT }),
  lamp("ei-lamp", 315, 342, { size: 13, color: WIT }),
  ...[[172, 536], [302, 394], [526, 258]].map(([x, y], i) => lamp(`heli-${i + 1}`, x, y, { size: i === 1 ? 14 : 12, color: BLAUW })),
  ...[[116, 652], [110, 680], [104, 708]].map(([x, y], i) => lamp(`spit-${3 - i}`, x, y, { size: 9.5, color: ROOD })),
  ...([["tri", 280, 576, GROEN], ["her-1", 288, 548, ROOD], ["her-2", 296, 520, ROOD], ["bra-1", 298, 478, GROEN], ["bra-2", 306, 436, GROEN]] as const).map(([id, x, y, c]) => lamp(id, x, y, { size: 9.5, color: c })),
  lamp("bar", 470, 640, { size: 9.5, color: ROOD }), lamp("gal", 486, 670, { size: 9.5, color: GROEN }),
  ...KAART.map(([x, y], i) => lamp(`dino-${i + 1}`, x, y, { size: i === 4 ? 15 : 12, color: [ROOD, GROEN, ROOD, GROEN, ROOD, GROEN][i] })),
  ...[[213, 695], [286, 806], [378, 757]].map(([x, y], i) => lamp(`kaart-${i + 1}`, x, y, { size: 12, color: BLAUW })), lamp("barnsteen", 236, 812, { size: 12, color: ORANJE }),
  lamp("vizier", 262, 764, { size: 24, color: ROOD, ink: "#fff" }),
  ...SCHERM.map(([id, x, y, label, color]) => lamp(`op-${id}`, x, y, { shape: "balk", size: 19, label, color, ink: "#000000", fontSize: 10 })), lamp("storing", 284, 914, { shape: "balk", size: 19, label: "ALL", color: GEEL, ink: "#000000", fontSize: 10 }),
  ..."TREX".split("").map((l, i) => lamp(`rex-${i + 1}`, 50 + i * 29, 931 + i * 18.9, { size: 10.5, label: l, color: ROOD, ink: "#fff" })),
  lamp("in-l", 83, 806, { size: 11, color: BLAUW }), lamp("in-r", 485, 806, { size: 11, color: WIT }), lamp("opnieuw", 284, 978, { size: 15, color: ROOD }),
];

/** Alles wat een tik geeft, voor de opdrachten waarin elk ding telt. */
const ALLES = [...CHAOS, "trex", "ei", "kuil", "dok", "lus", ...DOELEN, "b1", "b2", "b3", "in-l", "in-r"];

export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = 20_000; k.maxBonus = 100;
  k.bij(ALLES, () => k.bonus());

  // ---------- De derde flipper en de wissel ----------
  k.alleenAls("dok", () => g.balls.some((b) => b.vy < 0 && Math.hypot(b.x - DOK[0], b.y - DOK[1]) < 22));
  let wacht = false, klok = 0, splits = 0;
  const kant = k.telling("spel");
  /** Loopt steeds mee: de wissel, de dino in het vizier en wat er per tel verandert. */
  const kijk = () => {
    g.gate("wissel", !g.balls.some((b) => b.ramp < 0 && b.x < 130 && b.y < 296 && b.vy > 0));
    // De wissel in de helling: om de beurt naar links en naar rechts
    if (!splits) { const t = g.tracks[0]; let d = 1e9; for (let i = t.n >> 1; i <= t.n; i++) { const q = Math.hypot(t.x[i] - SPLITS[0], t.y[i] - SPLITS[1]); if (q < d) { d = q; splits = i * t.ds; } } }
    for (const b of g.balls) if (b.ramp === 0 && kant.n === 1 && b.s >= splits && b.s < splits + 30) { b.ramp = 1; b.s -= splits; b.made = false; kant.n = 0; }
    if (wacht && !g.waiting && k.begin) schiet();
    wacht = g.waiting;
    klok = g.time;
    if (eiland.loopt) eiland.o.punten = Math.max(MILJOEN, eilandTop.n - Math.floor(eiland.o.sec - eiland.over) * 500_000);
    if (rampage.loopt) rampage.o.punten = [5, 6, 7, 8, 9, 10, 9, 8, 7, 6][Math.floor(klok * 2) % 10] * MILJOEN;
    k.na(0.01, kijk);
  };
  k.bijBal(() => { k.bonusTel = 0; wacht = false; kijk(); });

  // ---------- Afschieten: de dino moet in het vizier lopen ----------
  const toon = k.telling("bal"), zoekt = () => toon.n > 0 || (k.begin && g.waiting);
  const loop = () => Math.floor(g.time / 0.3) % 7;
  const superpop = k.telling("bal", 0), gehad = new Set<string>();
  const popAan = () => { superpop.n = 1; gehad.clear(); };
  function schiet() {
    const raak = loop() === 3, n = (g.ballNr + 1) * MILJOEN;
    if (raak) { popAan(); k.prijs("SKILL SHOT", n, "skill", true, "flits"); } else k.prijs("MISSED", n / 10, "bank");
  }
  const inkomsten = k.telling("spel", 500_000);
  k.bij(["b1", "b2", "b3"], (id) => {
    inkomsten.n += 30_000;
    if (!superpop.n) return;
    k.punt(100_000); gehad.add(id);
    if (gehad.size === 3) { gehad.clear(); k.prijs("SUPER POPS", MILJOEN); }
  });
  k.bij([...CHAOS, "trex", "ei", "kuil", "dok", ...DOELEN, "in-l", "in-r"], () => { superpop.n = 0; });

  // ---------- Dino's: zes stuks, samen tien doelen ----------
  const dinoVol = (d: number) => DINOS[d].every((id) => doelrij.vak[DOELEN.indexOf(id)]);
  const doelrij = k.rij({
    lampen: DOELEN, bij: DOELEN, blijft: true, als: () => !tri.loopt,
    raak: (i) => { const d = DINOS.findIndex((x) => x.includes(DOELEN[i])); if (dinoVol(d) && !doelrij.vol) { k.prijs("DINOSAUR", 500_000, "bank"); g.cue("letters"); } },
    klaar: () => { hap.aan(); sar.n = 0; g.cue("letters"); k.zeg("TRI-BALL READY", "FEED T-REX", true); },
  });
  const geefDino = () => { const d = DINOS.findIndex((_, i) => !dinoVol(i)); if (d >= 0) { DINOS[d].forEach((id) => doelrij.raak(DOELEN.indexOf(id))); if (!doelrij.vol) k.zeg("DINOSAUR SPOTTED"); } };
  k.lamp(["dino-1", "dino-2", "dino-3", "dino-4", "dino-5", "dino-6"], (d) => (zoekt() ? (loop() === (d < 3 ? d : d + 1) ? 3 : 0) : dinoVol(d) ? 1 : DINOS[d].some((id) => doelrij.vak[DOELEN.indexOf(id)]) ? 2 : 0));
  k.lamp("vizier", () => (zoekt() ? (loop() === 3 ? 1 : 0) : tri.loopt ? 2 : hap.is ? 3 : 0));
  const wijs = k.licht({ lamp: "in-l", bij: "dok", doe: () => { if (!doelrij.vol && !tri.loopt) geefDino(); } });
  k.bij("in-l", () => wijs.aan(6));
  k.bijBal(() => { if (g.ballNr > 1 && !triGehad.n && !doelrij.vol) for (let i = 0; i < 3; i++) geefDino(); });

  // ---------- Tri-Ball, CHAOS en Six-Ball ----------
  const triGehad = k.telling("spel"), sar = k.telling("spel"), fase = k.telling("bal"), pot = k.telling("bal", 15 * MILJOEN), aangeboden = k.telling("bal");
  const chaos = k.rij({
    lampen: [1, 2, 3, 4, 5].map((i) => `chaos-${i}`), bij: CHAOS, per: "bal", als: () => fase.n === 2 || fase.n === 3,
    raak: () => k.prijs("CHAOS LETTER", (fase.n === 3 ? 10 : 5) * MILJOEN),
    klaar: () => {
      if (fase.n === 3) { fase.n = 4; hap.aan(); k.zeg("CHAOS", "FEED T-REX", true); return g.cue("letters"); }
      fase.n = 3; tri.o.naam = "SIX-BALL";
      g.serve(6 - g.inPlay); g.protect(15);
      k.prijs("SIX-BALL", 10 * MILJOEN, "multiball", true, "ballen");
    },
  });
  // Dit zijn ook de lampen voor de schoten zelf: brandt er iets, dan knippert de letter
  k.lamp([1, 2, 3, 4, 5].map((i) => `chaos-${i}`), (i) => (chaos.vak[i] ? 1 : fase.n === 2 || fase.n === 3 ? 2 : i === 3 ? 0 : k.waard(CHAOS[i])));
  function jackpot(lus: boolean) {
    if (fase.n === 5) {
      k.prijs("SUPER JACKPOT", 100 * MILJOEN * g.inPlay + (lus ? 15 * MILJOEN : 0), "super", true, "flits");
      if (!potH.is && !potL.is) { fase.n = 3; k.na(1.5, () => k.zeg("SPELL CHAOS")); }
      return;
    }
    k.prijs("JACKPOT", pot.n + (lus ? 15 * MILJOEN : 0), "jackpot", true, "flits");
    if (fase.n === 1) { fase.n = 2; k.na(1.5, () => k.zeg("SPELL CHAOS", undefined, true)); }
  }
  const potH = k.licht({ bij: "helling", per: "bal", doe: () => jackpot(false) }), potL = k.licht({ bij: "lus", per: "bal", doe: () => jackpot(true) });
  k.bij(ALLES, () => { if (fase.n && fase.n < 3) pot.n += 50_000; });
  let bewaar = false;
  const stil = () => { alle.forEach((m) => m.stop()); bewaar = opdracht.is; opdracht.uit(); };
  const tri = k.multiball({
    naam: "TRI-BALL", ballen: 3, redding: 12,
    begin: () => { stil(); hap.uit(); doelrij.leeg(); chaos.leeg(); fase.n = 1; pot.n = 15 * MILJOEN; potH.aan(); potL.aan(); triGehad.n++; },
    einde: () => {
      const niets = fase.n === 1; fase.n = 0; potH.uit(); potL.uit(); hap.uit();
      if (bewaar) opdracht.aan();
      if (niets && !aangeboden.n) { aangeboden.n = 1; opnieuw.aan(15); k.zeg("TRI-BALL RESTART", "FEED T-REX"); }
    },
  });
  const startTri = (ballen: number, uit: string) => { tri.o.ballen = ballen; tri.o.naam = "TRI-BALL"; tri.start(uit); };
  const hap = k.licht({ bij: "trex", blijft: true, doe() {} }), opnieuw = k.licht({ bij: ["trex", "kuil"], per: "bal", doe: (id) => startTri(2, id) });

  // ---------- De T-Rex ----------
  const rex = k.rij({ lampen: [1, 2, 3, 4].map((i) => `rex-${i}`), klaar: () => { k.prijs("T-REX BOUNTY", premie.n, "win", true); premie.n = 8 * MILJOEN; } }), premie = k.telling("spel", 8 * MILJOEN);
  k.bij("trex", () => {
    k.houd = 1.7;
    if (fase.n === 4) { fase.n = 5; hap.uit(); potH.aan(); potL.aan(); return k.prijs("T-REX IS FED", 50 * MILJOEN, "win", true, "flits"); }
    if (hap.is && !tri.loopt) return startTri(3, "trex");
    if (!tri.loopt && !voer.loopt) { rex.volgende(); if (rex.n) k.zeg("T-REX LETTER"); }
  });

  // ---------- Raptorkuil: steeds meer, en in gevaar telt alles nog eens ----------
  const kuil = k.telling("bal", 2 * MILJOEN), buit = k.telling("bal"), gevaar = k.licht({ bij: [], per: "bal", doe() {} });
  k.bij("kuil", () => {
    buit.n = (gevaar.is ? buit.n : 0) + kuil.n; kuil.n += 350_000;
    g.protect(5); gevaar.aan(7); k.houd = 0.6;
    if (hap.is && !tri.loopt) { sar.n++; const nodig = 3 + 2 * triGehad.n; if (sar.n >= nodig) return startTri(3, "kuil"); k.zeg(`${nodig - sar.n} MORE FOR TRI-BALL`); }
    if (!twee.loopt && !rampage.loopt) k.prijs("RAPTOR PIT", buit.n);
    else k.punt(buit.n);
  });

  // ---------- Het ei ----------
  const uitgekomen = k.telling("spel"), tik = k.telling("spel"), eiNodig = () => Math.min(6, 3 + uitgekomen.n);
  const extra = k.licht({ bij: "dok", doe: () => k.extraBal() });
  const eikomt = () => {
    tik.n = 0; const n = ++uitgekomen.n;
    if (n === 4) { extra.aan(); k.zeg("EXTRA BALL IS LIT", undefined, true); } else k.prijs("EGG HATCHED", [5, 10, 15, 0, 20][Math.min(n, 5) - 1] * MILJOEN, "gift", true);
    if (n >= 4 && !k.multi?.loopt) k.na(1.2, () => mania.start());
  };
  k.bij("ei", () => {
    if (mania.loopt) return;
    if (g.inPlay > 1 && uitgekomen.n >= 4 && !k.multi?.loopt) return k.prijs("EGG", 5 * MILJOEN);
    if (++tik.n >= eiNodig()) eikomt(); else if (!mug.loopt) k.zeg("EGG CRACKS", `${eiNodig() - tik.n} MORE`);
  });
  k.lamp("ei-lamp", () => (mania.loopt || mug.loopt ? 3 : tik.n ? (eiNodig() - tik.n === 1 ? 3 : 2) : 0));
  const mania = k.modus({ naam: "SUPER EGG MANIA", sec: 25, schoten: "ei", punten: 5 * MILJOEN, raak: () => { if (g.inPlay < 6) g.serve(1); } });

  // ---------- Opdrachten in de Control Room ----------
  const storm = k.modus({ naam: "STAMPEDE", sec: 20, schoten: ALLES, punten: 300_000, erbij: 10_000 });
  const eilandTop = k.telling("bal", 20 * MILJOEN);
  const eiland = k.modus({ naam: "ESCAPE THE ISLE", sec: 20, schoten: ["baan-l", "lus", "dok"], elk: true, nodig: 3, punten: 20 * MILJOEN, raak: () => { eilandTop.n += 10 * MILJOEN; } });
  const bot = k.modus({ naam: "BONE BUSTING", sec: 20, schoten: "helling", nodig: 3, punten: 5 * MILJOEN, raak: (_, n) => { if (n === 2) bot.o.punten = 10 * MILJOEN; } });
  const voer = k.modus({ naam: "FEED T-REX", sec: 30, schoten: "trex", nodig: 1, punten: 30 * MILJOEN });
  const mug = k.modus({ naam: "MOSQUITO", sec: 20, schoten: "ei", punten: 5 * MILJOEN, raak: () => { mug.o.punten = MILJOEN; } });
  const rampage = k.modus({ naam: "RAPTOR RAMPAGE", sec: 20, schoten: "kuil", punten: 5 * MILJOEN });
  const boot = k.modus({ naam: "SYSTEM BOOT", sec: 20, schoten: ["bunker", "controle", "schuur"], elk: true, nodig: 3, punten: 5 * MILJOEN, erbij: 5 * MILJOEN });
  const spuug = k.modus({ naam: "SPITTER ATTACK", sec: 20, schoten: DINOS[0], nodig: 3, punten: 5 * MILJOEN, erbij: 5 * MILJOEN });
  const hek = k.modus({ naam: "ELECTRIC FENCE", sec: 30, schoten: [], punten: 0 }), stroom = k.telling("bal");
  k.bij(["b1", "b2", "b3"], () => {
    if (!hek.loopt) return;
    if (++stroom.n >= 20) { hek.stop(); k.prijs("FENCE IS DOWN", 30 * MILJOEN, "win", true); } else k.zeg("ELECTRIC FENCE", `${20 - stroom.n} BUMPERS TO GO`);
  });
  const alle = [storm, eiland, bot, voer, mug, rampage, boot, spuug, hek];
  const twee = k.multiball({ naam: "RAPTOR TWO-BALL", ballen: 2, redding: 8, jackpot: "kuil", punten: 7 * MILJOEN, erbij: 2 * MILJOEN, begin: () => stil(), einde: () => { if (bewaar) opdracht.aan(); } });
  const tweeLicht = k.licht({ lamp: "dok-twee", bij: "dok", doe: () => twee.start("dok") });

  const kies = k.telling("spel"), vast = k.telling("spel", 1);
  const gespeeld = k.rij({ lampen: OPDRACHTEN.map((id) => `op-${id}`), blijft: true, klaar() {} });
  const begint: Record<(typeof OPDRACHTEN)[number], () => void> = {
    storm: () => storm.start(), eiland: () => { eilandTop.n = eiland.o.punten = 20 * MILJOEN; eiland.start(); }, bot: () => { bot.o.punten = 5 * MILJOEN; bot.start(); }, voer: () => voer.start(), mug: () => { mug.o.punten = 5 * MILJOEN; mug.start(); },
    "extra-bal": () => { extra.aan(); k.zeg("LIGHT EXTRA BALL", "SHOOT THE BOAT DOCK", true); g.cue("mode"); }, raptor: () => rampage.start(), boot: () => boot.start(), spuug: () => spuug.start(), hek: () => { stroom.n = 0; hek.start(); },
    twee: () => { tweeLicht.aan(); k.zeg("TWO-BALL IS LIT", "SHOOT THE BOAT DOCK", true); g.cue("mode"); },
  };
  const verder = () => { for (let i = 0; i < 11; i++) { kies.n = (kies.n + 1) % 11; if (!gespeeld.vak[kies.n]) return; } };
  k.bij(["b1", "b2", "b3"], () => { if (!vast.n && !gespeeld.vol) verder(); });
  const alleM: Record<string, { loopt: boolean } | undefined> = { storm, eiland, bot, voer, mug, raptor: rampage, boot, spuug, hek };
  k.lamp(OPDRACHTEN.map((id) => `op-${id}`), (i) => (storing.loopt ? 3 : alleM[OPDRACHTEN[i]]?.loopt ? 3 : gespeeld.vak[i] ? 1 : !k.begin && kies.n === i ? 2 : 0));

  // Alles gespeeld: System Failure
  const storingGehad = k.telling("spel"), storingTijd = k.telling("bal");
  const storing = k.multiball({ naam: "SYSTEM FAILURE", ballen: 6, redding: 45, begin: () => { stil(); bewaar = true; gespeeld.leeg(); storingGehad.n++; storingTijd.n = 45; vast.n = 1; kies.n = 0; }, einde: () => opdracht.aan() });
  k.bij(ALLES, () => { if (storing.loopt && g.saveLeft > 0) k.punt(MILJOEN); });

  const opdracht = k.licht({ bij: "controle", doe: () => {
    if (k.multi?.loopt || mania.loopt) return opdracht.aan();
    k.houd = 1.4; vast.n = 0;
    if (gespeeld.vol) return storing.start("controle");
    const i = kies.n; gespeeld.raak(i); begint[OPDRACHTEN[i]](); verder();
  } });
  k.bijBal(() => { opdracht.aan(); vast.n = 1; });
  k.bij("schuur", () => { if (k.multi?.loopt) { bewaar = true; return; } opdracht.aan(); vast.n = 1; if (!boot.loopt) k.zeg("CONTROL ROOM IS LIT"); });
  k.bij(["in-l", "in-r"], () => { if (!k.multi?.loopt && !storingGehad.n && !opdracht.is) opdracht.aan(5); });

  // ---------- Mr. DNA: drie keer de helling, dan ligt er een verrassing in de bunker ----------
  const keren = k.telling("spel"), hellingen = k.telling("spel"), dnaNodig = k.telling("spel", 3), dna = k.licht({ bij: "bunker", doe: () => {
    k.houd = 1.6;
    const wat = k.kies(["5", "10", "15", "20", "pops", "ei", "bal", ...(hap.is || k.multi?.loopt ? [] : ["tri"])]);
    if (wat === "pops") { popAan(); k.zeg("SUPER POPS", undefined, true); g.cue("gift"); } else if (wat === "ei") eikomt(); else if (wat === "bal") { extra.aan(10); k.zeg("EXTRA BALL HURRY-UP", undefined, true); g.cue("gift"); }
    else if (wat === "tri") { while (!doelrij.vol) geefDino(); } else k.prijs("MR. DNA", +wat * MILJOEN, "gift", true);
  } });
  k.bij("helling", () => { k.punt(100_000); kant.n = ++keren.n % 2 ? 0 : 1; premie.n += 250_000; if (dna.is) return; if (++hellingen.n >= dnaNodig.n) { hellingen.n = 0; dnaNodig.n = Math.min(9, dnaNodig.n + 2); dna.aan(); k.na(1, () => k.zeg("MR. DNA IS LIT", "SHOOT THE BUNKER")); } });
  // Rechter binnenbaan: bunker voor de inkomsten van het park, linker baan voor de bonus
  const park = k.licht({ lamp: "in-r", bij: "bunker", doe: () => { k.prijs("PARK REVENUE", inkomsten.n); inkomsten.n = 500_000; } }), maal = k.licht({ bij: "baan-l", doe: () => { k.bonusKeer = Math.min(9, k.bonusKeer < 3 ? 3 : k.bonusKeer + 3); k.zeg(`BONUS ${k.bonusKeer}X`); g.cue("bank"); } });
  k.bij("in-r", () => { park.aan(5); maal.aan(5); });

  k.lamp("pijl-kuil", () => (gevaar.is ? 3 : 1));
  k.lamp(["heli-1", "heli-2", "heli-3"], (i) => (eiland.loopt ? (eiland.schoten.includes(HELI[i]) ? 3 : 1) : k.waard(HELI[i])));
  k.lamp(["kaart-1", "kaart-2", "kaart-3"], (i) => (eiland.loopt ? (eiland.schoten.includes(HELI[i]) ? 3 : 1) : 0));
  k.lamp("barnsteen", () => (mug.loopt ? 3 : 0)); k.lamp("storing", () => (storing.loopt ? 3 : gespeeld.vol ? 2 : 0));
  k.wil(() => {
    if (fase.n === 2 || fase.n === 3) return CHAOS.filter((_, i) => !chaos.vak[i]);
    if (hap.is) return ["trex"];
    if (opdracht.is && !k.multi?.loopt) return ["controle"];
    const mis = DOELEN.filter((_, i) => !doelrij.vak[i]);
    return tri.loopt ? ["helling", "lus"] : mis.length <= 6 && mis.length ? mis : ["schuur", "helling", "baan-l"];
  });
  k.regel(() => (gespeeld.vol ? "SYSTEM FAILURE IS LIT" : hap.is ? "FEED T-REX" : null));
  const staat = { toon, popAan, doelrij, hap, tri, fase, chaos, potH, potL, rex, kuil, gevaar, tik, uitgekomen, extra, mania, opdracht, gespeeld, kies, voer, boot, twee, tweeLicht, storing, dna, hellingen, eiland, dinoVol, vast, kant };
  return staat;
};
export type Staat = ReturnType<typeof spel>;

/** Alleen de onderste twee flippers tellen voor dit schot: vanaf de derde gaat hij er ook in, maar daar mik je niet mee. */
const onder = (_: Staat, k: Kit) => { const b = k.g.balls[0]; if (b.y < 700) b.held = 99; };

export const kast = maakKast<Staat>({
  slug: "jurassic", indeling: indeling(stukken, lampen, mik), mik,
  punten: { bumper: 10_000, sling: 5_000, doel: 50_000, baan: 50_000, helling: 0, gat: 100_000, spinner: 1_000, onder: 10_000 },
  namen: {
    bunker: ["BUNKER", "BUNKER"], "baan-l": ["LINKER BAAN", "LEFT ORBIT"], controle: ["CONTROL ROOM", "CONTROL ROOM"], trex: ["T-REX", "T-REX"], ei: ["HET EI", "THE EGG"], kuil: ["RAPTORKUIL", "RAPTOR PIT"], helling: ["DE HELLING", "THE RAMP"],
    schuur: ["STROOMSCHUUR", "POWER SHED"], dok: ["DE STEIGER", "BOAT DOCK"], lus: ["DE LUS", "UPPER LOOP"], ...Object.fromEntries(DOELEN.map((id) => [id, ["DINODOEL", "DINO TARGET"] as const])),
  },
  spel, uitleg,
  vrij: Object.fromEntries(["trex", "ei", "kuil", "helling", "schuur", "controle"].map((id) => [id, onder])),
});
