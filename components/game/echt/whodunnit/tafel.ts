// WHO dunnit (Bally, 1995): zoek aanwijzingen, wijs de dader aan en vang hem op het dak. Of neem de lift naar de kelder, de gokkast en de roulette.
import type { Kit } from "../kit";
import { maakKast } from "../tafel";
import { ETAGE, GROOT, LIFT, mik, plan, TAXI } from "./indeling";
import { uitleg } from "./uitleg";

const M = 1_000_000, HAAST = 24, KANT = ["uit-l", "in-l", "in-r", "uit-r"], GEREI = ["BUMPERS PLUS 5M", "MAGNIFYING GLASS", "FLASHLIGHT", "SEWER MAP"];
type Rol = "bars" | "glas" | "spoor" | "ballen" | "jackpot" | "extra" | "lift";
const ROL: Record<Rol, string> = { bars: "BAR", glas: "GLASS", spoor: "PRINT", ballen: "BALLS", jackpot: "JACK", extra: "EXTRA", lift: "?" };
/** Hoe vaak drie dezelfde voorkomen, van de honderd keer. */
const KANS: readonly [Rol, number][] = [["bars", 12], ["glas", 16], ["spoor", 30], ["ballen", 14], ["jackpot", 8], ["extra", 4], ["lift", 16]];

export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = M; k.maxBonus = 9_999;
  const druk = () => !!k.multi?.loopt, meer = k.telling("spel", 1), zaak = k.telling("spel", 1);
  k.bijSpel(() => { k.bonusTel = 5; ronde(); });
  k.bijBal(() => { k.bonusKeer = meer.n; });
  const hoger = () => { meer.n = k.bonusKeer = Math.min(25, meer.n + 1); };
  k.lamp([1, 2, 3, 4, 5].map((i) => `zaak-${i}`), (i) => (zaak.n - 1) % 5 === i);

  // ---------- De zaak: aanwijzing, ondervragen, aanwijzen ----------
  const sporen = k.telling(), fout = k.telling();
  /** Vijf kaarten: een slachtoffer, vier verdachten, en een van die vier heeft het gedaan. */
  let open = [true, true, true, true, false], dader = 0, dood = 4;
  const over = () => open.flatMap((o, i) => (o ? [i] : []));
  const ronde = () => { dood = Math.floor(g.rng() * 5); open = open.map((_, i) => i !== dood); dader = k.kies(over()); sporen.n = fout.n = 0; vraag.uit(); wie.uit(); taxi.leeg(); };
  const valtAf = () => { const l = over().filter((i) => i !== dader); if (l.length) open[k.kies(l)] = false; }, rest = () => (over().length === 1 ? "ONLY ONE LEFT" : `${over().length} SUSPECTS LEFT`);
  const aanwijzing = () => {
    sporen.n = Math.min(5, sporen.n + 1);
    k.bonus();
    k.prijs(`CLUE ${sporen.n}`, 10 * M * sporen.n, "letters", true);
    if (sporen.n === 5) { extra.aan(); k.zeg("EXTRA BALL IS LIT", undefined, true); }
    if (!jacht.loopt && !haast.is) vraag.aan();
  };
  const ondervraag = () => { valtAf(); wie.aan(); g.cue("bank"); k.zeg("SUSPECT QUESTIONED", rest(), true); };
  const wijsAan = () => {
    const wat = k.kies(over());
    if (wat === dader) return pak();
    open[wat] = false;
    k.prijs("WRONG SUSPECT", 10 * M * Math.min(4, 2 + fout.n++), "lose", true);
  };
  const taxi = k.rij({ lampen: TAXI.map((t) => `lamp-${t}`), bij: TAXI, raak: () => k.punt(M), klaar: aanwijzing });

  // Uitrusting: bumpers die meer waard zijn, een vergrootglas, een zaklamp en een kaart van het riool
  const gerei = k.rij({ lampen: GEREI.map((_, i) => `gerei-${i + 1}`), blijft: true, raak: (i) => { g.cue("gift"); k.zeg("EQUIPMENT", GEREI[i], true); }, klaar() {} }), pakGerei = () => { if (gerei.vol) k.prijs("EQUIPMENT", 25 * M, "gift", true); else gerei.volgende(); };

  // Een keer om de telefoon: eerst wat er brandt voor de zaak, dan de gokkast, en anders de uitrusting
  const extra = k.licht({ lamp: "extra", bij: "telefoon", doe: () => k.extraBal() });
  const wie = k.licht({ lamp: "wie", bij: [], doe() {} }), vraag = k.licht({ bij: [], doe() {} });
  k.bij("telefoon", () => {
    k.houd = 1.3;
    if (haast.is || dak.loopt || jacht.loopt || druk()) return;
    if (wie.is) { wie.uit(); return wijsAan(); }
    if (vraag.is) { vraag.uit(); return ondervraag(); }
    if (lapje.is) return;
    if (spinTel.is) { spinTel.uit(); return draai(); }
    if (gerei.vak[1]) { gerei.vak[1] = false; valtAf(); g.cue("gift"); return k.zeg("MAGNIFYING GLASS", rest(), true); }
    if (gerei.vak[2]) gerei.raak(1);
  });
  k.lamp("pijl-telefoon", () => (haast.is ? 3 : wie.is || vraag.is ? 2 : 1));
  k.lamp([1, 2, 3, 4, 5].map((i) => `verdacht-${i}`), (i) => (i === dood ? 1 : open[i] ? (dak.loopt || jacht.loopt || haast.is || wie.is ? 3 : 2) : 0));
  k.lamp([1, 2, 3, 4, 5].map((i) => `spoor-${i}`), (i) => sporen.n > i);

  // ---------- De achtervolging, en vier ballen op het dak ----------
  const pak = () => { open = open.map((_, i) => i === dader); wie.uit(); vraag.uit(); k.zeg("THAT'S THE ONE", "CHASE THE TAXI", true); jacht.start(); };
  const kant = () => (Math.floor(g.time / 5) % 2 ? "trein" : "baan");
  const jacht = k.modus({ naam: "TAXI CHASE", sec: 15, schoten: kant, nodig: 1, punten: 25 * M, klaar: () => { waarde.n = 100 * M; haast.aan(HAAST); k.zeg("SHOOT THE PHONE", "100 MILLION, HURRY", true); }, af: () => { k.prijs("GOT AWAY", 25 * M, "lose"); klaar(); } });
  const waarde = k.telling("bal"), haast = k.licht({ bij: "telefoon", per: "bal", doe: () => { k.houd = 1.6; k.prijs("CAUGHT ON THE ROOF", waarde.n, "win", true, "flits"); k.bonus(20); dak.start(); } });
  const loop = () => { // loopt terug van 100 naar 25 miljoen; te laat is nog een rit met de taxi
    if (haast.is) { waarde.n = Math.max(25 * M, Math.round((25 + 75 * Math.max(0, Math.min(1, (haast.over - HAAST + 12) / 12))) * 2) / 2 * M); if (haast.over < 0.3) { haast.uit(); jacht.start(); } }
    k.na(0.2, loop);
  };
  k.bijBal(loop);
  const klaar = () => { zaak.n++; k.bonus(5); ronde(); k.zeg("A NEW CASE", `CASE ${zaak.n}`, true); };
  const dak = k.multiball({ naam: "ROOF MULTIBALL", ballen: 4, redding: 12, begin: () => { laatst = ""; }, einde: () => klaar() });
  let laatst = "";
  k.bij(GROOT, (id) => { if (!dak.loopt || id === laatst) return; laatst = id; k.prijs("JACKPOT", waarde.n || 25 * M, "jackpot", true, "flits"); });
  let bezig = false; // gaat de bal verloren tijdens de achtervolging, dan is de zaak voorbij
  k.bijSpel(() => { bezig = false; });
  k.bijBal(() => { if (bezig) klaar(); bezig = false; const kijk = () => { bezig = jacht.loopt || haast.is; k.na(0.25, kijk); }; kijk(); });

  // ---------- De lift ----------
  const nu = k.telling("spel", 1), gehad = new Set<number>(), dakVrij = () => gehad.size >= 10;
  k.bijSpel(() => gehad.clear());
  const kan = (i: number) => i >= 0 && i < ETAGE.length && !gehad.has(i) && (i < 10 || dakVrij());
  const beweeg = (d: number) => { let i = nu.n; do i += d; while (i >= 0 && i < 11 && !kan(i)); if (kan(i)) nu.n = i; g.cue("bank"); k.zeg(d > 0 ? "GOING UP" : "GOING DOWN", ["BASEMENT", "MAIN FLOOR", ...[2, 3, 4, 5, 6, 7, 8].map((n) => `FLOOR ${n}`), "PENTHOUSE", "THE ROOF"][nu.n], true); };
  k.bij("op", () => { if (!gek.loopt) beweeg(1); }); k.bij("neer", () => { if (!gek.loopt) beweeg(-1); });
  const klaarOp = () => { gehad.add(nu.n); if (gehad.size > 10) gehad.clear(); const vrij = ETAGE.map((_, i) => i).filter(kan); if (vrij.length) nu.n = vrij.reduce((a, b) => (Math.abs(b - nu.n) < Math.abs(a - nu.n) ? b : a)); };
  const bewijs = () => k.prijs("EVIDENCE", 25 * M, "gift", true);
  const kamer = [
    () => kelder.start("stop"), () => { spinRio.aan(); inzet.aan(); k.zeg("MAIN FLOOR", "SLOTS AND ROULETTE", true); }, () => aanwijzing(), bewijs, () => draai(), bewijs,
    pakGerei, () => gek.start("stop"), () => ondervraag(), () => feest.start(), () => pak(),
  ];
  k.bij(["kooi-op", "kooi-neer"], () => { k.houd = 0.5; }); k.bij("kooi-stop", () => { k.houd = rolt && g.time - rolt < 1 ? 1.8 : 1; });
  k.bij("stop", () => {
    if (druk() || jacht.loopt || haast.is || feest.loopt || lapje.is) return;
    if (nu.n === 9 && !sleutel.is) return k.zeg("PENTHOUSE", "YOU NEED THE KEY", true);
    kamer[nu.n]();
    klaarOp();
  });
  k.lamp(ETAGE.map((_, i) => `etage-${i}`), (i) => (nu.n === i ? 2 : gehad.has(i) ? 1 : 0));
  // De sleutel is van het doel rechts; hij zet ook de verrassing links aan
  const sleutel = k.licht({ bij: [], doe() {} }), raadsel = k.licht({ lamp: "mysterie", bij: "mysterie", doe: () => {
    g.cue("gift");
    if (kelder.loopt) return k.prijs("MYSTERY JACKPOT", pot.n, "jackpot", true, "flits");
    if (dak.loopt) return k.prijs("MYSTERY JACKPOT", waarde.n || 25 * M, "jackpot", true, "flits");
    if (jacht.loopt || haast.is || (vraag.is && wie.is)) return k.prijs("MYSTERY", 50 * M, "gift", true);
    if (!vraag.is && !wie.is) return aanwijzing();
    wie.aan(); k.zeg("MYSTERY", "MAKE YOUR ACCUSATION", true);
  } });
  k.bij("sleutel", () => { if (!sleutel.is) k.zeg("PENTHOUSE KEY", undefined, true); sleutel.aan(); raadsel.aan(); });
  k.lamp("sleutel", () => (sleutel.is ? 1 : 0));
  // Zevende verdieping: twee ballen, elke liftgang is raak. Penthouse: 20 tellen, elk schot is 10 miljoen meer waard
  const gek = k.multiball({ naam: "ELEVATOR MADNESS", ballen: 2, redding: 20 });
  k.bij(LIFT, () => { if (gek.loopt) k.prijs("ELEVATOR", 5 * M * (2 + Math.floor(g.rng() * 6)), "jackpot", true); });
  const feest = k.modus({ naam: "PENTHOUSE", sec: 20, schoten: GROOT, punten: 10 * M, erbij: 10 * M });

  // ---------- De kelder: drie ballen ----------
  const pot = k.telling("spel", 75 * M), trap = new Set<string>();
  const kelder = k.multiball({ naam: "BASEMENT", ballen: 3, redding: 12, lamp: ["pot-1", "pot-2"], begin: () => trap.clear() });
  const raakPot = () => k.prijs("JACKPOT", pot.n, "jackpot", true, "flits");
  k.bij(["roulette", "riool"], () => { if (kelder.loopt) raakPot(); });
  k.bij(LIFT, (id) => { if (!kelder.loopt) return; trap.add(id); if (trap.size === 3) { trap.clear(); raakPot(); } else k.zeg("ELEVATOR", `${3 - trap.size} MORE FOR JACKPOT`); });
  k.bij(["b1", "b2", "b3"], () => { if (kelder.loopt) pot.n += gerei.vak[0] ? 5 * M : M; });
  k.lamp(["pot-1", "pot-2"], () => (kelder.loopt ? 2 : 0));

  // ---------- De gokkast ----------
  const geef = (r: Rol) => {
    if (r === "bars") return k.prijs("BAR BAR BAR", 100 * M, "super", true, "flits");
    if (r === "glas") return pakGerei();
    if (r === "spoor") return aanwijzing();
    if (r === "jackpot") return raakPot();
    if (r === "extra") return k.extraBal();
    if (druk()) return k.prijs("SLOT MACHINE", 5 * M);
    if (r === "ballen") kelder.start(); else gek.start();
  };
  let paar: Rol = "bars";
  const lapje = k.licht({ bij: ["telefoon", "stop", "roulette", "riool"], per: "bal", doe: () => { k.zeg("THREE OF A KIND", undefined, true); const r = paar; k.na(0.7, () => geef(r)); } });
  let rolt = 0;
  const draai = () => {
    k.houd = Math.max(k.houd, 1.8);
    k.bonus(5);
    rolt = g.time;
    g.cue("mode");
    k.zeg("SLOT MACHINE", "SPINNING", true);
    let n = g.rng() * 100;
    const r = (KANS.find(([, p]) => (n -= p) < 0) ?? KANS[0])[0], lot = g.rng();
    k.na(1.2, () => {
      if (lot < 0.4) { k.zeg(`${ROL[r]} ${ROL[r]} ${ROL[r]}`, undefined, true); return k.na(0.7, () => geef(r)); }
      if (lot < 0.7) { paar = r; lapje.aan(12); g.cue("letters"); return k.zeg(`${ROL[r]} ${ROL[r]}`, "SECOND CHANCE", true); }
      k.prijs("NO MATCH", 5 * M);
    });
  };
  k.lamp(["rol-1", "rol-2", "rol-3"], (i) => (g.time - rolt < 0.6 + i * 0.4 && rolt ? 3 : lapje.is ? (i < 2 ? 1 : 3) : 0));
  const spinTel = k.licht({ lamp: "spin-telefoon", bij: [], doe() {} }), spinRou = k.licht({ lamp: "spin-roulette", bij: "roulette", doe: () => { if (druk() || lapje.is) spinRou.aan(); else draai(); } }), spinRio = k.licht({ lamp: "spin-riool", bij: "riool", doe: () => { if (druk() || lapje.is) spinRio.aan(); else draai(); } });
  k.bijSpel(() => { spinTel.aan(); spinRou.aan(); spinRio.aan(); rolt = 0; });
  // Het riool: elke keer een miljoen meer. Met de zaklamp vind je de kaart, en daarna een verrassing
  const riool = k.telling();
  k.bij("riool", () => {
    if (druk() || k.houd !== 0.9 || lapje.is) return;
    riool.n++;
    if (gerei.vak[2] && !gerei.vak[3]) return gerei.raak(3);
    if (!gerei.vak[2]) return k.prijs("SEWER", M * riool.n);
    if (vraag.is || wie.is || jacht.loopt || haast.is) return bewijs();
    vraag.aan(); g.cue("gift"); k.zeg("SEWER MYSTERY", "QUESTION A SUSPECT", true);
  });

  // ---------- Roulette ----------
  const kleur = k.telling(), draaien = k.telling(), inzet = k.licht({ lamp: "inzet", bij: "roulette", doe: () => {
    if (druk()) return inzet.aan();
    const n = 25 * M * (1 + (draaien.n % 10)), rood = g.rng() < 0.5;
    g.cue("bank");
    k.zeg("ROULETTE", `BET ${n.toLocaleString("nl-NL")}`, true);
    k.na(1.3, () => {
      hoger();
      if (rood === !kleur.n) return k.prijs(`${rood ? "RED" : "BLACK"} WINS`, n, "win", true, "flits");
      g.add(-Math.min(g.score, n)); g.cue("lose"); k.zeg(rood ? "RED" : "BLACK", "YOU LOSE YOUR BET", true);
    });
  } });
  k.bij("wiel", () => { draaien.n++; });
  k.bij("roulette", () => { if (inzet.is || druk()) return; k.na(0.05, () => { if (!inzet.is && !druk()) { inzet.aan(); k.zeg("ROULETTE IS LIT"); } }); });
  k.bij("rood", () => { kleur.n = 0; k.zeg("BET ON RED"); }); k.bij("zwart", () => { kleur.n = 1; k.zeg("BET ON BLACK"); });
  k.lamp(["rood", "zwart"], (i) => kleur.n === i);

  // ---------- De treinbaan, en de vier baantjes onderin ----------
  const ritten = k.telling(), combo = k.licht({ lamp: "combo", bij: [], doe() {}, per: "bal" });
  k.bij("trein", () => {
    ritten.n++; combo.aan(6);
    if (ritten.n === 2) { inzet.aan(); k.zeg("ROULETTE IS LIT"); } else if (ritten.n === 5 && !gerei.vak[2]) gerei.raak(2); else if (ritten.n === 9) { extra.aan(); k.zeg("EXTRA BALL IS LIT", undefined, true); } else if (!druk() && !jacht.loopt) k.prijs(`TRAIN ${ritten.n}`, 2 * M);
  });
  const licht = k.telling("spel", 1), rit = { baan: k.licht({ lamp: "jacht-l", bij: "baan", per: "bal", doe: () => letter() }), trein: k.licht({ lamp: "jacht-r", bij: "trein", per: "bal", doe: () => letter() }) }, letter = () => { if (!druk() && !jacht.loopt) taxi.volgende(); };
  k.lamp(["jacht-l", "jacht-r"], (i) => (jacht.loopt ? (kant() === (i ? "trein" : "baan") ? 3 : 0) : (i ? rit.trein : rit.baan).stand));
  k.bijFlip((s) => { licht.n = (licht.n + (s ? 1 : 3)) % 4; });
  k.lamp(KANT, (i) => licht.n === i);
  k.bij(KANT, (id) => { if (KANT[licht.n] !== id) return; if (id === "in-l") rit.trein.aan(10); else if (id === "in-r") rit.baan.aan(10); else if (!druk()) draai(); });

  k.regel(() => (haast.is ? `PHONE ${waarde.n.toLocaleString("nl-NL")}` : wie.is ? "WHO DID IT?" : vraag.is ? "QUESTION A SUSPECT" : lapje.is ? `SECOND CHANCE ${Math.ceil(lapje.over)}` : null));
  k.lamp(["pijl-roulette", "pijl-riool"], (i) => (kelder.loopt || lapje.is ? 2 : (i ? spinRio : spinRou).is ? 1 : 0));
  k.lamp(LIFT.map((l) => `pijl-${l}`), () => (kelder.loopt || gek.loopt ? 2 : 1)); k.lamp(["pijl-baan", "pijl-trein"], () => (dak.loopt ? 2 : 0));
  k.wil(() => {
    if (haast.is) return ["telefoon"];
    if (jacht.loopt) return [kant()];
    if (dak.loopt) return GROOT.filter((s) => s !== laatst);
    if (kelder.loopt) return ["roulette", "riool", ...LIFT.filter((l) => !trap.has(l))];
    if (gek.loopt) return LIFT;
    if (feest.loopt) return ["stop", ...GROOT];
    if (vraag.is || wie.is || extra.is) return ["telefoon"];
    const lift = nu.n === 1 && !gehad.has(0) ? ["neer"] : ["stop"], letters = [...(rit.baan.is ? ["baan"] : []), ...(rit.trein.is ? ["trein"] : []), ...TAXI.filter((_, i) => !taxi.vak[i])];
    return g.ballNr === 2 ? [...lift, ...letters] : [...letters, ...lift];
  });
  return {
    taxi, sporen, vraag, wie, extra, jacht, haast, waarde, dak, pak, nu, gehad, kelder, pot, gek, feest, sleutel, raadsel, draai, lapje, spinTel, spinRio, spinRou, inzet, kleur, draaien, rit, licht, gerei,
    /** Voor de voorbeelden: zoveel verdachten over. */
    verdacht: (n: number) => { open = open.map((_, i) => i === dader); let nog = n - 1; open.forEach((o, i) => { if (!o && i !== dood && nog-- > 0) open[i] = true; }); },
    tweede: (r: Rol) => { paar = r; lapje.aan(14); },
  };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "whodunnit", indeling: plan, mik,
  punten: { bumper: 250_000, sling: 50_000, doel: 500_000, baan: 500_000, helling: 500_000, gat: 500_000, spinner: 100_000, onder: 250_000 },
  namen: {
    baan: ["LINKER BAAN", "LEFT ORBIT"], telefoon: ["DE TELEFOON", "TELEPHONE"], op: ["LIFT OP", "ELEVATOR UP"], stop: ["LIFT UIT", "ELEVATOR EXIT"], neer: ["LIFT OMLAAG", "LIFT DOWN"], trein: ["DE TREIN", "RIGHT RAMP"], roulette: ["ROULETTE", "ROULETTE"], riool: ["HET RIOOL", "THE SEWER"],
    ...Object.fromEntries([..."TAXI"].map((l, i) => [TAXI[i], [`DE ${l}`, `THE ${l}`] as const])), sleutel: ["DE SLEUTEL", "THE KEY"], mysterie: ["VERRASSING", "MYSTERY"],
  },
  spel, uitleg,
});
