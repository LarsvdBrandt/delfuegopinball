// Wat Cactus Canyon Continued (Eric Priepke, 2012) erbij doet: de Drunk Multiball, de aliens en Bionic Bart.
import { BOEF, GROOT } from "../cactus/indeling";
import type { Kit } from "../kit";

type Basis = { bezig(): boolean; extraAls: (() => boolean)[]; noonOpen(): void; naLus(): boolean };
export function vervolg(k: Kit, b: Basis) {
  const { g } = k, vrij = () => !k.multi?.loopt && !b.bezig();

  // Vijf keer op de bierpul en de saloon schenkt in: drie ballen, en je knoppen zitten andersom
  const pul = k.telling(), nodig = k.telling("spel", 5), waard = k.telling("spel", 2_000_000), knop = (om: boolean) => g.flippers.forEach((f, i) => (f.button = (om ? 1 - (i % 2) : i % 2) as 0 | 1));
  let aan: string[] = [], glas = 0;
  const dronkAan = k.licht({ lamp: "kroes", bij: "bart", doe: () => { if (vrij()) dronk.start(); else dronkAan.aan(); } });
  const dronk = k.multiball({ naam: "DRUNK MULTIBALL", ballen: 3, begin: () => { aan = []; glas = 0; waard.n = 2_000_000; knop(true); k.na(1.8, () => k.zeg("FLIPPERS REVERSED", "HIT THE BEER MUG", true)); }, einde: () => { knop(false); aan = []; pul.n = 0; nodig.n += 3; } });
  k.bijBal(() => knop(false));
  k.bij("kroes", () => {
    if (dronk.loopt) { const over = GROOT.filter((s) => !aan.includes(s)); if (over.length) { aan.push(k.kies(over)); k.zeg("JACKPOT ADDED", waard.n); g.cue("bank"); } return; }
    if (k.multi?.loopt || dronkAan.is) return;
    if (++pul.n >= nodig.n) { dronkAan.aan(); k.zeg("DRUNK MULTIBALL", "SHOOT THE SALOON", true); g.cue("letters"); } else k.prijs("BEER MUG", 10_000, "bank");
  });
  k.bij(GROOT, (s) => { if (!dronk.loopt || !aan.includes(s)) return; aan = aan.filter((x) => x !== s); glas++; k.prijs("JACKPOT", waard.n * (glas === 5 ? 2 : 1), "jackpot", true, "flits"); waard.n += 100_000; });

  // Na de twee lussen: drie keer nog een lus en er landt een schotel
  const kruid = k.telling(), kruidNodig = k.telling("spel", 3), alienAan = k.licht({ lamp: "schotel", bij: ["in-l", "in-r", "mijn", "bart"], doe: () => { if (vrij()) { if (k.houd > 1) alienAan.aan(); else aliens.start(); } else alienAan.aan(); } });
  let schotel = 0, landing: string[] = [];
  const plek = () => GROOT[(schotel + Math.floor(g.time / 5)) % 5];
  const stuur = () => { landing = landing.length || schotel % 2 ? [BOEF[1], BOEF[3]] : [BOEF[0], BOEF[2]]; k.na(0.5, () => { if (aliens.loopt) g.raise(...landing); }); };
  let ronde = 0;
  const aliens = k.multiball({ naam: "ALIEN MULTIBALL", ballen: 3, begin: () => { ronde = 0; landing = []; schotel = 0; }, einde: () => { landing = []; kruid.n = 0; kruidNodig.n += 3; BOEF.forEach((x) => g.gate(x, false)); } });
  k.bij(GROOT, (s) => {
    if (aliens.loopt) { if (!ronde && s === plek()) { schotel++; ronde = 4; k.prijs("SAUCER HIT", 1_000_000, "jackpot", true, "flits"); landing = []; stuur(); } return; }
    if ((s === "lus" || s === "truc") && b.naLus() && !k.multi?.loopt && !alienAan.is && ++kruid.n >= kruidNodig.n) { alienAan.aan(); k.zeg("ALIENS ARE COMING", undefined, true); g.cue("mode"); }
  });
  k.bij(BOEF, (id) => { if (!aliens.loopt || !landing.includes(id)) return; landing = landing.filter((x) => x !== id); ronde--; k.prijs("ALIEN HIT", 150_000, "bank"); if (ronde > 0 && !landing.length) { landing = ["x"]; stuur(); } });

  // De ster is vol: Bionic Bart. Laad je wapen met schoten die branden en schiet daarna op hem
  const klaar = k.licht({ lamp: "noon", bij: "bart", doe: () => { if (!vrij()) return klaar.aan(); vecht = true; klap.n = 0; laadNodig.n = 2; k.zeg("BIONIC BART", "LOAD YOUR WEAPON", true); g.cue("mode"); g.protect(15); k.na(0.4, laad); } });
  const klap = k.telling(), laadNodig = k.telling("spel", 2);
  let vecht = false, schoten: string[] = [], geladen = false;
  const zet = (n: number) => { schoten = n === 1 ? ["trein"] : n === 2 ? ["lus", "truc"] : ["rivier", "bank"]; }, laad = () => { geladen = false; laden = 0; zet(laadNodig.n); };
  let laden = 0;
  k.bijBal(() => { if (vecht) { vecht = false; schoten = []; klaar.aan(); } });
  k.bijSpel(() => { vecht = false; schoten = []; geladen = false; aan = []; });
  k.bij(GROOT, (s) => { if (!vecht || !schoten.includes(s)) return; if (++laden >= laadNodig.n) { geladen = true; schoten = []; k.zeg("WEAPON LOADED", "SHOOT BIONIC BART", true); g.cue("letters"); } else { zet(laadNodig.n - laden); k.prijs("LOADING", 25_000, "bank"); } });
  k.bij("bart", () => {
    if (!vecht || !geladen) return;
    const n = klap.n++;
    if (klap.n >= 3) { vecht = geladen = false; k.prijs("BIONIC BART IS DOWN", 5_000_000, "win", true, "flits"); return k.na(1.6, b.noonOpen); }
    k.prijs("DIRECT HIT", 500_000 + 250_000 * n, "jackpot", true, "flits");
    laadNodig.n = 3; laad();
  });
  b.extraAls.push(() => vecht || klaar.is || dronkAan.is || alienAan.is);

  k.lamp(["pijl-lus", "pijl-rivier", "pijl-trein", "pijl-truc", "pijl-bank"], (i) => { const s = GROOT[i]; return (dronk.loopt ? aan.includes(s) : aliens.loopt ? !ronde && plek() === s : vecht ? schoten.includes(s) : false) ? 3 : dronk.loopt || aliens.loopt || vecht ? 0 : 1; });
  k.lamp("pijl-kroes", () => (dronk.loopt ? 2 : 1)); k.lamp("pijl-bart", () => (geladen ? 3 : 1));
  k.lamp(["pul-1", "pul-2", "pul-3", "pul-4", "pul-5"], (i) => (dronk.loopt || dronkAan.is ? 2 : pul.n > i));
  return {
    klaar: () => { klaar.aan(); k.zeg("BIONIC BART IS READY", "SHOOT THE SALOON", true); },
    wil: () => (vecht ? (geladen ? ["bart"] : schoten) : dronk.loopt ? (aan.length ? aan : ["kroes"]) : aliens.loopt ? (ronde ? landing : [plek()]) : klaar.is || dronkAan.is ? ["bart"] : pul.n >= 3 ? ["kroes"] : null),
    stand: { pul, dronk, dronkAan, aliens, alienAan, kruid, klaar, klap, waard, jackpot: (...s: string[]) => { aan = s; }, laad: (ja: boolean) => { vecht = true; laad(); if (ja) { geladen = true; schoten = []; } } },
  };
}
