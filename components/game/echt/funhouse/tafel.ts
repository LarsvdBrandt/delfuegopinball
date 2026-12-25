// FunHouse (Williams, 1990): zet de klok op middernacht, dan valt het hoofd in slaap en gaat zijn mond open. Met een gekke trap en een lachspiegel.
import { seg } from "../../build";
import type { Lamp, Point } from "../../types";
import type { Kit } from "../kit";
import { bak, boog, bumpers, doel, doelen, gat, helling, indeling, lamp, type Mik, muur, pijl, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import gemeten from "./mik.json";
import onder from "./mik-onder.json";
import { uitleg } from "./uitleg";

const GEEL = "#ffd23e", ROOD = "#ff4f45", BLAUW = "#4fb9ff", WIT = "#fff6e4", ORANJE = "#ff9b3d";
const M = 1_000_000;
export const BUMPERS = ["b1", "b2", "b3"], HOND = ["hond-1", "hond-2", "hond-3"], STAP = ["stap-s", "stap-t", "stap-e", "stap-p"];
/** De zes prijzen van de lachspiegel. */
export const PRIJZEN = ["EXTRA BALL IS LIT", "MILLION IS LIT", "BUMPERS AT MAX", "SUPERDOG", "STEPS ARE OPEN", "QUICK MULTIBALL"];
const PLANK = [75_000, 100_000, 150_000, 200_000, 250_000, 250_000];

/** mik.mjs onthoudt vooral de flipper linksboven, want die is er het snelst. De schoten met de gewone flippers staan apart. */
const mik = { ...gemeten, ...onder, ...Object.fromEntries((["mond", "kaak", "luik"] as const).map((id) => [id, gemeten[id].filter(([flipper]) => flipper === 2)])) } as unknown as Mik;

// ---------- Indeling ----------
// Opgemeten op het echte speelveld: de helling gaat achter het hoofd langs en komt schuin over het veld terug.

/** Het pratende hoofd staat rechts bovenin. Zijn mond wijst naar de flipper linksboven. */
export const MOND: Point = [372, 356];
const TRAPLOOP: Point = [44, 640], RAMP = 188;

const stukken: Stuk[] = [
  bak(),
  // Achter het hoofd: wie net hard genoeg afschiet valt in het gat
  gat("schuilhoek", 262, 60, { r: 17, max: 520, naar: [112, 262], uit: [0, 40] }),
  // Helemaal links de baan van de tweede plunjer. Het poortje bovenin laat hem er wel uit, maar niets erin.
  { walls: [seg(31, 188, 76, 246, "gate", { id: "poortje", pass: [0.79, -0.61] })] },
  muur([76, 246], [76, 400], [88, 484], [94, 590], [108, 640]), doel("stap-s", 113, 668, { hoek: -1.1, breed: 26 }), muur([100, 690], [66, 706]),
  { flippers: [{ x: 98, y: 497, side: 1, length: 70, button: 0, rest: 1.25, up: 0.15 }] },
  // Linker buitenbaan, helling, het gat van de spiegel en de verborgen gang
  muur([142, 470], [142, 323], [328, 285], [328, 362]),
  { sensors: [{ id: "rond-l", ax: 80, ay: 372, bx: 142, by: 372, dir: [0, -1] }], schoten: { "rond-l": { x: 122, y: 455, z: 8, hoek: -0.25 } } },
  doel("stap-t", 152, 470, { breed: 18 }), doel("stap-e", 224, 448, { breed: 18 }),
  helling("helling", RAMP, 456, { lang: 140, top: 64, half: 26, draad: 0.62, outMax: 330,
    via: [[189, 250, 66], [204, 172, 67], [262, 116, 68], [350, 98, 68], [448, 116, 68], [508, 178, 67], [523, 268, 66], [512, 366, 65], [482, 424, 64]], naar: [[430, 466, 64], [367, 514, 63], [284, 577, 62], [200, 641, 60], [146, 682, 59], [106, 718, 57], [88, 750, 53], [84, 780, 47]] }),
  // Staat de trap open, dan gaat de bal hier naar de tweede plunjer. Ook de linker buitenbaan is dan veilig.
  ...(["trap", "vangnet"] as const).map((id, i): Stuk => ({ holes: [{ id, x: [RAMP, 41][i], y: [458, 852][i], r: [17, 14][i], max: 2400, eject: [0, -1300], spread: 0, out: TRAPLOOP, kicker: true }], ...(i ? {} : { schoten: { trap: { x: RAMP, y: 438, z: 14, r: 54, hoek: 0 } } }) })),
  gat("spiegel", 254, 388, { uit: [0, 300], r: 16 }), gat("gang", 300, 318, { uit: [0, 300], r: 17 }),
  muur([234, 446], [234, 304]), muur([274, 420], [274, 296]),
  // Het hoofd: een holte met de kaak als doel. Slaapt hij, dan staat de mond open en valt de bal erin.
  { holes: [{ id: "mond", x: MOND[0], y: MOND[1], r: 17, max: 2400, eject: [-240, 180], spread: 0.08 }], schoten: { mond: { x: MOND[0], y: MOND[1], z: 6, r: 48, hoek: 0.92 }, kaak: { x: 384, y: 332, z: 12, r: 46, hoek: 0.92 } } },
  muur([328, 362], [350, 324]), { walls: [seg(354, 323, 404, 353, "target", { id: "kaak" })] }, muur([350, 324], [356, 314], [412, 346], [412, 354], [360, 424]),
  muur([328, 285], [342, 222], [398, 190], [452, 214], [470, 262], [456, 316], [412, 346]),
  // Het valluik, rechts naast het hoofd, op de lus van de flipper linksboven
  { holes: [{ id: "luik", x: 440, y: 376, r: 19, max: 2400, eject: [-60, 260], spread: 0.08 }], sensors: [{ id: "luikbaan", ax: 456, ay: 330, bx: 486, by: 424, dir: [0.95, -0.3] }], schoten: { luik: { x: 428, y: 382, z: 6, r: 48, hoek: 1.05 } } },
  muur([386, 464], [414, 442]), muur([486, 440], [518, 404], [538, 356], [546, 306]),
  // De bumpers: rood, wit en blauw. Rechts rond loopt er tussendoor.
  bumpers([367, 497, 24], [480, 512, 24], [450, 598, 24]),
  { sensors: [{ id: "rond-r", ax: 391, ay: 497, bx: 456, by: 512, dir: [0.25, -0.97] }], schoten: { "rond-r": { x: 402, y: 580, z: 8, hoek: 0.3 } } },
  // De drie doelen van Superdog, met de P eronder
  doelen(HOND, [318, 546], [331, 606]), muur([315, 541], [348, 514]), doel("stap-p", 351, 618, { breed: 26 }), muur([365, 612], [378, 522]),
  // Onder de bumpers: het mangat, met het sterrenblok eronder
  gat("mangat", 474, 654, { r: 15, uit: [160, 120] }), muur([438, 700], [456, 674], [494, 674], [486, 734], [448, 744], [438, 700]),
];

export const KLOK: Point = [280, 766];
const lampen: Lamp[] = [
  lamp("pijl-rond-l", 114, 446, { shape: "pijl", size: 13, angle: -0.12, color: GEEL }), pijl(stukken, "helling", { color: GEEL, terug: 58 }), pijl(stukken, "spiegel", { color: GEEL, terug: 46 }), pijl(stukken, "gang", { color: ROOD, terug: 82 }), lamp("extra", 302, 366, { shape: "ster", size: 12, color: GEEL }),
  lamp("pijl-mond", 272, 478, { shape: "pijl", size: 13, angle: 0.92, color: ORANJE }), lamp("pijl-luik", 256, 508, { shape: "pijl", size: 13, angle: 1.05, color: WIT }), lamp("pijl-rond-r", 382, 652, { shape: "pijl", size: 13, angle: 0.3, color: GEEL }),
  // De klok: pijlen voor de uren, cijfers voor de minuten
  ...Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) / 12) * Math.PI * 2; return lamp(`uur-${i + 1}`, KLOK[0] + 53 * Math.sin(a), KLOK[1] - 53 * Math.cos(a), { shape: "pijl", size: 11.5, angle: a, color: i === 11 ? ROOD : GEEL }); }),
  ...boog("min", Array.from({ length: 12 }, (_, i) => (i + 1) * 5), KLOK, 85, -60, 300, { size: 10.5, fontSize: 10.5, color: GEEL }),
  lamp("midden", KLOK[0], KLOK[1], { size: 17, color: ROOD }),
  // De trap: vier treden omhoog
  ...[0, 1, 2, 3].map((i) => lamp(`trede-${i + 1}`, 47, 420 - i * 42, { size: 12, color: ORANJE })), lamp("pijl-trap", 41, 806, { shape: "pijl", size: 12, color: GEEL }),
  // De lachspiegel: zes prijzen onder elkaar
  ...PRIJZEN.map((_, i) => lamp(`prijs-${i + 1}`, 254, 132 + i * 27, { size: 11.5, color: WIT })),
  ...([["s", 148, 716], ["t", 154, 502], ["e", 224, 482], ["p", 347, 654]] as const).map(([l, x, y]) => lamp(`lamp-${l}`, x, y, { size: 11, label: l.toUpperCase(), color: BLAUW })),
  ...HOND.map((_, i) => lamp(`lamp-hond-${i + 1}`, 287 + i * 6, 573 + i * 23, { size: 9.5, color: ROOD })),
  ...boog("plank", ["75", "100", "150", "200", "250", "+"], [284, 1052], 122, 231, 309, { size: 12, color: ORANJE }).map((l, i) => ({ ...l, fontSize: i > 4 ? 17 : 10.5 })),
  lamp("in-l", 83, 800, { size: 10, color: GEEL }), lamp("in-r", 485, 800, { size: 10, color: GEEL }), lamp("opnieuw", 284, 986, { size: 14, color: ROOD }),
];

// ---------- Spelregels ----------

export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = 50_000;
  k.maxBonus = 600;
  const drieBal = () => multi.loopt || opnieuw.loopt;

  // De klok: van 8 uur naar half twaalf. Tijdens frenzy en quick multiball niet verder dan 11:25.
  const klok = k.telling("spel", 480), tijd = () => `${Math.floor(klok.n / 60) || 12}:${String(klok.n % 60).padStart(2, "0")}`;
  function vooruit(minuten: number) {
    if (klok.n >= 690 || drieBal()) return;
    const grens = razernij.loopt || quick.loopt ? 685 : 690;
    if (klok.n >= grens) return;
    klok.n = Math.min(grens, klok.n + minuten);
    k.zeg("CLOCK", tijd());
    if (klok.n < 690) return;
    slot.aan();
    k.zeg("11:30", "LOCK IS LIT", true);
    g.cue("letters");
  }
  k.lamp(Array.from({ length: 12 }, (_, i) => `uur-${i + 1}`), (i) => (drieBal() ? 2 : (Math.floor(klok.n / 60) % 12 || 12) === i + 1 ? (klok.n >= 690 ? 2 : 1) : 0));
  k.lamp(Array.from({ length: 12 }, (_, i) => `min-${i + 1}`), (i) => (i + 1) % 12 === Math.floor((klok.n % 60) / 5));

  // Twee ballen op slot in de verborgen gang, dan valt het hoofd in slaap
  const slot = k.licht({ bij: "gang", blijft: true, doe: () => {
    const n = (g.locked.gang ?? 0) + 1;
    k.houd = -1;
    g.serve(1);
    g.cue("lock");
    klok.n = n > 1 ? 720 : 705;
    if (n < 2) return k.zeg("BALL 1 LOCKED", "11:45", true);
    slot.uit();
    slaap.aan();
    k.zeg("MIDNIGHT", "SHOOT THE MOUTH", true);
  } });
  const slaap = k.licht({ bij: "mond", doe: () => { k.houd = 1.4; k.prijs("MIDNIGHT MILLION", M, "win", true); multi.start("gang"); } });
  const miljoen = k.licht({ bij: "mond", doe: () => k.prijs("MILLION", M, "win", true) });
  k.alleenAls("mond", () => slaap.is || miljoen.is || quick.loopt);

  // Drie ballen: het valluik geeft miljoenen, de linker helling zet het weer open
  const schat = k.telling("bal"), luiken = { jackpot: "luik", eerst: true, get punten() { return Math.min(10, 2 + schat.n) * M; }, raak: () => { schat.n++; } } as const;
  const multi = k.multiball({ ...luiken, get punten() { return luiken.punten; }, ballen: 3, begin: () => { schat.n = 0; multi.licht(); }, einde: () => { klok.n = 300; if (!schat.n) { herstart.aan(12); k.zeg("ONE MORE CHANCE", "SHOOT THE HALLWAY", true); } } });
  const opnieuw = k.multiball({ ...luiken, get punten() { return luiken.punten; }, ballen: 2, begin: () => opnieuw.licht() });
  const herstart = k.licht({ bij: "gang", per: "bal", doe: () => opnieuw.start() });
  k.alleenAls("luik", () => (multi.brandt || opnieuw.brandt) && g.balls.some((b) => b.vx > 0 && Math.hypot(b.x - 440, b.y - 376) < 40));
  k.lamp("midden", () => (drieBal() ? 2 : slaap.is ? 3 : 0));
  k.bij("luikbaan", () => { vooruit(10); if (kombi.n === 2) k.prijs("3 WAY COMBO", 500_000, "win", true); kombi.n = 0; });

  // De linker helling: steeds meer punten en minuten
  const hoogte = k.telling("bal"), kombi = k.telling("bal");
  k.bij("helling", () => {
    kombi.n = 1;
    if (drieBal()) { multi.licht(); opnieuw.licht(); return k.prijs("TRAPDOOR IS OPEN", 250_000, "letters"); }
    k.punt(75_000 + 25_000 * hoogte.n);
    vooruit(15 + 5 * hoogte.n);
    hoogte.n = Math.min(3, hoogte.n + 1);
  });

  // Het hoofd: een tik op de kaak zet de spiegel aan. Elke tik is bonus, het hele spel lang.
  const tikken = k.telling("spel");
  k.bijBal(() => k.bonus(tikken.n));
  k.bij("kaak", () => { tikken.n++; k.bonus(); if (!drieBal() && !dicht.n) { spiegel.aan(); k.zeg("MIRROR IS LIT", "SHOOT THE SCOOP"); } });
  k.bij("mond", () => { tikken.n++; k.bonus(); });

  // De lachspiegel: zes prijzen, de bumpers draaien het lampje rond
  const gehad = PRIJZEN.map(() => false), wijzer = k.telling("spel"), dicht = k.telling("bal"), alles = () => gehad.every(Boolean);
  k.bijSpel(() => { gehad.fill(false); });
  const verder = () => { for (let i = 1; i <= 6; i++) { const j = (wijzer.n + i) % 6; if (!gehad[j]) { wijzer.n = j; return; } } };
  k.lamp(PRIJZEN.map((_, i) => `prijs-${i + 1}`), (i) => (alles() ? 3 : gehad[i] ? 1 : wijzer.n === i ? 2 : 0));
  const PAK: (() => void)[] = [() => extra.aan(), () => miljoen.aan(), () => { fel.fill(2); }, () => hond.start(), () => trap.aan(), () => quick.start()];
  const spiegel = k.licht({ bij: "spiegel", doe: () => {
    if (drieBal()) return spiegel.aan();
    k.houd = 1.2;
    if (alles()) { gehad.fill(false); dicht.n = 1; return begin(true); }
    const i = wijzer.n;
    gehad[i] = true;
    verder();
    k.zeg(PRIJZEN[i], undefined, true);
    g.cue("gift");
    PAK[i]();
    if (alles()) { spiegel.aan(); k.na(1.5, () => k.zeg("SUPER FRENZY IS LIT", "SHOOT THE SCOOP", true)); }
  } });
  k.bij("spiegel", () => vooruit(15));
  const quick = k.multiball({ naam: "QUICK MULTIBALL", ballen: 2, jackpot: "mond", punten: M });
  /** Hoogstens vier extra ballen per spel. */
  const ballen = k.telling("spel"), extra = k.licht({ lamp: "extra", bij: "gang", doe: () => { if (++ballen.n > 4) k.prijs("SPECIAL", M, "win", true); else k.extraBal(); } });
  k.bij("gang", () => vooruit(10));

  // Frenzy: twintig tellen lang legt alles wat je raakt geld in de bonus
  const razernij = k.modus({ naam: "FRENZY", sec: 20, schoten: [], punten: 0 });
  let dubbel = false;
  function begin(groot: boolean) {
    const over = razernij.over;
    dubbel = groot || (dubbel && over > 0);
    k.bonus(groot ? 30 : 3);
    razernij.start(20 + over);
    k.zeg(dubbel ? "SUPER FRENZY" : "FRENZY", "HIT EVERYTHING", true, "flits");
  }
  k.bij([...BUMPERS, ...HOND, ...STAP, "kaak", "mond", "rond-l", "rond-r", "helling", "spiegel", "gang", "luikbaan", "luik", "mangat", "in-l", "in-r"], () => { if (razernij.loopt) k.bonus(dubbel ? 2 : 1); });

  // Superdog: de drie doelen in het midden
  const hond = k.modus({ naam: "SUPERDOG", sec: 20, schoten: HOND, punten: 200_000, erbij: 25_000 });
  const los = () => { const over = hond.over; hond.start(20 + over); };
  k.bij(HOND, () => vooruit(5));
  k.lamp(HOND.map((id) => `lamp-${id}`), () => (hond.loopt ? 2 : 0));

  // De gekke trap: hoe harder je schiet, hoe hoger de trede. STEP afmaken zet er een prijs bij.
  const tree = [true, false, false, true], stap = k.telling("spel"), stand = k.telling("bal", -1), net = k.telling("bal");
  k.bijSpel(() => { tree.splice(0, 4, true, false, false, true); });
  const letters = k.rij({ lampen: STAP.map((id) => `lamp-${id.at(-1)}`), bij: STAP, klaar: () => {
    stap.n++;
    if (!tree[2]) tree[2] = true; else if (stap.n < 90) { tree[1] = true; stap.n = 90; }
    k.prijs("STEP", 100_000, "letters", true);
  } });
  k.bij(STAP, () => vooruit(5));
  /** De plunjer loopt op en neer over de vier treden. */
  const wijst = () => { const t = Math.floor(stand.n / 0.28) % 6; return t < 4 ? t : 6 - t; };
  k.lamp([0, 1, 2, 3].map((i) => `trede-${i + 1}`), (i) => (stand.n >= 0 ? (wijst() === i ? 1 : 0) : tree[i] ? (trap.is ? 2 : 1) : 0));
  const trap = k.licht({ bij: ["trap", "vangnet"], doe: () => { k.houd = 5; stand.n = 0; net.n = 1; k.zeg("CRAZY STEPS", "HIT THE LEFT FLIPPER", true); g.cue("mode"); } });
  k.alleenAls("trap", () => trap.is && !drieBal());
  k.alleenAls("vangnet", () => trap.is && !drieBal());
  const DOE: (() => void)[] = [() => begin(false), () => { extra.aan(); k.zeg("EXTRA BALL IS LIT", "SHOOT THE HALLWAY", true); g.cue("letters"); }, () => k.prijs("HIGH STEP", 500_000, "win", true), los];
  function schiet() {
    if (stand.n < 0) return;
    const i = wijst();
    stand.n = -1;
    for (const b of g.balls) if (b.held > 0.05 && Math.min(Math.hypot(b.x - RAMP, b.y - 458), Math.hypot(b.x - 41, b.y - 852), Math.hypot(b.x - TRAPLOOP[0], b.y - TRAPLOOP[1])) < 6) b.held = 0.05;
    if (tree[i]) { if (i < 3) tree[i] = false; k.na(0.5, DOE[i]); } else k.na(0.5, () => k.prijs("STEP", 100_000));
  }
  Object.assign(stand, { tik: (dt: number) => { if (stand.n >= 0) { stand.n += dt; if (stand.n > 4.6) schiet(); } } });
  k.bijFlip((knop) => { if (!knop && stand.n > 0.3) schiet(); });
  k.bij("mangat", () => { vooruit(30); if (!trap.is) { trap.aan(); k.zeg("STEPS ARE OPEN", "SHOOT LEFT RAMP", true); g.cue("letters"); } });

  // Buitenom: de ene binnenbaan zet de andere buitenbaan aan
  const plank = k.telling("spel"), rond = k.telling("spel"), wil = { "rond-l": k.telling("bal"), "rond-r": k.telling("bal") };
  k.bij(["rond-l", "rond-r"], (id) => {
    if (id === "rond-l" && net.n) { net.n = 0; return; }
    if (id === "rond-r") kombi.n = kombi.n === 1 ? 2 : 0;
    const w = wil[id as "rond-l"];
    if (w.n) {
      k.prijs("GANGWAY", PLANK[plank.n]);
      if (plank.n === 5) { rond.n = 1; extra.aan(); k.na(1.3, () => k.zeg("EXTRA BALL IS LIT", "SHOOT THE HALLWAY", true)); }
      plank.n = (plank.n + 1) % 6;
    }
    w.n = 1;
  });
  k.bijBal(() => { if (rond.n) plank.n = 0; });
  k.bij("in-l", () => { wil["rond-r"].n = 1; });
  k.bij("in-r", () => { wil["rond-l"].n = 1; if (!drieBal() && !dicht.n) spiegel.aan(5); const i = fel.indexOf(0); if (i >= 0) fel[i] = 1; else fel[Math.max(0, fel.indexOf(1))] = 2; });
  k.lamp("pijl-rond-l", () => (wil["rond-l"].n ? 2 : 0));
  k.lamp("pijl-rond-r", () => (wil["rond-r"].n ? 2 : 0));
  k.lamp(PLANK.map((_, i) => `plank-${i + 1}`), (i) => (i < plank.n ? 1 : i === plank.n ? 2 : 0));

  // Bumpers: brandt hij, dan 5 minuten. Knippert hij, dan 10.
  const fel = [1, 0, 0];
  k.bijBal(() => { fel.splice(0, 3, 1, 0, 0); });
  k.lamp(BUMPERS.map((b) => `bumper-${b}`), (i) => fel[i]);
  k.bij(BUMPERS, (id) => { const f = fel[BUMPERS.indexOf(id)]; k.punt(1_000 * f); if (f) vooruit(5 * f); if (!alles()) verder(); });

  // Net hard genoeg afschieten
  const knap = k.telling("spel");
  k.bij("schuilhoek", () => { if (k.begin) { k.prijs("SKILL SHOT", Math.min(4, ++knap.n) * 250_000, "skill", true, "flits"); } else k.prijs("HIDEOUT", 75_000); });

  k.regel(() => `CLOCK ${tijd()}`);
  k.wil(() => {
    if (multi.loopt || opnieuw.loopt) return multi.brandt || opnieuw.brandt ? ["luik", "rond-r", "helling"] : ["helling"];
    if (herstart.is) return ["gang"];
    if (slaap.is || miljoen.is || quick.loopt) return ["mond", "rond-r", "helling"];
    if (slot.is || extra.is) return ["gang"];
    if (hond.loopt) return HOND;
    if (trap.is) return ["trap"];
    if (spiegel.is) return ["spiegel"];
    return k.kies([["kaak", "helling"], ["helling", "rond-r"], ["gang", "stap-t"], ["stap-e", "stap-p", "rond-r"]]);
  });
  return { klok, slot, slaap, miljoen, multi, schat, hoogte, spiegel, gehad, wijzer, quick, extra, hond, tree, stand, letters, trap, wil, plank, fel, knap, tikken, begin, net };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "funhouse",
  indeling: { ...indeling(stukken, lampen, mik), plunger: { x: 566, y: 1024, left: 548, min: 1380, max: 1660 } }, mik,
  punten: { bumper: 1_000, sling: 1_000, doel: 10_000, baan: 10_000, helling: 10_000, gat: 10_000, spinner: 1_000, onder: 5_000 },
  namen: {
    "rond-l": ["LINKS ROND", "LEFT ORBIT"], "rond-r": ["RECHTS ROND", "RIGHT ORBIT"], helling: ["DE HELLING", "THE RAMP"], trap: ["DE HELLING", "THE RAMP"], spiegel: ["DE SPIEGEL", "THE MIRROR"], gang: ["DE GANG", "THE HALLWAY"],
    kaak: ["DE KAAK", "THE JAW"], mond: ["DE MOND", "THE MOUTH"], luik: ["HET VALLUIK", "THE TRAPDOOR"],
    ...Object.fromEntries(HOND.map((id) => [id, ["DE HOND", "THE DOG"] as const])), ...Object.fromEntries(STAP.map((id) => [id, ["EEN LETTER", "A LETTER"] as const])),
  },
  spel, uitleg,
  vrij: { trap: (s) => s.trap.aan(), mond: (s) => s.slaap.aan(), luik: (s) => { s.multi.loopt = true; s.multi.licht(); } },
});
