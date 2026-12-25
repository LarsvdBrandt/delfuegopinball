// Big Buck Hunter Pro (Stern, 2010): raak het hert op vijf plekken, jaag op ram, eland en vogels, en open het jachtseizoen.
import type { Kit } from "../kit";
import { indeling } from "../stukken";
import { maakKast } from "../tafel";
import { BUCK, GROOT, lampen, PORCH, stukken, TAAK } from "./indeling";
import mik from "./mik.json";
import { HERT, THUIS } from "./plek";
import { uitleg } from "./uitleg";

const VOGEL = ["DUCK", "DOVE", "TURKEY", "PHEASANT"], KEREN = (n: number) => `${n} MORE SHOT${n > 1 ? "S" : ""}`;
export const spel = (k: Kit) => {
  const { g } = k, druk = () => !!k.multi?.loopt, bezig = () => k.modi.some((m) => m.loopt), schud = <T,>(l: readonly T[]) => [...l].sort(() => g.rng() - 0.5);
  k.bonusPer = 2_500; k.maxBonus = 99_999;
  // Elk dier telt mee voor de bonus, het hele spel lang
  const dieren = k.telling(), dier = (n: number) => { dieren.n += n; k.bonus(n); };
  k.bijBal(() => { k.bonusTel = dieren.n + 50 * g.ballNr; });
  const taak = k.rij({ lampen: TAAK.map((t) => `taak-${t}`), blijft: true, raak: () => g.cue("letters"), klaar: () => { seizoen.aan(); k.zeg("OPEN SEASON IS LIT", "SHOOT THE BIRD LANE", true); } });
  const gehaald = (t: string) => taak.raak(TAAK.indexOf(t));

  // ---------- Het hert ----------
  /** Waar het hert staat: 0 tot 4 voor een schot, 5 in de schuilhut, 6 nergens. */
  const hert = { plek: 5, stap: 0 };
  const zet = (i: number) => { hert.plek = i; hert.stap++; [...HERT, THUIS].forEach((id, n) => (n === i ? g.raise(id) : g.gate(id, false))); };
  /** Het hert loopt ergens heen en gaat na een tijdje weer weg. */
  const loop = (i: number, sec: number, daarna: () => void) => { zet(i); const nu = hert.stap; k.na(sec, () => { if (hert.stap === nu) daarna(); }); };
  const keer = k.telling(), huis = () => zet(5), roep = () => { if (druk() || seizoenLoopt.loopt) return; loop(k.kies([0, 1, 2, 3, 4].filter((i) => !patroon.vak[i])), Math.max(7, 16 - 3 * keer.n), huis); k.zeg("THERE HE IS"); };
  const vanzelf = () => { if (hert.plek === 5) roep(); k.na(26, vanzelf); };
  k.bijSpel(() => g.gate("klep", false));
  k.bijBal(() => { huis(); g.gate("bird-2x", false); k.na(24, vanzelf); });
  const patroon = k.rij({ lampen: HERT.map((_, i) => `patroon-${i + 1}`), klaar: () => { keer.n++; k.na(0.4, () => buck.start()); } });
  k.bij(THUIS, () => { hert.plek = 6; if (!druk()) k.na(0.7, roep); });
  k.bij(HERT, (id) => {
    const i = HERT.indexOf(id);
    hert.plek = 6; hert.stap++; dier(1);
    if (seizoenLoopt.loopt) return k.na(1, () => { if (seizoenLoopt.loopt) zet(k.kies([0, 1, 2, 3, 4])); });
    if (buck.loopt) return raakt(i);
    if (druk()) return huis();
    k.prijs("BUCK HIT", 50_000, "bank", true);
    gehaald("buck");
    k.na(1, huis);
    patroon.raak(i);
    if (!druk()) k.zeg("CARTRIDGE", `${patroon.n || 5} OF 5`, true);
  });

  // ---------- Big Buck Multiball: hert, dan het schot erachter, dan de super achter de hut, dan Monster Buck ----------
  const jackpot = k.telling("spel", 150_000), som = k.telling(), monster = k.telling(), monsterPer = k.telling("spel", 250_000);
  let fase: "jacht" | "super" | "monster" = "jacht";
  const eens = k.rij({ lampen: HERT.map((_, i) => `eens-${i}`), blijft: true, klaar: () => {} }), dubbels = k.rij({ lampen: HERT.map((_, i) => `keer2-${i}`), blijft: true, klaar: () => { fase = "super"; k.na(0.6, dwaal); k.zeg("SUPER JACKPOT IS LIT", "BEHIND THE BUCK", true); } });
  const volgende = () => { if (!buck.loopt) return; const nog = [0, 1, 2, 3, 4].filter((i) => !eens.vak[i]); if (fase === "jacht" && nog.length) zet(k.kies(nog)); else if (fase !== "jacht") dwaal(); else zet(6); };
  const dwaal = () => { if (buck.loopt) loop(k.kies([0, 1, 2, 3, 4].filter((i) => i !== hert.plek)), 4, dwaal); };
  const buck = k.multiball({ naam: "BUCK MULTIBALL", ballen: 3, redding: 14, begin: () => { fase = "jacht"; eens.leeg(); dubbels.leeg(); som.n = monster.n = 0; monsterPer.n = 250_000; gehaald("multi"); volgende(); }, einde: () => { dubbel.forEach((d) => d.uit()); k.na(0.5, huis); } });
  const dubbel = GROOT.map((s, i) => k.licht({ bij: s, doe: () => { som.n += 2 * jackpot.n; k.prijs("DOUBLE JACKPOT", 2 * jackpot.n, "jackpot", true, "flits"); gehaald("dubbel"); dubbels.raak(i); } }));
  const raakt = (i: number) => {
    if (fase === "monster") { k.prijs(++monster.n === 20 ? "MONSTER BUCK" : `MONSTER ${monster.n} OF 20`, monsterPer.n, "jackpot", true, "flits"); if (monster.n === 20) gehaald("monster"); }
    else { if (!eens.vak[i]) dubbel[i].aan(); eens.raak(i); if (fase === "jacht") som.n += jackpot.n; k.prijs("JACKPOT", jackpot.n, "jackpot", true, "flits"); gehaald("jackpot"); }
    k.na(1, volgende);
  };
  k.bij("kijker", () => { if (buck.loopt && fase === "super") { fase = "monster"; k.prijs("SUPER JACKPOT", som.n, "super", true, "flits"); gehaald("super"); k.na(2.4, () => k.zeg("MONSTER BUCK", "HIT HIM 20 TIMES", true)); } });
  k.rij({ lampen: BUCK, bij: BUCK, klaar: () => { jackpot.n += 25_000; if (fase === "monster") monsterPer.n += 25_000; g.cue("bank"); k.zeg("B-U-C-K", `JACKPOT ${jackpot.n / 1000}.000`); } });

  // ---------- Vogels ----------
  const schotV = k.telling(), vogels = k.telling(), nodigV = () => Math.min(7, 4 + vogels.n) - schotV.n, waardeV = k.telling("spel", 200_000), superV = k.telling("spel", 2_000_000), rondeV = k.telling(), soort: string[] = [];
  k.bijSpel(() => soort.splice(0, 9, ...schud(VOGEL)));
  const wachtend = () => g.balls.find((b) => b.held > 0 && g.layout.holes[b.hole]?.id === "bird"), los = () => { g.gate("bird-2x", false); super2.uit(); const b = wachtend(); if (b) b.held = Math.min(b.held, 0.35); };
  const vogel = k.multiball({ naam: "BIRD MULTIBALL", ballen: 3, redding: 15, begin: () => { waardeV.n = 200_000; superV.n = 2_000_000; rondeV.n = 0; bouw.aan(15); k.zeg(`${soort[vogels.n % 4]} MULTIBALL`, "HIT EVERYTHING", true, "ballen"); vogels.n++; if (vogels.n === 4) gehaald("bird"); k.na(15, () => { if (vogel.loopt) { jachtV(); g.protect(16); k.zeg("JACKPOTS ARE LIT", waardeV.n.toLocaleString("nl-NL"), true); } }); }, einde: () => { bouw.uit(); superL.uit(); vj.forEach((v) => v.uit()); los(); } });
  const bouw = k.licht({ bij: [], doe: () => {} }), telt = k.telling(), jachtV = () => { telt.n = 0; vj.forEach((v) => v.aan()); };
  k.bij([...GROOT, ...BUCK, ...PORCH, ...HERT, THUIS, "kijker", "hut", "b1", "b2", "b3", "in-l", "in-r", "boven-1", "boven-2", "boven-3"], () => { if (bouw.is) waardeV.n += 1_000; });
  // De superjackpot gaat voor de gewone: het schot dat hem aanzet telt niet meteen
  const superL = k.licht({ bij: "bird", doe: () => { k.houd = 15; k.prijs("SUPER JACKPOT", superV.n, "super", true, "flits"); g.solid[g.walls.indexOf(g.wall("bird-2x"))] = 1; super2.aan(14.5); k.na(14.6, () => { if (vogel.loopt) opnieuwV(); }); } });
  const super2 = k.licht({ bij: "bird-2x", doe: () => { k.prijs("DOUBLE SUPER", 2 * superV.n, "super", true, "flits"); opnieuwV(); } }), opnieuwV = () => { if (superL.is || vj.some((v) => v.is)) return; los(); superV.n += 125_000; rondeV.n++; jachtV(); };
  const vj = GROOT.map((s, i) => k.licht({ bij: s, doe: () => { k.prijs(`${soort[(vogels.n + 3) % 4]} JACKPOT`, waardeV.n, "jackpot", true, "flits"); if (++telt.n >= 5) { vj.forEach((v) => v.uit()); superL.aan(); k.zeg("SUPER JACKPOT IS LIT", "SHOOT THE BIRD LANE", true); } else if (!rondeV.n) vj[i].aan(); } }));
  k.bij("bird", () => {
    if (druk() || seizoen.is || bezig()) return;
    schotV.n++;
    if (nodigV() > 0) return k.prijs(soort[vogels.n % 4], 25_000 * schotV.n), k.zeg(soort[vogels.n % 4], KEREN(nodigV()), true);
    schotV.n = 0; k.houd = 1.6;
    vogel.start();
  });

  // ---------- Ram: alles dubbel ----------
  const ram = k.telling();
  k.bij("ram", () => { k.houd = 0.2; dier(4); if (k.keer > 1 || seizoenLoopt.loopt) return; if (++ram.n < 3) return k.prijs("RAM"[ram.n - 1] + "-RAM", 25_000), k.zeg("RAM DOUBLE SCORING", KEREN(3 - ram.n), true); ram.n = 0; gehaald("ram"); k.dubbel(2, 20); });
  k.lamp("dubbel", () => (k.keer > 1 ? 2 : 0));

  // ---------- Elk: letters, een prijs die terugloopt, twee ballen ----------
  const elkKeer = k.telling(), woord = k.telling(), jacht = k.telling(), jackElk = k.telling("spel", 300_000), begin = () => (elkKeer.n ? 300_000 + 50_000 * (elkKeer.n + jacht.n) : 300_000);
  const elkNu = () => Math.round((100_000 + (begin() - 100_000) * Math.min(1, prooi.over / 20)) / 10_000) * 10_000;
  const prooi = k.licht({ bij: "elk", per: "bal", doe: () => {
    const n = elkNu();
    k.prijs("ELK HURRY-UP", n, "win", true, "flits");
    if (++jacht.n <= elkKeer.n) return k.na(1.2, () => { if (!druk()) prooi.aan(20); });
    jackElk.n = n; jacht.n = 0; elkKeer.n++;
    k.na(0.8, () => { if (!druk()) elk.start(); });
  } });
  const elk = k.multiball({ naam: "ELK MULTIBALL", ballen: 2, redding: 12, begin: () => { gehaald("elk"); klep.aan(); g.raise("klep"); }, einde: () => { klep.uit(); snelElk.uit(); g.gate("klep", false); } });
  const snelElk = k.licht({ bij: [], doe: () => {} }), klep = k.licht({ bij: "klep", blijft: true, doe: () => pakElk() }), pakElk = () => { if (elk.loopt) { dier(2); k.prijs("ELK JACKPOT", jackElk.n * (snelElk.is ? 2 : 1), "jackpot", true, "flits"); } };
  k.lamp("pijl-rechts", () => (elk.loopt && !g.isDown("klep") ? 3 : 1));
  k.bij("elk", () => { dier(2); if (!elk.loopt) return; if (g.isDown("klep")) { pakElk(); g.raise("klep"); } else { snelElk.aan(5); k.zeg("ELK DOUBLE", "5 SECONDS", true); } });
  const letters = k.rij({ lampen: ["elk-1", "elk-2", "elk-3"], als: () => !druk() && !prooi.is && !seizoenLoopt.loopt, klaar: () => { if (++woord.n <= elkKeer.n) return k.zeg("E-L-K", "SPELL IT AGAIN", true); woord.n = 0; jacht.n = 0; prooi.aan(20); g.cue("mode"); k.zeg("ELK HURRY-UP", "SHOOT THE LEFT ORBIT", true); } });
  const binnen = (nr: number[]) => { if (prooi.is) prooi.over += 5; else if (elk.loopt) { k.punt(snelElk.is ? 100_000 : 50_000); jackElk.n = Math.min(750_000, jackElk.n + (snelElk.is ? 20_000 : 10_000)); g.raise("klep"); } else { const i = nr.find((x) => !letters.vak[x]); if (i !== undefined) letters.raak(i); } };
  k.bij("in-l", () => binnen([0])); k.bij("in-r", () => binnen([1, 2])); k.bij("elk", () => { if (!prooi.is && jacht.n === 0) letters.volgende(); });

  // ---------- Moose on the Loose ----------
  const mooseTel = k.telling(), mooseKeer = k.telling(), eerst = new Set<string>();
  const moose = k.modus({ naam: "MOOSE IS LOOSE", sec: 25, schoten: () => (eerst.size ? [...eerst] : ["moose"]), punten: 200_000, erbij: 100_000, raak: (id) => eerst.delete(id), af: () => k.zeg("HE GOT AWAY") });
  k.bij("moose", () => { dier(3); if (druk() || bezig()) return; if (++mooseTel.n < 5) return k.prijs("MOOSE", 25_000 * mooseTel.n), k.zeg("MOOSE", KEREN(5 - mooseTel.n), true); mooseTel.n = 0; eerst.clear(); if (mooseKeer.n) GROOT.slice(0, Math.min(5, mooseKeer.n + 1)).forEach((s) => eerst.add(s)); mooseKeer.n++; gehaald("moose"); moose.start(); });

  // ---------- Bonusrondes: genoeg bumpers, dan de rechterlus ----------
  const pop = k.telling(), pops = k.telling("bal", 3_000), rondes = k.telling(), nodigB = () => [25, 30][rondes.n] ?? 35;
  let plek = GROOT[0], golf = 1, over: string[] = [], wild = new Set(GROOT);
  const anders = (s: string) => k.kies(GROOT.filter((x) => x !== s)), kikker = () => [1, 2, 3, 4, 5, 4, 3, 2][Math.floor(g.time * 1.5) % 8], van5 = () => (golf < 6 ? golf : ((golf - 1) % 5) + 1);
  const frog = k.modus({ naam: "FROG FLIPPIN", sec: 30, schoten: () => plek, get punten() { return 100_000 * kikker(); }, raak: (s) => { frog.over = 30; plek = anders(s); } });
  const mug = k.modus({ naam: "MUG SHOT", sec: 20, schoten: () => over, get punten() { return Math.min(5, golf) * 100_000; }, raak: (s) => { over = over.filter((x) => x !== s); if (!over.length) k.na(0.05, () => { golf++; over = schud(GROOT).slice(0, van5()); mug.over = 20; }); } });
  const boars = k.multiball({ naam: "BOARS GONE WILD", ballen: 4, redding: 12, punten: 200_000, erbij: 25_000, jackpot: () => [...wild], begin: () => { wild = new Set(GROOT); }, raak: (s) => { wild.delete(s); if (!wild.size) wild = new Set(GROOT); } });
  const pappy = k.modus({ naam: "PAPPYS MOONSHINE", sec: 30, schoten: [...BUCK, ...PORCH], elk: true, nodig: 7, punten: 200_000, erbij: 50_000 });
  const gopher = k.modus({ naam: "GOPHER GARDEN", sec: 90, schoten: () => over, nodig: 5, punten: 200_000, erbij: 50_000, raak: (s, n) => { const nieuw = GROOT.filter((x) => !over.includes(x)); over = over.filter((x) => x !== s); if (n < 3) over.push(k.kies(nieuw)); } });
  const mars = k.modus({ naam: "MARS NEEDS CATTLE", sec: 40, schoten: ["elk", "rechts"], punten: 200_000, erbij: 50_000 });
  const RONDE = [frog, mug, boars, pappy, gopher, mars], open = new Set(RONDE);
  k.bijSpel(() => RONDE.forEach((r) => open.add(r)));
  const start = (r: (typeof RONDE)[number]) => { golf = 1; plek = k.kies(GROOT); over = r === gopher ? ["elk", "ram", "rechts"] : [k.kies(GROOT)]; open.delete(r); if (!open.size) RONDE.forEach((x) => open.add(x)); if (++rondes.n === 3) gehaald("ronde"); r.start(); };
  const bonus = k.licht({ lamp: "bonus", bij: "rechts", doe: () => { if (druk() || bezig() || seizoenLoopt.loopt) return bonus.aan(); start([0, 1, 2, 3, 4, 5].map((i) => RONDE[(i + tikB.n) % 6]).find((r) => open.has(r))!); } }), tikB = k.telling();
  // Elke tik van een bumper zet de volgende ronde klaar
  k.bij(["b1", "b2", "b3"], () => { k.punt(pops.n); tikB.n++; if (!bonus.is && ++pop.n >= nodigB()) { pop.n = 0; bonus.aan(); g.cue("letters"); k.zeg("BONUS ROUND IS LIT", "SHOOT RIGHT ORBIT", true); } });
  k.bij("rechts", () => { if (!druk()) pops.n = Math.min(10_000, pops.n + 1_000); });

  // ---------- Pappy's Porch: drie doelen, een verrassing ----------
  const extra = k.licht({ lamp: "extra", bij: "moose", doe: () => k.extraBal() });
  const porch = k.rij({ lampen: PORCH, bij: PORCH, klaar: () => {
    const loopt = k.modi.find((m) => m.loopt && m !== moose && m !== seizoenLoopt), wat = loopt ? "tijd" : druk() && g.balls.length < 4 && k.multi !== elk ? k.kies(["bal", "punten"]) : k.kies(["bonus", "pops", "extra", "punten", "punten"]);
    if (loopt) { loopt.over += 30; k.zeg("PAPPYS PORCH", "30 MORE SECONDS", true); }
    else if (wat === "bal") { g.serve(1); g.protect(6); k.zeg("PAPPYS PORCH", "ADD A BALL", true); }
    else if (wat === "bonus") { k.bonusKeer = Math.min(25, k.bonusKeer + 1); k.zeg("PAPPYS PORCH", `BONUS ${k.bonusKeer}X`, true); }
    else if (wat === "pops") { pops.n = Math.min(10_000, pops.n + 1_000); k.zeg("PAPPYS PORCH", "BUMPERS +1.000", true); }
    else if (wat === "extra") { extra.aan(); k.zeg("PAPPYS PORCH", "EXTRA BALL IS LIT", true); }
    else return k.prijs("PAPPYS PORCH", 200_000, "gift", true);
    g.cue("gift");
  } });

  // ---------- Open Season: alle elf lampjes, dan de vogelbaan ----------
  const geschoten: Record<string, number> = {}, tikken = k.telling();
  const seizoen = k.licht({ bij: "bird", doe: () => { if (druk() || bezig()) return seizoen.aan(); k.houd = 1.6; vier.start(); seizoenLoopt.start(); g.protect(90); } });
  const vier = k.multiball({ naam: "OPEN SEASON", ballen: 4, redding: 90, begin: () => { GROOT.forEach((s) => delete geschoten[s]); geschoten.hert = tikken.n = 0; zet(k.kies([0, 1, 2, 3, 4])); }, einde: () => { seizoenLoopt.stop(); superS.uit(); taak.leeg(); k.na(0.5, huis); } });
  const seizoenLoopt = k.modus({ naam: "OPEN SEASON", sec: 90, schoten: ["elk", "moose", "ram", "bird", ...HERT], punten: 500_000, raak: (id) => { const d = HERT.includes(id) ? "hert" : id, n = (geschoten[d] = (geschoten[d] ?? 0) + 1); if (id === "moose") k.punt(-250_000); if (n === 5) { superS.aan(); k.zeg("SUPER JACKPOT IS LIT", "SHOOT THE SPINNER", true); } }, af: () => vier.stop() });
  const superS = k.licht({ bij: "kijker", doe: () => { k.prijs("SUPER JACKPOT", 25_000 * tikken.n, "super", true, "flits"); tikken.n = 0; } });
  k.bij([...GROOT, ...HERT, ...BUCK, ...PORCH, "b1", "b2", "b3", "kijker", "hut"], () => { if (seizoenLoopt.loopt) tikken.n++; });

  // ---------- Critter: de spinner zet een prijs klaar in een van de buitenbanen ----------
  const beest = k.telling("spel", 200_000), kantB = k.telling();
  const beesten = ["l", "r"].map((s) => k.licht({ lamp: `critter-${s}`, bij: `uit-${s}`, doe: () => { k.prijs("CRITTER", beest.n, "gift", true); beest.n = 200_000; } }));
  k.bij("kijker", () => { beest.n = Math.min(1_000_000, beest.n + 10_000); if (!beesten.some((b) => b.is)) beesten[kantB.n++ % 2].aan(); });

  // ---------- Bovenin ----------
  const BOVEN = ["boven-1", "boven-2", "boven-3"], raakS = k.telling();
  k.rij({ lampen: BOVEN, bij: BOVEN, schuif: true, punten: 5_000, klaar: () => { if (k.bonusKeer >= 25) return; k.bonusKeer++; k.punt(10_000); k.zeg(`BONUS ${k.bonusKeer}X`); g.cue("bank"); } });
  let vak = 1;
  const eerste = k.eersteSchot(BOVEN, BOVEN, () => 250_000 + 25_000 * raakS.n, () => { raakS.n++; });
  k.bijBal(() => { vak = Math.floor(g.rng() * 3); eerste.zet(vak); });
  k.bijFlip((s) => { vak = (vak + (s ? 1 : 2)) % 3; eerste.zet(vak); });

  // ---------- Lampjes en hulp ----------
  k.lamp(HERT.map((_, i) => `patroon-${i + 1}`), (i) => (hert.plek === i ? 3 : buck.loopt ? +eens.vak[i] : +patroon.vak[i]));
  k.lamp(GROOT.map((_, i) => `roos-${i + 1}`), (i) => Math.max(...RONDE.map((x) => x.wil(GROOT[i]))));
  k.lamp("lus-elk", () => (prooi.is ? 3 : elk.loopt ? 2 : 1)); k.lamp("elk-jackpot", () => (elk.loopt ? 2 : 0));
  k.lamp("vogel", () => (seizoen.is || superL.is || super2.is || nodigV() === 1 ? 3 : 1));
  k.lamp(GROOT.slice(0, 4).map((s) => `pijl-${s}`), () => 1);
  k.regel(() => (prooi.is ? `ELK ${elkNu().toLocaleString("nl-NL")}` : bonus.is ? "BONUS ROUND IS LIT" : null));
  k.wil(() => {
    const bij = hert.plek < 5 ? [HERT[hert.plek]] : [];
    if (seizoenLoopt.loopt) return [...(superS.is ? ["hut"] : []), ...["elk", "moose", "ram", "bird"].filter((s) => (geschoten[s] ?? 0) < 5), ...bij];
    if (buck.loopt) return fase === "super" ? ["hut"] : [...bij, ...GROOT.filter((_, i) => dubbel[i].is)];
    if (vogel.loopt) return super2.is ? ["bird-2x"] : superL.is ? ["bird"] : rondeV.n ? GROOT : ["bird", "elk", "rechts"];
    if (elk.loopt) return g.isDown("klep") ? ["elk"] : ["klep"];
    if (seizoen.is) return ["bird"];
    if (prooi.is) return ["elk"];
    if (moose.loopt) return moose.schoten;
    if (bij.length) return bij;
    if (extra.is) return ["moose"];
    if (bonus.is) return ["rechts"];
    return mooseTel.n > 1 ? ["moose"] : ram.n > 1 ? ["ram"] : ["bird", THUIS, "moose", "ram"];
  });
  return { hert, zet, patroon, buck, eens, dubbels, dubbel, som, fase: (f: typeof fase) => { fase = f; }, vogel, vogels, eerste: (i: number) => { vak = i; eerste.zet(i); }, vj, bouw, superL, super2, superV, waardeV, schotV, telt, ram, prooi, elk, letters, klep, jackElk, moose, mooseTel, bonus, start, frog, mug, gopher, mars, pappy, boars, pop, porch, extra, taak, seizoen, vier, seizoenLoopt };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "bigbuck",
  indeling: indeling(stukken, lampen, mik), mik,
  punten: { bumper: 0, sling: 1_000, doel: 5_000, baan: 5_000, helling: 10_000, gat: 5_000, spinner: 10_000, onder: 5_000 },
  namen: {
    elk: ["LINKERLUS", "LEFT ORBIT"], moose: ["DE HELLING", "THE RAMP"], ram: ["DE RAM", "THE RAM"], bird: ["DE VOGEL", "BIRD LANE"], rechts: ["RECHTERLUS", "RIGHT ORBIT"], hut: ["DE HUT", "DEER BLIND"], klep: ["DE KLEP", "RIGHT GATE"], "bird-2x": ["DE VOGEL", "BIRD LANE"],
    ...Object.fromEntries([...HERT, THUIS].map((h) => [h, ["HET HERT", "THE BUCK"] as const])),
  },
  spel, uitleg,
  vrij: { ...Object.fromEntries(HERT.map((h, i) => [h, (s: Staat) => s.zet(i)])), hut: (s) => s.zet(6), klep: (_, k) => k.g.raise("klep"), "bird-2x": (_, k) => k.g.raise("bird-2x") },
});
