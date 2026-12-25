// Ghostbusters (Stern, 2016, Pro): lok Slimer, speel de scènes, vang spoken en haal de superjackpot op de linker helling.
// De regels komen uit de gids van de maker en de rulesheet, zie bron in lijst.ts.
import type { Kit, Modus, Multi, Tekst } from "../kit";
import { maakKast } from "../tafel";
import { BROER, GROOT, mik, MUNT, PKE, plan, SPOOK } from "./indeling";
import { uitleg } from "./uitleg";

const M = 1_000_000, LINKS = ["links", "trap-l"], RECHTS = ["lus", "trap-r"], VIER = [...LINKS, ...RECHTS], VIJF = ["bib", ...VIER];
/** Een stap in een scène: zo vaak een van deze schoten raken. Bij `elk` telt elk schot maar een keer. */
type Deel = { op: string[]; n: number; elk?: boolean };
const SCENES: { naam: string; bij: string; delen: Deel[] }[] = [
  { naam: "THE LIBRARIAN", bij: "bib", delen: [{ op: VIJF, n: 3, elk: true }] },
  { naam: "BACK OFF, MAN", bij: "bib", delen: [{ op: ["trap-r", "schep"], n: 1 }, { op: ["lus", "trap-l"], n: 1 }, { op: LINKS, n: 1 }, { op: ["bib"], n: 1 }] },
  { naam: "WE GOT ONE", bij: "trap-l", delen: [{ op: LINKS, n: 1 }, { op: RECHTS, n: 1 }, { op: LINKS, n: 1 }] },
  { naam: "HE SLIMED ME", bij: "trap-l", delen: [{ op: ["trap-l"], n: 3 }, { op: ["links", "lus"], n: 1 }, { op: ["slimer"], n: 1 }] },
  { naam: "THE BALLROOM", bij: "trap-l", delen: [{ op: VIJF, n: 5, elk: true }, { op: ["slimer"], n: 3 }, { op: ["links", "trap-r"], n: 2, elk: true }, { op: ["trap-l"], n: 1 }] },
  { naam: "WHO BROUGHT DOG", bij: "lus", delen: [{ op: ["links", "trap-l", "lus"], n: 3, elk: true }] },
  { naam: "SPOOK CENTRAL", bij: "lus", delen: [{ op: ["trap-l"], n: 1 }, { op: VIER, n: 4, elk: true }] },
  { naam: "GOZER", bij: "lus", delen: [{ op: RECHTS, n: 1 }, { op: ["trap-l"], n: 1 }, { op: ["gozer"], n: 1 }, { op: ["links", "trap-l", "lus"], n: 3, elk: true }, { op: ["gozer"], n: 1 }] },
  { naam: "STAY PUFT", bij: "lus", delen: [{ op: VIER, n: 5 }, { op: ["trap-r", "trap-l", "links"], n: 3, elk: true }, { op: ["lus"], n: 1 }] },
];
const LADDER = [[0, 1], [2, 3, 4], [5, 6, 7, 8]], BIJ = ["bib", "trap-l", "lus"], TAS = ["PROTON PACK", "GHOST TRAP", "PKE METER", "ECTO GOGGLES", "JUMP SUIT"];

export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = 25_000; k.maxBonus = 60;
  const druk = () => !!k.multi?.loopt;

  // ---------- Superjackpot op de linker helling: begint op 5 miljoen en gaat tot 30 miljoen ----------
  const waarde = k.telling("bal", 5 * M), stapel = k.telling("bal"), erbij = (n: number) => { waarde.n = Math.min(30 * M, waarde.n + n); };
  const sup = k.licht({ lamp: "super", bij: "trap-l", per: "bal", doe: () => { const keer = Math.min(3, stapel.n); stapel.n = Math.max(0, stapel.n - 3); k.prijs(keer > 1 ? `SUPER JACKPOT ${keer}X` : "SUPER JACKPOT", waarde.n * keer, "super", true, "flits"); if (stapel.n) sup.aan(40); } });
  const superAan = (n = 1) => { if (!sup.is) stapel.n = 0; stapel.n += n; sup.aan(40); g.cue("letters"); k.zeg("SUPER JACKPOT IS LIT", "SHOOT THE LEFT RAMP", true); };
  k.bij("draai", () => erbij(39_000));
  k.bij(["bib", "schep"], () => erbij(250_000));

  // ---------- Opslag: drie keer de linker helling, dan drie ballen ----------
  const open = k.telling(), vast = k.telling(), slot = (n: number) => { open.n = Math.min(3 - vast.n, open.n + n); };
  const nog = new Set<string>(), vul = () => SPOOK.forEach((s) => nog.add(s));
  const opslag: Multi = k.multiball({
    naam: "STORAGE FACILITY", ballen: 3, redding: 12, jackpot: () => [...nog], get punten() { return 750_000 + 25_000 * vangst.n; },
    begin: () => { open.n = vast.n = 0; vul(); }, einde: () => { prijs[3] = true; },
    raak: (id) => { nog.delete(id); vang(); if (!nog.size) { vul(); k.na(1.2, () => superAan(3)); } },
  });
  k.lamp("opslag", () => (opslag.loopt ? 1 : open.n ? 2 : 0));
  const opSlot = () => { if (!open.n || druk()) return false; open.n--; vast.n++; if (vast.n >= 3) opslag.start(); else { g.cue("lock"); k.zeg(`STORAGE LOCK ${vast.n}`, vast.n === 2 ? "ONE MORE" : "TWO MORE", true); } return true; };

  // ---------- Spoken vangen ----------
  const vangst = k.telling(), los = new Set<string>();
  k.bijSpel(() => { los.clear(); SPOOK.forEach((s) => los.add(s)); });
  const lok = (n: number) => { for (let i = 0; i < n; i++) { const uit = SPOOK.filter((s) => !los.has(s)); if (uit.length) los.add(k.kies(uit)); } };
  const vang = (n = 1) => { for (let i = 0; i < n; i++) {
    const t = ++vangst.n;
    if ([10, 30, 50].includes(t)) { slot(1); k.na(1.2, () => k.zeg("STORAGE IS LIT", "SHOOT THE LEFT RAMP", true)); }
    if (t === 20) { gids.aan(); k.na(1.2, () => k.zeg("SPIRIT GUIDE IS LIT", "SHOOT THE LIBRARY", true)); }
    if (t === 40) { kaart.aan(); k.na(1.2, () => k.zeg("CARD GAME IS LIT", "SHOOT THE RIGHT HOLE", true)); }
    if (t === 60) k.na(1.2, () => { loopin.aan(21); g.cue("mode"); k.zeg("LOOPIN' SUPERS", "SHOOT THE LEFT RAMP", true); });
    if (t === 80) k.na(1.2, () => meter.start());
    if (t === 100) k.na(1.2, () => hysterie.start());
  } };
  k.bij(SPOOK, (id) => { if (druk() || !los.delete(id)) return; vang(); k.prijs(`${vangst.n} GHOSTS CAUGHT`.replace(/^1 GHOSTS/, "1 GHOST"), 250_000, "bank"); });
  k.lamp(SPOOK.map((s) => `spook-${s}`), (i) => (opslag.loopt ? (nog.has(SPOOK[i]) ? 2 : 0) : los.has(SPOOK[i])));
  k.lamp([100, 80, 60, 40, 20].map((n) => `tel-${n}`), (i) => (vangst.n >= 100 - i * 20 ? 1 : vangst.n >= 80 - i * 20 ? 2 : 0));

  // 20: de gids in de bibliotheek geeft drie prijzen
  const PRIJZEN: [string, () => void][] = [["SUPER JACKPOT +3M", () => erbij(3 * M)], ["LIGHT STORAGE", () => slot(1)], ["2X IS LIT", () => maal[0].aan(30)], ["2 GHOSTS", () => vang(2)], ["BIG POINTS", () => k.punt(M)], ["LIGHT SUPER JACKPOT", () => superAan()], ["NEW GHOSTS", () => lok(3)]];
  const gids = k.licht({ lamp: "gids", bij: "bib", doe: () => {
    k.houd = 3.6; g.cue("mode"); k.zeg("SPIRIT GUIDE", "3 AWARDS", true);
    const rest = [...PRIJZEN]; for (let i = 0; i < 3; i++) { const [p] = rest.splice(Math.floor(g.rng() * rest.length), 1); k.na(0.9 + i * 0.9, () => { p[1](); g.cue("bank"); k.zeg(p[0], undefined, true); }); }
  } });
  // 40: het kaartspel. Kies links of rechts, elke goede keuze verdubbelt de pot
  const spelers = { bezig: false, pot: 0, goed: 0 }, kiezen = () => { spelers.goed = k.kies([0, 1]); spelers.bezig = true; k.zeg("LEFT OR RIGHT", spelers.pot, true); };
  const kaart = k.licht({ lamp: "kaart", bij: "schep", doe: () => { if (druk()) return kaart.aan(); k.houd = 5; spelers.pot = 250_000; kiezen(); k.na(4.6, () => { if (spelers.bezig) { spelers.bezig = false; k.prijs("CARD GAME", spelers.pot, "win", true); } }); } });
  k.bijFlip((s) => { if (!spelers.bezig) return; if (s === spelers.goed) { spelers.pot *= 2; g.cue("bank"); kiezen(); } else { spelers.bezig = false; g.cue("lose"); k.zeg("WRONG CARD", undefined, true); const b = g.balls.find((x) => x.held > 0.5); if (b) b.held = 0.5; } });
  // 60: elke linker helling is een superjackpot
  const loopin = k.licht({ bij: "trap-l", blijft: true, per: "bal", doe: () => k.prijs("LOOPIN' SUPER", waarde.n, "super", true, "flits") });
  // 80: PKE. De rechter helling telt het zwaarst als je snel bent
  const sterkte = k.telling("spel", 100), tikken = k.telling("bal"), begonnen = { op: 0 }, keerPke = () => Math.max(1, Math.min(12, 12 - Math.floor((g.time - begonnen.op) / 5) + Math.floor(tikken.n / 5)));
  const meter: Modus = k.modus({ naam: "PKE FRENZY", sec: 45, schoten: "trap-r", get punten() { return 1_000 * sterkte.n * keerPke(); }, raak: () => {}, af: () => {} });
  k.lamp("pke", () => (meter.loopt ? 3 : 0));
  // 100: iedereen in de war
  const rij5 = new Set<string>(), hysterie: Multi = k.multiball({ naam: "MASS HYSTERIA", ballen: 3, redding: 12, jackpot: () => [...rij5], punten: 2 * M, erbij: 250_000, begin: () => ["links", "trap-l", "lus", "trap-r", "schep"].forEach((s) => rij5.add(s)), raak: (id) => { rij5.delete(id); if (!rij5.size) { ["links", "trap-l", "lus", "trap-r", "schep"].forEach((s) => rij5.add(s)); superAan(); } }, einde: () => {} });

  // ---------- GHOST, en dan Slimer ----------
  const letters = k.telling(), komt = k.telling(), klap = k.telling("bal"), buiten = { is: false }, nodig = () => Math.min(5, 1 + komt.n);
  const naarBeneden = () => { buiten.is = true; klap.n = 0; g.raise("slimer"); g.cue("mode"); k.zeg("SLIMER", "HIT HIM 3 TIMES", true); };
  k.bij("ghost", () => {
    lok(1);
    if (buiten.is || sceneSlimer()) return;
    if (++letters.n >= nodig()) { letters.n = 0; komt.n++; naarBeneden(); } else { g.cue("bank"); k.zeg("GHOST TARGET", `${nodig() - letters.n} MORE`); }
  });
  k.lamp([1, 2, 3, 4, 5].map((i) => `ghost-${i}`), (i) => (buiten.is ? 1 : i < 5 - nodig() + letters.n ? 1 : 2));
  // Slijm: elke klap maakt een schot groen. Alles schoon is een superjackpot
  const vies = Object.fromEntries(GROOT.map((s) => [s, k.licht({ lamp: `slijm-${s}`, bij: s, doe: () => { if (GROOT.some((x) => vies[x].is)) return k.prijs("SLIME CLEANED", 500_000); k.prijs("ALL SLIME CLEANED", M, "win", true); k.na(1.2, () => superAan()); } })])) as Record<string, ReturnType<Kit["licht"]>>;
  // Slijm heeft een eigen groen lampje: de pijl blijft voor de scènes en de jackpots
  Object.values(vies).forEach((x) => { x.wil = () => 0; });
  const slijm = () => { const schoon = GROOT.filter((s) => !vies[s].is); if (schoon.length) vies[k.kies(schoon)].aan(); };
  k.bij("slimer", () => {
    slijm();
    if (sceneSlimer()) return k.na(0.7, () => { if (sceneSlimer()) g.raise("slimer"); });
    if (!buiten.is) return;
    if (opslag.loopt) vang();
    if (++klap.n < 3) { k.prijs(`SLIMER HIT ${klap.n}`, 500_000, "bank", true); k.na(0.7, () => { if (buiten.is) g.raise("slimer"); }); return; }
    buiten.is = false;
    k.prijs("SLIMER IS GONE", 1.5 * M, "win", true, "flits");
    scenesAan();
    k.na(1.4, () => k.zeg("SCENES ARE LIT", "SHOOT A FLASHING ONE", true));
  });
  k.lamp("slimer", () => (buiten.is || sceneSlimer() ? 3 : 0));

  // ---------- De negen scènes, in drie ladders ----------
  const trap = [0, 0, 0], gehaald = k.telling(), nu = { nr: -1, deel: 0, n: 0, gehad: [] as string[], klok: 0, vlag: false };
  const doelwit = (): string[] => { const d = SCENES[nu.nr]?.delen[nu.deel]; return d ? d.op.filter((s) => !d.elk || !nu.gehad.includes(s)) : []; };
  const sceneSlimer = () => nu.nr >= 0 && doelwit().includes("slimer");
  const lopend = (): Modus | undefined => spelen.find((m) => m.loopt);
  const spelen: Modus[] = SCENES.map((s, i) => k.modus({
    naam: s.naam, sec: 75, schoten: () => (nu.nr === i ? doelwit() : []), nodig: s.delen.reduce((t, d) => t + d.n, 0), punten: M, erbij: 250_000,
    raak: (id) => { nu.gehad.push(id); if (++nu.n >= s.delen[nu.deel].n) { nu.deel++; nu.n = 0; nu.gehad = []; if (sceneSlimer()) k.na(0.5, () => { if (sceneSlimer()) g.raise("slimer"); }); else if (!buiten.is) g.gate("slimer", false); } },
    klaar: () => { klaar(i); }, af: () => { nu.nr = -1; if (!buiten.is) g.gate("slimer", false); k.zeg("TIME IS UP", "TRY AGAIN", true); scenesAan(); },
  }));
  const ladderVan = (nr: number) => LADDER.findIndex((l) => l.includes(nr));
  const klim = (nr: number) => { const l = ladderVan(nr); trap[l] = Math.min(LADDER[l].length, trap[l] + 1); return trap[l] === LADDER[l].length; };
  // Het schot dat een scène afmaakt, start niet meteen de volgende
  const rust = { tot: 0 }, wacht = () => g.time < rust.tot;
  const klaar = (nr: number) => {
    nu.nr = -1; rust.tot = g.time + 0.6; if (!buiten.is) g.gate("slimer", false);
    if (++gehaald.n === 3) k.na(1.4, () => { extra.aan(); g.cue("letters"); k.zeg("EXTRA BALL IS LIT", "SHOOT THE LIBRARY", true); });
    if (klim(nr)) { finale.aan(); k.na(2.4, () => k.zeg("BIG FINALE IS LIT", "SHOOT THE LEFT RAMP", true)); ladder = LADDER[ladderVan(nr)].length; }
    if (LADDER.every((l, i) => trap[i] >= l.length)) trap.fill(0);
    scenesAan();
  };
  const begin = (l: number) => { const nr = LADDER[l][trap[l]]; start.forEach((x) => x.uit()); Object.assign(nu, { nr, deel: 0, n: 0, gehad: [] }); spelen[nr].start(); };
  const start = BIJ.map((bij, l) => k.licht({ bij, doe: () => { if (wacht() || lopend() || opslag.loopt || hysterie.loopt || groot.loopt) return start[l].aan(); if (bij === "bib") k.houd = 1.6; begin(l); } }));
  const scenesAan = () => start.forEach((x, l) => { if (trap[l] < LADDER[l].length) x.aan(); });
  k.bijSpel(() => { trap.fill(0); nu.nr = -1; rust.tot = 0; });
  k.lamp(SCENES.map((_, i) => `scene-${i + 1}`), (i) => { const l = ladderVan(i), plek = LADDER[l].indexOf(i); return nu.nr === i ? 3 : trap[l] > plek ? 1 : trap[l] === plek && start[l].is ? 2 : 0; });
  const extra = k.licht({ lamp: "extra", bij: "bib", doe: () => k.extraBal() });
  // Een ladder af: alle schoten zijn jackpots, met zoveel ballen als de ladder treden had
  let ladder = 2;
  const uit = { schot: "" }, groot: Multi = k.multiball({ naam: "THE BIG FINALE", get ballen() { return ladder; }, redding: 15, jackpot: () => GROOT.filter((s) => s !== uit.schot), punten: 6_250_000, erbij: 750_000, begin: () => { uit.schot = ""; }, raak: (id) => { uit.schot = id; }, super: { na: 12, schot: "trap-l", punten: 100 * M } });
  const finale = k.licht({ lamp: "finale", bij: "trap-l", doe: () => { if (wacht() || druk()) return finale.aan(); groot.start(); } });

  // ---------- De drie ballen links, en de drie doelen ----------
  const prijs = [true, false, false, true], stoot = k.telling(), DOE = [() => superAan(), () => { maal.forEach((x) => x.aan(30)); k.zeg("2X AND 3X ARE LIT", "HIT THE BLUE TARGETS", true); }, () => { if (druk()) g.serve(1); else lok(3); }, () => { slot(3); k.zeg("STORAGE IS LIT", "LEFT RAMP, 3 TIMES", true); }];
  k.bijSpel(() => { prijs.splice(0, 4, true, false, false, true); });
  k.bij("ballen", () => {
    if (++stoot.n < 3) return k.prijs(`BOOK BALL ${stoot.n}`, 250_000, "bank", true);
    stoot.n = 0; k.prijs("ALL 3 BALLS", M, "win", true);
    prijs.forEach((aan, i) => { if (aan) k.na(1 + i * 0.7, DOE[i]); });
    prijs.splice(0, 4, true, false, true, !!prijs[3] && !open.n && !vast.n);
  });
  k.lamp(["prijs-super", "prijs-keer", "prijs-bal", "prijs-opslag"], (i) => prijs[i]); k.lamp("pijl-ballen", () => 1);
  const bouw = k.telling(), stuk = k.telling();
  k.bij("trap-l", () => { bouw.n = Math.min(10 * M, bouw.n + 250_000); });
  k.bij(MUNT, () => { sterkte.n += 10; if (!bouw.n) return; k.prijs(TAS[stuk.n % 5], bouw.n, "win", true); bouw.n = 0; stuk.n++; });
  k.lamp("tas", () => (bouw.n ? 2 : 0));
  k.rij({ lampen: ["m-1", "m-2", "m-3"], bij: MUNT, klaar: () => { prijs[1] = true; g.cue("bank"); k.zeg("2X AND 3X", "SHOOT THE BOOK BALLS"); } });

  // ---------- Dubbel en driedubbel: samen zes keer ----------
  const tot = [0, 0], maal = [2, 3].map((n, i) => k.licht({ lamp: `maal-${n}`, bij: `maal-${n}x`, per: "bal", doe: () => { tot[i] = g.time + 30; reken(); k.zeg(`${k.keer}X SCORING`, undefined, true); g.cue("super"); maal[i].aan(30); } }));
  const reken = () => { k.keer = (tot[0] > g.time ? 2 : 1) * (tot[1] > g.time ? 3 : 1); };

  // ---------- De boeken: twee keer binnen tien tellen ----------
  const beurt = k.telling(), tel = { broer: 0 }, haast = { op: 0, van: 4 * M }, hoog = (n: number, sec: number) => Math.max(500_000, Math.round((haast.van - ((haast.van - 500_000) * (g.time - haast.op)) / sec) / 1000) * 1000 * n);
  const boek = k.licht({ lamp: "boeken", bij: "boeken", per: "bal", doe: () => { nieuw = true; [broers, hond, hond, gozer][beurt.n++ % 4](); } });
  let nieuw = false;
  k.bij("boeken", () => { lok(1); if (nieuw) { nieuw = false; return; } boek.aan(10); g.cue("bank"); k.zeg("BOOKS ARE STACKED", "HIT THEM AGAIN", true); });
  const broers = () => { tel.broer = 0; g.raise(...BROER); g.cue("mode"); k.zeg("THE BROTHERS", "KNOCK BOTH DOWN", true); };
  k.bij(BROER, (id) => {
    const ander = BROER.find((b) => b !== id)!;
    if (opslag.loopt) vang();
    if (!g.isDown(ander)) { tel.broer = g.time + 10; return k.prijs("ONE BROTHER DOWN", 500_000, "bank", true); }
    tel.broer = 0; k.prijs("BROTHERS CAUGHT", 1.5 * M, "win", true); k.na(1.2, () => superAan());
  });
  k.lamp(["broer-1", "broer-2"], (i) => (g.isDown(BROER[i]) ? 0 : tel.broer ? 3 : 2));
  const hondLicht = k.licht({ lamp: "hond", bij: ["hond", "trap-r"], per: "bal", doe: () => k.prijs("TERROR DOG", hoog(1, 25), "win", true, "flits") }), hond = () => { haast.op = g.time; haast.van = 4 * M; hondLicht.aan(25); g.cue("mode"); k.zeg("TERROR DOG", "HIT IT FAST", true); };
  const gozerLicht = k.licht({ lamp: "gozer", bij: "gozer", per: "bal", doe: () => k.prijs("GOZER", hoog(1, 25), "win", true, "flits") }), gozer = () => { haast.op = g.time; haast.van = 14 * M; gozerLicht.aan(25); g.cue("mode"); k.zeg("GOZER", "SHOOT BEHIND SLIMER", true); };

  // ---------- Bovenin: P, K en E, en de bumpers ----------
  const baan = { nr: 0 }, eerste = k.eersteSchot(PKE, PKE, () => Math.round(g.score / 10) + M, () => { const i = PKE.indexOf(k.laatst); if (i === 0) k.bonusKeer = Math.min(20, k.bonusKeer + 3); else if (i === 1) maal[0].aan(30); else erbij(3 * M); });
  const kiesBaan = (nr: number) => { baan.nr = (nr + 3) % 3; eerste.zet(baan.nr); };
  k.bijBal(() => kiesBaan(k.kies([0, 1, 2]))); k.bijFlip((s) => { if (k.begin) kiesBaan(baan.nr + (s ? 1 : -1)); });
  const pke = k.rij({ lampen: PKE, bij: PKE, schuif: true, klaar: () => { sterkte.n += 100; k.bonusKeer = Math.min(20, k.bonusKeer + 1); k.prijs("P-K-E", 500_000, "bank", true); } });
  const pop = k.telling();
  k.bij(["b1", "b2", "b3"], () => { sterkte.n += 2; if (++pop.n % 15) return; const p = k.kies(PRIJZEN); p[1](); g.cue("bank"); k.zeg("BUMPER AWARD", p[0], true); });

  // ---------- Elke linker helling: slot ----------
  k.bij("trap-l", () => { if (!finale.is && !groot.loopt) opSlot(); });

  // ---------- Loopt steeds mee ----------
  const kijk = () => {
    if (tel.broer && g.time > tel.broer) { tel.broer = 0; g.raise(...BROER); k.zeg("BROTHER IS BACK", "KNOCK BOTH DOWN"); }
    if (k.keer > 1 || tot.some((t) => t > g.time)) reken();
    k.na(0.05, kijk);
  };
  const plat = () => { tel.broer = 0; tot.fill(0); spelers.bezig = false; BROER.forEach((b) => g.gate(b, false)); g.gate("slimer", false); };
  k.bijSpel(plat);
  k.bijBal(() => {
    plat(); nieuw = false;
    // Bal kwijt tijdens een scène: die telt als gespeeld, behalve de bovenste van een ladder
    if (nu.nr >= 0) { const l = ladderVan(nu.nr); if (trap[l] < LADDER[l].length - 1) klim(nu.nr); nu.nr = -1; scenesAan(); }
    if (buiten.is) k.na(0.1, () => g.raise("slimer"));
    kijk();
  });
  k.bij([...PKE, "draai", "b1", "b2", "b3", ...GROOT, "ghost", "boeken", ...MUNT], () => { if (meter.loopt) { tikken.n++; k.punt(10_000); } });
  k.bij([...GROOT, "ghost", "boeken", "ballen", "gozer", "hond", ...MUNT], () => k.bonus());

  k.wil(() => {
    if (sup.is || loopin.is) return ["trap-l"];
    if (druk()) return [];
    if (lopend()) return doelwit();
    if (buiten.is) return ["slimer"];
    if (finale.is || open.n) return ["trap-l"];
    if (extra.is || gids.is) return ["bib"];
    if (kaart.is) return ["schep"];
    const scene = [1, 0, 2].filter((l) => start[l].is).sort((a, b) => trap[b] - trap[a]).map((l) => BIJ[l]);
    if (scene.length) return scene;
    if (boek.is) return ["boeken"];
    return ["ghost", "ballen", ...GROOT.filter((x) => vies[x].is)];
  });
  return { kiesBaan, waarde, sup, superAan, open, vast, slot, opslag, vangst, los, gids, kaart, loopin, meter, hysterie, letters, komt, klap, naarBeneden, vies, trap, scenesAan, begin, spelen, start, extra, finale, groot, prijs, stoot, maal, bouw, beurt, boek, broers, hond, gozer, pke, zetScene: (nr: number, deel: number) => { Object.assign(nu, { nr, deel, n: 0, gehad: [] }); if (!spelen[nr].loopt) spelen[nr].start(); }, zetSpoken: (s: string[]) => { los.clear(); s.forEach((x) => los.add(x)); }, zetSlijm: (s: string[]) => { GROOT.forEach((x) => vies[x].uit()); s.forEach((x) => vies[x].aan()); } };
};
export type Staat = ReturnType<typeof spel>;

const namen: Record<string, Tekst> = {
  bib: ["HET BOEKENGAT", "THE LIBRARY"], links: ["LINKERLUS", "LEFT LOOP"], "trap-l": ["LINKS OMHOOG", "LEFT RAMP"], lus: ["RECHTERLUS", "RIGHT LOOP"], "trap-r": ["RECHTS OMHOOG", "RIGHT RAMP"], schep: ["RECHTER GAT", "RIGHT HOLE"],
  ballen: ["DRIE BALLEN", "BOOK BALLS"], ghost: ["GHOST", "GHOST"], slimer: ["SLIMER", "SLIMER"], gozer: ["GOZER", "GOZER"], boeken: ["DE BOEKEN", "THE BOOKS"], hond: ["DE HOND", "TERROR DOG"], "broer-l": ["DE BROER", "BROTHER"], "broer-r": ["DE BROER", "BROTHER"],
  "maal-2x": ["DOEL 2X", "2X TARGET"], "maal-3x": ["DOEL 3X", "3X TARGET"], "munt-1": ["DOELEN LINKS", "LEFT TARGETS"], "munt-2": ["DOELEN LINKS", "LEFT TARGETS"], "munt-3": ["DOELEN LINKS", "LEFT TARGETS"],
};
export const kast = maakKast<Staat>({
  slug: "ghostbusters", indeling: plan, mik, namen, spel, uitleg,
  punten: { bumper: 25_000, sling: 10_000, doel: 50_000, baan: 50_000, helling: 100_000, gat: 100_000, spinner: 15_000, onder: 10_000 },
  vrij: { slimer: (_, k) => k.g.raise("slimer"), "broer-l": (_, k) => k.g.raise("broer-l"), "broer-r": (_, k) => k.g.raise("broer-r") },
});
