// Godzilla (Stern, 2021, Pro): vecht tegen monsters, sloop het gebouw en de brug, stop de tanks en laad de hittestraal.
// De aantallen komen uit de rulesheet van de maker, zie bron in lijst.ts.
import type { Kit, Modus, Multi, Tekst } from "../kit";
import { maakKast } from "../tafel";
import { mik, plan, SCHILD, TANKPLEK } from "./indeling";
import { uitleg } from "./uitleg";

const M = 1_000_000, TRAP = ["trap-l", "trap-r"], SCHOTEN = ["links", "trap-l", "brug", "gebouw", "draai", "trap-r", "lus", "mecha", "schep"], MUUR = [...SCHILD, "mecha"], SPIN = ["draai-l", "draai-m", "draai-r"];
/** Wat de hittestraal kan raken: alles behalve de gaten. */
const STRAAL = ["links", "trap-l", "brug", "draai", "trap-r", "mecha", ...SCHILD], ORANJE = ["links", "trap-l", "draai", "mecha", "gebouw"];
/** De tanks rijden van links en van rechts naar de brug. */
const PAD = [["links", "trap-l", "brug"], ["schep", "trap-r", "draai", "brug"]];
type Tank = { pad: string[]; i: number; tot: number };

export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = 100_000; k.maxBonus = 60;
  const druk = () => !!k.multi?.loopt;

  // ---------- Afschieten: de bal valt links achter de kleine flipper ----------
  k.bij("skill", () => { if (k.begin) k.prijs("SKILL SHOT", 6 * M, "skill", true, "flits"); });

  // ---------- De stad: monster, tanks en brug. Elk zet de Destruction Jackpot klaar: eerst het gebouw, dan de lus ----------
  const stad = k.rij({ lampen: ["stad-1", "stad-2", "stad-3"], blijft: true, klaar: () => {} }), schade = k.telling();
  const verwoest = k.licht({ bij: "gebouw", doe: () => { k.houd = 1.4; inslag.aan(12); k.zeg("DESTRUCTION JACKPOT", "SHOOT THE LOOP", true); g.cue("letters"); } });
  const inslag = k.licht({ bij: "lus", doe: () => k.prijs("DESTRUCTION JACKPOT", (5 + schade.n) * M, "super", true, "flits") });
  const raakStad = (i: number) => { schade.n++; stad.raak(i); verwoest.aan(); };

  // ---------- Het gebouw: vier verdiepingen ----------
  const keerG = k.telling(), som = k.telling("bal");
  const godzilla: Multi = k.multiball({
    naam: "GODZILLA MULTIBALL", ballen: 3, jackpot: ["links", "trap-l", "brug", "draai", "trap-r", "mecha"], get punten() { return 500_000 * keerG.n; }, erbij: 250_000, redding: 12,
    super: { na: 6, schot: "gebouw", get punten() { return som.n; } },
    begin: () => { keerG.n++; som.n = 0; }, raak: (_, n) => { som.n += 500_000 * keerG.n + 250_000 * (n - 1); if (n === 6) k.na(1, () => k.zeg("SUPER JACKPOT", "SHOOT THE BUILDING", true)); }, einde: () => sloop.leeg(),
  });
  k.bij("gebouw", () => { if (godzilla.loopt && !godzilla.superAan && !godzilla.n) som.n = 0; });
  const klaarG = k.licht({ bij: "gebouw", doe: () => { if (druk() || inslag.is) return klaarG.aan(); k.houd = 1.6; godzilla.start(); } });
  const sloop = k.rij({ lampen: ["laag-1", "laag-2", "laag-3", "laag-4"], blijft: true, klaar: () => { klaarG.aan(); g.cue("letters"); k.zeg("BUILDING 0%", "SHOOT THE BUILDING", true); } });
  const beuk = (lagen: number[]) => {
    const i = lagen.find((x) => !sloop.vak[x]);
    if (i === undefined || godzilla.loopt || klaarG.is) return;
    sloop.raak(i);
    if (!sloop.vol) k.prijs(`BUILDING ${100 - 25 * sloop.n}%`, 250_000);
  };
  k.bij(TRAP, () => beuk([0, 1, 2])); // de hellingen komen bovenin, een schot op het gebouw onderin
  k.bij("gebouw", () => beuk([3, 2, 1]));
  k.lamp(Array.from({ length: 8 }, (_, i) => `raam-${i + 1}`), (i) => (godzilla.loopt ? (godzilla.superAan ? 3 : i < godzilla.n) : klaarG.is ? 2 : sloop.vak[i >> 1]));

  // ---------- De robot: twintig draaien, drie keer het schild, en nog eens door de spinner ----------
  const fase = k.telling(), toeren = k.telling(), keerM = k.telling(), ronde = k.telling("bal"), top = k.telling("bal");
  const nog = new Set<string>(), schild = k.rij({ lampen: ["schild-1", "schild-2", "schild-3"], blijft: true, klaar: () => { fase.n = 3; g.cue("letters"); k.zeg("SHIELD DOWN", "SHOOT THE SPINNER", true); } });
  let beurt: "jackpot" | "schild" | "laad" | "super" = "jackpot";
  const vers = () => { beurt = "jackpot"; ronde.n = 1; ["trap-l", "trap-r", "gebouw"].forEach((s) => nog.add(s)); };
  k.bij("draai-r", () => { if (!fase.n && !druk() && ++toeren.n >= 20 + 10 * keerM.n) { fase.n = 1; toeren.n = 0; g.cue("mode"); k.zeg("MECHAGODZILLA", "IS ONLINE", true); } });
  const mecha: Multi = k.multiball({
    naam: "MECHAGODZILLA", ballen: 3, jackpot: () => (beurt === "schild" ? MUUR : beurt === "jackpot" ? [...nog] : []), get punten() { return (M + 500_000 * keerM.n + 250_000 * mecha.n) * ronde.n; }, redding: 12,
    begin: () => { keerM.n++; vers(); },
    raak: (id) => {
      if (beurt === "jackpot") { nog.delete(id); beurt = "schild"; } else if (nog.size) { ronde.n++; beurt = "jackpot"; } else {
        beurt = "laad"; top.n = 4 * (M + 500_000 * keerM.n + 250_000 * mecha.n);
        laad.aan(15); k.na(1, () => k.zeg("SHOOT THE SPINNERS", "SUPER GOES UP", true));
      }
    },
    einde: () => { fase.n = 0; schild.leeg(); laad.uit(); kroon.uit(); },
  });
  const laad = k.licht({ bij: ["links", "draai", "mecha", ...SPIN], blijft: true, per: "bal", doe: (id) => { if (SPIN.includes(id)) { k.punt(350_000); top.n += 500_000; } } });
  const kroon = k.licht({ bij: "mecha", per: "bal", doe: () => { k.prijs("SUPER JACKPOT", top.n, "super", true, "flits"); vers(); } });
  k.bij(MUUR, (id) => {
    if (druk()) return;
    const i = MUUR.indexOf(id);
    if (fase.n === 1 && i === 2) { fase.n = 2; schild.leeg(); g.cue("bank"); k.zeg("SHIELD UP", "HIT ALL 3 TARGETS", true); }
    else if (fase.n === 2 && !schild.vak[i]) { schild.raak(i); if (!schild.vol) k.prijs("SHIELD HIT", 500_000); }
    else if (fase.n === 3 && i === 2) mecha.start();
  });
  k.lamp(["robot-1", "robot-2", "robot-3"], (i) => (mecha.loopt ? 2 : fase.n ? (fase.n === 3 ? 3 : 1) : toeren.n >= [1, 8, 15][i]));
  k.lamp(SCHILD, (i) => (mecha.loopt ? (beurt === "schild" ? 2 : 0) : fase.n === 2 ? (schild.vak[i] ? 1 : 2) : fase.n === 3));

  // ---------- Tien tanks, en dan de aanval ----------
  const tanks = k.telling(), keerT = k.telling(), kapot = k.telling(), golf = k.telling(), inGolf = k.telling("bal"), buit = k.telling("bal"), maal = k.telling("bal", 3), nodigT = () => 10 + 5 * keerT.n;
  let plek: string[] = [], colonne: Tank[] = [];
  const nieuw = () => k.kies(TANKPLEK.filter((s) => !plek.includes(s))), tank = (): Tank => ({ pad: k.kies(PAD), i: 0, tot: g.time + 8 });
  k.bijSpel(() => { plek = ["trap-l", "trap-r"]; colonne = []; });
  const prijsTank = (id: string) => { const t = colonne.find((x) => x.pad[x.i] === id); return t ? Math.max(1.5 * M, 2.5 * M + 150_000 * kapot.n - 500_000 * t.i) : 0; };
  const aanval: Multi = k.multiball({
    naam: "TANK ATTACK", ballen: 2, jackpot: () => colonne.map((t) => t.pad[t.i]), get punten() { return prijsTank(k.laatst); }, redding: 12,
    begin: () => { keerT.n++; inGolf.n = buit.n = 0; maal.n = 3; colonne = [{ pad: PAD[0], i: 0, tot: g.time + 10 }, { pad: PAD[1], i: 1, tot: g.time + 12 }]; },
    raak: (id) => {
      buit.n += prijsTank(id); kapot.n++;
      colonne = [...colonne.filter((t) => t.pad[t.i] !== id), tank()];
      if (++inGolf.n >= Math.min(8, 4 + golf.n)) { inGolf.n = 0; golf.n++; superT.aan(); k.na(1, () => k.zeg("SUPER JACKPOT", "HIT THE MASER", true)); }
    },
    einde: () => { colonne = []; tanks.n = 0; plek = ["links", "draai"]; superT.uit(); raakStad(1); },
  });
  const superT = k.licht({ lamp: "maser", bij: "maser", per: "bal", doe: () => { k.prijs("SUPER JACKPOT", (M + buit.n / 2) * maal.n, "super", true, "flits"); buit.n = 0; maal.n = 3; } });
  const klaarT = k.licht({ lamp: "tank-klaar", bij: "schep", doe: () => { if (druk() || strijdt()) return klaarT.aan(); k.houd = 1.6; aanval.start(); } });
  k.bij(TANKPLEK, (id) => {
    if (aanval.loopt || klaarT.is || !plek.includes(id)) return;
    plek = [...plek.filter((s) => s !== id), nieuw()];
    k.prijs(`TANK ${++tanks.n} OF ${nodigT()}`, 500_000);
    if (tanks.n >= nodigT()) { klaarT.aan(); g.cue("letters"); k.zeg("TANK ATTACK IS LIT", "SHOOT THE HOLE", true); }
  });
  k.lamp(Array.from({ length: 10 }, (_, i) => `tank-${i + 1}`), (i) => (klaarT.is ? 2 : aanval.loopt ? 0 : tanks.n * 10 > i * nodigT()));
  k.lamp(TANKPLEK.map((s) => `t-${s}`), (i) => (aanval.loopt ? (colonne.some((t) => t.pad[t.i] === TANKPLEK[i]) ? 3 : 0) : !klaarT.is && plek.includes(TANKPLEK[i]) ? 1 : 0));

  // ---------- De brug: vier keer raken, dan de helling die knippert ----------
  const tikken = k.telling(), barst = k.telling(), keerB = k.telling(), waarde = k.telling("bal", M), goed = k.telling("bal");
  let deel: "enkel" | "dubbel" | "super" = "enkel", bal = false;
  const brugAan = k.licht({ bij: "brug", blijft: true, doe: () => {
    if (druk()) return;
    if (++barst.n < 4) return k.prijs(`BRIDGE ${100 - 25 * barst.n}%`, 500_000, "bank", true);
    brugAan.uit();
    const i = k.kies([0, 1]);
    brugUit[i].aan(); g.cue("letters");
    k.zeg("BRIDGE OUT", `SHOOT THE ${i ? "RIGHT" : "LEFT"} RAMP`, true);
  } });
  const brugUit = TRAP.map((s) => k.licht({ bij: s, doe: () => { if (druk()) brugUit[TRAP.indexOf(s)].aan(); else brug.start(); } }));
  const brug: Multi = k.multiball({
    naam: "BRIDGE ATTACK", ballen: 2, jackpot: () => (deel === "enkel" ? ORANJE : deel === "dubbel" ? ["brug"] : []), get punten() { return waarde.n * (deel === "dubbel" ? 2 : 1); }, redding: 12,
    begin: () => { keerB.n++; waarde.n = M; goed.n = 0; deel = "enkel"; bal = false; },
    raak: () => {
      if (++goed.n < (deel === "enkel" ? 4 : 2)) return;
      goed.n = 0;
      if (deel === "enkel") { deel = "dubbel"; k.na(1, () => k.zeg("DOUBLE JACKPOT", "HIT THE BRIDGE", true)); } else { deel = "super"; superB.aan(15); k.na(1, () => k.zeg("SUPER JACKPOT", "SHOOT THE RIGHT RAMP", true)); }
    },
    einde: () => { barst.n = tikken.n = 0; superB.uit(); raakStad(2); },
  });
  const superB = k.licht({ bij: "trap-r", blijft: true, per: "bal", doe: () => { k.prijs("SUPER JACKPOT", 6 * waarde.n, "super", true, "flits"); if (!bal) { bal = true; g.serve(1); } } });
  k.bij("trap-r", () => { if (brug.loopt && deel !== "super") { waarde.n += 250_000; k.zeg("JACKPOT GOES UP", waarde.n); } });
  k.lamp(["brug-1", "brug-2", "brug-3", "brug-4"], (i) => (brug.loopt ? 2 : brugUit.some((x) => x.is) ? 3 : barst.n > i ? 1 : brugAan.is ? 2 : 0));

  // ---------- De schotel ----------
  const tik = k.telling(), alle = k.telling(), grens = k.telling("spel", 5), neer = k.telling();
  const schotel = k.licht({ lamp: "aanval", bij: "b1", per: "bal", doe: () => {
    neer.n++; grens.n += 3;
    k.prijs(`SAUCER ${neer.n} DOWN`, 2 * M + 100_000 * alle.n, "win", true, "flits");
    alle.n = Math.floor(alle.n / 4);
    if (neer.n === 3) k.na(1.2, () => k.extraBal());
  } });
  k.bij("b1", () => { alle.n++; if (!schotel.is && ++tik.n >= grens.n) { tik.n = 0; schotel.aan([10, 8, 6, 5, 4][Math.min(4, neer.n)]); g.cue("mode"); k.zeg("SAUCER ATTACK", "HIT IT AGAIN", true); } });
  k.lamp(["schotel-1", "schotel-2", "schotel-3"], (i) => neer.n > i);

  // ---------- Monsters: allebei de hellingen, en dan het gat ----------
  const MONSTER = ["GIGAN", "MEGALON"], NODIG = [8, 7], klappen = [0, 0], verslagen = [false, false];
  let nr = 0, kiest = false, basis = 0, waar = "trap-l", tot = 0, reeks = 0, rest = 0, lopend = false;
  const gigan: Modus = k.modus({ naam: "GIGAN", sec: 60, schoten: TRAP, get nodig() { return NODIG[0] - basis; }, get punten() { const combo = TRAP.includes(k.geraakt.at(-2) ?? "") && k.geraakt.at(-2) !== k.laatst; return (M + 500_000 * (basis + gigan.n - 1)) * (combo ? 2 : 1) * (basis + gigan.n >= NODIG[0] ? 2 : 1); }, raak: () => slag(0), klaar: () => gewonnen(0), af: () => over() });
  const megalon: Modus = k.modus({ naam: "MEGALON", sec: 60, schoten: () => waar, get nodig() { return NODIG[1] - basis; }, get punten() { return 4 * M * Math.min(5, reeks + 1) + (basis + megalon.n >= NODIG[1] ? 10 * M : 0); }, raak: () => { slag(1); reeks++; ander(); }, klaar: () => gewonnen(1), af: () => over() });
  const strijd = [gigan, megalon], strijdt = () => strijd.some((m) => m.loopt), ander = () => { waar = k.kies(["links", "trap-l", "brug", "gebouw", "draai", "trap-r", "mecha"].filter((s) => s !== waar)); tot = g.time + (megalon.over > 20 ? 11 : 8); };
  const slag = (i: number) => { klappen[i]++; rest = strijd[i].over; };
  const over = () => { lopend = false; klaarS.aan(); k.zeg("TIME IS UP", "TRY AGAIN", true); };
  const gewonnen = (i: number) => {
    lopend = false; verslagen[i] = true;
    const sec = Math.floor(rest);
    k.na(1.4, () => k.prijs("TIME BONUS", 500_000 * sec, "bonus", true));
    raakStad(0);
    if (verslagen.every(Boolean)) { klappen.fill(0); verslagen.fill(false); }
  };
  const begin = (i: number) => { nr = i; basis = klappen[i]; lopend = true; reeks = 0; strijd[i].start(); if (i) ander(); };
  const kant = k.rij({ lampen: ["strijd-1", "strijd-2"], bij: TRAP, als: () => !strijdt() && !klaarS.is && !kiest, klaar: () => { klaarS.aan(); g.cue("letters"); k.zeg("BATTLE IS LIT", "SHOOT THE HOLE", true); } });
  const naam = () => k.zeg(`FIGHT ${MONSTER[nr]}`, "FLIPPERS CHOOSE", true);
  const klaarS = k.licht({ lamp: "gevecht", bij: "schep", doe: () => {
    if (druk() || klaarT.is) return klaarS.aan();
    if (verslagen[nr]) nr = 1 - nr;
    k.houd = 3; kiest = true;
    naam();
    k.na(2.6, () => { kiest = false; begin(nr); });
  } });
  k.bijFlip(() => { if (kiest && !verslagen[1 - nr]) { nr = 1 - nr; naam(); } });
  k.bijSpel(() => { klappen.fill(0); verslagen.fill(false); nr = k.kies([0, 1]); lopend = kiest = false; });
  k.bijBal(() => { if (lopend || kiest) klaarS.aan(); lopend = kiest = false; });
  k.lamp(Array.from({ length: 8 }, (_, i) => `slag-${i + 1}`), (i) => (strijdt() ? (klappen[nr] > i ? 1 : i < NODIG[nr] ? 3 : 0) : klappen[nr] > i));

  // ---------- De hittestraal: de middelste spinner laadt hem op ----------
  const lading = k.telling(), VOL = 36;
  let vuurt = 0, koud: Multi | null = null;
  k.bij("draai-m", () => { if (koud || lading.n >= VOL) return; if (++lading.n === VOL) { vuurt = g.time + 1.5; g.cue("letters"); k.zeg("HEAT RAY READY", undefined, true); } });
  const straal = () => {
    const raak = STRAAL.filter((s) => k.waard(s) > 0);
    if (!raak.length || k.begin) return;
    lading.n = 0; koud = k.multi;
    g.cue("super");
    k.zeg("HEAT RAY", raak.length > 1 ? `${raak.length} SHOTS` : "1 SHOT", true, "flits");
    raak.forEach((s, i) => k.na(0.9 + i * 0.35, () => { if (k.waard(s) > 0) g.add(k.hit("ramp", s, 1)); }));
  };
  k.lamp(["straal-1", "straal-2", "straal-3"], (i) => (lading.n >= VOL ? 3 : lading.n >= (i + 1) * 12));

  // ---------- De lus met de bovenflipper ----------
  const lussen = k.telling(), achter = k.telling("bal");
  let laatste = -9;
  k.bij("lus", () => {
    achter.n = g.time - laatste < 7 ? Math.min(10, achter.n + 1) : 1;
    laatste = g.time; lussen.n++;
    if (g.time - inslagOp > 1) k.prijs(achter.n > 1 ? `BIG LOOP ${achter.n}X` : "BIG LOOP", Math.min(750_000, 350_000 + 10_000 * lussen.n) * achter.n);
  });
  let inslagOp = -9;

  // ---------- Loopt steeds mee ----------
  const kijk = () => {
    g.gate("wissel", !k.begin); // bij het afschieten valt de bal achter de bovenflipper langs
    if (inslag.is) inslagOp = g.time;
    if (mecha.loopt && beurt === "laad" && !laad.is) { beurt = "super"; kroon.aan(20); k.zeg("SUPER JACKPOT", "SHOOT THE SPINNER", true); }
    if (mecha.loopt && beurt === "super" && !kroon.is) vers();
    if (brug.loopt && deel === "super" && !superB.is) { deel = "enkel"; waarde.n += 750_000; }
    if (aanval.loopt) for (const t of [...colonne]) if (g.time > t.tot) {
      if (t.i < t.pad.length - 1) { t.i++; t.tot = g.time + 8; } else { maal.n = Math.max(1, maal.n - 1); colonne = [...colonne.filter((x) => x !== t), tank()]; k.zeg("TANK FIRES", `SUPER IS NOW ${maal.n}X`); }
    }
    if (megalon.loopt && g.time > tot) { reeks = 0; ander(); }
    if (koud && !koud.loopt) koud = null;
    if (lading.n >= VOL && g.time > vuurt) straal();
    k.na(0.05, kijk);
  };
  k.bijBal(kijk);

  const ALLES = [...SCHOTEN, ...SCHILD, ...SPIN, "maser", "b1", "in-l", "in-r"];
  k.bij(ALLES, () => { if (!brugAan.is && !brugUit.some((x) => x.is) && !druk() && ++tikken.n >= 50 + 25 * keerB.n) { tikken.n = 0; barst.n = 0; brugAan.aan(); g.cue("bank"); k.zeg("ATTACK THE BRIDGE"); } });
  k.bij([...SCHOTEN, ...SCHILD, "maser", "b1"], () => k.bonus());

  const dicht = () => godzilla.loopt || klaarG.is;
  k.lamp("pijl-gebouw", () => +!dicht()); k.lamp(["pijl-trap-l", "pijl-trap-r"], () => +(!dicht() && !(sloop.vak[0] && sloop.vak[1] && sloop.vak[2])));
  k.lamp("pijl-mecha", () => (!druk() && (fase.n === 1 || fase.n === 3 || (fase.n === 2 && !schild.vak[2])) ? 2 : 1)); k.lamp("pijl-draai", () => 1);
  k.wil(() => {
    if (inslag.is) return ["lus"];
    if (verwoest.is) return ["gebouw"];
    if (druk() || strijdt()) return [];
    const uit = brugUit.findIndex((x) => x.is);
    if (uit >= 0) return [TRAP[uit]];
    if (fase.n) return fase.n === 2 ? MUUR.filter((_, i) => !schild.vak[i]) : ["mecha"];
    if (schotel.is) return ["b1"];
    if (!keerM.n && toeren.n > 5) return ["mecha"];
    if (klaarT.is || klaarS.is) return ["schep"];
    if (klaarG.is) return ["gebouw"];
    if (brugAan.is) return ["brug"];
    if (tanks.n >= nodigT() - 3) return plek;
    return kant.n || !sloop.vak[0] ? [...TRAP.filter((_, i) => !kant.vak[i]), "mecha"] : ["gebouw", "mecha", "draai"];
  });
  return { stad, verwoest, inslag, godzilla, klaarG, sloop, som, keerG, fase, toeren, schild, mecha, tanks, klaarT, aanval, superT, tikken, barst, brugAan, brugUit, brug, schotel, tik, neer, kant, klaarS, begin, klappen, gigan, megalon, lading, kapot, zetTanks: (p: string[]) => { plek = p; } };
};
export type Staat = ReturnType<typeof spel>;

const namen: Record<string, Tekst> = {
  links: ["LINKER BAAN", "LEFT LANE"], "trap-l": ["LINKS OMHOOG", "LEFT RAMP"], brug: ["DE BRUG", "THE BRIDGE"], gebouw: ["HET GEBOUW", "THE BUILDING"], draai: ["SPINNER", "SPINNER"], "trap-r": ["RECHTS OMHOOG", "RIGHT RAMP"], lus: ["DE LUS", "BIG LOOP"],
  "schild-1": ["HET SCHILD", "THE SHIELD"], "schild-2": ["HET SCHILD", "THE SHIELD"], mecha: ["DE ROBOT", "THE ROBOT"], schep: ["HET GAT", "THE HOLE"], b1: ["DE SCHOTEL", "THE SAUCER"], maser: ["DE MASER", "THE MASER"],
};
export const kast = maakKast<Staat>({
  slug: "godzilla", indeling: plan, mik, namen, spel, uitleg,
  punten: { bumper: 50_000, sling: 10_000, doel: 100_000, baan: 50_000, helling: 100_000, gat: 100_000, spinner: 25_000, onder: 10_000 },
});
