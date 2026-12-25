// NBA Fastbreak (Bally, 1997): punten zoals in een echte wedstrijd, dus 1, 2 of 3 per keer. Zes opdrachten rond de beker, en dan om de kampioensring.
import type { Tekst } from "../kit";
import type { Kit } from "../kit";
import { maakKast } from "../tafel";
import { DRIE, mik, PASS, plan, PLEK, VIJF, VLOER } from "./indeling";
import { uitleg } from "./uitleg";

/** De klok onder de ring telt sneller dan echt, en zoveel bumpers is een opdracht. */
const VERF = 12, TIKKEN = 16, BUMPERS = ["b1", "b2", "b3"], LAATSTE = 3;
const VRAGEN: readonly [string, readonly number[], number][] = [["PLAYERS PER TEAM", [4, 5, 6, 7], 5], ["SHOT CLOCK SECONDS", [20, 24, 30, 35], 24], ["FREE THROW POINTS", [1, 2, 3, 4], 1], ["QUARTERS IN A GAME", [2, 3, 4, 5], 4], ["RIM HEIGHT IN FEET", [8, 9, 10, 11], 10]];
type Schot = (typeof VIJF)[number];

export const spel = (k: Kit) => {
  const { g } = k, druk = () => !!k.multi?.loopt;

  // ---------- Punten, en de zes opdrachten ----------
  const taken = k.rij({ lampen: [1, 2, 3, 4, 5, 6].map((i) => `taak-${i}`), blijft: true, raak: (i) => { g.cue("win"); k.zeg(["COMBINATION SHOTS", "POWER HOOPS", "20 POINTS", "FIELD GOALS", "MULTIBALLS", "STADIUM GOODIES"][i], "COMPLETE", true); }, klaar() {} });
  const worpen = k.rij({ lampen: ["worp-1", "worp-2", "worp-3"], blijft: true, klaar: () => taken.raak(3) });
  /** Een score van 1, 2 of 3 punten. */
  const scoor = (n: number, tekst: string) => { g.add(n); if (n <= 3) worpen.raak(n - 1); k.zeg(tekst, n === 1 ? "1 POINT" : `${n} POINTS`, true, n > 2 ? "vuur" : undefined); g.cue(n > 2 ? "jackpot" : "bank"); };
  const extra = k.licht({ lamp: "extra", bij: [], doe() {} }), extraAan = () => { extra.aan(); k.zeg("EXTRA BALL IS LIT", undefined, true); };

  // ---------- Opdrachten van de bumpers ----------
  const tikken = k.telling(), beurt = k.telling(), hoopsVak = k.rij({ lampen: [1, 2, 3, 4].map((i) => `hoops-${i}`), blijft: true, klaar: () => taken.raak(1) });
  let om = 0; // welke van de twee hellingen aan de beurt is
  const geen = { sec: 24, schoten: () => [], punten: 0 }, halfCourt = k.modus({ ...geen, naam: "HALF COURT HOOPS" }), hook = k.modus({ ...geen, naam: "HOOK SHOT HOOPS" }), ren = k.modus({ ...geen, naam: "RUN AND SHOOT" });
  const samen = k.multiball({ naam: "HOOPS MULTIBALL", ballen: 2, redding: 8 }), hoops = [halfCourt, hook, ren], bezigHoops = () => hoops.some((m) => m.loopt);

  // ---------- De kraam ----------
  const eten = k.rij({ lampen: [1, 2, 3, 4].map((i) => `eten-${i}`), blijft: true, klaar: () => taken.raak(5) });
  let rust: { m: (typeof hoops)[number]; over: number } | null = null, vraag = 0, keus = 0, gooide = 0, reset = 0;
  const verder = () => { if (!rust || druk()) return; const { m, over } = rust; rust = null; m.start(over); };
  const pizza = k.modus({ ...geen, sec: 11, naam: "PIZZA SHOTS", af: verder }), hotdog = k.modus({ ...geen, sec: 12, naam: "HOT DOG MANIA", af: verder }), soda = k.modus({ ...geen, naam: "EGYPTIAN SODA", af: verder });
  const quiz = k.modus({ ...geen, sec: 8, naam: "TRIVIA", af: () => { const [, l, goed] = VRAGEN[vraag]; if (l[keus] === goed) scoor(10, "CORRECT"); else scoor(1, `WRONG, IT'S ${goed}`); verder(); } });
  const kraam = [pizza, hotdog, quiz, soda], bezigKraam = () => kraam.some((m) => m.loopt), prijsje = () => 1 + (Math.floor(g.time / 0.7) % 3);
  const gooi = () => { if (!pizza.loopt || g.time - gooide < 1.3) return; gooide = g.time; const n = prijsje(); if (g.rng() < 0.8) scoor(n, "PIZZA POWER SHOT"); else { g.cue("lose"); k.zeg("OFF THE RIM", undefined, true); } };
  const toon = () => { const [q, l] = VRAGEN[vraag]; k.zeg(q, String(l[keus]), true); };
  const vrijeWorp = k.telling();
  k.bij("bob", () => {
    if (extra.is) { extra.uit(); return k.extraBal(); }
    if (druk() || miljoen.loopt) return;
    if (bezigKraam() || eten.vol) return scoor(1, "CRAZY BOB'S");
    const i = eten.n, m = hoops.find((x) => x.loopt);
    if (m) { rust = { m, over: m.over }; m.stop(); }
    eten.raak(i);
    if (i === 0) { k.houd = 11.2; gooide = g.time; } else if (i === 1) reset = 0; else if (i === 2) { k.houd = 8.2; vraag = Math.floor(g.rng() * VRAGEN.length); keus = Math.floor(g.rng() * 4); k.na(1, toon); }
    kraam[i].start();
  });
  k.bijFlip((s) => { gooi(); if (quiz.loopt) { keus = (keus + (s ? 1 : 3)) % 4; toon(); } });

  // ---------- Combinaties en driepunters ----------
  const los = { bij: [], doe() {}, per: "bal" as const }, tip = k.licht({ ...los, lamp: "tip" }), slam = k.licht({ ...los, lamp: "slam" }), alley = k.licht({ ...los, lamp: "alley" }), snel = k.licht({ ...los, lamp: "snel" });
  const combos = k.rij({ lampen: [1, 2, 3, 4].map((i) => `combo-${i}`), blijft: true, klaar: () => { taken.raak(0); extraAan(); } }), rustig = () => !druk() && !bezigHoops() && !bezigKraam() && !miljoen.loopt;
  const combo = (i: number) => { combos.raak(i); scoor(2, ["TIP OFF", "SLAM DUNK", "ALLEY OOP", "FAST BREAK"][i]); };
  const driePt = k.licht({ bij: [], doe() {} }), doelen = k.rij({ lampen: ["letter-1", "letter-2", "letter-3"], bij: DRIE, als: () => !driePt.is, klaar: () => { driePt.aan(); g.cue("letters"); k.zeg("3 POINT SHOT IS LIT", undefined, true); } });

  // ---------- De multiballs ----------
  const ballen = k.rij({ lampen: ["rond-1", "rond-2"], blijft: true, klaar: () => taken.raak(4) }), keren = k.telling();
  const rondom = k.multiball({ naam: "SHOOT AROUND", ballen: 2, redding: 10, begin: () => { letters.leeg(); ballen.raak(0); } });
  const letters = k.rij({ lampen: VIJF.map((_, i) => `shoot-${i + 1}`), bij: VIJF, als: () => !druk() || rondom.loopt, raak: (i) => { if (rondom.loopt) scoor(2, "SHOOT AROUND"); else { g.cue("letters"); k.zeg("SHOOT", [..."SHOOT"].map((l, n) => (letters.vak[n] || n === i ? l : "-")).join(" ")); } }, klaar: () => { if (!rondom.loopt) { if (bezigKraam()) return letters.zet([0, 1, 2, 3]); stil(); return rondom.start(); } if (!keren.n++) extraAan(); } });
  let ster = 0, sinds = 0;
  const wissel = () => { ster = (ster + 1 + Math.floor(g.rng() * 4)) % 5; sinds = g.time; }, stil = () => { hoops.forEach((m) => m.stop()); rust = null; };
  const wereld = k.multiball({ naam: "AROUND THE WORLD", ballen: 3, redding: 12, begin: () => { wissel(); ballen.raak(1); plekken.leeg(); } });

  // ---------- Onder de ring: vier plekken en een verdediger ----------
  const plekken = k.rij({ lampen: [1, 2, 3, 4].map((i) => `vak-${i}`), blijft: true, klaar() {} });
  const verfL = k.licht({ ...los }), verfR = k.licht({ ...los }), klok = k.modus({ ...geen, sec: VERF, naam: "IN THE PAINT", af: () => { if (hier >= 0) gooiUit(); } });
  let open = -9, hier = -1, wacht = 0, stap = 0, vast = 0, raak = false;
  const bal = () => g.balls.find((b) => b.held > 0 && b.hole >= 0 && g.layout.holes[b.hole].id === PLEK[hier]);
  const gooiUit = () => { const b = bal(); if (b) b.held = 0.01; hier = -1; }, pas = (d: number) => {
    const b = bal(), naar = hier + d; if (!b || naar < 0 || naar > 3) return;
    const T = 0.42, dx = VLOER[naar][0] - b.x, dy = VLOER[naar][1] - b.y;
    Object.assign(b, { held: 0, hole: -1, free: T - 0.06, vx: dx / T, vy: dy / T - 475 * T, z: 1, vz: 350 * T }); hier = -1; g.cue("letters");
  };
  k.bij(PLEK, (id) => {
    k.houd = 0.5;
    const i = PLEK.indexOf(id);
    if (!klok.loopt && g.time - open < 6 && rustig()) { open = -9; wacht = i; raak = false; klok.start(); }
    if (!klok.loopt || raak) return;
    k.houd = 60; hier = i; vast = stap = g.time;
  });
  k.bijFlip((s) => { if (klok.loopt && hier >= 0) pas(s ? 1 : -1); });
  const kijk = () => { // de verdediger loopt achter de bal aan; sta je vrij, dan gaat de bal vanzelf naar de ring
    if (klok.loopt && hier >= 0) {
      if (wacht !== hier && g.time - stap > 1.1) { wacht += Math.sign(hier - wacht); stap = g.time; }
      if (wacht !== hier && g.time - vast > (plekken.vak[hier] ? 1.0 : 0.6)) { raak = true; klok.stop(); const i = hier; op = () => { scoor(2, "IN THE PAINT"); plekken.raak(i); if (plekken.vol) wereld.start(); }; gooiUit(); }
      else if (wacht === hier && g.time - vast > 2.6) { const leeg = [1, -1, 2, -2, 3, -3].find((d) => plekken.vak[hier + d] === false); pas(Math.sign(leeg ?? (hier < 2 ? 1 : -1))); }
    }
    if (g.score >= 20) taken.raak(2);
    if (pizza.loopt && g.time - gooide > 2.4) gooi();
    if (wereld.loopt && g.time - sinds > 8) wissel();
    if (taken.vol && !druk() && !bezigKraam() && !klok.loopt && !miljoen.loopt) { stil(); finale.start(); }
    if (finale.loopt && g.time - pc.t > 3.4) { pc.t = g.time; if (g.rng() < 0.75) { pc.n += 2; stand(); } }
    k.na(0.05, kijk);
  };
  let op: (() => void) | null = null, dunk = 0;
  k.bij(["haak", ...PLEK.map((_, i) => `worp-${i + 1}`)], () => g.balls.forEach((b) => { if (b.ramp >= 0) b.free = 0; })); // zo pakt de ring hem meteen
  k.bij("ring", () => { k.houd = 0.2; const f = op; op = null; f?.(); });
  k.bijBal(() => { op = null; hier = -1; open = -9; gooide = 0; rust = null; verfL.aan(); verfR.aan(); tip.aan(20); g.gate("stop", false); g.gate("lusklep", true); g.gate("poort-l", true); g.gate("poort-r", true); kijk(); });
  k.bij("in-l", () => { if (!druk()) verfR.aan(20); }); k.bij("in-r", () => { if (!druk()) verfL.aan(20); });
  k.lamp(["verf-l", "verf-r"], (i) => (rustig() && !klok.loopt ? (i ? verfR : verfL).stand : 0));
  k.lamp([1, 2, 3, 4].map((i) => `wacht-${i}`), (i) => (klok.loopt && wacht === i ? 3 : 0));

  // ---------- De vijf schoten ----------
  /** Schoten die nu drie punten waard zijn. */
  const drie = (): readonly Schot[] => (hotdog.loopt ? VIJF : soda.loopt ? ["links", "rechts"] : halfCourt.loopt ? ["midden"] : hook.loopt ? ["links"] : ren.loopt ? [om ? "midden" : "links"] : samen.loopt ? [om ? "rechts" : "links"] : []);
  const naam = () => [hotdog, soda, ...hoops].find((m) => m.loopt)?.o.naam ?? "HOOPS MULTIBALL";
  k.bij(VIJF, (id) => {
    const ring = id === "links" || id === "midden";
    let klaar: (() => void) | null = null;
    if (finale.loopt) { if (id === "midden") klaar = () => { scoor(2, "BASKET"); if (dood) einde(); else stand(); }; }
    else if (miljoen.loopt) { if (id === "midden") klaar = () => { miljoen.stop(); scoor(1, "YOU'RE STILL IN"); g.cue("win"); }; }
    else if (wereld.loopt) { if (VIJF[ster] === id) { const n = Math.max(1, Math.min(3, g.balls.length)); klaar = () => scoor(n, "AROUND THE WORLD"); wissel(); } }
    else if (drie().includes(id)) { const n = naam(); klaar = () => scoor(3, n); om = 1 - om; if (hotdog.loopt) hotdog.over = ++reset > 5 ? 8 : 12; }
    else if (ring && driePt.is) { driePt.uit(); klaar = () => scoor(3, "THREE POINTER"); }
    else if (rustig()) {
      const c = id === "links" ? (slam.is ? 1 : -1) : id !== "midden" ? -1 : tip.is ? 0 : alley.is ? 2 : snel.is ? 3 : -1;
      if (c >= 0) klaar = () => combo(c);
    }
    if (id === "midden" && !klaar && !rondom.loopt && !miljoen.loopt) klaar = () => { scoor(1, "FREE THROW"); if (++vrijeWorp.n === 12) extraAan(); };
    dunk = id === "links" && klaar ? 1 : dunk && id !== "links" ? dunk : 0;
    if (ring) op = klaar; else klaar?.();
    // Wat er nu brandt voor de volgende combinatie
    const lus = id === "lus-l" ? verfL : id === "lus-r" ? verfR : null, verf = !!lus?.is && rustig() && !klok.loopt;
    tip.uit(); slam.uit(); alley.uit(); snel.uit();
    if (verf) { lus!.uit(); open = g.time; if (id === "lus-l") { g.gate("stop", true); k.na(3, () => g.gate("stop", false)); } else { g.gate("lusklep", false); k.na(3, () => g.gate("lusklep", true)); } return; }
    if (id === "lus-l") { g.gate("poort-r", false); k.na(3.5, () => g.gate("poort-r", true)); }
    if (!rustig()) return;
    if (id === "lus-l") alley.aan(9); else if (id === "lus-r") tip.aan(10); else if (id !== "midden") { snel.aan(9); if (id === "rechts") slam.aan(9); }
  });
  k.alleenAls("op-ring", () => dunk > 0); k.alleenAls("op-rail", () => !dunk);
  k.bij(["op-ring", "op-rail"], () => { k.houd = 0.06; dunk = 0; });

  k.bij(BUMPERS, () => {
    if (!rustig() || klok.loopt) return;
    tikken.n++;
    if (tikken.n % TIKKEN === 1 || tikken.n % TIKKEN === 9) scoor(2, "POWER POINTS");
    if (tikken.n % TIKKEN) return;
    const i = beurt.n++ % 4;
    om = 0; hoopsVak.raak(i);
    if (i < 3) hoops[i].start(); else samen.start();
  });
  // Elke linker baan tijdens zo'n opdracht telt mee; bij 24 brandt een extra bal
  const lussen = k.telling();
  k.bij("lus-l", () => { if ((bezigHoops() || samen.loopt) && ++lussen.n === 24) extraAan(); });

  // ---------- Gele doelen: de bal komt terug uit de linker buitenbaan. Rechts een laatste kans op bal drie ----------
  const inworp = k.licht({ lamp: "uit-l", bij: "uit-l", doe: () => { g.protect(5); g.cue("saved"); k.zeg("INBOUND PASS", undefined, true); } });
  k.rij({ lampen: ["licht-1", "licht-2"], bij: PASS, per: "bal", als: () => !inworp.is, klaar: () => { inworp.aan(); g.cue("letters"); k.zeg("INBOUND PASS IS LIT"); } });
  const kans = k.telling(), kan = () => g.ballNr === LAATSTE && !kans.n && !druk() && !g.extraBalls && g.saveLeft <= 0;
  const miljoen = k.modus({ ...geen, sec: 14, naam: "MILLION SHOT", af: () => { k.zeg("TIME IS UP", undefined, true); g.flip(0, false); g.flip(1, false); g.tilted = true; } });
  k.bij("uit-r", () => { if (!kan()) return; kans.n = 1; stil(); kraam.forEach((m) => m.stop()); g.protect(5); miljoen.start(); });
  k.lamp("uit-r", () => (kan() ? 2 : 0));

  // ---------- Om de kampioensring: 24 tellen tegen de computer ----------
  const ringen = k.rij({ lampen: [1, 2, 3, 4].map((i) => `ring-${i}`), blijft: true, klaar() {} }), pc = { n: 0, t: 0 };
  let dood = false;
  const stand = () => k.zeg(`YOU ${g.score}`, `COMPUTER ${pc.n}`, true);
  const finale = k.multiball({ naam: "TROPHY MULTIBALL", ballen: 3, redding: 40, begin: () => { pc.n = g.score; pc.t = g.time + 2; dood = false; tijd.start(); } });
  const tijd = k.modus({ ...geen, sec: 26, naam: "TROPHY", af: () => { if (g.score === pc.n && !dood) { dood = true; tijd.start(8); k.zeg("SUDDEN DEATH", "NEXT BASKET WINS", true); } else einde(); } });
  const einde = () => {
    if (g.score > pc.n) { ringen.volgende(); g.cue("super"); k.zeg("CHAMPIONSHIP RING", undefined, true, "flits"); } else { g.cue("lose"); k.zeg("SO CLOSE", "NO RING THIS TIME", true); }
    tijd.stop(); finale.stop(); g.saveLeft = Math.min(g.saveLeft, 3); [taken, worpen, combos, hoopsVak, eten, ballen, plekken, letters].forEach((r) => r.leeg()); beurt.n = 0;
  };

  // ---------- Lampjes ----------
  /** Hoe fel een schot knippert: 3 is drie punten of een multiball, 2 gewoon iets te halen. */
  const waard = (id: Schot): number => (finale.loopt || miljoen.loopt ? (id === "midden" ? 3 : 0) : wereld.loopt ? (VIJF[ster] === id ? 3 : 0) : rondom.loopt ? (letters.vak[VIJF.indexOf(id)] ? 1 : 3) : drie().length ? (drie().includes(id) ? 3 : 0) : -1);
  k.lamp(VIJF.map((_, i) => `shoot-${i + 1}`), (i) => { const n = waard(VIJF[i]); return n >= 0 ? n : letters.vak[i] ? 1 : 2; });
  k.lamp(["drie-links", "drie-midden"], (i) => (drie().includes(i ? "midden" : "links") ? 3 : druk() ? 0 : driePt.stand));
  k.lamp("vrij", () => (rustig() && !driePt.is && !tip.is && !alley.is && !snel.is ? 1 : 0));
  k.lamp("alley-l", () => +(rustig() && !verfL.is)); k.lamp("tip-r", () => +(rustig() && !verfR.is)); k.lamp(["slam-r", "snel-r", "snel-l"], () => +rustig());
  k.lamp(["in-l", "in-r"], () => +rustig());
  k.lamp([1, 2, 3, 4].map((i) => `eten-${i}`), (i) => (kraam[i].loopt ? 3 : eten.vak[i] ? 1 : i === eten.n && !druk() && !bezigKraam() ? 2 : 0));
  k.lamp([1, 2, 3, 4].map((i) => `hoops-${i}`), (i) => ((i < 3 ? hoops[i] : samen).loopt ? 3 : hoopsVak.vak[i] ? 1 : 0));
  k.lamp(["rond-1", "rond-2"], (i) => ((i ? wereld : rondom).loopt ? 3 : +ballen.vak[i]));
  k.lamp(["worp-1", "worp-2", "worp-3"], (i) => (pizza.loopt ? (prijsje() === i + 1 ? 3 : 0) : +worpen.vak[i]));
  k.regel(() => (samen.loopt ? null : tikken.n % TIKKEN > 9 && rustig() ? `${TIKKEN - (tikken.n % TIKKEN)} BUMPS TO HOOPS` : null));
  k.wil(() => {
    if (finale.loopt || miljoen.loopt) return ["midden"];
    if (wereld.loopt) return [VIJF[ster]];
    if (extra.is && !druk()) return ["bob"];
    if (drie().length) return drie();
    const mist = VIJF.filter((_, i) => !letters.vak[i]);
    if (rondom.loopt) return mist;
    const nu = [...(tip.is || alley.is || snel.is || driePt.is ? ["midden"] : []), ...(slam.is ? ["links"] : [])], verf = [...(verfL.is ? ["lus-l"] : []), ...(verfR.is ? ["lus-r"] : [])];
    return g.ballNr === 2 ? ["bob", ...verf, ...nu, ...mist] : g.ballNr === 1 ? [...verf, ...nu, ...mist, "bob"] : [...nu, ...verf, ...mist, "bob"];
  });
  return { taken, worpen, extra, tikken, beurt, halfCourt, hook, ren, samen, hoopsVak, eten, pizza, hotdog, quiz, soda, tip, slam, alley, snel, combos, driePt, doelen, letters, rondom, wereld, plekken, verfL, verfR, klok, inworp, kans, miljoen, finale, ringen, wissel, stil };
};
export type Staat = ReturnType<typeof spel>;

const NAMEN: Record<string, Tekst> = {
  "lus-l": ["LINKER BAAN", "LEFT ORBIT"], links: ["RAMP LINKS", "LEFT RAMP"], midden: ["NAAR DE RING", "CENTER RAMP"], rechts: ["RAMP RECHTS", "RIGHT RAMP"], "lus-r": ["RECHTER BAAN", "RIGHT ORBIT"], bob: ["KRAAM VAN BOB", "CRAZY BOB'S"],
  "drie-1": ["DE 3", "THE 3"], "drie-2": ["DE P", "THE P"], "drie-3": ["DE T", "THE T"], "pass-1": ["GEEL DOEL", "YELLOW TARGET"], "pass-2": ["GEEL DOEL", "YELLOW TARGET"],
};
export const kast = maakKast<Staat>({ slug: "fastbreak", indeling: plan, mik, punten: { bumper: 0, sling: 0, doel: 0, baan: 0, helling: 0, gat: 0, spinner: 0, onder: 0 }, namen: NAMEN, spel, uitleg });
