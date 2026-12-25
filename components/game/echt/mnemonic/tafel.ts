// Johnny Mnemonic (Williams, 1995): een metalen hand legt drie ballen in een raster van negen vakken. Waar ze liggen bepaalt de jackpots.
import { seg } from "../../build";
import type { Lamp } from "../../types";
import type { Kit, Modus } from "../kit";
import { bak, bumpers, doelen, gat, helling, indeling, lamp, muur, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const CYAAN = "#27e3ff", ROZE = "#ff3fa4", GEEL = "#ffd83a", GROEN = "#55f08a", ROOD = "#ff4038", ORANJE = "#ff9a2e", WIT = "#f4f0ff", ZWART = "#0d1220";
const M = 1_000_000;
/** Het raster: vak 1 linksboven, vak 9 rechtsonder. Het staat hoog boven het veld. Bij elk vak hoort een schot dat in de multiball de jackpot krijgt. */
export const VAK = { x: 442, y: 142, dx: 50, dy: 47 }, DEK = 58;
const JACKPOT = ["boven-3", "baan-r", "bob", "boven-2", "ramp-r", "ramp-l", "boven-1", "draai", "baan-l"];
const LIJNEN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const BOVEN = ["boven-1", "boven-2", "boven-3"], HANDEN = ["midden", "hand"], KOLOM = ["kolom-1", "kolom-2", "kolom-3"];
export const ZEVEN = ["baan-l", "ramp-l", "bob", "midden", "draai", "ramp-r", "baan-r"];

const MIDX = [140, 192, 244];
const stukken: Stuk[] = [
  bak({ kickback: true }),
  // Drie baantjes boven de bumpers, een beetje schuin
  { walls: [seg(98, 84, 114, 168, "gate", { id: "klep", pass: [0.8, -0.6] }), ...[166, 218, 270].map((x, i) => seg(x, 176 + i * 8, x, 214 + i * 8, "rubber"))],
    sensors: BOVEN.map((id, i) => ({ id, ax: 116 + i * 52, ay: 200 + i * 8, bx: 164 + i * 52, by: 200 + i * 8, dir: [0, 1] as const })), schoten: Object.fromEntries(BOVEN.map((id, i) => [id, { x: MIDX[i], y: 196 + i * 8, z: 6, r: 30, hoek: 0 }])) },
  bumpers([116, 286, 28], [238, 316, 28], [144, 366, 28]),
  // Links: de baan om alles heen, en de helling met een korte bocht naar je linker flipper
  { sensors: [{ id: "baan-l", ax: 22, ay: 380, bx: 76, by: 380, dir: [0, -1] }], schoten: { "baan-l": { x: 84, y: 508, z: 8, hoek: -0.45 } } },
  muur([114, 168], [114, 208], [76, 238], [76, 452], [140, 545], [168, 556]), muur([76, 402], [208, 444], [221, 550]),
  muur([22, 452], [58, 498], [66, 582]), doelen(["access"], [68, 586], [84, 616], { diep: -8 }), muur([86, 620], [84, 650], [54, 706], [22, 740]),
  helling("ramp-l", 194, 548, { hoek: -0.19, lang: 106, top: 48, via: [[160, 416, 46], [145, 400, 44], [124, 394, 43], [102, 402, 42], [88, 424, 41]], naar: [[78, 500, 38], [76, 590, 35], [80, 690, 29], [84, 760, 22], [85, 788, 18]], half: 25, draad: 0.5 }),
  // Midden: Crazy Bob's, de middenbaan met een bocht naar de lift, en de baan met de spinner
  gat("bob", 266, 388, { uit: [-16, 300] }), muur([236, 380], [236, 416]),
  muur([295, 440], [298, 400], [298, 196], [286, 166], [264, 148], [196, 144]), muur([298, 182], [270, 192]),
  gat("midden", 232, 116, { uit: [10, 180], naar: [244, 170], r: 17 }), muur([353, 436], [344, 396], [344, 206], [332, 154], [300, 114], [238, 88], [196, 90], [196, 144]),
  { sensors: [{ id: "draai", ax: 372, ay: 236, bx: 419, by: 236, dir: [0, -1] }], spinners: [{ id: "spinner", ax: 370, ay: 284, bx: 415, by: 284 }], schoten: { draai: { x: 382, y: 410, z: 8, hoek: 0.13 } } },
  muur([353, 436], [359, 430], [368, 310], [373, 206], [362, 138], [328, 94], [268, 74], [196, 90]),
  // De hand pakt de bal ook als hij via de spinner of de rechter baan bovenlangs komt
  { holes: gat("hand", 246, 52, { r: 17, max: 2700 }).holes },
  // Rechts: de helling naar je rechter flipper, en de baan om alles heen
  helling("ramp-r", 450, 414, { hoek: 0.34, lang: 168, top: 60, via: [[514, 244, 60], [527, 237, 60], [542, 239, 60], [554, 247, 60], [561, 262, 60], [562, 292, 60]], naar: [[561, 380, 56], [560, 480, 52], [551, 560, 47], [537, 640, 41], [515, 716, 32], [494, 766, 24], [486, 790, 18]], half: 23, draad: 1 }),
  muur([400, 430], [414, 310], [421, 206], [417, 132], [398, 94], [450, 128], [498, 190], [506, 250], [506, 332], [480, 430]),
  { sensors: [{ id: "baan-r", ax: 506, ay: 296, bx: 546, by: 296, dir: [0, -1] }], schoten: { "baan-r": { x: 508, y: 438, z: 8, hoek: 0.35 } } },
  muur([546, 398], [506, 558]), doelen(["geel"], [507, 564], [535, 586], { diep: 8 }), muur([537, 590], [516, 650], [510, 706], [546, 742]),
  // Onder het raster komen de ballen los: links naar de bumpers, in het midden over de lange brug, rechts in de rechter baan
  { holes: [[370, 226], [418, 234], [520, 340]].map(([x, y], i) => ({ id: KOLOM[i], x, y, r: 1, max: 0, layer: 1, eject: ([[-260, 60], [-240, 80], [-60, 200]] as const)[i], spread: 0, out: [x, y] as const, outLayer: i < 2 ? 1 : 0 })),
    ramps: [{ id: "brug", half: 17, inLayer: 1, path: [[412, 236, 66], [380, 254, 66], [300, 306, 66], [200, 374, 66], [124, 432, 64], [92, 466, 58], [78, 494, 46]], made: 0.5, outMax: 240 }, { id: "afrit", half: 17, inLayer: 1, path: [[364, 227, 64], [330, 234, 62], [290, 244, 60], [250, 254, 56]], made: 0.5, outMax: 240 }] },
];

const OPDRACHT = ["upload", "code-1", "code-2", "download", "cure"], OP = Math.PI, driehoek = (id: string, x: number, y: number, size: number, color: string, o: Partial<Lamp> = {}) => lamp(id, x, y, { shape: "driehoek", size, color, ...o });
const lampen: Lamp[] = [
  // De grote pijlen
  lamp("pijl-baan-l", 138, 586, { shape: "pijl", size: 16, angle: -0.25, color: ORANJE }), driehoek("pijl-ramp-l", 233, 622, 14, WIT, { angle: OP }), lamp("pijl-bob", 279, 418, { shape: "pijl", size: 14, angle: -0.1, color: ORANJE }), lamp("pijl-midden", 322, 344, { size: 15, label: "MODE", fontSize: 9, color: ROOD }),
  lamp("pijl-draai", 376, 410, { shape: "pijl", size: 15, angle: 0.13, color: ORANJE }), driehoek("pijl-ramp-r", 393, 486, 14, WIT, { angle: OP }), lamp("pijl-baan-r", 513, 396, { shape: "pijl", size: 16, angle: 0.28, color: ORANJE }),
  // Groene pijlen: hier pakt de hand je bal
  lamp("slot-m", 321, 296, { shape: "pijl", size: 14, color: GROEN }), lamp("slot-d", 387, 348, { shape: "pijl", size: 14, angle: 0.13, color: GROEN }), lamp("slot-r", 493, 458, { shape: "pijl", size: 14, angle: 0.28, color: GROEN }),
  ...Array.from({ length: 9 }, (_, i) => lamp(`vak-${i + 1}`, VAK.x + ((i % 3) - 1) * VAK.dx, VAK.y + (Math.floor(i / 3) - 1) * VAK.dy, { size: 18, color: ROOD, layer: 1 })),
  ...BOVEN.map((id, i) => driehoek(id, MIDX[i], 154 + i * 8, 13, CYAAN, { angle: OP })),
  // De rode piramides voor de hellingen
  driehoek("rood-l-1", 211, 649, 13, ROOD), driehoek("rood-l-2", 222, 594, 13, ROOD), driehoek("rood-l-3", 268, 634, 13, ROOD),
  driehoek("rood-r-1", 364, 498, 13, ROOD), driehoek("rood-r-2", 408, 455, 13, ROOD), driehoek("rood-r-3", 423, 510, 13, ROOD),
  // De vijf opdrachten rond de rode knop
  driehoek("kracht", 281, 805, 15, ROOD), lamp("klaar", 281, 849, { size: 18, label: "READY", fontSize: 11, color: ROOD }),
  driehoek("upload", 208, 856, 15, GEEL, { angle: OP, ink: ZWART }), driehoek("code-1", 240, 868, 13, GEEL, { label: "1", ink: ZWART }), driehoek("code-2", 281, 892, 13, GEEL, { angle: OP, label: "2", ink: ZWART }), driehoek("download", 322, 868, 13, GEEL, { ink: ZWART }), driehoek("cure", 354, 856, 15, GEEL, { angle: OP, ink: ZWART }),
  // De werpster met zes prijzen
  ...([[419, 616, "25GB"], [381, 616, "50M"], [354, 586, "SPIN"], [381, 554, "2 BAL"], [419, 554, "HOLD"], [446, 586, "EXTRA"]] as const).map(([x, y, label], i) => lamp(`spies-${i + 1}`, x, y, { size: 14, label, fontSize: 9, color: CYAAN, ink: ZWART })),
  lamp("extra", 161, 642, { shape: "pijl", size: 17, angle: -0.25, color: ROZE }), driehoek("prijs", 286, 458, 13, WIT, { angle: OP }),
  lamp("jets", 104, 632, { shape: "pijl", size: 13, angle: -0.35, color: GEEL }), lamp("geel-1", 484, 586, { shape: "balk", size: 11, angle: 0.65, color: GEEL }), lamp("geel-2", 506, 604, { shape: "balk", size: 11, angle: 0.65, color: GEEL }),
  driehoek("x-2", 356, 770, 14, CYAAN, { label: "2x", fontSize: 11, ink: ZWART }), driehoek("x-3", 371, 735, 14, CYAAN, { label: "3x", fontSize: 11, ink: ZWART }), driehoek("x-4", 386, 700, 14, CYAAN, { label: "4x", fontSize: 11, ink: ZWART }), driehoek("vast", 402, 664, 14, ORANJE),
  lamp("in-l", 83, 800, { size: 11, shape: "ster", color: CYAAN }), lamp("in-r", 485, 806, { size: 11, color: ROOD }),
  lamp("kick", 41, 820, { size: 11, color: GEEL }), lamp("opnieuw", 284, 962, { size: 17, color: ROOD }),
];

export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = M;
  k.maxBonus = 300;
  const gb = k.telling("spel"), giga = (n: number) => { gb.n = Math.min(999, gb.n + n); };
  k.regel(() => (gb.n ? `${gb.n} GIGABYTES` : null));

  // Baantjes bovenin: het knipperende lampje schuif je met de flippers onder de bal
  const extra = k.licht({ lamp: "extra", bij: "baan-l", doe: () => k.extraBal() });
  const hoger = () => {
    if (k.bonusKeer >= 4) return k.prijs("BONUS MAXED", 50 * M);
    if (++k.bonusKeer === 4 && !vier.n++) extra.aan();
    k.zeg(`BONUS ${k.bonusKeer}X`); g.cue("bank");
  };
  const vier = k.telling("spel"), boven = k.rij({ lampen: BOVEN, bij: BOVEN, schuif: true, klaar: hoger });
  const raak = k.telling("spel"), eerste = k.eersteSchot(BOVEN, BOVEN, () => [25, 50, 75, 95][Math.min(3, raak.n)] * M, () => { raak.n++; giga(5); });
  let knipper = 0;
  k.bijBal(() => { knipper = Math.floor(g.rng() * 3); eerste.zet(knipper); });
  k.bijFlip((kant) => { knipper = (knipper + (kant ? 1 : 2)) % 3; eerste.zet(knipper); });

  // Vijf opdrachten, allemaal vanaf de middenbaan
  const klaar = () => { bob.aan(); giga(6); k.zeg("MODE COMPLETE", "SEE CRAZY BOB", true); };
  const vierSchoten = ["baan-l", "ramp-l", "ramp-r", "baan-r"], code = ["ramp-l", "baan-r", "ramp-r", "baan-l"];
  const upload = k.modus({ naam: "UPLOAD", sec: 25, schoten: vierSchoten, elk: true, nodig: 4, punten: 50 * M, erbij: 20 * M, lamp: "upload", raak: () => giga(6), klaar });
  const code1: Modus = k.modus({ naam: "ACCESS CODE 1", sec: 25, schoten: () => code[code1?.n ?? 0] ?? [], nodig: 4, punten: 50 * M, erbij: 20 * M, lamp: "code-1", raak: () => giga(6), klaar });
  const code2: Modus = k.modus({ naam: "ACCESS CODE 2", sec: 25, schoten: ["b1", "b2", "b3"], punten: 8 * M, lamp: "code-2", af: () => { if (code2.n) klaar(); } });
  const download = k.modus({ naam: "DOWNLOAD", sec: 25, schoten: "baan-l", nodig: 3, punten: 60 * M, erbij: 30 * M, lamp: "download", raak: () => giga(8), klaar });
  const cure: Modus = k.modus({ naam: "NAS CURE", sec: 15, schoten: "midden", nodig: 4, punten: 60 * M, erbij: 30 * M, lamp: "cure", raak: () => { cure.over = 15; giga(6); }, klaar });
  const vijf = [upload, code1, code2, download, cure], over = () => vijf.filter((m) => !m.gespeeld), bezig = () => vijf.some((m) => m.loopt);
  /** Welke opdracht nu knippert: elke twee tellen een andere. */
  const beurt = () => { const l = over(); return l[Math.floor(g.time / 2) % Math.max(1, l.length)]; };
  /** De bal die net iets startte telt niet ook nog voor het volgende. */
  let net = -1;
  const start = k.licht({ bij: "midden", blijft: true, doe: () => {
    if (bezig() || multi.loopt || slot.is) return;
    net = g.time;
    if (over().length) { start.uit(); slot.aan(); k.houd = 1.4; giga(6); beurt().start(); } else if (gb.n >= 300) { start.uit(); k.houd = 1.4; neer.start(); }
  } });
  k.bijSpel(() => start.aan());
  vijf.forEach((m, i) => k.lamp(OPDRACHT[i], () => (m.loopt ? 3 : m.gespeeld ? 1 : start.is && !bezig() && beurt() === m ? 2 : 0)));

  // Power Down: vier ballen, alle schoten open, en de stroom loopt langzaam weg
  let vanaf = 0;
  const stroom = () => Math.max(0, 1 - (g.time - vanaf) / 45), leeg = (i: number) => stroom() < ((i * 3) % 7) / 7;
  const neer = k.multiball({ naam: "POWER DOWN", ballen: 4, redding: 45, lamp: "kracht", jackpot: () => (net === g.time ? [] : ZEVEN.filter((_, i) => !leeg(i))), get punten() { return Math.max(10, Math.round(100 * stroom())) * M; }, begin: () => { vanaf = g.time; k.na(45, () => neer.stop()); }, einde: () => { vijf.forEach((m) => { m.gespeeld = false; }); start.aan(); } });
  k.lamp("kracht", () => (neer.loopt ? 3 : !over().length && gb.n >= 300 ? 2 : 0));

  // Cyberlock: de hand pakt de bal, jij kiest het vak
  const slot = k.licht({ lamp: ["slot-m", "slot-d", "slot-r"], bij: HANDEN, blijft: true, doe: (id) => { if (magSlot() && !(id === "midden" && cure.loopt)) pak(id); } });
  const magSlot = () => slot.is && net !== g.time && !k.multi?.loopt && !kies.aan;
  const kies = { aan: false, vak: 4 }, vakken: number[] = [], prijzen: string[] = [];
  k.alleenAls("hand", () => magSlot() && ["draai", "baan-r"].includes(k.laatst));
  k.bijSpel(() => {
    vakken.length = 0; kies.aan = false;
    prijzen.splice(0, 9, "BONUS X", "HOLD BONUS", "AWARD BONUS", "VIDEO MODE", "SUPER LOOPS", "GIGABYTES", "EXTRA BALL LIT", "CRAZY BOB'S LIT", "MYSTERY");
    for (let i = 8; i > 0; i--) { const j = Math.floor(g.rng() * (i + 1)); [prijzen[i], prijzen[j]] = [prijzen[j], prijzen[i]]; }
  });
  k.bijBal(() => { kies.aan = false; });
  const schuif = (d: number) => { do kies.vak = (kies.vak + d + 9) % 9; while (vakken.includes(kies.vak)); };
  k.bijFlip((kant) => { if (kies.aan) { schuif(kant ? 1 : -1); g.cue("bank"); } });
  function pak(id: string) {
    k.houd = -1;
    slot.uit();
    Object.assign(kies, { aan: true, vak: Math.floor(g.rng() * 9) });
    schuif(1);
    g.cue("lock");
    k.zeg("PICK A SLOT", "USE THE FLIPPERS", true);
    k.na(4, () => leg(kies.vak));
    laatste = id;
  }
  let laatste = "";
  /** Bal in een vak: de prijs van dat vak, en bij de derde bal de multiball. */
  function leg(vak: number) {
    kies.aan = false;
    vakken.push(vak);
    // Welke kolom, bepaalt waar de bal straks naar buiten rolt
    g.locked[laatste] = Math.max(0, (g.locked[laatste] ?? 1) - 1); g.locked[KOLOM[vak % 3]] = (g.locked[KOLOM[vak % 3]] ?? 0) + 1;
    g.events.push({ type: "hit", what: "hole", id: KOLOM[vak % 3], x: VAK.x + ((vak % 3) - 1) * VAK.dx, y: VAK.y, z: DEK, points: 0, force: 0 });
    prijs(prijzen[vak]);
    if (over().length || gb.n >= 300) start.aan();
    if (vakken.length < 3) { g.serve(1); g.protect(8); return; }
    k.na(1.2, () => multi.start(KOLOM));
  }
  const houdBonus = k.licht({ bij: [], doe: () => {} }), lussen = k.licht({ bij: ["baan-l", "baan-r"], blijft: true, per: "bal", doe: () => k.prijs("SUPER LOOPS", 25 * M) }), vol = k.telling("spel"), eb = k.telling("spel");
  const wat = { slot: "" };
  function prijs(naam: string) {
    wat.slot = naam;
    k.zeg(naam, undefined, true);
    g.cue("gift");
    if (naam === "BONUS X") hoger();
    else if (naam === "HOLD BONUS") houdBonus.aan();
    else if (naam === "AWARD BONUS") k.prijs(naam, k.bonusPunten(), "bonus", true);
    else if (naam === "SUPER LOOPS") lussen.aan();
    else if (naam === "GIGABYTES") { const n = vol.n++ ? 10 : 50; giga(n); k.zeg(`${n} GIGABYTES`, undefined, true); }
    else if (naam === "EXTRA BALL LIT" && !eb.n++) extra.aan();
    else if (naam === "CRAZY BOB'S LIT") bob.aan();
    else if (naam === "MYSTERY") { const w = k.kies(["YAKUZA", "GIGA", "KICK"]); if (w === "YAKUZA") strike(); else if (w === "GIGA") giga(50); else kick.aan(); }
    else k.punt(50 * M);
  }
  const lijn = () => LIJNEN.some((l) => l.every((v) => vakken.includes(v)));
  const multi = k.multiball({
    naam: "CYBER MULTIBALL", ballen: 3, redding: 12, jackpot: () => vakken.map((v) => JACKPOT[v]),
    get punten() { return (/^b/.test(k.laatst) && k.laatst.startsWith("bo") ? 30 : 50) * (lijn() ? 3 : 1) * M; },
    begin: () => { if (lijn()) k.zeg("THREE IN A ROW", "JACKPOTS X3", true); }, einde: () => { vakken.length = 0; },
  });
  k.lamp(Array.from({ length: 9 }, (_, i) => `vak-${i + 1}`), (i) => (kies.aan && kies.vak === i ? 3 : vakken.includes(i) ? (multi.loopt ? 2 : 1) : 0));

  // Throwing Spike: van je linker binnenbaan snel naar de rechter helling of de rechter baan
  const spies = k.telling("spel"), klaarMet = k.licht({ bij: [], doe: () => {}, per: "bal" });
  const gooi = k.licht({ lamp: "in-l", bij: ["ramp-r", "baan-r"], per: "bal", doe: () => {
    const n = spies.n++;
    if (n === 0) { giga(25); k.prijs("25 GIGABYTES", 15 * M); }
    else if (n === 1) k.prijs("BIG POINTS", 50 * M, "bank", true);
    else if (n === 2) { miljoen.aan(); k.zeg("SPINNER MILLIONS", undefined, true); g.cue("super"); }
    else if (n === 3) { if (k.multi?.loopt) k.punt(50 * M); else snel.start(); }
    else if (n === 4) { houdBonus.aan(); k.zeg("HOLD BONUS", undefined, true); g.cue("gift"); }
    else { extra.aan(); klaarMet.aan(); k.zeg("EXTRA BALL IS LIT", undefined, true); g.cue("gift"); }
  } });
  k.bij("in-l", () => { if (!klaarMet.is) gooi.aan(5); });
  k.bijBal(() => { if (spies.n >= 6) spies.n = 0; });
  k.lamp(Array.from({ length: 6 }, (_, i) => `spies-${i + 1}`), (i) => (i < spies.n ? 1 : i === spies.n && gooi.is ? 3 : 0));
  const miljoen = k.licht({ bij: "draai", blijft: true, per: "bal", doe: () => {} });
  k.bij("spinner", () => { if (miljoen.is) k.bonus(10); });
  const snel = k.multiball({ naam: "QUICK MULTIBALL", ballen: 2, jackpot: ["ramp-l", "ramp-r"], punten: 50 * M });
  const raakMij = k.telling("bal"), hitMe = k.licht({ lamp: "in-r", bij: "baan-l", per: "bal", doe: () => { k.prijs("HIT ME", (25 + 20 * raakMij.n++) * M); hitMe.aan(6); } });
  k.bij("in-r", () => { raakMij.n = 0; hitMe.aan(5); });

  // Yakuza Strike: elke helling drie keer
  const strike = () => { rood.forEach((r) => r.leeg()); yakuza.start(); };
  const rood = ["l", "r"].map((s) => k.rij({ lampen: [1, 2, 3].map((i) => `rood-${s}-${i}`), volgende: `ramp-${s}`, blijft: true, als: () => !yakuza.loopt, klaar: () => { if (rood.every((r) => r.vol)) strike(); } }));
  const yakuza: Modus = k.modus({ naam: "YAKUZA STRIKE", sec: 35, schoten: ZEVEN, get punten() { return (25 + Math.round(35 * (yakuza?.over ?? 0) / 35)) * M; } });

  // Crazy Bob's
  const items = k.telling("spel"), bob = k.licht({ lamp: "prijs", bij: "bob", doe: () => { items.n++; k.prijs("POWER ITEM", 200 * M, "win", true, "flits"); } });
  k.bij("bob", () => {
    giga(5);
    if (neer.loopt && items.n) { items.n--; vanaf = g.time; k.zeg("POWER RESTORED", undefined, true); }
    if (!bezig() && !k.multi?.loopt && !slot.is && !start.is && over().length) { start.aan(); k.zeg("MODE START IS LIT"); g.cue("letters"); }
  });

  // Hellingen leveren beeldjes op voor je bonus
  const beeld = k.telling("spel");
  k.bij(["ramp-l", "ramp-r"], () => { if (k.multi?.loopt || yakuza.loopt) return; k.bonus(4); if (++beeld.n % 8 === 0) extra.aan(); });
  k.bijBal(() => { if (!houdBonus.is) k.bonusTel = 4 * beeld.n; houdBonus.uit(); });

  // Doelen: links open je de bumpers, rechts zet je de redder weer klaar
  const jets = k.licht({ lamp: "jets", bij: [], doe: () => {}, per: "bal" });
  k.bij("access", () => { jets.aan(8); g.gate("klep", true); k.zeg("ACCESS JETS"); k.na(8, () => { if (!jets.is) g.gate("klep", false); }); });
  const kick = k.kickback("kick"), geel = k.rij({ lampen: ["geel-1", "geel-2"], volgende: "geel", per: "bal", klaar: () => { kick.aan(); k.zeg("RECOVERY IS LIT"); g.cue("bank"); } });

  k.lamp(["pijl-ramp-l", "pijl-ramp-r"], () => 1);
  k.lamp("klaar", () => (start.is && !bezig() && !k.multi?.loopt ? 2 : 0));
  k.lamp("vast", () => (houdBonus.is ? 1 : 0));
  k.wil(() => (kies.aan ? [] : bob.is ? ["bob"] : magSlot() ? ["midden", "draai", "baan-r"] : start.is && !bezig() && (over().length || gb.n >= 300) ? ["midden"] : miljoen.is ? ["draai", "ramp-l"] : !start.is && !slot.is ? ["bob"] : rood[0].vol ? ["ramp-r"] : ["ramp-l", "ramp-r"]));
  return { gb, schuif, boven, extra, eerste, upload, code1, code2, download, cure, vijf, start, slot, kies, vakken, prijzen, leg, multi, neer, spies, gooi, miljoen, snel, rood, yakuza, bob, kick, geel, jets, wat, laatste: () => laatste, knipper: (i: number) => { knipper = i; eerste.zet(i); } };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "mnemonic",
  indeling: { ...indeling(stukken, lampen, mik), deck: DEK }, mik,
  punten: { bumper: M, sling: 250_000, doel: M, baan: 5 * M, helling: 15 * M, gat: 5 * M, spinner: 500_000, onder: 500_000 },
  namen: {
    "baan-l": ["LINKER BAAN", "LEFT LOOP"], "ramp-l": ["LINKER RAMP", "LEFT RAMP"], bob: ["CRAZY BOB'S", "CRAZY BOB'S"], midden: ["MIDDEN", "CENTER LANE"], draai: ["SPINNER", "SPINNER"], "ramp-r": ["RECHTER RAMP", "RIGHT RAMP"], "baan-r": ["RECHTER BAAN", "RIGHT LOOP"],
  },
  spel, uitleg,
});
