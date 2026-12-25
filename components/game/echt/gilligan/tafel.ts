// Gilligan's Island (Bally, 1991): zoek zeven ingrediënten, brouw de drank en ren in 45 tellen zes keer de helling op naar de vulkaan.
import type { Kit, Tekst } from "../kit";
import { maakKast } from "../tafel";
import { ANANAS, KOKOS, LAGOON, mik, plan, SPUL } from "./indeling";
import { uitleg } from "./uitleg";

const M = 1_000_000, NAAM: Record<(typeof SPUL)[number], string> = { ananas: "PINEAPPLES", schelp: "SHELLS", touw: "ROPE", ei: "TURTLE EGGS", kop: "SHRUNKEN HEAD", banaan: "BANANAS", kokos: "COCONUTS" };
/** Wat het gat rechtsboven om de beurt laat zien, en wat de duwer waard is. */
const TOP = ["LIGHT KICKBACK", "JUNGLE RUN 500K", "SPOT INGREDIENT", "JUNGLE RUN 1M"], DUW = [250_000, 500_000, 0, 2 * M, 0];
/** De verrassing in de lagune: kans in procenten. */
const GEHEIM: readonly [number, string | number][] = [[3, "special"], [3, "ballen"], [15, "bal"], [5, 3 * M], [10, 2 * M], [15, M], [15, 750_000], [10, 500_000], [10, 300_000], [14, 150_000]];

export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = 1_000; k.maxBonus = 999;
  k.bijBal(() => { k.bonusTel = 5; });

  // Zeven ingrediënten: drie ananassen, schelpen, touw, drie eieren, de krimpkop, bananen en drie kokosnoten
  const spul = k.rij({
    lampen: SPUL.map((s) => `spul-${s}`), blijft: true, als: () => !kona.loopt && !konaAan.is,
    raak: (i) => { g.cue("bank"); k.punt(100_000); k.zeg(NAAM[SPUL[i]], spul.vol ? undefined : `${7 - spul.n} TO GO`); },
    klaar: () => { ketel.aan(); g.cue("letters"); k.zeg("ALL INGREDIENTS", "SHOOT THE POT", true); },
  });
  const pak = (s: (typeof SPUL)[number]) => spul.raak(SPUL.indexOf(s)), mist = () => SPUL.filter((_, i) => !spul.vak[i]);
  const cadeau = () => { const m = mist(); if (m.length) pak(k.kies(m)); else k.prijs("SPOT INGREDIENT", 500_000); };
  const heeft = (s: (typeof SPUL)[number]) => spul.vak[SPUL.indexOf(s)];
  const bank = (ids: string[], s: "ananas" | "kokos") => k.rij({ lampen: ids.map((i) => `lamp-${i}`), bij: ids, als: () => !heeft(s), klaar: () => pak(s) });
  const ananas = bank(ANANAS, "ananas"), kokos = bank(KOKOS, "kokos"), ei = k.rij({ lampen: ["ei-1", "ei-2", "ei-3"], volgende: "schildpad", als: () => !heeft("ei"), raak: () => k.zeg("TURTLE EGGS"), klaar: () => pak("ei") });
  k.bij("lagune", () => pak("schelp")); k.bij("touw", () => pak("touw")); k.bij("kop", () => pak("kop")); k.bij("banaan", () => pak("banaan"));

  // De ketel brouwt de drank, en dan zes keer de helling op: 1 tot 5 miljoen, en de schat van 50 miljoen
  const kona = k.modus({ naam: "RUN TO KONA", sec: 45, schoten: "jungle", nodig: 5, punten: 2 * M, erbij: M, klaar: () => { k.punt(44 * M); k.zeg("ISLAND TREASURE", 50 * M, true, "flits"); g.cue("super"); opnieuw(); }, af: () => { k.zeg("KONA IS ANGRY", "COLLECT AGAIN"); opnieuw(); } });
  const konaAan = k.licht({ lamp: "schat", bij: "jungle", per: "bal", doe: () => { k.prijs("RUN TO KONA", M, "mode", true); kona.start(); k.zeg("RUN TO KONA", "5 MORE IN 45 SECONDS", true); } });
  const opnieuw = () => { spul.leeg(); ananas.leeg(); kokos.leeg(); ei.leeg(); };
  let bezig = false; // gaat de bal verloren tijdens de tocht, dan begint het zoeken opnieuw
  k.bijSpel(() => { bezig = false; });
  k.bijBal(() => { if (bezig) opnieuw(); bezig = false; });
  const ketel = k.licht({ bij: "ketel", doe: () => { k.houd = 1.6; bezig = true; konaAan.aan(); g.cue("win"); k.zeg("LAVA SELTZER", "SHOOT THE RAMP", true, "vuur"); } });
  k.lamp([1, 2, 3, 4, 5].map((i) => `kona-${i}`), (i) => (kona.loopt ? (kona.n + 1 > i ? 1 : kona.n + 1 === i ? 3 : 0) : konaAan.is && !i ? 3 : 0));
  k.lamp("schat", () => (kona.loopt ? (kona.n === 4 ? 3 : 1) : konaAan.is ? 1 : 0));

  // Jungle Run: elke keer omhoog is meer waard, tot je er zeven tellen over doet
  const stap = k.telling("bal", M), ren = k.telling("bal");
  const jungle = k.licht({ bij: "jungle", per: "bal", blijft: true, doe: () => {
    if (kona.loopt || konaAan.is) return;
    ren.n = Math.min(10, ren.n + 1);
    k.prijs("JUNGLE RUN", stap.n * ren.n, ren.n > 4 ? "jackpot" : "bank", true, ren.n > 4 ? "flits" : undefined);
    if (!multi.loopt) { jungle.uit(); jungle.aan(7); }
  } });
  const rennen = (n: number) => { stap.n = n; ren.n = 0; jungle.aan(); };
  k.bij("jungle", () => { if (!jungle.is && !konaAan.is && !kona.loopt) k.prijs("JUNGLE RAMP", 50_000); });
  // Het eiland draait na elke bal
  const kant = k.telling();
  (["eiland-l", "eiland-r"] as const).forEach((id, i) => { k.alleenAls(id, () => kant.n === i); k.bij(id, () => { k.houd = 0.45; kant.n = 1 - i; }); });

  // Het gat rechtsboven: vier prijzen die steeds doorschuiven. Kwam de bal net van een bumper, dan krijg je punten
  let tik = -9;
  const wijzer = () => Math.floor(g.time * 1.6) % 4;
  k.bij(["b1", "b2", "b3"], () => { tik = g.time; });
  k.bijBal(() => { tik = -9; });
  const top = (nr: number) => {
    k.houd = 1.1;
    g.cue("gift");
    k.zeg(TOP[nr], undefined, true);
    if (nr === 1 || nr === 3) return rennen(nr === 1 ? 500_000 : M);
    if (nr === 2 || kick.is) return cadeau();
    kick.aan();
  };
  k.bij("top", () => { if (g.time - tik < 0.3) { tik = -9; k.prijs("ISLAND BONUS", spul.vol ? 500_000 : 100_000); } else top(wijzer()); });
  k.lamp(["top-1", "top-2", "top-3", "top-4"], (i) => wijzer() === i);

  // LAGOON: zes blauwe doelen, en elke binnenbaan geeft er ook een
  const letters = Array.from({ length: 6 }, (_, i) => `letter-${i + 1}`);
  const lagoon = k.rij({ lampen: letters, bij: LAGOON, als: () => !geheim.is, raak: () => k.punt(25_000), klaar: () => { geheim.aan(); g.cue("letters"); k.zeg("LAGOON", "MYSTERY IS LIT", true); } });
  const geheim = k.licht({ bij: "lagune", doe: () => { k.houd = 1.4; let n = g.rng() * 100; prijs((GEHEIM.find(([p]) => (n -= p) < 0) ?? GEHEIM[9])[1]); } });
  const prijs = (wat: string | number) => {
    if (wat === "ballen") return multi.start();
    if (wat === "bal" && bonusbal()) return;
    k.prijs(wat === "special" ? "SPECIAL" : "LAGOON MYSTERY", typeof wat === "number" ? wat : M, "gift", true);
  };
  /** Een keer per spel. */
  const extra = k.telling(), bonusbal = () => { if (extra.n) return false; extra.n = 1; k.extraBal(); k.zeg("BONUS BALL", undefined, true, "flits"); return true; };
  const multi = k.multiball({ ballen: 2, redding: 10, begin: () => rennen(M), einde: () => jungle.uit() });

  // De duwer links onder: de binnenbaan die brandt maakt hem meer waard
  const waarde = k.telling(), licht = k.telling(), kick = k.licht({ bij: "kickback", doe: () => {
    k.houd = 0.3;
    const n = waarde.n;
    waarde.n = 0;
    if (n === 4 && bonusbal()) return;
    if (n === 2) { g.cue("saved"); return k.zeg("GIFT OF THE GODS", "1.000.000 FOR OTHERS"); }
    k.prijs("KICKBACK", DUW[n] || M, "saved");
  } });
  k.alleenAls("kickback", () => kick.is);
  k.bijSpel(() => kick.aan());
  k.lamp(DUW.map((_, i) => `duw-${i + 1}`), (i) => (waarde.n === i ? (kick.is ? 2 : 1) : 0));
  k.bijFlip(() => { licht.n = (licht.n + 1) % 3; });
  k.lamp(["in-l", "in-r", "uit-r"], (i) => (licht.n === i ? 1 : 0));
  k.bij(["in-l", "in-r"], (id) => { lagoon.volgende(); if (licht.n === (id === "in-l" ? 0 : 1)) { waarde.n = (waarde.n + 1) % 5; k.zeg("KICKBACK VALUE UP"); } });
  k.bij("uit-r", () => { if (licht.n === 2) k.prijs("RIGHT OUTLANE", 500_000); });

  k.bij([...ANANAS, ...KOKOS, ...LAGOON, "kop", "banaan", "schildpad", "touw", "jungle", "lagune", "ketel", "top", "b1", "b2", "b3", "in-l", "in-r"], () => k.bonus());
  k.regel(() => (konaAan.is ? "RAMP: RUN TO KONA" : ketel.is ? "THE POT IS READY" : jungle.is && !kona.loopt ? `JUNGLE RUN ${ren.n ? Math.ceil(jungle.over) : "IS LIT"}` : null));
  /** Waar een ingrediënt ligt. */
  const waar = (s: (typeof SPUL)[number]): string[] => (s === "ananas" ? ANANAS.filter((_, i) => !ananas.vak[i]) : s === "kokos" ? KOKOS.filter((_, i) => !kokos.vak[i]) : [{ schelp: "lagune", touw: "touw", ei: "schildpad", kop: "kop", banaan: "banaan" }[s]]);
  k.lamp(["lamp-banaan", "pijl-touw"], (i) => (heeft((["banaan", "touw"] as const)[i]) ? 0 : 1)); k.lamp(["pijl-jungle", "pijl-lagune"], () => 1);
  k.wil(() => (kona.loopt || konaAan.is || jungle.is ? ["jungle"] : ketel.is ? ["ketel"] : geheim.is ? ["lagune"] : (["schelp", "ei", "touw", "banaan", "kokos", "ananas", "kop"] as const).filter((s) => !heeft(s)).flatMap(waar)));
  return { spul, ananas, kokos, ei, ketel, konaAan, kona, jungle, rennen, stap, ren, kant, top, lagoon, geheim, multi, waarde, licht, kick, extra };
};
export type Staat = ReturnType<typeof spel>;

const zelfde = (ids: string[], t: Tekst) => Object.fromEntries(ids.map((id) => [id, t]));
export const kast = maakKast<Staat>({
  slug: "gilligan", indeling: plan, mik,
  punten: { bumper: 10_000, sling: 1_000, doel: 10_000, baan: 20_000, helling: 10_000, gat: 0, spinner: 1_000, onder: 5_000 },
  namen: {
    jungle: ["DE HELLING", "THE RAMP"], lagune: ["DE LAGUNE", "LAGOON"], ketel: ["DE KETEL", "THE POT"], schildpad: ["LINKER BAAN", "LEFT LANE"], touw: ["RECHTER BAAN", "RIGHT LANE"], banaan: ["BANANEN", "BANANAS"], kop: ["ROOD DOEL", "RED TARGET"], top: ["HET GAT", "TOP SAUCER"],
    ...zelfde(ANANAS, ["ANANAS", "PINEAPPLES"]), ...zelfde(KOKOS, ["KOKOSNOTEN", "COCONUTS"]), ...zelfde(LAGOON, ["LAGOON", "LAGOON"]),
  },
  spel, uitleg,
});
