// NBA (Stern, 2009): drie manieren om te scoren op de ring, zes All-Star-spellen rond de draaischijf, en zes kampioensringen naar de finale.
import type { Kit, Tekst } from "../kit";
import { maakKast } from "../tafel";
import { ALL, mik, MVP, plan, STAR, ZEVEN } from "./indeling";
import { uitleg } from "./uitleg";

const K = 1_000, M = 1_000_000, KRING = ["ON FIRE", "FAST BREAK", "REBOUND", "ALL STAR", "TRIPLE DOUBLE", "SUPERSTAR"], MAND = ["2 POINT SHOT", "JUMP SHOT", "FREE THROW"], HORSE = "HORSE";
/** Zes van de zeven schoten, zonder het N-B-A-gat: daar kan een multiball beginnen. */
const REEKS = ZEVEN.filter((x) => x !== "nba"), n0 = (n: number, voor: string) => Array.from({ length: n }, (_, i) => `${voor}-${i + 1}`);

export const spel = (k: Kit) => {
  const { g } = k, druk = () => !!k.multi?.loopt || g.inPlay > 1;
  k.bonusPer = 10 * K;

  // ---------- Zes kampioensringen, en dan de finale ----------
  const kringen = k.rij({ lampen: n0(6, "kring"), blijft: true, raak: (i) => { g.cue("win"); k.na(1.3, () => k.zeg(KRING[i], "RING IS LIT", true)); }, klaar() {} });
  const eerste = k.telling("spel", M), finale = k.multiball({ naam: "NBA FINALS", ballen: 4, redding: 60, begin: () => { eerste.n = M; tijd.start(); } });
  const tijd = k.modus({ naam: "NBA FINALS", sec: 60, schoten: [], punten: 0, af: () => { finale.stop(); kringen.leeg(); g.saveLeft = Math.min(g.saveLeft, 3); k.zeg("FINAL BUZZER", undefined, true, "flits"); g.cue("super"); } });

  // ---------- M-V-P: alles telt dubbel ----------
  const dubbel = k.licht({ bij: [], per: "bal", doe() {} });
  const mvp = k.rij({ lampen: n0(3, "letter"), bij: MVP, per: "bal", punten: 10 * K, klaar: () => { dubbel.aan(20); k.zeg("M-V-P", "2X SCORING", true); g.cue("super"); k.na(1.2, () => MVP.forEach((id) => g.raise(id))); } });
  k.bijBal(() => MVP.forEach((id) => g.raise(id)));

  // ---------- De ring: stalen helling, doorzichtige helling en vrije worp ----------
  const waarde = k.telling("bal", 600 * K), pot = k.telling(), drie = k.rij({ lampen: n0(3, "mand"), blijft: true, klaar: () => { drieK.uit(); drie.leeg(); k.na(1.2, () => { k.prijs("TRIPLE DOUBLE", M, "super", true, "flits"); kringen.raak(4); }); } }), drieK = k.licht({ bij: [], doe() {}, per: "bal" });
  const raak = (i: number) => {
    k.bonus();
    if (finale.loopt) { k.prijs(MAND[i], eerste.n, "jackpot", true, "flits"); eerste.n += 250 * K; return; }
    if (vuur.loopt) { k.prijs(MAND[i], waarde.n + 400 * K, "jackpot", true, "vuur"); pot.n += 100 * K; waarde.n += 100 * K; return; }
    k.prijs(MAND[i], waarde.n, "bank", true); waarde.n += 100 * K;
    if (!drieK.is) { drie.leeg(); drieK.aan(25); }
    drie.raak(i);
    if (drieK.is && drie.n === 2) k.na(1.2, () => k.zeg("TWO OF THREE", "TRIPLE DOUBLE"));
  };
  let vrij = 0;
  k.bij("ring", () => { k.houd = 0.35; if (vrij > 0) { vrij--; raak(2); } else raak(0); });
  k.bij("rechts", () => raak(1));
  k.bij("terug", () => g.balls.forEach((b) => { if (b.ramp >= 0) b.free = 0; })); // zo pakt de wissel hem ook na een worp
  k.bij("allstar", () => { vrij++; k.houd = 1; });
  k.lamp(n0(3, "mand"), (i) => (finale.loopt || vuur.loopt ? 3 : drie.vak[i] && drieK.is ? 1 : drieK.is ? drieK.stand : 0));
  // De wissel brengt de bal naar de flipper waarmee je het volgende schot raakt
  let kant = 0;
  k.alleenAls("naar-l", () => kant === 0); k.alleenAls("naar-r", () => kant === 1);
  k.bij(["naar-l", "naar-r"], () => { k.houd = 0.06; k.na(0.3, () => { kant = drieK.is && drie.n === 2 ? (drie.vak[1] ? 1 : 0) : 1 - kant; }); });

  // ---------- F-I-R-E: vier ballen, tegen de klok ----------
  const vuur = k.multiball({ naam: "ON FIRE", ballen: 4, redding: 30, begin: () => { pot.n = 500 * K; fire.leeg(); vuurK.start(); kringen.raak(0); } });
  const vuurK = k.modus({ naam: "ON FIRE", sec: 30, schoten: [], punten: 0, af: () => { vuur.stop(); k.prijs("FIRE BONUS", pot.n, "super", true, "vuur"); } });
  const fire = k.rij({ lampen: n0(4, "fire"), blijft: true, raak: () => { k.punt(30 * K); g.cue("letters"); }, klaar() {} });
  k.bij("rechts", () => { if (vuur.loopt || finale.loopt) return; fire.volgende(); if (fire.vol && !druk() && !bezig()) { stop(); k.na(1.1, () => vuur.start()); } });

  // ---------- Fast Break: beide buitenbanen ----------
  const lussen = k.telling(), breaks = k.telling(), top = k.telling();
  const snel = k.modus({ naam: "FAST BREAK", sec: 20, schoten: [], punten: 0 }), snelNu = () => Math.round((top.n * (0.2 + (0.8 * snel.over) / 20)) / (10 * K)) * 10 * K;
  k.bij(["lus-l", "lus-r"], () => {
    if (snel.loopt) { k.prijs("FAST BREAK", snelNu(), "jackpot", true, "flits"); return kringen.raak(1); }
    k.punt(25 * K);
    if (druk() || bezig()) return;
    if (++lussen.n < 3) return k.zeg("FAST BREAK", `${3 - lussen.n} MORE TO GO`);
    lussen.n = 0; top.n = 500 * K + 250 * K * breaks.n++; snel.start();
  });

  // ---------- Rebound: bumpers, dan de vaste bal ----------
  const tik = k.telling(), keer = k.telling(), rebound = k.licht({ lamp: "rebound", bij: "rebound", doe: () => { keer.n++; k.prijs("REBOUND", 500 * K, "jackpot", true); kringen.raak(2); } });
  k.bij(["b1", "b2", "b3"], () => { if (rebound.is) return; if (++tik.n >= 15 + 5 * keer.n) { tik.n = 0; rebound.aan(); k.zeg("REBOUND IS LIT", undefined, true); g.cue("letters"); } });

  // ---------- N-B-A Multiball ----------
  const beurt = k.telling(), nbaTel = k.telling(), klaarM = k.licht({ lamp: "klaar", bij: [], doe() {} }), gehad = new Set<string>(), som = k.telling("bal"), superS = k.licht({ lamp: "ster-aan", bij: "ster", per: "bal", doe: () => { g.add(som.n); k.zeg("SUPER JACKPOT", som.n, true, "flits"); g.cue("super"); som.n = 0; gehad.clear(); kringen.raak(5); } });
  const nbaM = k.multiball({ naam: "NBA MULTIBALL", ballen: 3, redding: 14, begin: () => { klaarM.uit(); nbaTel.n = 0; beurt.n++; gehad.clear(); som.n = 0; superS.uit(); }, einde: () => superS.uit() });
  const nbaNodig = () => [1, 3, 6][Math.min(2, beurt.n)], letters = () => Math.floor((nbaTel.n * 3) / nbaNodig());
  k.lamp(n0(3, "nba"), (i) => (nbaM.loopt ? 3 : klaarM.is || letters() > i ? 1 : letters() === i && !druk() ? 2 : 0));
  k.bij("nba", () => {
    k.houd = 0.8;
    if (extra.is) { extra.uit(); return k.extraBal(); }
    if (druk()) return;
    if (klaarM.is) { stop(); k.houd = 1.4; return nbaM.start(); }
    if (++nbaTel.n >= nbaNodig()) { klaarM.aan(); k.zeg("N-B-A", "MULTIBALL IS LIT", true); g.cue("letters"); } else { k.zeg("N-B-A", `${nbaNodig() - nbaTel.n} MORE TO GO`); g.cue("bank"); }
  });
  const jackpot = (id: string) => {
    if (superS.is || gehad.has(id)) return;
    gehad.add(id); const n = (gehad.size > 3 ? 300 : 150) * K; som.n += n * k.keer; k.prijs(gehad.size > 3 ? "DOUBLE JACKPOT" : "JACKPOT", n, "jackpot", true, "flits");
    if (gehad.size === 7) { superS.aan(); k.na(1.2, () => k.zeg("SUPER STAR IS LIT", "BETWEEN THE BUMPERS", true)); }
  };

  // ---------- A-L-L S-T-A-R en de zes spellen ----------
  const compleet = k.telling(), kies = k.licht({ lamp: "kies", bij: [], doe() {} }), extra = k.licht({ lamp: "extra", bij: [], doe() {} });
  const bank = (ids: readonly string[], voor: string) => {
    const r = k.rij({ lampen: n0(ids.length, voor), blijft: true, raak: () => g.cue("letters"), klaar() {} });
    k.bij(ids, (id) => {
      if (kies.is) return;
      const nr = ids.indexOf(id), doe = compleet.n ? 2 : ids.length; // op de kast is het vanaf de derde keer een letter per doel
      r.raak(nr); for (let i = 1; i < doe; i++) r.volgende();
      if (all.vol && star.vol) { compleet.n++; all.leeg(); star.leeg(); kies.aan(); k.zeg("ALL STAR IS LIT", SPEL[volg.n % 6], true); g.cue("letters"); }
    });
    return r;
  };
  const all = bank(ALL, "all-l"), star = bank(STAR, "star-l");
  k.lamp([...ALL.map((_, i) => `all-l${i + 1}`), ...STAR.map((_, i) => `star-l${i + 1}`)], (i) => (kies.is ? 1 : +(i < 3 ? all.vak[i] : star.vak[i - 3])));
  const SPEL = ["3 POINT SHOOTOUT", "SLAM DUNK", "SKILLS CHALLENGE", "H-O-R-S-E", "MYSTERY", "SHOOTING STARS"], volg = k.telling(), gespeeld = new Set<number>();
  let doelwit = "links", nr = 0;
  const ander = () => { doelwit = k.kies(ZEVEN.filter((x) => x !== doelwit && x !== "nba")); };
  const o = { schoten: [], punten: 0 } as const;
  const drieP = k.modus({ ...o, naam: "3 POINT SHOOTOUT", sec: 40 }), skills = k.modus({ ...o, naam: "SKILLS CHALLENGE", sec: 25 }), horse = k.modus({ ...o, naam: "H-O-R-S-E", sec: 20 });
  const slam = k.multiball({ naam: "SLAM DUNK", ballen: 2, redding: 10, begin: () => { nr = 0; } }), sterren = k.multiball({ naam: "SHOOTING STARS", ballen: 4, redding: 14, begin: () => { nr = 0; } });
  const bezig = () => drieP.loopt || skills.loopt || horse.loopt, stop = () => { for (const m of [drieP, skills, horse, snel]) m.stop(); };
  const begin = (i: number) => {
    kies.uit(); stop(); nr = 0; gespeeld.add(i); kringen.raak(3); volg.n++;
    if (i === 0) { ander(); drieP.start(); } else if (i === 1) slam.start(); else if (i === 2) skills.start(); else if (i === 3) { ander(); horse.start(); } else if (i === 5) sterren.start();
    else { const p = g.rng(); if (p < 0.25) { extra.aan(); k.zeg("EXTRA BALL IS LIT", undefined, true); g.cue("gift"); } else if (p < 0.45) { dubbel.aan(20); k.zeg("2X SCORING", undefined, true); g.cue("gift"); } else k.prijs("MYSTERY", 2 * M, "super", true, "flits"); }
  };
  k.bij("allstar", () => { if (kies.is && !druk() && !bezig()) { k.houd = 1.9; begin(volg.n % 6); } });
  k.bij(ZEVEN, (id) => {
    if (nbaM.loopt) return jackpot(id);
    if (sterren.loopt) { k.prijs("SHOOTING STAR", 200 * K + 20 * K * nr++, "jackpot", true, "flits"); return; }
    if (slam.loopt) { if (id === (nr % 2 ? "allstar" : "rechts")) { k.prijs("SLAM DUNK", 300 * K + 100 * K * nr++, "jackpot", true, "flits"); } return; }
    if (drieP.loopt) { if (id !== doelwit) return k.prijs("SHOOTOUT", 100 * K); k.prijs("THREE POINTER", 300 * K, "jackpot", true); return ander(); }
    if (skills.loopt) { if (id !== REEKS[nr]) return; nr++; k.prijs("SKILL", 100 * K * nr, "jackpot", true); if (nr < 6) { skills.over = 25; return; } skills.stop(); return k.na(1.2, () => k.prijs("CHALLENGE COMPLETE", M, "super", true, "flits")); }
    if (horse.loopt) { if (id !== doelwit) return k.prijs("H-O-R-S-E", 100 * K); nr++; k.punt(100 * K * nr); k.zeg([...HORSE].map((l, i) => (i < nr ? l : "-")).join(" "), 100 * K * nr * k.keer, true); g.cue("jackpot"); if (nr >= 5) return horse.stop(); horse.over = 20; ander(); }
  });

  // ---------- H-O-O-P: de bonus gaat omhoog ----------
  k.rij({ lampen: n0(4, "hoop"), bij: ["uit-l", "in-l", "in-r", "uit-r"], per: "bal", schuif: true, klaar: () => { k.bonusKeer = Math.min(6, k.bonusKeer + 1); k.zeg("H-O-O-P", `${k.bonusKeer}X BONUS`, true); g.cue("letters"); } });

  // ---------- Vast werk: dubbele punten, de draaischijf en de finale ----------
  const kijk = () => {
    k.keer = dubbel.is ? 2 : 1;
    g.fieldsOn.schijf = !!k.multi?.loopt;
    if (kringen.vol && !finale.loopt && !druk() && !bezig()) { stop(); finale.start(); }
    if (drieK.over <= 0 && drie.n) drie.leeg();
    k.na(0.05, kijk);
  };
  k.bijBal(() => { vrij = 0; kant = 0; gehad.clear(); g.gate("poort", true); kijk(); });

  // ---------- Lampjes ----------
  /** Wat een schot nu waard is: 3 is het beste, 2 iets te halen, 1 een beetje. */
  const wat = (id: string): number => {
    const mand = id === "links" || id === "rechts" || id === "allstar";
    if (finale.loopt || vuur.loopt) return mand ? 3 : 0;
    if (nbaM.loopt) return superS.is || gehad.has(id) ? 0 : 3;
    if (sterren.loopt) return 3;
    if (slam.loopt) return id === (nr % 2 ? "allstar" : "rechts") ? 3 : 0;
    if (drieP.loopt || horse.loopt) return id === doelwit ? 3 : 1;
    if (skills.loopt) return id === REEKS[nr] ? 3 : 0;
    if (id.startsWith("lus")) return snel.loopt ? 3 : lussen.n === 2 ? 2 : 1;
    if (id === "rebound") return rebound.stand;
    if (id === "allstar" && kies.is) return 2;
    if (id === "nba") return klaarM.is || extra.is ? 2 : 1;
    if (drieK.is && mand) return drie.vak[["links", "rechts", "allstar"].indexOf(id)] ? 0 : 2;
    return id === "rechts" && fire.n === 3 ? 2 : +mand;
  };
  k.lamp(ZEVEN.map((z) => `pijl-${z}`), (i) => wat(ZEVEN[i]));
  k.lamp(n0(6, "spel"), (i) => ([drieP, slam, skills, horse, null, sterren][i]?.loopt ? 3 : kies.is && volg.n % 6 === i ? 2 : +gespeeld.has(i)));
  k.lamp("vrij", () => (druk() ? 0 : klaarM.is ? 2 : 1));
  k.lamp("finale", () => (finale.loopt ? 3 : kringen.vol ? 2 : 0));
  k.lamp(n0(6, "kring"), (i) => ([vuur.loopt, snel.loopt, rebound.is, bezig() || slam.loopt || sterren.loopt, drieK.is && drie.n === 2, superS.is][i] && !kringen.vak[i] ? 2 : +kringen.vak[i]));
  k.bijSpel(() => gespeeld.clear());
  k.regel(() => (superS.is ? "SHOOT SUPER STAR" : dubbel.is ? `2X SCORING ${Math.ceil(dubbel.over)}` : drieK.is && drie.n === 2 ? `TRIPLE DOUBLE ${Math.ceil(drieK.over)}` : klaarM.is ? "MULTIBALL IS LIT" : kies.is ? "ALL STAR IS LIT" : null));
  k.wil(() => {
    if (superS.is) return ["ster"];
    const vol = ZEVEN.filter((z) => wat(z) === 3); if (vol.length) return vol;
    const goed = [...(klaarM.is || extra.is ? ["nba"] : []), ...(kies.is ? ["allstar"] : []), ...(rebound.is ? ["rebound"] : [])], banken = kies.is ? [] : [...(all.vol ? [] : ALL), ...(star.vol ? [] : STAR)];
    return [...goed, ...(drieK.is ? ["links", "rechts", "allstar"].filter((_, i) => !drie.vak[i]) : []), ...(g.ballNr % 3 === 1 ? ["nba", "rechts", "links"] : g.ballNr % 3 === 2 ? banken : ["lus-l", "lus-r", "rechts"]), ...banken, "links", "rechts", "nba"];
  });
  return { kringen, finale, tijd, dubbel, mvp, waarde, drie, drieK, vuur, vuurK, fire, pot, lussen, breaks, snel, top, tik, rebound, beurt, nbaTel, klaarM, nbaM, gehad, som, superS, jackpot, kies, volg, all, star, compleet, begin, drieP, skills, horse, slam, sterren, extra, stop, mik: (id: string) => { doelwit = id; } };
};
export type Staat = ReturnType<typeof spel>;

const NAMEN: Record<string, Tekst> = {
  "lus-l": ["LINKER BAAN", "LEFT ORBIT"], rebound: ["VASTE BAL", "CAPTIVE BALL"], links: ["STALEN RAMP", "STEEL RAMP"], allstar: ["ALL-STAR-GAT", "ALL STAR HOLE"], nba: ["N-B-A-GAT", "N-B-A HOLE"], rechts: ["RAMP RECHTS", "RIGHT RAMP"], "lus-r": ["RECHTER BAAN", "RIGHT ORBIT"], ster: ["SUPER STAR", "SUPER STAR"],
  ...Object.fromEntries(MVP.map((id) => [id, ["VALDOEL", "DROP TARGET"] as Tekst])), ...Object.fromEntries(ALL.map((id) => [id, ["GEEL LINKS", "LEFT YELLOW"] as Tekst])), ...Object.fromEntries(STAR.map((id) => [id, ["GEEL RECHTS", "RIGHT YELLOW"] as Tekst])),
};
const vrijM = (s: Staat, k: Kit) => MVP.forEach((id) => k.g.raise(id));
export const kast = maakKast<Staat>({ slug: "nba", indeling: plan, mik, vrij: Object.fromEntries(MVP.map((id) => [id, vrijM])), punten: { bumper: 5_000, sling: 1_000, doel: 10_000, baan: 5_000, helling: 0, gat: 0, spinner: 0, onder: 10_000 }, namen: NAMEN, spel, uitleg });
