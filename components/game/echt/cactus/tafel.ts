// Cactus Canyon (Bally, 1998): vijf grote schoten, de goudmijn, de broers Bart en de duels. Vul de ster en het is High Noon.
// Continued (2012) staat op dezelfde kast met meer spel erop; wat daar anders is, hangt aan `door`.
import type { Kit, Tekst } from "../kit";
import { maakKast } from "../tafel";
import { vervolg } from "../continued/vervolg";
import { BOEF, GROOT, mik, PISTOOL, plan } from "./indeling";
import { uitleg } from "./uitleg";

export const NAAM: Record<string, string> = { lus: "BRONCO LOOP", rivier: "RIVER RESCUE", trein: "TRAIN", truc: "TRICK SHOT", bank: "BANK ROBBERY" };
const RAMPEN = ["rivier", "trein", "bank"], RANG = ["STRANGER", "PARTNER", "DEPUTY", "SHERIFF", "MARSHALL"], KANT = ["in-l", "in-r"];
/** Waarde van een Quick Draw en van een boef in High Noon, per rang. */
const SNEL = [500_000, 750_000, 1_000_000, 1_500_000, 2_000_000], KOP = [100_000, 250_000, 500_000, 1_000_000, 2_500_000];

export const maakSpel = (door: boolean) => (k: Kit) => {
  const { g } = k;
  k.bonusPer = 1_000; k.maxBonus = 9_999;
  const druk = () => !!k.multi?.loopt, rang = k.telling(), hoger = () => { if (rang.n < 4) rang.n++; k.zeg("YOUR RANK", RANG[rang.n], true); };
  k.bijSpel(() => { k.bonusTel = 100; Object.values(tel).forEach((t) => (t.n = 0)); });
  k.lamp(["rang-1", "rang-2", "rang-3", "rang-4", "rang-5"], (i) => (rang.n === i ? 1 : rang.n > i));

  // De ster: vijf punten, dan is het High Noon in de goudmijn
  const PUNT = ["goud", "stampede", "showdown", "bart3", "combo"], ster = k.rij({ lampen: PUNT.map((p) => `punt-${p}`), blijft: true, raak: () => g.cue("letters"), klaar: () => (door ? laatste.klaar() : noonOpen()) });
  const noonOpen = () => { noonAan.aan(); k.zeg("HIGH NOON IS LIT", "SHOOT THE MINE", true); };
  const punt = (p: string) => ster.raak(PUNT.indexOf(p));

  // Boeven springen alleen op als er een duel is
  let doelwit = BOEF[0], soort: "vuur" | "snel" = "snel";
  const plat = () => BOEF.forEach((id) => g.gate(id, false));
  k.bijSpel(plat); k.bijBal(plat);
  const gehad = k.rij({ lampen: BOEF, klaar: () => k.na(0.8, () => { if (!druk()) showdown.start(); }) });
  const top = () => SNEL[rang.n], nu = () => Math.round((50_000 + (top() - 50_000) * Math.min(1, duel.over / 20)) / 10_000) * 10_000;
  const duel = k.licht({ bij: BOEF, per: "bal", blijft: true, doe: (id) => {
    if (id !== doelwit) return;
    const n = nu();
    duel.uit();
    if (soort === "vuur") { k.prijs("GUNFIGHT WON", 750_000, "win", true, "flits"); return k.na(1.4, hoger); }
    k.prijs("QUICK DRAW", n, "win", true, "flits");
    bounty.aan();
    gehad.raak(BOEF.indexOf(id));
  } });
  const trek = (s: typeof soort, id = k.kies(BOEF.filter((_, i) => s === "vuur" || !gehad.vak[i]))) => {
    soort = s; doelwit = id;
    g.raise(id);
    duel.aan(s === "vuur" ? 6 : 20);
    k.zeg(s === "vuur" ? "GUNFIGHT" : "QUICK DRAW", s === "vuur" ? "ONE SHOT, 6 SECONDS" : top(), true);
    g.cue("mode");
    k.na(s === "vuur" ? 6.1 : 20.1, () => { if (!duel.is && !druk()) plat(); });
  };
  const vuur = k.licht({ lamp: KANT, bij: KANT, doe: () => { if (druk() || duel.is) vuur.aan(); else trek("vuur"); } });
  const snel = k.licht({ lamp: ["snel-l", "snel-r"], bij: KANT, doe: () => { if (druk() || duel.is) snel.aan(); else trek("snel"); } });
  k.bij(PISTOOL, () => { if (!snel.is && !druk()) { snel.aan(); k.zeg("QUICK DRAW IS LIT"); g.cue("bank"); } });

  // De broers Bart: 2, 4 en 6 keer raken
  /** Schoten op Bart die Continued voor iets anders gebruikt. */
  const extraAls: (() => boolean)[] = [];
  const broer = k.telling(), klap = k.telling(), wacht = k.telling(), verslagen = k.telling();
  k.bij("bart", () => {
    if (bounty.is || extraAls.some((f) => f()) || druk()) return;
    if (wacht.n) { wacht.n = 0; return k.prijs(`BART ${broer.n + 1} IS HERE`, 25_000, "mode"); }
    const b = Math.min(2, broer.n);
    if (++klap.n < [2, 4, 6][b]) return k.prijs("BART HIT", 120_000 + 5_000 * b, "bank");
    klap.n = 0; wacht.n = 1; broer.n++; verslagen.n++;
    k.prijs("BART DEFEATED", 200_000 + 50_000 * b, "win", true, "flits");
    vuur.aan();
    if (verslagen.n === 3) punt("bart3");
  });
  const bounty = k.licht({ lamp: ["bounty", "bounty-bart"], bij: "bart", doe: () => {
    const wat = k.kies(["bonus", "slot", "vuur", "snel", "rang", "bal", "geld", "geld", "geld"]);
    if (wat === "bonus") { k.bonus(1_000); k.zeg("BOUNTY", "BONUS + 1.000.000", true); }
    else if (wat === "slot") { slot.aan(); k.zeg("BOUNTY", "LOCK IS LIT", true); }
    else if (wat === "vuur") { vuur.aan(); k.zeg("BOUNTY", "GUNFIGHT IS LIT", true); }
    else if (wat === "snel") { snel.aan(); k.zeg("BOUNTY", "QUICK DRAW IS LIT", true); }
    else if (wat === "rang") hoger();
    else if (wat === "bal") { extra.aan(); k.zeg("BOUNTY", "EXTRA BALL IS LIT", true); }
    else return k.prijs("BOUNTY", k.kies([250_000, 500_000, 1_000_000]), "gift", true);
    g.cue("gift");
  } });

  // De goudmijn: licht aan, bal op slot, drie keer
  const lode = k.telling(), laag = k.telling(), keer = k.telling();
  const goud = k.multiball({ naam: "GOLD MINE", ballen: 3, jackpot: GROOT, punten: 500_000, redding: 12, begin: () => { lode.n = laag.n = 0; keer.n++; }, raak: (_, n) => { lode.n += 250_000; if (n % 5 === 0) laag.n++; ader.aan(); }, einde: () => ader.uit() });
  const ader = k.licht({ bij: "mijn", doe: () => { const n = lode.n * (1 + laag.n); lode.n = laag.n = 0; k.prijs("MOTHER LODE", n, "super", true, "flits"); punt("goud"); } });
  const extra = k.licht({ lamp: ["extra", "extra-mijn"], bij: "mijn", doe: () => k.extraBal() });
  const slot = k.licht({ bij: "mijn", doe: () => {
    if (druk() || noonAan.is) return slot.aan();
    const n = (g.locked.mijn ?? 0) + 1;
    if (n > 2) { k.houd = 1.6; return goud.start("mijn"); }
    k.houd = -1; g.cue("lock"); k.zeg(`BALL ${n} LOCKED`, undefined, true); g.serve(1); g.protect(6);
    if (door && !keer.n) slot.aan(); // in Continued branden het tweede en derde slot de eerste keer vanzelf
  } });
  let net = false; // het licht ging door dit schot aan, dus nog geen slot
  k.bij("mijn", () => { net = !slot.is && !noonAan.is && !druk() && k.houd === 0.9; if (net) k.na(0.05, () => { slot.aan(); k.prijs("LOCK IS LIT", 50_000); }); });

  // De vijf grote schoten: drie keer elk, dan slaat de kudde op hol
  const tel = Object.fromEntries(GROOT.map((s) => [s, k.telling()])), heet = () => GROOT[Math.floor(g.time / 4) % 5];
  GROOT.forEach((s) => k.lamp([1, 2, 3].map((i) => `${s}-${i}`), (i) => (stampede.loopt ? (heet() === s ? 2 : 0) : tel[s].n > i)));
  const stampede = k.multiball({ naam: "STAMPEDE", ballen: door ? 4 : 3, begin: () => punt("stampede"), einde: () => GROOT.forEach((s) => (tel[s].n = 0)) });
  const polly = k.modus({ naam: "SAVE POLLY", sec: 30, schoten: ["rivier", "bank"], nodig: 5, punten: 100_000, klaar: () => { if (gered.n++) { k.bonusKeer += 5; k.zeg("BONUS + 5X", undefined, true); } else { extra.aan(); k.zeg("POLLY IS SAVED", "EXTRA BALL IS LIT", true); } }, af: () => k.zeg("TOO LATE") });
  const gered = k.telling();
  // Continued: elke helling heeft zijn eigen opdracht
  const jacht = k.modus({ naam: "RIVER CHASE", sec: 30, schoten: RAMPEN, nodig: 3, punten: 100_000, erbij: 50_000, af: () => k.zeg("THEY GOT AWAY") });
  const overval = k.modus({ naam: "BANK ROBBERY", sec: 30, schoten: RAMPEN, nodig: 3, elk: true, punten: 250_000, erbij: 250_000, af: () => k.zeg("THEY GOT AWAY") });
  const opdracht: Record<string, typeof polly> = door ? { rivier: jacht, trein: polly, bank: overval } : { rivier: polly, trein: polly, bank: polly }, bezig = () => polly.loopt || jacht.loopt || overval.loopt;
  const keten = k.telling("bal"), combos = k.telling(), combo = k.licht({ bij: GROOT, blijft: true, per: "bal", doe: () => {} });
  k.bij("trein", () => { if (polly.loopt) { polly.over += 5; k.zeg("TRAIN STOPPED", "+5 SECONDS"); } });
  k.bij(GROOT, (s) => {
    const over = combo.is;
    combo.uit(); combo.aan(5);
    if (noon.loopt) return k.prijs("JACKPOT", 100_000, "jackpot");
    if (stampede.loopt) return s === heet() ? k.prijs("STAMPEDE JACKPOT", 500_000, "jackpot", true, "flits") : k.prijs("STAMPEDE", 250_000, "bank");
    if (druk()) return;
    if (over) { k.punt(75_000 + 25_000 * keten.n++); if (++combos.n === 10) punt("combo"); } else keten.n = 0;
    const t = tel[s];
    if (t.n < 3) t.n++;
    if (!bezig() || s === "lus" || s === "truc") { k.prijs(NAAM[s], 75_000 + 25_000 * t.n); if (over) k.zeg(`COMBO ${combos.n}`, 50_000 + 25_000 * keten.n); }
    if (GROOT.every((x) => tel[x].n >= 3)) { [polly, jacht, overval].forEach((m) => m.stop()); return stampede.start(); }
    if (t.n === 3 && RAMPEN.includes(s) && !klaar.has(s) && !bezig()) { klaar.add(s); opdracht[s].start(); }
  });
  const klaar = new Set<string>();
  k.bijSpel(() => klaar.clear());

  // Showdown: alle vier de boeven tegelijk. High Noon: twintig stuks voor de tijd om is
  const showdown = k.multiball({ naam: "SHOWDOWN", ballen: 2, begin: () => { duel.uit(); g.raise(...BOEF); punt("showdown"); }, einde: () => { plat(); } });
  const om = k.rij({ lampen: BOEF.map((b) => `om-${b}`), klaar: () => { if (g.balls.length < 3) { g.serve(1); k.zeg("ONE MORE BALL", undefined, true); } else g.protect(10); k.na(0.8, () => { if (showdown.loopt) g.raise(...BOEF); }); } });
  k.bij(BOEF, (id) => { if (!showdown.loopt) return; k.prijs("BAD GUY", g.balls.length > 2 ? 450_000 : 300_000, "jackpot", true); om.raak(BOEF.indexOf(id)); });
  const noonAan = k.licht({ lamp: "noon", bij: "mijn", doe: () => { k.houd = 1.6; const sec = 30 + boeven.n; corral.start("mijn"); noon.start(sec); g.protect(sec); } }), boeven = k.telling();
  const corral = k.multiball({ naam: "HIGH NOON", ballen: 4, begin: () => g.raise(...BOEF), einde: () => plat() });
  const uit = () => { noon.stop(); corral.stop(); ster.leeg(); combos.n = verslagen.n = broer.n = 0; gehad.leeg(); };
  const noon = k.modus({ naam: "HIGH NOON", sec: 30, schoten: BOEF, nodig: 20, punten: 0, raak: (id) => { k.punt(door ? 2_500_000 : KOP[rang.n]); k.na(0.6, () => { if (corral.loopt) g.raise(id); }); }, klaar: () => { k.na(1.2, () => k.prijs("YOU WIN", 20_000_000, "super", true, "flits")); uit(); }, af: uit });
  k.bij(BOEF, () => { if (!noon.loopt) boeven.n++; });

  const laatste = door ? vervolg(k, { bezig, extraAls, noonOpen, naLus: () => tel.lus.n >= 3 && tel.truc.n >= 3 }) : { klaar: () => {}, wil: () => null, stand: null };

  // Bovenin: eerst het eerste schot, daarna je bonus
  const eerste: [string, () => void][] = [["LIGHT QUICK DRAW", () => snel.aan()], ["1.000.000", () => k.punt(1_000_000)], ["LIGHT GUNFIGHT", () => vuur.aan()], ["RANK UP", () => { if (rang.n < 4) rang.n++; }], ["LIGHT BOUNTY", () => bounty.aan()], ["LOCK IS LIT", () => slot.aan()], ["BONUS X", () => { k.bonusKeer++; }]];
  const boven = k.rij({ lampen: ["boven-1", "boven-2"], bij: ["boven-1", "boven-2"], schuif: true, klaar: () => { k.bonusKeer++; k.zeg(`BONUS ${k.bonusKeer}X`); g.cue("bank"); } });
  k.bij(["boven-1", "boven-2"], () => { if (!k.begin) return; const [wat, doe] = eerste[Math.floor(g.time * 3) % eerste.length]; doe(); k.zeg("SKILL SHOT", wat, true, "flits"); g.cue("skill"); });

  k.bij([...GROOT, ...BOEF, "bart", "mijn", "kroes", ...PISTOOL, "b1", "b2", "b3"], () => k.bonus());
  k.regel(() => (duel.is ? `${soort === "vuur" ? "GUNFIGHT" : "QUICK DRAW"} ${Math.ceil(duel.over)}` : null));
  k.lamp(BOEF, (i) => (duel.is && doelwit === BOEF[i] ? 3 : showdown.loopt || noon.loopt ? 2 : +gehad.vak[i]));
  k.lamp(["pijl-bart", "pijl-mijn", "pijl-kroes"], () => 1); k.lamp(PISTOOL, () => !snel.is);
  k.lamp("jackpot", () => (druk() ? 2 : 0)); k.lamp(GROOT.map((s) => `combo-${s}`), () => (combo.is ? 2 : 0));
  // De rechter lus draait door naar de baantjes bovenin
  k.bij("truc", () => { g.gate("klep", true); k.na(2.5, () => g.gate("klep", false)); });
  k.lamp(GROOT.map((s) => `pijl-${s}`), () => (stampede.loopt || noon.loopt ? 2 : 1));
  k.wil(() => {
    const nog = laatste.wil();
    if (nog) return nog;
    if (duel.is) return [doelwit];
    if (noon.loopt || showdown.loopt) return BOEF.filter((b) => !g.isDown(b));
    if (goud.loopt) return lode.n >= 1_000_000 ? ["mijn"] : GROOT;
    if (stampede.loopt) return [heet()];
    if (noonAan.is || extra.is) return ["mijn"];
    if (polly.loopt) return ["rivier", "bank"];
    if (jacht.loopt || overval.loopt) return (jacht.loopt ? jacht : overval).schoten;
    if (bounty.is) return ["bart"];
    return (g.locked.mijn ?? 0) + +slot.is > 0 ? ["mijn"] : GROOT.filter((s) => tel[s].n < 3).sort((a, b) => tel[b].n - tel[a].n);
  });
  return { rang, ster, duel, trek, vuur, snel, gehad, bounty, broer, klap, wacht, goud, ader, lode, slot, extra, tel, stampede, polly, combo, combos, keten, showdown, noon, noonAan, corral, boven, jacht, overval, meer: laatste.stand };
};
export const spel = maakSpel(false);
export type Staat = ReturnType<typeof spel>;

export const punten = { bumper: 5_000, sling: 1_000, doel: 10_000, baan: 5_000, helling: 10_000, gat: 10_000, spinner: 1_000, onder: 5_000 };
export const namen: Record<string, Tekst> = {
  lus: ["BRONCO LOOP", "BRONCO LOOP"], rivier: ["DE RIVIER", "RIVER RAMP"], trein: ["DE TREIN", "TRAIN RAMP"], truc: ["DE STEEG", "TRICK SHOT"], bank: ["DE BANK", "BANK RAMP"], mijn: ["GOUDMIJN", "GOLD MINE"], bart: ["BART", "BART"],
  ...Object.fromEntries(BOEF.map((b): [string, Tekst] => [b, ["DE BOEF", "BAD GUY"]])),
};
export const vrij = Object.fromEntries(BOEF.map((b) => [b, (_: Staat, k: Kit) => k.g.raise(b)]));

export const kast = maakKast<Staat>({ slug: "cactus", indeling: plan, mik, punten, namen, spel, uitleg, vrij });
