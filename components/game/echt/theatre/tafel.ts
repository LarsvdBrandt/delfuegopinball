// Theatre of Magic (Bally, 1995): raak de toverkist, speel de illusies, spel MAGIC en vang twee ballen achter de kist.
import { arc, seg } from "../../build";
import type { Machine } from "../../engine";
import type { Lamp, Point } from "../../types";
import type { Kit, Modus } from "../kit";
import { bak, bovenbanen, bumpers, doel, doelen, gat, indeling, lamp, type Mik, muur, rij, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const GEEL = "#ffd23e", ROOD = "#ff4a3a", PAARS = "#a987ff", BLAUW = "#58c4ff", GROEN = "#5be39a", WIT = "#fff6e4", ORANJE = "#ff9a3d", ROZE = "#ff6fae", INKT = "#000000";
const nog = (n: number) => `${n} MORE HIT${n > 1 ? "S" : ""}`;
const M = 1_000_000, BUMPERS = ["b1", "b2", "b3"], LUIKJES = ["luikje-l", "luikje-r"], HOCUS = ["hocus-1", "hocus-2"], BOVEN = ["boven-1", "boven-2"], LUIK: Point = [437, 550];
/** De acht illusies zoals ze in het boek staan: om en om links en rechts. */
export const KAARTEN = Array.from({ length: 8 }, (_, i) => `kaart-${i + 1}`);
const KAART = ["TIGER SAW", "SAFE ESCAPE", "LEVITATION", "METAMORPHOSIS", "TRUNK ESCAPE", "STRAIT JACKET", "SPIRIT CARDS", "HAT MAGIC"];

// ---------- Indeling ----------
// Opgemeten op het echte speelveld. De kist staat links van het midden met de lus eromheen, rechtsboven de drie bumpers onder de twee baantjes.

/** De bak, maar de zijwanden onderin staan verder naar binnen dan normaal. */
const kaal = bak(), kist: Stuk = { ...kaal, walls: kaal.walls!.filter((w) => !(w.ay >= 700 && w.by <= 746)) };

/** De lus achter de kist langs: links ernaast omhoog, achterlangs, en rechts langs de spinner weer omlaag. */
const L0 = 147, L1 = 190, R1 = 362, R0 = 408, VOET = 392;
const lus: Stuk = {
  walls: [
    seg(L0, 494, L0, VOET), ...arc((L0 + R0) / 2, VOET, (R0 - L0) / 2, 84, 180, 360), seg(R0, VOET, R0, 440), seg(R0, 440, 415, 522),
    seg(L1, 424, L1, VOET), ...arc((L1 + R1) / 2, VOET, (R1 - L1) / 2, 40, 180, 360), seg(R1, VOET, R1, 452),
  ],
  sensors: [{ id: "rond-l", ax: L0, ay: 404, bx: L1, by: 404, dir: [0, -1] }, { id: "rond-r", ax: R1, ay: 392, bx: R0, by: 392, dir: [0, -1] }],
  spinners: [{ id: "spinner", ax: R1, ay: 424, bx: R0, by: 424 }],
  schoten: { "rond-l": { x: (L0 + L1) / 2, y: 436, z: 8, hoek: 0 }, "rond-r": { x: (R0 + R1) / 2, y: 440, z: 8, hoek: 0 } },
};

/** De vaste bal ligt achter een doel, in een eigen gootje tussen de linker baan en de lus. */
export const VAST = { x: 127, y: 486, hoek: -0.2 };
const achter = (d: number, opzij: number): Point => [VAST.x + Math.sin(VAST.hoek) * d + Math.cos(VAST.hoek) * opzij, VAST.y - Math.cos(VAST.hoek) * d + Math.sin(VAST.hoek) * opzij];
const vast: Stuk = {
  walls: [...muur([102, 380], [102, 494], achter(2, -16), achter(34, -16), achter(46, 0), achter(34, 16), achter(2, 16), [L0, 494]).walls!, seg(...achter(0, -13), ...achter(0, 13), "target", { id: "vastebal" })],
  schoten: { vastebal: { x: VAST.x, y: VAST.y, z: 12, r: 40, hoek: VAST.hoek } },
};

/** Hier hangt de magneetring: de rechter helling loopt eroverheen, de middelste eronderdoor. */
export const RING: Point = [99, 344];
/** Het laatste stuk naar de binnenbaan rechts is voor beide draadbanen hetzelfde. */
const UITKOMST = [[470, 736, 36], [481, 772, 26], [485, 800, 18]] as const;
const banen = bovenbanen(BOVEN, { x: 322 });

const stukken: Stuk[] = [
  kist,
  { ...banen, walls: [...banen.walls!.filter((w) => w.id !== "klep"), seg(300, 26, 322, 92, "gate", { id: "klep", pass: [0.95, -0.3] })] },
  bumpers([372, 300, 24], [432, 356, 24], [487, 318, 24]),
  // De zijwanden: links met de twee doeltjes, rechts schuin omhoog naar de buitenbaan
  muur([22, 300], [40, 370], [40, 560], [86, 636]), doelen(HOCUS, [89, 640], [97, 704], { diep: -10 }), muur([97, 708], [84, 716], [22, 734]),
  muur([546, 350], [534, 440], [526, 520], [502, 640], [502, 700], [510, 714], [546, 734]),
  // Links: de buitenbaan, met een gat dat de bal laat verdwijnen
  { sensors: [{ id: "links", ax: 40, ay: 412, bx: 102, by: 412, dir: [0, -1] }], schoten: { links: { x: 71, y: 440, z: 8, hoek: 0 } } }, gat("weg", 78, 322, { uit: [20, 260], r: 21 }),
  vast,
  lus, gat("slot", 266, 330, { r: 19, naar: LUIK, uit: [-70, 300] }),
  // De kist in het midden, met links en rechts van de helling een klein doel
  doel("kist", 226, 424, { breed: 66 }), gat("kistgat", 226, 446, { uit: [40, 330], r: 17 }), muur([259, 424], [264, 450]),
  doel("luikje-l", 278, 450, { breed: 24 }), doel("luikje-r", 353, 452, { breed: 18 }),
  // De middelste helling: achter de kist langs en over de linker baan terug naar de linker flipper
  { ramps: [{ id: "helling-m", half: 26, end: 18, made: 0.24, outMax: 260, wireFrom: 1, path: [[318, 456, 0], [318, 424, 15], [317, 392, 30], [316, 350, 41], [313, 306, 48], [306, 276, 50], [288, 256, 50], [252, 246, 49], [196, 250, 48], [146, 268, 47], [112, 300, 46],
    [92, 350, 45], [84, 420, 44], [84, 500, 42], [87, 580, 39], [84, 650, 34], [72, 706, 29], [72, 748, 24], [82, 786, 17]] }], schoten: { "helling-m": { x: 318, y: 436, z: 14, r: 54, hoek: 0 } } },
  // De rechter helling: over de bumpers naar links, door de ring, en als draadbaan schuin terug naar de rechter flipper
  gat("luik", ...LUIK, { uit: [-70, 300], r: 17 }),
  { ramps: [{ id: "helling-r", half: 26, end: 17, made: 0.22, outMax: 260, wireFrom: 0.52, path: [[441, 522, 0], [446, 490, 15], [451, 460, 30], [459, 424, 45], [466, 385, 56],
    [466, 344, 61], [446, 298, 63], [400, 260, 63], [346, 230, 62], [286, 204, 61], [226, 186, 60], [172, 188, 59], [130, 214, 58], [106, 262, 57], [98, 316, 56], [102, 362, 55], [124, 396, 54],
    [160, 420, 53], [250, 505, 51], [330, 585, 49], [410, 664, 47], [448, 702, 43], ...UITKOMST] }], schoten: { "helling-r": { x: 444, y: 502, z: 14, r: 54, hoek: 0.15 } } },
  { sensors: [{ id: "rechts", ax: 482, ay: 440, bx: 534, by: 440, dir: [0, -1] }], schoten: { rechts: { x: 498, y: 520, z: 8, hoek: 0.18 } } },
  // Een heel harde bal links rond schiet bovenin deze draadbaan op
  { ramps: [{ id: "achter", inLayer: 1, half: 20, end: 14, path: [[306, 46, 31], [360, 44, 46], [420, 56, 60], [474, 88, 66], [508, 136, 66], [522, 200, 65], [524, 290, 62], [522, 380, 58], [508, 470, 54], [478, 540, 51], [460, 600, 48], [456, 660, 45], [462, 704, 41], ...UITKOMST], made: 0.2, outMax: 260, wireFrom: 0.1 }] },
  // Dak over het midden: wat van de bumpers komt rolt links of rechts omlaag
  muur([163, 351], [102, 380]), muur([262, 310], [277, 302], [292, 310]), muur([R0, 414], [456, 433], [486, 454]),
];

const boogY = (x: number) => 731 + ((x - 284) / 110) ** 2 * 12;
const lampen: Lamp[] = [
  // Links: drie pijlen naar de buitenbaan, en wat de vaste bal doet
  lamp("extra", 113, 566, { shape: "pijl", size: 11, angle: -0.35, color: ROOD }), lamp("pijl-weg", 126, 602, { shape: "pijl", size: 11, angle: -0.35, color: PAARS }), lamp("pijl-links", 140, 638, { shape: "pijl", size: 12, angle: -0.35, color: WIT }),
  lamp("pijl-vastebal", 145, 536, { shape: "pijl", size: 11, angle: -0.35, color: ORANJE }), lamp("pijl-hocus", 127, 672, { shape: "driehoek", size: 11, angle: -1.35, color: ORANJE }),
  // De lus: een kluis en een slot aan elke kant
  lamp("kluis-l", 168, 450, { size: 9, color: WIT }), lamp("pijl-rond-l", 172, 488, { shape: "pijl", size: 12, angle: -0.12, color: PAARS }), lamp("slot-l", 184, 528, { size: 11, color: BLAUW }),
  lamp("kluis-r", 384, 460, { size: 9, color: WIT }), lamp("pijl-rond-r", 381, 498, { shape: "pijl", size: 12, angle: 0.1, color: PAARS }), lamp("slot-r", 377, 534, { size: 11, color: BLAUW }),
  // De ketting voor de kist
  lamp("pijl-kistgat", 238, 508, { shape: "pijl", size: 14, color: GEEL }), lamp("ketting-1", 239, 541, { size: 11, color: WIT }), lamp("ketting-2", 241, 571, { size: 11, color: ROOD }), lamp("ketting-3", 244, 602, { size: 11, color: BLAUW }),
  // De hellingen en het luik
  lamp("pijl-helling-m", 314, 488, { shape: "pijl", size: 13, color: BLAUW }), lamp("luik-op", 306, 583, { shape: "pijl", size: 13, color: GEEL }),
  ...([["pijl-luik", "TRAPDOOR", ROOD], ["pijl-helling-r", "MAGIC", BLAUW], ["ring", "RING", ROOD]] as const).map(([id, label, color], i) => lamp(id, 387, 664 + i * 25, { shape: "balk", size: 24, label, fontSize: 9.5, ink: INKT, color })),
  lamp("terug", 474, 594, { shape: "pijl", size: 12, angle: 0.25, color: ROZE }), lamp("pijl-rechts", 434, 716, { shape: "pijl", size: 11, angle: 0.4, color: GEEL }),
  ...rij("boven", "  ", [348, 152], [400, 152], { size: 10, color: GEEL }),
  // MAGIC in een boog, THEATRE op het lint, en de acht illusies in het boek
  ...([[230, 688], [245, 655], [284, 644], [323, 655], [338, 688]] as const).map(([x, y], i) => lamp(`magic-${i + 1}`, x, y, { size: 14, label: "MAGIC"[i], color: BLAUW })),
  ...[..."THEATRE"].map((l, i) => { const x = 174 + i * 36.7; return lamp(`letter-${i + 1}`, x, boogY(x), { size: 11.5, label: l, color: ORANJE }); }),
  lamp("finale", 284, 766, { shape: "balk", size: 33, label: "GRAND FINALE", fontSize: 9.5, ink: INKT, color: ROOD }),
  ...KAARTEN.map((id, i) => lamp(id, i % 2 ? 327 : 241, 806 + Math.floor(i / 2) * 35, { shape: "balk", size: 36, label: KAART[i], fontSize: i === 3 ? 9 : 10.5, ink: INKT, color: [GROEN, BLAUW, BLAUW, ROOD, BLAUW, BLAUW, ROOD, BLAUW][i] })),
  ...([[242, 956], [270, 966], [298, 966], [326, 956]] as const).map(([x, y], i) => lamp(`ster-${i + 1}`, x, y, { size: 9, shape: "ruit", color: [PAARS, BLAUW, GEEL, BLAUW][i] })),
  lamp("opnieuw", 284, 1012, { size: 14, color: ROOD }),
  lamp("in-l", 83, 866, { size: 9, color: BLAUW }), lamp("in-r", 485, 866, { size: 9, color: BLAUW }),
];

// ---------- Spelregels ----------

export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = 500_000;
  k.maxBonus = 400;
  const vrij = () => !multi.loopt && !tijger.loopt && !finale.loopt && !nacht.loopt;

  // Twee baantjes bovenin: bonus 2, 4, 6 en 8 keer, daarna punten
  const boven = k.rij({ lampen: ["boven-1", "boven-2"], bij: ["boven-1", "boven-2"], schuif: true, klaar: () => {
    if (k.bonusKeer >= 8) return k.prijs("TOP LANES", 5 * M);
    k.bonusKeer = k.bonusKeer < 2 ? 2 : k.bonusKeer + 2;
    k.zeg(`BONUS ${k.bonusKeer}X`);
    g.cue("bank");
  } });

  // De finale: vier sterren, dan links de lus in
  const sterren = [false, false, false, false];
  k.bijSpel(() => { sterren.fill(false); });
  k.lamp("finale", () => (finale.loopt ? 3 : finaleKlaar.is ? 2 : 0));
  k.lamp(["ster-1", "ster-2", "ster-3", "ster-4"], (i) => (finale.loopt ? 3 : finaleKlaar.is ? 2 : sterren[i]));
  const ster = (i: number) => { if (sterren[i]) return; sterren[i] = true; if (sterren.every(Boolean)) { finaleKlaar.aan(); k.zeg("GRAND FINALE", "SHOOT THE LEFT LOOP", true); g.cue("letters"); } };
  const finale = k.modus({ naam: "GRAND FINALE", sec: 60, schoten: ["links", "rond-l", "rond-r", "kist", "helling-m", "helling-r", "rechts"], nodig: 12, punten: 50 * M, klaar: () => k.na(1.2, () => k.prijs("MAGIC THEATRE", 500 * M, "super", true, "flits")) });
  const finaleKlaar = k.licht({ bij: "rond-l", doe: () => { sterren.fill(false); illusies.forEach((x) => { x.stop(); x.gespeeld = false; }); finale.start(); } });

  // THEATRE op de linker buitenbaan, ophalen bij de kist
  const tikken = k.telling("spel");
  k.bij(BUMPERS, () => { tikken.n++; });
  const letters = Array.from({ length: 7 }, (_, i) => `letter-${i + 1}`);
  const applaus = k.licht({ lamp: "ketting-1", bij: ["kist", "kistgat"], doe: () => k.prijs("THEATRE", 50 * M + 101_320 * tikken.n, "jackpot", true, "flits") });
  const theatre = k.rij({ lampen: letters, volgende: "links", als: () => !applaus.is && !multi.loopt && !finale.loopt, raak: (i) => { k.bonus(); if (i) k.zeg("THEATRE LETTER"); }, klaar: () => { applaus.aan(12); ster(0); g.cue("letters"); k.zeg("THEATRE", "SHOOT THE TRUNK", true); } });
  k.lamp(letters, (i) => (applaus.is ? 3 : theatre.vak[i]));

  // De klok: elke keer rechts rond is een uur verder
  const uur = k.telling("spel");
  const extra = k.licht({ lamp: "extra", bij: "links", doe: () => k.extraBal() });
  function later(n = 1) {
    const oud = uur.n;
    uur.n = Math.min(12, uur.n + n);
    k.bonus(2);
    if (oud < 6 && uur.n >= 6) { extra.aan(); k.zeg("6 O'CLOCK", "EXTRA BALL IS LIT", true); g.cue("letters"); }
    else if (uur.n < 12) k.zeg(`${uur.n} O'CLOCK`);
    if (uur.n < 12) return;
    uur.n = 0;
    ster(2);
    nacht.start();
  }
  const nacht = k.modus({ naam: "MIDNIGHT MADNESS", sec: 60, schoten: "kist", get punten() { return Math.max(10, 24 - 2 * Math.floor((60 - nacht.over) / 5)) * M; } });
  k.bij("rechts", () => { if (!nacht.loopt && !finale.loopt && !multi.loopt) later(); });

  // De vaste bal maakt het verdwijngat links open; rechts rond komt de bal terug
  const tijger = k.multiball({ naam: "TIGER SAW MULTI", ballen: 2, jackpot: "vastebal", get punten() { return Math.min(70, 30 + 10 * tijger.n) * M; } });
  const zaag = k.telling("spel"), keren = k.telling("spel");
  const zaagNodig = () => (keren.n ? 6 : 3);
  k.lamp("pijl-vastebal", () => (vanish.is || terug.is ? 0 : 1));
  k.lamp("pijl-links", () => (theatre.o.als?.() ? 1 : 0));
  const vanish = k.licht({ bij: "weg", doe: () => { k.houd = -1; keren.n++; g.serve(1); g.protect(6); k.prijs("VANISH", 40 * M, "lock", true); terug.aan(); } });
  k.alleenAls("weg", () => vanish.is && !tijger.loopt);
  const terug = k.licht({ lamp: "terug", bij: "rechts", doe: () => { if (!multi.loopt) tijger.start("weg"); } });
  k.bij("vastebal", () => {
    if (tijger.loopt || multi.loopt || vanish.is || terug.is) return;
    zaag.n++;
    if (zaag.n < zaagNodig()) return k.zeg("TIGER", nog(zaagNodig() - zaag.n));
    zaag.n = 0;
    vanish.aan();
    g.cue("letters");
    k.zeg("VANISH IS LIT", "SHOOT LEFT ORBIT", true);
  });

  // MAGIC op de hellingen, dan twee ballen in de lus en de derde tegen de kist
  const jackpot = k.telling("spel", 50 * M), gespeeld = k.telling("spel"), geraakt = k.telling("bal");
  const multi = k.multiball({
    ballen: 3, eerst: true, jackpot: "kistgat", get punten() { return jackpot.n; },
    begin: () => { geraakt.n = 0; gespeeld.n++; terug.uit(); ster(1); illusies.forEach((x) => x.stop()); klaar.uit(); }, raak: () => { geraakt.n = 0; }, einde: () => { jackpot.n = 50 * M; },
  });
  k.bij(["links", "rond-l", "rond-r", "helling-r", "rechts"], () => { if (multi.loopt) jackpot.n = Math.min(180 * M, jackpot.n + 5 * M); });
  const slot = k.licht({ bij: "slot", blijft: true, doe: () => {
    k.houd = -1;
    g.serve(1);
    g.protect(6);
    g.cue("lock");
    if (g.locked.slot) { slot.uit(); derde.aan(); k.zeg("BALL 2 LOCKED", "SHOOT THE TRUNK", true); } else k.zeg("BALL 1 LOCKED", undefined, true);
  } });
  k.alleenAls("slot", () => slot.is && !tijger.loopt);
  k.lamp(["slot-l", "slot-r"], () => (slot.is ? 2 : g.locked.slot ? 1 : 0));
  k.lamp("ketting-2", () => (multi.brandt ? 3 : multi.loopt ? 1 : 0));
  const derde = k.licht({ lamp: "ketting-3", bij: "kistgat", doe: () => { k.houd = 1.4; multi.start(["slot", "weg"]); } });
  const magic = k.rij({ lampen: Array.from({ length: 5 }, (_, i) => `magic-${i + 1}`), als: () => !slot.is && !derde.is && !multi.loopt && !finale.loopt, raak: () => k.bonus(2), klaar: () => { slot.aan(); g.cue("letters"); k.zeg("MAGIC", "LOCK IS LIT", true); } });
  const spreuk = (id: string) => Boolean(magic.o.als?.()) && (id === "helling-r" || (gespeeld.n < 2 && !valluik.is));
  for (const id of ["helling-m", "helling-r"]) k.bij(id, () => { if (spreuk(id)) magic.volgende(); });

  // De magneetring linksboven: brandt hij, dan geeft de rechter helling 10, 20 en 30 miljoen en komt de bal bij de linker flipper uit
  const ring = k.licht({ lamp: "ring", bij: [], doe: () => {} }), ringen = k.telling("spel"), wissel = k.telling("bal");
  k.bij("helling-r", () => {
    if (multi.loopt || finale.loopt) return;
    if (!ring.is) { ringen.n = 0; ring.aan(30); return; }
    wissel.n = 1;
    k.prijs("SPIRIT RING", 10 * ++ringen.n * M, "win", true);
    if (ringen.n > 2) ring.uit();
  });

  // De doeltjes links zetten de magneten boven de binnenbanen aan: die houden een bal een keer uit de buitenbaan
  const hocus = k.licht({ lamp: ["pijl-hocus", "in-l", "in-r"], bij: [], per: "bal", doe: () => {} });
  k.bij(HOCUS, () => { if (!hocus.is) { hocus.aan(); k.zeg("HOCUS POCUS", "MAGNETS ARE ON"); g.cue("letters"); } });
  let gered: Machine["balls"][number] | null = null;
  k.bijBal(() => { gered = null; });

  const spoor = (id: string) => g.tracks.findIndex((t) => t.spec.id === id);
  Object.assign(wissel, { tik: (dt: number) => {
    // Bovenin staat een klepje: dicht tijdens multiball en de dwangbuis, zodat elke bal bij de bumpers komt
    if ((multi.loopt || jas.loopt) && g.isDown("klep")) g.raise("klep");
    for (const b of g.balls) {
      if (b.held || b.onPlunger) continue;
      // Links rond en nog hard genoeg: over de achterste baan naar de rechter flipper
      if (b.ramp < 0 && b.x > 292 && b.x < 336 && b.y < 74 && b.vx > 230 && g.isDown("klep")) Object.assign(b, { ramp: spoor("achter"), s: 0, u: 0, w: 0, v: Math.max(520, b.vx), made: false });
      // De ring geeft de bal door aan de baan naar links
      if (wissel.n && b.ramp === spoor("helling-r") && Math.hypot(b.x - RING[0], b.y - RING[1]) < 16) {
        const nr = spoor("helling-m"), t = g.tracks[nr];
        let s = 0, best = 1e9;
        for (let i = t.n >> 1; i <= t.n; i++) { const d = Math.hypot(t.x[i] - b.x, t.y[i] - b.y); if (d < best) { best = d; s = i * t.ds; } }
        Object.assign(b, { ramp: nr, s, u: 0, w: 0, v: Math.min(b.v, 160), made: true });
        wissel.n = 0;
      }
      if (b.ramp >= 0) continue;
      const kant = b.x < 284 ? 1 : -1, x = kant > 0 ? b.x : 568 - b.x;
      if (hocus.is && !gered && x < 60 && b.y > 736 && b.y < 772 && b.vy > 0) { gered = b; hocus.uit(); k.zeg("HOCUS POCUS", "BALL SAVED", true); g.cue("saved"); }
      if (gered !== b) continue;
      if (x > 74 || b.y > 776) { gered = null; b.vx = 0; b.vy = 40; } else { const dy = 752 - b.y; b.vx = kant * 170; b.vy = Math.max(-240, Math.min(240, dy * 14)) - 900 * dt; }
    }
  } });

  // De kist: drie keer raken en hij draait, dan zit er een gat in
  const kist = k.telling("spel"), waard = k.telling("bal", 2);
  const illusies: Modus[] = [
    k.modus({ naam: "TIGER SAW", sec: 30, schoten: "vastebal", punten: 15 * M, lamp: "kaart-1" }),
    k.modus({ naam: "SAFE ESCAPE", sec: 30, schoten: ["rond-l", "rond-r"], punten: 20 * M, nodig: 3, lamp: "kaart-2" }),
    k.modus({ naam: "LEVITATION", sec: 30, schoten: "helling-m", punten: 11 * M, erbij: M, lamp: "kaart-3" }),
    k.modus({ naam: "METAMORPHOSIS", sec: 30, schoten: "helling-r", punten: 12 * M, erbij: 4 * M, lamp: "kaart-4" }),
    k.modus({ naam: "TRUNK ESCAPE", sec: 30, schoten: "kist", punten: 17 * M, nodig: 4, lamp: "kaart-5" }),
    k.modus({ naam: "STRAIT JACKET", sec: 30, schoten: BUMPERS, punten: 6 * M, nodig: 10, lamp: "kaart-6" }),
    k.modus({ naam: "SPIRIT CARDS", sec: 30, schoten: "rond-r", punten: 500_000, erbij: 300_000, lamp: "kaart-7" }),
    k.modus({ naam: "HAT MAGIC", sec: 30, schoten: "kistgat", punten: 15 * M, lamp: "kaart-8" }),
  ];
  const [, kluis, , , ontsnap, jas, spook, hoed] = illusies;
  k.lamp(["kluis-l", "kluis-r"], () => (kluis.loopt ? 2 : 0));
  k.bij("spinner", () => { if (spook.loopt) k.punt(500_000 + 300_000 * Math.max(0, spook.n - 1)); });
  k.lamp(["pijl-links", "pijl-rechts"], () => (jas.loopt ? 2 : 0));
  const klaar = k.licht({ bij: "kistgat", doe: () => {
    const nog = illusies.filter((x) => !x.gespeeld), x = k.kies(nog.length ? nog : illusies);
    x.start();
    k.bonus(8);
    k.houd = 1.2;
    if (nog.length === 1) ster(3);
  } });
  // De kist draait even voor het gat vrij is, anders rolt de bal er meteen in
  let draait = -9;
  k.alleenAls("kistgat", () => g.time - draait > 0.9 && (derde.is || klaar.is || multi.brandt || (hoed.loopt && !multi.loopt)));
  k.bij("kist", () => {
    if (multi.loopt) {
      if (multi.brandt) return;
      const nodig = Math.min(5, multi.n + 2);
      if (++geraakt.n < nodig) return k.zeg("JACKPOT", nog(nodig - geraakt.n));
      draait = g.time;
      multi.licht();
      g.cue("letters");
      return k.zeg("JACKPOT IS LIT", "SHOOT THE TRUNK", true);
    }
    if (finale.loopt || nacht.loopt || ontsnap.loopt || derde.is || klaar.is) return;
    if (illusies.some((x) => x.loopt)) return k.prijs("TRUNK", waard.n++ * M);
    if (tijger.loopt) return;
    if (++kist.n < 3) return k.zeg("TRUNK", nog(3 - kist.n));
    kist.n = 0;
    draait = g.time;
    klaar.aan();
    g.cue("letters");
    k.zeg("TRUNK IS OPEN", "START ILLUSION", true);
  });
  k.lamp("pijl-kistgat", () => (applaus.is ? 3 : nacht.loopt || finale.loopt || ontsnap.loopt || (multi.loopt && !multi.brandt) ? 2 : 1));

  // Vier keer de kleine doelen, de helling op, en dan het luik in de vloer
  const luikjes = k.telling("spel");
  k.lamp("pijl-helling-m", () => (valluik.is || spreuk("helling-m") ? 2 : 0));
  k.lamp("pijl-helling-r", () => (spreuk("helling-r") ? 2 : 0));
  k.bij(LUIKJES, () => { if (!vrij() || valluik.is || luik.is) return; if (++luikjes.n < 4) return k.zeg("TRAPDOOR", nog(4 - luikjes.n)); luikjes.n = 0; valluik.aan(); k.zeg("TRAPDOOR", "SHOOT CENTER RAMP", true); g.cue("letters"); });
  const valluik = k.licht({ lamp: "luik-op", bij: "helling-m", doe: () => { luik.aan(20); g.cue("bank"); k.zeg("TRAPDOOR IS OPEN", undefined, true); } });
  const luik = k.licht({ bij: "luik", doe: () => {
    k.prijs("TRAPDOOR", 15 * M, "gift", true);
    k.houd = 2.4;
    const wat = k.kies(["punten", "punten", "magic", "klok", "bal", "bonus", ...(vrij() ? ["nacht"] : [])]);
    k.na(1.2, () => {
      if (wat === "magic" && magic.o.als?.()) { magic.zet(4); magic.volgende(); }
      else if (wat === "klok") later(3);
      else if (wat === "nacht") later(12);
      else if (wat === "bal") { extra.aan(); k.zeg("EXTRA BALL IS LIT", undefined, true); }
      else if (wat === "bonus") { boven.zet(1); boven.volgende(); }
      else k.prijs("MILLIONS", (15 + 5 * Math.floor(g.rng() * 6)) * M, "gift", true);
    });
  } });
  k.alleenAls("luik", () => luik.is);
  k.bijBal(() => { if (!g.locked.slot && !slot.is && derde.is) derde.uit(); });

  k.wil(() => {
    if (finaleKlaar.is) return ["rond-l"];
    if (multi.loopt) return multi.brandt ? ["kistgat"] : ["kist"];
    if (applaus.is || nacht.loopt) return ["kist"];
    if (tijger.loopt) return ["vastebal"];
    if (luik.is) return ["luik"];
    if (derde.is || klaar.is) return ["kistgat"];
    if (slot.is) return ["slot"];
    if (terug.is) return ["rechts", "kist"];
    if (vanish.is) return ["weg", "helling-m"];
    if (theatre.n > 2 && !multi.loopt) return ["links", "helling-r"];
    if (valluik.is) return ["helling-m"];
    if (zaag.n) return ["vastebal", "helling-r"];
    return ["kist", "helling-m"];
  });
  return { boven, sterren, finale, finaleKlaar, applaus, theatre, uur, extra, nacht, tijger, zaag, vanish, terug, jackpot, multi, geraakt, slot, derde, magic, kist, illusies, klaar, luikjes, valluik, luik, ring, ringen, hocus };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "theatre",
  indeling: indeling(stukken, lampen, mik), mik,
  punten: { bumper: 100_000, sling: 50_000, doel: 500_000, baan: 500_000, helling: 1_000_000, gat: 500_000, spinner: 100_000, onder: 100_000 },
  namen: {
    links: ["LINKS ROND", "LEFT ORBIT"], rechts: ["RECHTS ROND", "RIGHT ORBIT"], weg: ["LINKS ROND", "LEFT ORBIT"], vastebal: ["VASTE BAL", "CAPTIVE BALL"], "rond-l": ["LUS LINKS", "LEFT LOOP"], "rond-r": ["LUS RECHTS", "RIGHT LOOP"],
    slot: ["DE LUS", "THE LOOP"], kist: ["DE KIST", "THE TRUNK"], kistgat: ["KIST IS OPEN", "OPEN TRUNK"], "helling-m": ["MIDDEN", "CENTER RAMP"], "helling-r": ["RECHTS OP", "RIGHT RAMP"], luik: ["HET LUIK", "TRAPDOOR"],
    "luikje-l": ["KLEIN DOEL", "SMALL TARGET"], "luikje-r": ["KLEIN DOEL", "SMALL TARGET"], "hocus-1": ["HOCUS POCUS", "HOCUS POCUS"], "hocus-2": ["HOCUS POCUS", "HOCUS POCUS"],
  },
  spel, uitleg,
  vrij: { kistgat: (s) => s.klaar.aan(), slot: (s) => s.slot.aan(), weg: (s) => s.vanish.aan(), luik: (s) => s.luik.aan() },
});
