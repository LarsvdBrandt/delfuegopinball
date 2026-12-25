// Ripley's Believe It or Not! (Stern, 2004): reis langs zeven werelddelen, haal juwelen uit de tempel en laat de stenen kop een multiball geven.
import type { Kit, Modus, Multi } from "../kit";
import { maakKast } from "../tafel";
import { BEELD, BLOK, BOVEN, CEL, DEEL, DEELLAMP, KOLOM, KOPLAMP, LETTER, mik, plan, RIJPIJL, STEEN, UITGANG, ZERK } from "./indeling";
import { uitleg } from "./uitleg";

const M = 1_000_000, BUMPER = ["b1", "b2", "b3", "b4", "b5", "b6"], DRIE = ["lus-boven", "tempel", "rechts"], HELLING = ["tempel", "rechts"], SPIN = ["spin-r", "spin-b"];
const getal = (n: number) => Math.round(n).toLocaleString("nl-NL");
/** De acht lijnen in het raster: kolom A, B en C, rij 1, 2 en 3, en schuin omhoog en omlaag. */
const LIJN = [[0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 1, 2], [3, 4, 5], [6, 7, 8], [6, 4, 2], [0, 4, 8]] as const;
type Jacht = { m: Multi; brand: string[]; vul(x?: readonly string[]): void };

export const spel = (k: Kit) => {
  const { g } = k, lijst: Multi[] = [], druk = () => lijst.some((m) => m.loopt);
  // Meer multiballs mogen door elkaar lopen. Ze stoppen samen, als er nog een bal over is.
  const multi = (o: Parameters<Kit["multiball"]>[0]) => { const m = k.multiball(Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(o), einde: { value: () => { o.einde?.(); lijst.forEach((x) => x.stop()); } } }) as typeof o); lijst.push(m); return m; };
  const erbij = (m: Multi, uit?: string) => { if (k.multi?.loopt && k.multi !== m) k.multi = null; m.start(uit); };
  /** Een multiball waarin elke jackpot uitgaat als je hem pakt. Zijn ze allemaal uit, dan gebeurt er iets. */
  const jacht = (naam: string, ballen: number, banen: readonly string[], waard: (n: number) => number, o: { leeg?(): void; raak?(n: number, waard: number): void; begin?(): void; redding?: number } = {}): Jacht => {
    let laatst = 0;
    const j: Jacht = { m: null as unknown as Multi, brand: [], vul(x = banen) { j.brand = [...x]; } };
    j.m = multi({ naam, ballen, redding: o.redding ?? 12, jackpot: () => j.brand, get punten() { return (laatst = waard(j.m.n)); }, begin() { j.vul(); o.begin?.(); }, raak(id, n) { j.brand = j.brand.filter((x) => x !== id); o.raak?.(n, laatst * k.keer); if (!j.brand.length) o.leeg?.(); } });
    return j;
  };

  // ---------- Bonus, juwelen en beeldjes ----------
  const beeld = k.telling(), juweel = k.telling(), letters = k.telling(), vast = k.telling(), bigVast = k.telling();
  k.bonusPer = 5_000; k.maxBonus = 99_999;
  const tel = () => { k.bonusTel = beeld.n + 4 * (juweel.n + 1) + 10 * (letters.n + 1); };
  const keerBij = () => { if (k.bonusKeer >= 5) return k.prijs("BONUS X MAXED", 250_000); k.bonusKeer++; g.cue("bank"); k.zeg("BONUS", `${k.bonusKeer}X`, true); };
  k.rij({ lampen: ["bonusx-1", "bonusx-2", "bonusx-3"], bij: BOVEN, per: "bal", schuif: true, punten: 5_000, klaar: keerBij });
  const extra = k.licht({ lamp: "extra", bij: "vari", doe: () => k.extraBal() }), raadsel = k.licht({ lamp: "raadsel", bij: "vari", doe: () => raad() });
  const special = k.telling(), kant = k.telling();
  const specialAan = () => { special.n++; g.cue("bank"); k.zeg("SPECIAL IS LIT", "SHOOT OUTLANES"); };
  k.lamp(["special-l", "special-r"], (i) => (special.n > 1 || special.n && kant.n % 2 === i ? 2 : 0)); k.lamp("special", () => (special.n ? 1 : 0));
  k.bij(["uit-l", "uit-r"], (id) => { if (special.n > 1 || special.n && kant.n % 2 === +(id === "uit-r")) { special.n--; k.prijs("SPECIAL", 3 * M, "super", true, "flits"); } });
  k.bij([...BUMPER, "in-l", "in-r"], () => { kant.n++; });
  /** Een raadselscore: bijna elk cijfer is geluk. */
  const raad = () => k.prijs("MYSTERY SCORE", (k.kies([0, 1, 1, 1, 2]) * 10 + Math.floor(g.rng() * 9) + 1) * 100_000 + Math.floor(g.rng() * 999) * 100, "win", true, "flits");
  const beeldBij = (n: number) => {
    const was = beeld.n, over = (x: number) => was < x && beeld.n >= x;
    beeld.n += n; tel(); g.cue("bank"); k.zeg(n > 1 ? `${n} IDOLS` : "IDOL", `${beeld.n} COLLECTED`);
    if (over(12)) { extra.aan(); k.zeg("EXTRA BALL IS LIT", "HIT VARY-TARGET", true); }
    if (over(40)) specialAan();
    for (let x = 65; x <= beeld.n; x += 25) if (over(x)) raadsel.aan();
  };
  k.lamp(BEELD, (i) => { let rest = beeld.n && (beeld.n % 15 || 15); for (let v = 5; v > i + 1; v--) if (rest >= v) rest -= v; return rest >= i + 1 ? 1 : 0; });
  k.bij("idool", () => { k.houd = 1.3; const heft = africa.m.loopt && !africa.brand.length; if (atlantis.m.loopt) atlantisPlus.n++; beeldBij(heft ? 3 : 1); if (heft) africa.vul(); });
  const beeldLicht = k.licht({ bij: "idool", blijft: true, doe: () => {} });

  // ---------- Bumpers en Bigfoot ----------
  const big = k.telling("bal", 200_000), fel = k.telling(), pop = () => Math.min(12, fel.n), stand = (i: number) => Math.floor((pop() + 5 - i) / 6);
  k.bijBal(() => { if (bigVast.n) big.n = bigVast.n; bigVast.n = 0; });
  k.bij(BUMPER, (id) => { const s = stand(BUMPER.indexOf(id)); k.punt([0, 1_500, 4_000][s]); big.n = Math.min(2 * M, big.n + [1_000, 1_500, 2_500][s]); });

  // ---------- Superjackpot, vlak boven de bovenste lus ----------
  const blok = k.telling(), keus = k.telling(), vrij = () => [0, 1, 2, 3, 4, 5].filter((i) => !(blok.n >> i & 1)), kies = () => { const v = vrij(); return v.length ? v[keus.n % v.length] : -1; };
  const superjack = k.licht({ lamp: "superbaan", bij: "super", doe: () => {
    const i = kies();
    if (i < 0) { blok.n = 0; k.prijs("SUPER JACKPOT 7", 6 * M, "super", true, "flits"); if (!frog.m.loopt) erbij(frog.m); return; }
    blok.n |= 1 << i;
    k.prijs("SUPER JACKPOT", (i + 1) * M, "super", true, "flits");
    if (i === 0) specialAan(); if (i === 1) extra.aan();
    for (const j of [gewoon, ripoff, frog]) if (j.m.loopt) j.vul();
  } });
  const superAan = () => { superjack.aan(); g.cue("bank"); k.zeg("SUPER JACKPOT", "IS LIT", true); };
  k.bij(BUMPER, () => { keus.n++; });
  k.lamp(BLOK, (i) => (blok.n >> i & 1 ? 1 : superjack.is && kies() === i ? 3 : 0));
  // Boven aankomen met een bal gooit ook de cijfers van de tempel door elkaar
  k.bij("super", () => { if (!superjack.is) { schud(); woord(); } });

  // ---------- De tempel: juwelen en het raster ----------
  const raster = k.telling(), code = [0, 1, 2], open = k.telling(), vol = (i: number) => !!(raster.n >> i & 1);
  const kiesCode = (kol: number) => { const r = [0, 1, 2].filter((x) => !vol(x * 3 + kol)); return r.length ? k.kies(r) : 0; };
  const schud = () => { code.forEach((_, i) => { code[i] = kiesCode(i); }); };
  const miljoen = k.licht({ lamp: "miljoen", bij: "lus-boven", blijft: true, doe: () => { k.prijs("MILLION PLUS", (trap.n + 1) * M, "win", true, "flits"); if (trap.n === 2) { miljoen.uit(); miljoen.aan(10); } trap.n = Math.min(2, trap.n + 1); } }), trap = k.telling();
  /** De prijs voor een volle lijn. */
  const lijnPrijs = (l: number) => [
    () => k.prijs("BIG POINTS", 200_000, "win", true), () => { rondreis.start(); pot.n = 200_000; }, () => k.dubbel(2, 30), raad, superAan, () => { trap.n = 0; miljoen.uit(); miljoen.aan(); k.zeg("MILLION PLUS", "SHOOT UPPER LOOP", true); },
    () => { extra.aan(); k.zeg("EXTRA BALL IS LIT", "HIT VARY-TARGET", true); }, specialAan][l]();
  const vul = (cel: number) => {
    raster.n |= 1 << cel; juweel.n++; tel(); g.cue("bank"); k.zeg("TEMPLE JEWEL", `${"ABC"[cel % 3]}${Math.floor(cel / 3) + 1}`);
    const af = LIJN.flatMap((l, i) => (l.every(vol) ? [i] : []));
    if (af.length) { raster.n = 0; af.forEach(lijnPrijs); }
  };
  const reeks = k.telling();
  k.bijSpel(() => { fel.n = 0; });
  k.lamp(CEL, (i) => (vol(i) ? 1 : 0));
  const bijna = (l: number) => (LIJN[l].filter(vol).length === 2 ? 2 : 0);
  k.lamp(KOLOM, (i) => (i === 1 && rondreis.loopt || i === 2 && k.keer > 1 ? 3 : bijna(i))); k.lamp(RIJPIJL, (i) => bijna(3 + i)); k.lamp("schuin-l", () => bijna(6)); k.lamp("schuin-r", () => bijna(7));
  k.lamp("poort", () => (open.n ? 2 : 0));
  k.bij("tempel", () => {
    const uit = open.n && !druk() ? k.kies([0, 1, 1, 2, 2]) : 0;
    g.gate("poort-b", uit !== 1); g.gate("poort-c", uit !== 2);
    if (atlantis.m.loopt) { lijnPrijs(reeks.n++ % 8); if (reeks.n % 8 === 0) deelSuper(); }
  });
  k.bij(UITGANG, (id) => {
    const i = UITGANG.indexOf(id);
    if (druk()) return;
    if (i) open.n = 0;
    vul(code[i] * 3 + i); code[i] = kiesCode(i);
  });

  // ---------- De baan naar de stenen kop ----------
  const kop = k.telling("spel", 1), geweest = k.telling(), kopAan = k.telling("spel", 1), op = () => g.locked.slot ?? 0;
  const slot = k.licht({ lamp: "slotpijl", bij: "slot", blijft: true, doe: () => {
    k.houd = -1; g.serve(1); g.cue("lock"); k.zeg(`BALL ${op() + 1} LOCKED`, undefined, true, "ballen");
    if (op() >= 1) { slot.uit(); kop.n = 4; kopAan.n = 1; }
  } });
  k.alleenAls("slot", () => slot.is && !druk());
  const kopVerder = () => { kop.n = (kop.n + 1) % 5; kopAan.n = geweest.n ? 0 : 1; };
  k.lamp(KOPLAMP, (i) => (kop.n === i && kopAan.n && !druk() ? 2 : i < kop.n || i === kop.n && slot.is ? 1 : 0)); k.lamp("kop-aan", () => (kopAan.n || slot.is || druk() ? 0 : 2));
  k.bij("hoofd", () => {
    k.houd = 1.2;
    if (druk() || !kopAan.n) return;
    if (kop.n === 0) k.prijs("THE HEAD KNOWS", 25_000 * k.kies([1, 2, 3, 4]), "win", true);
    else if (kop.n === 1) k.prijs("ODDITORIUM", 25_000 * (2 + Math.floor(g.rng() * 19)), "win", true);
    else if (kop.n === 2) k.prijs("BIGFOOT VALUE", big.n, "win", true, "flits");
    else if (kop.n === 3) { slot.aan(); kopAan.n = 0; g.cue("lock"); k.zeg("LOCK IS LIT", "SHOOT RIGHT RAMP", true); return; }
    else { geweest.n = 1; kop.n = 0; kopAan.n = 0; erbij(gewoon.m, "slot"); return; }
    kopVerder();
  });
  k.bij("tempel", () => { if (!kopAan.n && !slot.is && !druk()) { kopAan.n = 1; k.zeg("THE HEAD IS LIT", KOPTEKST[kop.n]); } });
  const kopLicht = k.licht({ bij: "hoofd", blijft: true, doe: () => {} });

  // ---------- Multiballs met drie jackpots ----------
  const gewoon = jacht("MULTIBALL", 3, DRIE, () => Math.min(5 * M, 50_000 * Math.max(1, beeld.n)), { leeg: superAan });
  const duur = k.telling("bal"), ripoff = jacht("RIPOFF MULTIBALL", 2, DRIE, () => Math.min(5 * M, 100_000 * g.balls.length + 50_000 * duur.n), { leeg: superAan, begin: () => { duur.n = 0; } });
  const tikken = k.telling("bal"), frog = jacht("FROG FRENZY", 4, DRIE, () => Math.min(5 * M, 50_000 * Math.max(1, beeld.n)), { redding: 45, leeg: superAan, begin: () => { tikken.n = 1; k.na(45, () => { tikken.n = 0; }); } });
  k.bij([...DRIE, ...BUMPER, ...STEEN, ...SPIN, ...BOVEN, "lus-l", "lus-r", "hoofd", "vari", "luik", "super", "idool", "in-l", "in-r"], () => { if (frog.m.loopt && tikken.n) k.punt(25_000); });

  // ---------- Zeven werelddelen ----------
  const klaar = k.telling(), welk = k.telling(), gezien = k.telling(), som = k.telling(), ook = (i: number) => !!(gezien.n >> i & 1), over = () => DEEL.map((_, i) => i).filter((i) => !ook(i)), nu = () => { const o = over(); return o.length ? o[welk.n % o.length] : -1; };
  const letter = k.rij({ lampen: LETTER, blijft: true, klaar: () => { k.zeg("ATLANTIS IS LIT", "HIT VARY-TARGET", true); } });
  const letterBij = () => { letter.volgende(); letters.n++; tel(); g.cue("win"); k.zeg("RIPLEYS LETTER", `${letter.n} OF 7`, true, "flits"); };
  const bijSom = (n: number) => { som.n += n; };
  const africa = jacht(DEEL[0], 2, HELLING, (n) => Math.min(500_000, 100_000 + 50_000 * n), { leeg: () => k.zeg("SHOOT THE IDOL", "TO RELIGHT"), raak: (n, w) => { bijSom(w); if (n === 4) letterBij(); } });
  const antarctica = jacht(DEEL[1], 2, HELLING, (n) => Math.min(500_000, 50_000 + 25_000 * n), { leeg: () => { antarctica.vul(poolrond ? HELLING : ["lus-r"]); poolrond = !poolrond; }, begin: () => { poolrond = false; }, raak: (n, w) => { bijSom(w); if (n === 6) letterBij(); } });
  let poolrond = false, bigrond = false;
  const noord = jacht(DEEL[5], 2, HELLING, () => big.n, { leeg: () => { noord.vul(bigrond ? HELLING : ["hoofd"]); bigrond = !bigrond; }, begin: () => { bigrond = false; }, raak: (n, w) => { bijSom(w); if (n === 5) letterBij(); } });
  // De andere vier lopen op tijd. Sommige bedragen lopen terug
  const afloop = (m: () => Modus, sec: number) => Math.round((100_000 + 650_000 * Math.min(1, m().over / sec)) / 1_000) * 1_000;
  const azie = k.modus({ naam: DEEL[2], sec: 40, schoten: SPIN, nodig: 25, punten: 100_000, raak: () => bijSom(100_000 * k.keer), klaar: () => letterBij() });
  const aussie: Modus = k.modus({ naam: DEEL[3], sec: 40, schoten: "vari", nodig: 4, get punten() { return afloop(() => aussie, 40); }, raak: () => bijSom(afloop(() => aussie, 40) * k.keer), klaar: () => letterBij() });
  const zerk = k.telling("spel", 25_000), europa = k.modus({ naam: DEEL[4], sec: 40, schoten: STEEN, nodig: 6, punten: 100_000, raak: () => bijSom((100_000 + zerk.n) * k.keer), klaar: () => letterBij() });
  const zuid: Modus = k.modus({ naam: DEEL[6], sec: 35, schoten: ["hoofd", STEEN[3], "rechts"], nodig: 6, get punten() { return afloop(() => zuid, 35); }, raak: () => bijSom(afloop(() => zuid, 35) * k.keer), klaar: () => letterBij() });
  const pot = k.telling("bal"), rondreis = k.modus({ naam: "ROAD TRIP", sec: 30, schoten: ["lus-l", "lus-boven", "tempel", "rechts", "lus-r"], punten: 25_000, raak: (id) => { pot.n += 50_000; const leeg = CEL.map((_, i) => i).filter((i) => !vol(i)); if (id !== "tempel" && leeg.length) vul(k.kies(leeg)); } });
  const deel: readonly { readonly loopt: boolean; start(): void }[] = [africa.m, antarctica.m, azie, aussie, europa, noord.m, zuid], tijd = [azie, aussie, europa, zuid, rondreis], bezig = () => tijd.some((m) => m.loopt);
  const start = (i: number) => {
    gezien.n |= 1 << i; klaar.n = 0; g.cue("mode");
    const d = deel[i];
    if ([africa, antarctica, noord].some((j) => j.m === d)) erbij(d as Multi); else { const rest = Math.max(0, ...tijd.map((m) => m.over)); d.start(); (d as Modus).over = Math.max((d as Modus).over, rest); }
  };
  k.lamp(DEELLAMP, (i) => (deel[i].loopt ? 3 : over().length === 0 ? 3 : klaar.n && nu() === i ? 2 : ook(i) ? 1 : 0));
  k.bij(BUMPER, () => { if (klaar.n) welk.n++; });
  /** Alle zeven gezien: alles wat ze samen opleverden nog een keer. */
  const deelSuper = () => { gezien.n = 0; k.prijs("CONTINENT SUPER", Math.max(M, som.n), "super", true, "flits"); };
  const atlantisPlus = k.telling("bal"), atlantis = jacht("ATLANTIS", 3, DRIE, () => 100_000 * Math.max(1, juweel.n) + 50_000 * atlantisPlus.n, { redding: 25, begin: () => { atlantisPlus.n = 0; reeks.n = 0; } });
  k.bij("hoofd", () => { if (atlantis.m.loopt) { atlantis.vul(); k.zeg("JACKPOTS RELIT"); } });

  // ---------- Het schuifdoel ----------
  const rip = k.telling(), ripAan = k.licht({ lamp: "ripoff", bij: "rechts", doe: () => erbij(ripoff.m) });
  k.bij("vari", () => {
    if (aussie.loopt) return;
    if (rondreis.loopt) { if (pot.n) k.prijs("ROAD TRIP JACKPOT", pot.n, "win", true); pot.n = 0; return; }
    if (ripoff.m.loopt) { duur.n++; k.zeg("JACKPOT RAISED", getal(100_000 * g.balls.length + 50_000 * duur.n)); return; }
    if (druk()) return;
    if (letter.vol) { letter.leeg(); erbij(atlantis.m); return; }
    if (!over().length) { deelSuper(); superAan(); return; }
    if (klaar.n) return start(nu());
    if (ripAan.is) return;
    rip.n++; g.cue("bank"); k.zeg("RIPOFF".slice(0, rip.n), rip.n < 6 ? `${6 - rip.n} MORE HITS` : "SHOOT RIGHT RAMP");
    if (rip.n >= 6) { rip.n = 0; ripAan.aan(); }
  });
  const variLicht = k.licht({ bij: "vari", blijft: true, doe: () => {} });

  // ---------- Rechter helling ----------
  const bozo = k.telling(), bozoBij = () => { if (bozo.n < 4) { bozo.n++; k.zeg("BOZO".slice(0, bozo.n), bozo.n < 4 ? "SPELL BOZO" : "SCOOP FROM RIGHT"); g.cue("bank"); } };
  k.bij("rechts", () => {
    open.n = 1;
    if (druk() || slot.is) return;
    if (!klaar.n && over().length && !letter.vol && !bezig()) { klaar.n = 1; g.cue("bank"); k.zeg(DEEL[nu()], "HIT VARY-TARGET", true); }
    else bozoBij();
  });

  // ---------- Het luik: raadsels van onderen, Bozo en het eerste schot van rechts ----------
  const zin = k.telling(), eerste = k.telling("bal", 1), skills = k.telling(), draaien = k.telling("bal"), ronde = k.telling();
  let vanRechts = -9;
  k.bij("bozo", () => { vanRechts = g.time; });
  const woord = () => { if (zin.n >= 3) return; zin.n++; g.cue("bank"); k.zeg(["BELIEVE IT", "OR", "NOT!"][zin.n - 1], zin.n < 3 ? "SHOOT THE SCOOP" : "MYSTERY IS LIT"); };
  const popsVol = () => { fel.n = 12; k.zeg("POPS AT MAX", undefined, true); }, spinVol = () => { draaien.n = 1; k.zeg("SPINNERS AT MAX", undefined, true); }, veel = () => k.prijs("BIG POINTS", 200_000, "win", true);
  const extraAan = () => { extra.aan(); k.zeg("EXTRA BALL IS LIT", "HIT VARY-TARGET", true); };
  const raadselPrijs = () => {
    const uit: (() => void)[] = [spinVol, popsVol, veel, extraAan];
    if (noord.m.loopt) uit.push(() => { big.n = Math.min(2 * M, big.n + 200_000); k.zeg("BIGFOOT VALUE", big.n, true); });
    if (druk()) uit.push(() => { g.serve(1); k.zeg("ADD A BALL", undefined, true, "ballen"); });
    else uit.push(() => { schud(); k.zeg("TEMPLE CODE", "SCRAMBLED", true); }, () => { ripAan.aan(); k.zeg("RIPOFF IS LIT", "SHOOT RIGHT RAMP", true); }, specialAan);
    if (bezig()) uit.push(() => { tijd.forEach((m) => { if (m.loopt) m.over += 15; }); k.zeg("ADD 15 SECONDS", undefined, true); });
    if (!druk() && !bezig() && over().length && (!gezien.n || g.rng() < 0.4)) return start(k.kies(over()));
    k.kies(uit)();
  };
  const bozoPrijs = () => k.kies([() => beeldBij(5), veel, () => { vast.n = k.bonusKeer; k.zeg("HOLD BONUS X", undefined, true); }, () => { bigVast.n = big.n; k.zeg("HOLD BIGFOOT", undefined, true); }, () => rondBij(5), () => lijnPrijs(5), extraAan, keerBij, specialAan, popsVol, spinVol])();
  k.bijBal(() => { if (vast.n) k.bonusKeer = vast.n; vast.n = 0; });
  k.bij("luik", () => {
    k.houd = 1.1;
    if (g.time - vanRechts < 1) {
      if (eerste.n) { skills.n = Math.min(5, skills.n + 1); k.prijs("SKILL SHOT", skills.n * M, "skill", true, "flits"); }
      else if (bozo.n >= 4) { bozo.n = 0; bozoPrijs(); } else bozoBij();
    } else if (zin.n >= 3) { zin.n = 0; raadselPrijs(); } else woord();
    vanRechts = -9;
  });
  k.bij([...DRIE, ...STEEN, "lus-l", "lus-r", "hoofd", "vari", "luik", "super", "idool", "in-l", "in-r"], () => { eerste.n = 0; });
  k.bijBal(() => k.na(20, () => { eerste.n = 0; }));
  k.lamp("skill", () => (eerste.n ? 3 : 0)); k.lamp("bozo-aan", () => (bozo.n >= 4 ? 2 : bozo.n ? 1 : 0)); k.lamp("pijl-luik", () => (zin.n >= 3 ? 2 : zin.n ? 1 : 0));

  // ---------- Grafstenen, spinners en pinguins ----------
  k.punten.doel = 1_000;
  k.bij(STEEN, () => { k.punt(zerk.n); if (!europa.loopt) k.zeg("TOMBSTONE", zerk.n * k.keer); });
  k.lamp(ZERK, () => (europa.loopt ? (europa.over < 6 ? 3 : 2) : 0));
  const zerkOp = k.licht({ bij: "lus-r", doe: () => { zerk.n = Math.min(75_000, zerk.n + 5_000); k.zeg("TOMBSTONES", zerk.n); g.cue("bank"); } });
  k.bij("in-l", () => { if (zerk.n < 75_000) zerkOp.aan(8); });
  k.bij(SPIN, () => { if (draaien.n) k.punt(4_000); });
  const spinLicht = k.licht({ bij: ["lus-r", "lus-boven"], blijft: true, doe: () => {} });
  const rondBij = (n: number) => { ronde.n += n; k.zeg("PENGUIN LAPS", ronde.n); if (ronde.n >= haal.n) k.zeg("PENGUIN IS LIT", "SHOOT RIGHT ORBIT", true); }, haal = k.telling("spel", 5), sprint = k.licht({ bij: "lus-boven", doe: () => k.prijs("PENGUIN JACKPOT", M, "jackpot", true, "flits") });
  const rustig = () => !druk() && !bezig();
  k.lamp("pinguin", () => (rustig() && ronde.n >= haal.n ? 2 : 0)); k.lamp("stop", () => (sprint.is ? 3 : 0));
  k.bij("lus-r", () => {
    fel.n++;
    if (!rustig()) return;
    // Een paaltje bovenin houdt de bal tegen: hij rolt terug naar de flipper halverwege
    if (ronde.n >= haal.n) { haal.n += 10; g.gate("stop", true); k.na(1.6, () => g.gate("stop", false)); sprint.aan(14); g.cue("bank"); k.zeg("PENGUIN RACE", "SHOOT UPPER LOOP", true); } else rondBij(1);
  });
  k.bij("lus-l", () => { if (rustig()) rondBij(1); }); k.bij("lus-boven", () => { if (rustig() && !sprint.is) rondBij(2); });

  // ---------- Begin ----------
  k.bijSpel(() => {
    beeld.n = 1; poolrond = bigrond = false;
    // Drie juwelen cadeau, nooit al een lijn
    const pak = k.kies([[0, 4, 5], [1, 3, 8], [2, 3, 7], [0, 5, 7], [1, 5, 6], [2, 4, 3]]);
    raster.n = pak.reduce<number>((s, i) => s | 1 << i, 0); juweel.n = 3; schud();
  });
  const klok = () => {
    const zet = (l: { aan(s?: number): void; uit(): void; is: boolean }, aan: boolean) => { if (aan !== l.is) { if (aan) l.aan(); else l.uit(); } };
    zet(variLicht, !druk() && (!!klaar.n || letter.vol || !over().length) || rondreis.loopt && pot.n > 0); zet(kopLicht, !druk() && !!kopAan.n || atlantis.m.loopt); zet(spinLicht, azie.loopt); zet(beeldLicht, africa.m.loopt && !africa.brand.length);
    k.na(0.2, klok);
  };
  k.bijBal(() => { tel(); g.gate("poort-b", true); g.gate("poort-c", true); g.gate("stop", false); klok(); });
  k.lamp("pijl-rechts", () => (slot.is && !druk() ? 2 : !druk() && !klaar.n && !bezig() && over().length && !letter.vol ? 2 : 0));

  k.regel(() => (eerste.n && g.balls.length ? "SKILL: SCOOP" : letter.vol ? "ATLANTIS IS LIT" : slot.is ? "LOCK AT RIGHT RAMP" : klaar.n ? `${DEEL[Math.max(0, nu())]} IS LIT` : kopAan.n && kop.n === 4 ? "HEAD: MULTIBALL" : over().length ? "RIGHT RAMP: CONTINENT" : "SUPER AT VARY-TARGET"));
  k.wil(() => {
    if (africa.m.loopt && !africa.brand.length) return ["idool", "vari"];
    if (atlantis.m.loopt && !atlantis.brand.length) return ["hoofd"];
    if (superjack.is) return ["super", "hoofd", "rechts"];
    if (druk()) return ["hoofd", "luik"];
    if (slot.is) return ["rechts", "lus-r"];
    if (kopAan.n && kop.n === 4) return ["hoofd"];
    if (letter.vol || klaar.n || extra.is || !over().length) return ["vari", "hoofd", "tempel", "luik"];
    return kopAan.n ? ["hoofd", "rechts", "tempel", "idool", "luik", "lus-boven"] : ["rechts", "tempel", "luik", "idool", "vari", "lus-l", "lus-boven"];
  });
  return { gewoon, ripoff, frog, atlantis, africa, antarctica, noord, azie, aussie, europa, zuid, rondreis, slot, superjack, miljoen, extra, letter, sprint, klaar, welk, gezien, kop, kopAan, geweest, raster, code, open, beeld, juweel, big, zin, bozo, eerste, skills, ronde, haal, rip, ripAan, som, blok, keus, special, pot, zerk };
};
const KOPTEKST = ["THE HEAD KNOWS", "ODDITORIUM", "BIGFOOT VALUE", "LIGHT LOCK", "MULTIBALL"];
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "ripleys", indeling: plan, mik, waarschuwingen: 1,
  punten: { bumper: 1_000, sling: 110, doel: 1_000, baan: 5_000, helling: 10_000, gat: 10_000, spinner: 1_000, onder: 1_000 },
  namen: {
    "lus-l": ["LINKERLUS", "LEFT ORBIT"], "lus-boven": ["BOVENLUS", "UPPER LOOP"], "lus-r": ["RECHTERLUS", "RIGHT ORBIT"], tempel: ["TEMPEL", "TEMPLE"], hoofd: ["STENEN KOP", "THE HEAD"], rechts: ["RECHTS OP", "RIGHT RAMP"], vari: ["SCHUIFDOEL", "VARY-TARGET"],
    luik: ["LUIK", "SCOOP"], bozo: ["LUIK RECHTS", "SCOOP SIDE"], super: ["SUPERBAAN", "SUPER LANE"], idool: ["BEELDJE", "IDOL"],
    ...Object.fromEntries(STEEN.map((id) => [id, ["GRAFSTEEN", "TOMBSTONE"]])), ...Object.fromEntries(BOVEN.map((id, i) => [id, [`BAAN ${i + 1}`, `LANE ${i + 1}`]])),
  } as Record<string, readonly [string, string]>,
  spel, uitleg,
});
