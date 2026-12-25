// Pirates of the Caribbean (Stern, 2006): breng vier schepen tot zinken, laat de bal tollen op de schijf van Tortuga, open de kist en maak het kompas vol.
import type { Kit, Multi } from "../kit";
import { maakKast } from "../tafel";
import { DRAAI, mik, PIRAAT, plan, SLEUTEL, STREEK, TAAK } from "./indeling";
import { uitleg } from "./uitleg";

const n0 = (n: number, voor: string) => Array.from({ length: n }, (_, i) => `${voor}-${i + 1}`), punten = (n: number) => Math.round(n).toLocaleString("nl-NL");
/** De acht grote schoten. Het schip telt ook als de bal erachter komt. */
const GROOT = ["lus-l", "tortuga", "schip", "kompas", "jack", "kist", "lus-r", "zij-l"], BUMPER = ["b1", "b2", "b3"], WINDEN = ["NORTH", "EAST", "SOUTH", "WEST"];
export const spel = (k: Kit) => {
  const { g } = k, lijst: Multi[] = [], druk = () => lijst.some((m) => m.loopt), schot = (id: string) => (id === "kraken" ? "schip" : id);
  // Multiballs mogen hier door elkaar lopen. Ze stoppen samen, als er nog een bal over is.
  const multi = (o: Parameters<Kit["multiball"]>[0]) => { const m = k.multiball(Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(o), einde: { value: () => { o.einde?.(); lijst.forEach((x) => x.stop()); } } }) as typeof o); lijst.push(m); return m; };
  const erbij = (m: Multi) => { if (k.multi?.loopt && k.multi !== m) k.multi = null; m.start(); };

  // ---------- Bonus en schatten ----------
  const schat = k.telling(), vlak = () => [5, 10, 20, 30, 40][g.ballNr - 1] ?? 50, vast = k.telling(), teveel = k.telling();
  k.bonusPer = 5_000; k.maxBonus = 99_999;
  k.bijBal(() => { k.bonusTel = schat.n + vlak(); if (vast.n) k.bonusKeer = vast.n; vast.n = 0; });
  const keerBij = (n: number) => { if (k.bonusKeer >= 30) return k.prijs("BONUS MAXED", 250_000 + 25_000 * teveel.n++); k.bonusKeer = Math.min(30, k.bonusKeer + n); };
  const buit = (n: number) => {
    k.bonus(n); g.cue("bank"); k.zeg("TREASURE", `${schat.n + n} CHESTS`);
    for (; n > 0; n--) { schat.n++; if (schat.n === 225) special.aan(); else if (schat.n % 100 === 25) { extra.aan(); k.zeg("EXTRA BALL IS LIT", "SHOOT THE CENTER", true); } else if (schat.n % 100 === 75) { houdt.aan(); k.zeg("BONUS HELD", undefined, true); } }
  };
  const houdt = k.licht({ bij: [], per: "bal", doe: () => {} }), bewaar = () => { vast.n = houdt.is ? k.bonusKeer : 0; };
  const dubbel = ["l", "r"].map((s) => k.licht({ lamp: `bonus-${s}`, bij: [], per: "bal", doe: () => {} }));
  let kant = 0;
  const wissel = () => { kant = 1 - kant; };
  const special = k.licht({ bij: ["zij-l", "zij-r"], doe: (id) => { if (id !== `zij-${"lr"[kant]}`) return special.aan(); k.prijs("SPECIAL", 1_000_000, "win", true, "flits"); } });
  ["l", "r"].forEach((s, i) => {
    k.bij(`zij-${s}`, () => { if (vier.loopt && vloot.is) k.prijs("COLLECT TREASURE", 1_000_000, "jackpot", true); buit(2); dubbel[i].aan(); });
    k.bij(`schat-${s}`, () => { buit(dubbel[i].is ? 5 : 1); dubbel[i].uit(); });
  });

  // ---------- Het kompas ----------
  const taak = k.rij({ lampen: TAAK.map((t) => `taak-${t}`), blijft: true, raak: () => g.cue("letters"), klaar: () => {} }), gehaald = k.rij({ lampen: [...STREEK.map((_, i) => `gehaald-${i}`)], blijft: true, klaar: () => {} });
  const doe = (t: string) => { const i = TAAK.indexOf(t); if (vier.loopt || taak.vak[i]) return; taak.raak(i); if (klaarS().includes(i >> 1)) k.na(1.6, () => k.zeg(`${WINDEN[i >> 1]} IS READY`, "SHOOT THE CENTER", true)); };
  const klaarS = () => [0, 1, 2, 3].filter((i) => taak.vak[2 * i] && taak.vak[2 * i + 1] && !gehaald.vak[i]);
  k.lamp(STREEK.map((s) => `streek-${s}`), (i) => (vier.loopt ? (wind.n > i ? 1 : wind.n === i ? 3 : 0) : klaarS().includes(i) ? 3 : +gehaald.vak[i]));
  const beloning = (i: number) => {
    gehaald.raak(i);
    if (i === 0) { crewN.n = 0; crew.start(); } else if (i === 1) { special.aan(); k.zeg("SPECIAL IS LIT", "SHOOT THE SIDE LANE", true); } else if (i === 2) { max.aan(); k.zeg("MAX JACKPOT", 2_000_000, true); } else { extra.aan(); k.zeg("EXTRA BALL IS LIT", "SHOOT THE CENTER", true); }
    g.cue("win");
    if (gehaald.vol) k.na(1.8, () => k.zeg("FOUR WINDS IS LIT", "SHOOT THE CENTER", true));
  };
  // Bemanning ronselen: honderd tikken lang is alles steeds meer waard
  const crewN = k.telling(), crew = k.modus({ naam: "COLLECT CREW", sec: 30, schoten: () => [], punten: 0 });
  const alles = [...GROOT, "kraken", "zij-r", "schat-l", "schat-r", "parlay", ...PIRAAT, ...DRAAI, ...SLEUTEL, ...BUMPER, "in-l", "in-r"];
  k.bij(alles, () => { if (!crew.loopt) return; k.punt(24_000 + 1_000 * crewN.n); if (++crewN.n % 20 === 0) k.zeg("COLLECT CREW", `${crewN.n} OF 100`); if (crewN.n >= 100) crew.stop(); });

  // ---------- Jackpots ----------
  const pot = k.telling("spel", 350_000), max = k.licht({ bij: [], per: "bal", doe: () => {} }), potNu = () => (max.is ? 2_000_000 : pot.n), hoger = () => { pot.n = Math.min(2_000_000, pot.n + 25_000); };
  k.bijBal(() => { pot.n = Math.min(1_000_000, pot.n); });
  const jackpot = () => k.prijs("JACKPOT", potNu(), "jackpot", true, "flits"), super4 = k.telling();
  /** Vier schoten met een jackpot: na elke letter van HEART weer aan. */
  const potten = ["lus-l", "schip", "kompas", "lus-r"].map((s) => k.licht({ ...(s === "schip" ? { lamp: "jackpot-schip" } : s === "kompas" ? { lamp: "jackpot-midden" } : {}), bij: s === "schip" ? ["schip", "kraken"] : s, per: "bal", doe: (id) => {
    if (id !== "kraken" || !kraken.loopt) jackpot();
    if (hartM.loopt) { super4.n++; if (!potten.some((p) => p.is)) k.na(0.1, brand); }
  } })), brand = () => potten.forEach((p) => p.aan());

  // ---------- De bovenbaantjes: KEY, en elk zijn eigen prijs ----------
  const sleutel = k.licht({ bij: [], per: "bal", doe: () => {} }), key = k.telling("spel", 500_000), haalSleutel = () => { sleutel.aan(); k.zeg("YOU HAVE THE KEY", "SHOOT THE CHEST", true); g.cue("letters"); };
  const banen = k.rij({ lampen: SLEUTEL, bij: SLEUTEL, per: "bal", schuif: true, klaar: () => { k.prijs("K-E-Y", key.n, "win", true); key.n += 250_000; keerBij(3); if (!sleutel.is) haalSleutel(); } });
  k.lamp(["sleutel-1", "sleutel-2", "sleutel-3"], (i) => +(sleutel.is || banen.vak[i]));
  // Links: rum, een rondje dat steeds langer kan
  const rum = k.telling("spel", 250_000), rumPrijs = () => { k.prijs("RUM COMBO", rum.n, "bank", true); rum.n += 25_000; };
  const rumB = k.licht({ bij: "boven-1", per: "bal", doe: () => rumPrijs() }), rumL = k.licht({ bij: "lus-l", per: "bal", doe: () => { rumPrijs(); rumB.aan(15); } }), rumJ = k.licht({ bij: "jack", per: "bal", doe: () => { rumPrijs(); rumL.aan(15); } });
  k.bij("boven-1", () => { rumJ.aan(15); k.zeg("RUM COMBO", "SHOOT CENTER RAMP"); });
  // Midden: over de plank
  const plank = k.telling("spel", 250_000);
  k.bij("boven-2", () => { k.prijs("WALK THE PLANK", plank.n, "bank", true); plank.n = Math.min(1_000_000, plank.n + 150_000); });
  // Rechts: het volle salvo, als de zeilen al kapot zijn
  k.bij("boven-3", () => { if (zeil.n >= nodigZ() && !g.isDown("schip") && !davy.loopt && !vier.loopt) { k.zeg("BROADSIDE", undefined, true, "flits"); zink(); } });

  // ---------- Parlay: redding in de buitenbaan ----------
  const parlayKeer = k.telling(), red = ["l", "r"].map((s) => k.licht({ lamp: `red-${s}`, bij: `uit-${s}`, doe: () => { g.protect(4); g.cue("saved"); k.zeg("PARLAY SAVES YOU", undefined, true); } }));
  const parley = () => { parlayKeer.n++; const over = red.filter((r) => !r.is); (over.length === 2 ? red[kant] : over[0])?.aan(); g.cue("letters"); k.zeg("PARLAY", "OUTLANE SAVE IS LIT", true); }, parlay = k.rij({ lampen: n0(6, "parlay"), klaar: parley });
  k.bij("parlay", () => { keerBij(1); const n = parlayKeer.n ? 1 : 2; for (let i = 0; i < n; i++) parlay.volgende(); k.zeg("PARLAY", `BONUS ${k.bonusKeer}X`); });
  // Het licht verspringt tussen de twee kanten
  k.bij([...BUMPER, "in-l", "in-r", ...PIRAAT], () => { wissel(); if (red[0].is !== red[1].is) { const aan = +red[1].is; red[aan].uit(); red[1 - aan].aan(); } });

  // ---------- Het schip en het zeemonster ----------
  const schepen = k.telling(), zeil = k.telling(), romp = k.telling(), vlucht = k.telling(), nodigZ = () => (vlucht.n ? 1 : 2 + schepen.n), nodigR = () => 2 + schepen.n;
  const waardeS = () => 25_000 * (1 + schepen.n);
  k.bij("schip", () => {
    if (vier.loopt) return;
    if (davy.loopt) return vecht();
    if (zeil.n < nodigZ()) {
      if (++zeil.n < nodigZ()) return k.prijs("SAILS HIT", waardeS(), "bank", true);
      k.punt(waardeS()); return k.prijs("SAILS DESTROYED", 125_000 + waardeS(), "win", true);
    }
    k.prijs("DIRECT HIT", waardeS(), "bank", true);
    if (++romp.n >= nodigR()) zink();
  });
  const zink = () => {
    schepen.n++; zeil.n = romp.n = vlucht.n = 0; gaat = true; g.gate("schip", false); doe("ship");
    k.zeg("SHIP SUNK", `${schepen.n} OF 4`, true, "flits"); g.cue("win");
    k.na(1.2, () => { gaat = false; erbij(schepen.n >= 4 ? davy : kraken); });
  };
  let gezond = 100, schop: "gevecht" | "haast" | "dans" = "gevecht";
  const jigN = k.telling(), kraken = multi({ naam: "KRAKEN MULTIBALL", ballen: 2, redding: 12, begin: () => { gezond = 100; schop = "gevecht"; jigN.n = 0; }, einde: () => { haastK.uit(); } });
  const haastK = k.licht({ bij: "kraken", per: "bal", doe: () => {} }), haastKNu = () => 1_000_000 + 2_000_000 * Math.min(1, haastK.over / 18);
  k.bij("kraken", () => {
    k.houd = 0.5;
    if (!kraken.loopt || vier.loopt) return;
    if (schop === "gevecht") { gezond -= 40; jackpot(); if (gezond <= 0) { schop = "haast"; haastK.aan(20); k.na(0.8, () => k.zeg("FINISH THE KRAKEN", 3_000_000, true)); } return; }
    if (schop === "haast") { k.prijs("KRAKEN DEFEATED", haastKNu(), "super", true, "flits"); haastK.uit(); doe("kraken"); k.na(0.3, () => { schop = "dans"; }); k.na(1.8, () => k.zeg("VICTORY JIG", "SHOOT EVERYTHING", true)); }
  });
  k.bij([...GROOT, "kraken", "zij-r"], () => { if (kraken.loopt && schop === "dans" && !vier.loopt) { k.prijs("VICTORY JIG", 100_000 + 25_000 * jigN.n, "jackpot", true); jigN.n++; } });
  // Het vierde schip: het gevecht op de zeebodem
  const klap = k.telling(), davy = multi({ naam: "FIGHT DAVY JONES", ballen: 4, redding: 16, begin: () => { klap.n = 0; }, einde: () => { if (schepen.n >= 4) { schepen.n = 3; zeil.n = romp.n = 0; vlucht.n = 1; } } });
  const vecht = () => { if (schepen.n < 4) return; k.prijs("DAVY JONES", 500_000 + 250_000 * klap.n, "jackpot", true, "flits"); if (++klap.n < 8) return; k.na(1, () => { k.prijs("JONES DEFEATED", 5_000_000, "super", true, "flits"); doe("jones"); }); schepen.n = zeil.n = romp.n = 0; };
  k.lamp(n0(4, "schip"), (i) => (schepen.n > i ? 1 : schepen.n === i ? (zeil.n >= nodigZ() ? 3 : 2) : 0)); k.lamp("jones", () => (davy.loopt ? 3 : schepen.n === 3 ? 2 : 0));

  // ---------- De draaischijf van Tortuga ----------
  const opSchijf = () => g.balls.filter((b) => b.layer === 1 && b.ramp < 0).length, keerT = k.telling(), tikT = k.telling(), perLetter = () => 6 + 2 * Math.min(4, keerT.n);
  const letters = k.rij({ lampen: n0(7, "schijf"), blijft: true, raak: () => g.cue("letters"), klaar: () => { slot.aan(); doe("port"); k.zeg("TORTUGA", "LOCK IS LIT", true); g.cue("win"); } });
  k.lamp("port", () => (taak.vak[TAAK.indexOf("port")] ? 1 : letters.n ? 2 : 0));
  k.bij(DRAAI, () => { if (letters.vol || fase.is || tortuga.loopt || vier.loopt) return; if (++tikT.n >= perLetter()) { tikT.n = 0; letters.volgende(); } });
  const slot = k.licht({ lamp: "slot", bij: [], doe: () => {} }), fase = k.licht({ bij: "tortuga", per: "bal", blijft: true, doe: () => {} }), veld = k.licht({ bij: [], per: "bal", doe: () => {} });
  let open = 0, keerV = 1;
  const tortuga = multi({ naam: "TORTUGA MULTIBALL", get ballen() { return Math.max(2, Math.min(4, g.inPlay + (extraT ? 1 : 0))); }, lamp: "tortuga-aan", redding: 14, begin: () => { extraT = false; fase.uit(); slot.uit(); letters.leeg(); tikT.n = 0; keerT.n++; open = g.time + 1.2; keerV = Math.min(4, g.inPlay); veld.aan(12); k.na(1.6, () => k.zeg(`${keerV}X PLAYFIELD`, undefined, true)); } });
  let extraT = false;
  k.bij("tortuga", () => {
    g.fieldsOn.draai = true; g.raise("paal"); open = g.time + 4;
    if (vier.loopt) return;
    if (tortuga.loopt) { if (!veld.is) k.na(0.7, () => k.zeg(`${1 + opSchijf()}X PLAYFIELD`, undefined, true)); return; }
    if (fase.is) { if (opSchijf() >= 2) { extraT = true; return tortuga.start(); } return volgendeBal(); }
    if (!slot.is) return;
    if (druk()) { extraT = g.inPlay < 4; return erbij(tortuga); }
    slot.uit(); volgendeBal();
  });
  const volgendeBal = () => { g.serve(1); fase.aan(13); k.zeg(`BALL ${opSchijf() + 1} IS LOCKED`, "SHOOT IT AGAIN", true); g.cue("letters"); };

  // ---------- De kist: KEY, HEART, en dan drie ballen ----------
  const hart = k.rij({ lampen: n0(5, "hart"), blijft: true, raak: () => g.cue("letters"), klaar: () => k.na(1, () => k.zeg("HEART IS COMPLETE", "SHOOT THE CHEST", true)) });
  const hartM = multi({ naam: "HEART MULTIBALL", ballen: 3, redding: 14, begin: () => { hart.leeg(); super4.n = 0; brand(); } });
  k.lamp("hart-aan", () => (hart.vol ? 3 : hartM.loopt ? 1 : 0));
  k.bij("kist", () => {
    if (vier.loopt) return;
    if (!sleutel.is) { const i = banen.vak.indexOf(false); k.zeg("THE CHEST IS LOCKED", "SPELL K-E-Y"); return banen.raak(i); }
    if (!hart.vol) { hart.volgende(); if (!hart.vol) k.zeg("HEART", `${5 - hart.n} MORE`, true); if (!hartM.loopt) brand(); return; }
    if (!hartM.loopt) return erbij(hartM);
    k.prijs("HEART SUPER JACKPOT", 2_000_000 + 150_000 * super4.n, "super", true, "flits"); doe("heart"); hart.leeg(); super4.n = 0; brand();
  });

  // ---------- Bumpers, de aap, de zes piraten ----------
  const prik = k.telling(), duel = k.telling(), nodigP = () => 20 + 2 * duel.n;
  k.bij(BUMPER, () => { k.punt(5_000); if (++prik.n < nodigP()) { if (prik.n % 5 === 0) k.zeg("SWORD FIGHT", `${nodigP() - prik.n} MORE`); return; } prik.n = 0; duel.n++; keerBij(2); doe("sword"); g.cue("win"); k.zeg("SWORD FIGHT WON", `BONUS ${k.bonusKeer}X`, true); });
  const aap = k.licht({ bij: "jack", per: "bal", blijft: true, doe: () => {} }), aapNu = () => 500_000 + 1_500_000 * Math.min(1, aap.over / 12);
  const aapje = k.rij({ lampen: n0(4, "aap"), klaar: () => { aap.aan(14); g.cue("mode"); k.zeg("CATCH THE MONKEY", "SHOOT CENTER RAMP", true); } });
  k.lamp(n0(4, "aap"), (i) => (aap.is ? 3 : +aapje.vak[i]));
  k.bij("jack", () => { if (vier.loopt) return; if (!aap.is) return aapje.volgende(); k.prijs("MONKEY CAUGHT", Math.round(aapNu() / 10_000) * 10_000, "win", true, "flits"); aap.uit(); doe("monkey"); });
  const zesN = k.telling(), zes = k.rij({ lampen: PIRAAT.map((p) => `lamp-${p}`), bij: PIRAAT, punten: 10_000, raak: () => g.cue("letters"), klaar: () => { doe("pirates"); if (druk()) k.prijs("ALL SIX PIRATES", 200_000 + 10_000 * zesN.n++, "win", true); else { dobbel.aan(); k.zeg("LIARS DICE IS LIT", "SHOOT THE CENTER", true); } } });

  // ---------- Vang de wind ----------
  const vang = ["l", "r"].map((s) => k.licht({ lamp: `wind-${s}`, bij: [], doe: () => {} })), vlaag = ["r", "l"].map((s) => k.licht({ bij: `lus-${s}`, per: "bal", doe: () => { k.prijs("CATCH THE WIND", potNu(), "jackpot", true); hoger(); } }));
  k.bijSpel(() => vang.forEach((v) => v.aan()));
  ["l", "r"].forEach((s, i) => { k.bij(`in-${s}`, () => { if (vang[i].is && !druk()) { vang[i].uit(); vlaag[i].aan(7); k.zeg("CATCH THE WIND", i ? "SHOOT LEFT ORBIT" : "SHOOT RIGHT ORBIT"); } }); k.bij(`lus-${"rl"[i]}`, () => k.na(0.1, () => vang[i].aan())); });

  // ---------- De middelste baan: alles wat klaarstaat ----------
  const extra = k.licht({ lamp: "extra", bij: [], doe: () => {} }), dobbel = k.licht({ lamp: "dobbel", bij: [], doe: () => {} });
  const klaarW = () => gehaald.vol && !druk();
  k.lamp("wind", () => (klaarW() ? 3 : klaarS().length ? 2 : 0)); k.lamp("vier", () => (vier.loopt ? 1 : gehaald.vol ? 3 : 0));
  let bumper = false;
  k.bij(BUMPER, () => { bumper = true; }); k.bij(alles.filter((x) => x !== "kompas" && !BUMPER.includes(x)), () => { bumper = false; });
  const gooi = () => {
    const worp = [() => { k.punt(250); k.zeg("LITTLE POINTS", 250, true); }, () => k.prijs("BIG POINTS", potNu(), "jackpot", true), () => { keerBij(5); k.zeg("LIARS DICE", `BONUS ${k.bonusKeer}X`, true); }, () => (sleutel.is ? k.prijs("BIG POINTS", potNu(), "jackpot", true) : haalSleutel()), () => { extra.aan(); k.zeg("EXTRA BALL IS LIT", "SHOOT THE CENTER", true); }, () => { special.aan(); k.zeg("SPECIAL IS LIT", "SHOOT THE SIDE LANE", true); }, () => { houdt.aan(); k.zeg("BONUS HELD", undefined, true); }, parley];
    k.houd = 2.2; k.zeg("LIARS DICE", "ROLLING...", true); g.cue("mode"); k.na(1.2, k.kies(worp));
  };
  const iets = () => klaarS().length > 0 || klaarW() || extra.is || (dobbel.is && !druk());
  k.bij("kompas", () => {
    if (vier.loopt || (bumper && !druk())) return;
    if (klaarS().length) return klaarS().forEach((i, n) => (n ? k.na(1.4 * n, () => beloning(i)) : beloning(i)));
    if (klaarW()) return vier.start();
    if (extra.is) { extra.uit(); return k.extraBal(); }
    if (dobbel.is && !druk()) { dobbel.uit(); return gooi(); }
    hoger(); k.zeg("JACKPOT GROWS", potNu());
  });
  k.bij("lus-l", () => { if (!rumL.is && !vier.loopt) hoger(); });

  // ---------- Vier winden, en daarna de twaalf piraten ----------
  let nog: string[] = [], jacht = "", waardeW = 0;
  const wind = k.telling(), tijdW = k.licht({ bij: [], per: "bal", doe: () => {} }), windNu = () => (2 + wind.n) * 1_000_000 * (0.25 + 0.75 * Math.min(1, tijdW.over / 18));
  const blaas = () => { jacht = k.kies(GROOT); nog = GROOT.filter((s) => s !== jacht); tijdW.aan(20); k.zeg(`${WINDEN[wind.n]} WIND`, (2 + wind.n) * 1_000_000, true, "flits"); };
  const vier = multi({ naam: "FOUR WINDS", ballen: 4, redding: 25, begin: () => { wind.n = vlootN.n = 0; vloot.uit(); blaas(); }, einde: () => { taak.leeg(); gehaald.leeg(); vloot.uit(); jacht = ""; nog = []; } });
  const vlootN = k.telling(), vloot = k.licht({ bij: [], per: "bal", doe: () => {} });
  let stap: "schijf" | "duel" | "schip" | "feest" = "schijf";
  const zeg12 = () => k.zeg(stap === "schijf" ? "SHOOT LEFT RAMP" : stap === "duel" ? "HIT THE PIRATE" : "SHOOT THE SHIP", `PIRATE ${vlootN.n + 1} OF 12`, true);
  k.bij([...GROOT, "kraken", ...PIRAAT], (id) => {
    if (!vier.loopt) return;
    const s = schot(id);
    if (vloot.is) {
      if (stap === "feest") return k.prijs("GAUNTLET VICTORY", 2_500_000, "super", true, "flits");
      const laatste = vlootN.n === 11, daag = laatste ? 2_500_000 : 500_000 + 100_000 * vlootN.n;
      if (stap === "schijf" && s === "tortuga") { stap = "duel"; jacht = k.kies([...PIRAAT, "lus-l", "kompas", "jack", "kist", "lus-r"]); return zeg12(); }
      if (stap === "duel" && s === jacht) { k.prijs("PIRATE CHALLENGED", daag, "bank", true); stap = "schip"; jacht = "schip"; return; }
      if (stap === "schip" && s === "schip") { k.prijs("PIRATE DEFEATED", daag * 10, "super", true, "flits"); if (++vlootN.n >= 12) { stap = "feest"; nog = GROOT; jacht = ""; } else { stap = "schijf"; jacht = "tortuga"; } if (g.inPlay < 4 && vlootN.n % 3 === 0) g.serve(1); }
      return;
    }
    if (jacht) { if (s !== jacht) return; waardeW = Math.round(windNu() / 10_000) * 10_000; jacht = ""; return k.prijs(`${WINDEN[wind.n]} WIND`, waardeW, "super", true, "flits"); }
    if (!nog.includes(s)) return;
    nog = nog.filter((x) => x !== s); k.prijs(`${WINDEN[wind.n]} WIND`, waardeW, "jackpot", true, "flits");
    if (nog.length) return;
    if (++wind.n < 4) return k.na(1.2, blaas);
    vloot.aan(); stap = "schijf"; jacht = "tortuga"; k.na(1.2, () => { k.zeg("THE GAUNTLET", "12 PIRATES", true, "flits"); }); k.na(3, zeg12);
  });

  // ---------- Wat steeds doorloopt ----------
  const klok = () => {
    k.na(0.2, klok); bewaar();
    // De schijf: het paaltje zakt na een paar tellen, en tijdens het slot pas als de tijd om is
    const helling = g.balls.some((b) => b.ramp >= 0 && g.tracks[b.ramp].spec.id === "tortuga"), boven = opSchijf();
    g.fieldsOn.draai = helling || g.balls.some((b) => b.layer === 1);
    if (wacht && !fase.is) { wacht = false; if (boven && !tortuga.loopt) tortuga.start(); }
    if (fase.is) { wacht = true; if (boven && g.inPlay === boven) { fase.uit(); wacht = false; open = 0; slot.aan(); k.zeg("TOO LATE"); g.cue("lose"); } }
    if (!fase.is && g.time > open && !g.isDown("paal")) g.gate("paal", false);
    k.keer = tortuga.loopt ? (veld.is ? keerV : 1 + boven) : 1;
    // Het schip komt pas terug als er geen bal meer achter ligt
    const op = !kraken.loopt || davy.loopt || vier.loopt;
    if (op && g.isDown("schip") && !gaat && !g.balls.some((b) => !b.layer && b.ramp < 0 && Math.abs(b.x - 230) < 44 && b.y > 200 && b.y < 330)) g.raise("schip");
    if (!op && !g.isDown("schip")) g.gate("schip", false);
    // Het monster herstelt langzaam
    if (kraken.loopt && schop === "gevecht") gezond = Math.min(100, gezond + 0.2);
    if (kraken.loopt && schop === "haast" && !haastK.is) { schop = "gevecht"; gezond = 100; k.zeg("THE KRAKEN IS BACK"); }
    if (vier.loopt && !vloot.is && jacht && !tijdW.is) { waardeW = (2 + wind.n) * 250_000; jacht = ""; nog = [...GROOT]; k.zeg("SHOOT ALL LIT SHOTS", waardeW, true); }
  };
  let wacht = false;
  /** Net gezonken: nog even wegblijven tot het gevecht begint. */
  let gaat = false;
  k.bijBal(() => { bumper = wacht = gaat = false; open = 0; jacht = ""; nog = []; g.raise("schip"); g.gate("paal", false); klok(); });

  // ---------- Lampjes en hulp ----------
  const waard = (s: string) => (vier.loopt ? (jacht === s ? 3 : !jacht && nog.includes(s) ? 2 : 0) : kraken.loopt && schop === "dans" ? 2 : 0);
  k.lamp(["lus-l", "tortuga", "kraken", "kompas", "jack", "kist", "lus-r"].map((s) => `pijl-${s}`), (i) => {
    const s = ["lus-l", "tortuga", "schip", "kompas", "jack", "kist", "lus-r"][i];
    return Math.max(waard(s), s === "schip" ? (k.waard("schip") || (davy.loopt || kraken.loopt ? 3 : 1)) : s === "kompas" ? (iets() ? 3 : 1) : s === "tortuga" ? (slot.is ? 3 : 1) : s === "kist" ? (hart.vol ? 3 : sleutel.is ? 2 : 1) : 0);
  });
  k.lamp(["bonus-l", "bonus-r"], (i) => (special.is && kant === i ? 3 : dubbel[i].is ? 2 : i ? 0 : waard("zij-l")));
  k.lamp(PIRAAT.map((p) => `lamp-${p}`), (i) => (vier.loopt ? (jacht === PIRAAT[i] ? 3 : 0) : zes.vol ? 3 : +zes.vak[i]));
  k.regel(() => (aap.is ? `MONKEY ${punten(Math.round(aapNu() / 10_000) * 10_000)}` : fase.is ? `LOCK ${Math.ceil(fase.over)}` : `JACKPOT ${punten(potNu())}`));
  k.wil(() => {
    if (vier.loopt) return jacht ? [jacht, ...(jacht === "schip" ? ["kraken"] : [])] : nog;
    if (fase.is) return ["tortuga"];
    if (davy.loopt && schepen.n >= 4) return ["schip"];
    const pot4 = ["lus-l", kraken.loopt ? "kraken" : "schip", "kompas", "lus-r"].filter((_, i) => potten[i].is);
    if (kraken.loopt) return schop === "dans" ? ["jack", "tortuga", "kist", ...pot4] : ["kraken", ...pot4];
    if (hartM.loopt) return hart.vol ? ["kist"] : [...pot4, "kist"];
    if (tortuga.loopt) return ["tortuga", "schip", ...pot4];
    if (aap.is) return ["jack"];
    if (iets()) return ["kompas"];
    if (rumJ.is) return ["jack"];
    if (rumL.is) return ["lus-l"];
    if (slot.is) return ["tortuga"];
    if (hart.vol && sleutel.is) return ["kist"];
    if (vlaag[0].is || vlaag[1].is) return [vlaag[0].is ? "lus-r" : "lus-l"];
    if (zes.n > 3 && !dobbel.is) return PIRAAT.filter((_, i) => !zes.vak[i]);
    return zeil.n >= nodigZ() ? ["schip", "tortuga"] : sleutel.is ? ["kist", "schip", "tortuga"] : ["tortuga", "schip", "jack", "kist"];
  });
  /** Voor de voorbeelden: het schip is weg en blijft weg. */
  const zak = () => { gaat = true; g.gate("schip", false); };
  return { zak, taak, gehaald, crew, pot, max, potten, sleutel, banen, rumJ, rumL, parlay, red, schepen, zeil, romp, nodigZ, kraken, haastK, davy, klap, letters, slot, fase, tortuga, veld, hart, hartM, super4, aap, aapje, zes, dobbel, extra, vang, vlaag, vier, wind, tijdW, dubbel, schat, duel, prik, plank, opSchijf,
    monster: () => ({ gezond, schop }), zetMonster: (n: number, s: typeof schop) => { gezond = n; schop = s; }, wacht: (t: number) => { open = g.time + t; }, keerV: (n: number) => { keerV = n; } };
};
export type Staat = ReturnType<typeof spel>;

const zelfde = (ids: readonly string[], naam: readonly [string, string]) => Object.fromEntries(ids.map((id) => [id, naam]));
export const kast = maakKast<Staat>({
  slug: "pirates",
  indeling: plan, mik,
  punten: { bumper: 0, sling: 1_000, doel: 1_000, baan: 5_000, helling: 10_000, gat: 5_000, spinner: 1_000, onder: 5_000 },
  namen: {
    "lus-l": ["LINKERLUS", "LEFT ORBIT"], tortuga: ["TORTUGA", "TORTUGA"], schip: ["HET SCHIP", "THE SHIP"], kraken: ["HET MONSTER", "THE KRAKEN"], kompas: ["HET MIDDEN", "CENTER LANE"], jack: ["DE KLAPBRUG", "CENTER RAMP"], kist: ["DE KIST", "THE CHEST"], "lus-r": ["RECHTERLUS", "RIGHT ORBIT"], "zij-l": ["ZIJBAAN LINKS", "LEFT LANE"],
    ...zelfde(PIRAAT, ["DE PIRAAT", "THE PIRATE"]),
  },
  spel, uitleg,
  vrij: { kraken: (s) => s.zak() },
});
