// Hulp bij de Vuurvreter: waar de pijl wijst, en de voorbeelden bij de uitleg.
import { type Demo, leg } from "../../demo";
import type { Machine } from "../../engine";
import type { Wijs } from "../../load";
import type { VuurvreterRules } from "./rules";

const R = (g: Machine) => g.rules as VuurvreterRules;

export function wijs(g: Machine): Wijs | null {
  const r = R(g);
  if (r.count >= 3) return { x: 284, y: 600, z: 4, tekst: r.count === 5 ? "DE MUIL IN" : "SCHIET IN DE MUIL" };
  if (!r.torches[3]) return { x: 34, y: 415, z: 14, tekst: "RAAK DOEL D" };
  if (!r.torches[4]) return { x: 534, y: 415, z: 14, tekst: "RAAK DOEL E" };
  return { x: r.side ? 78 : 490, y: 300, z: 4, tekst: "IN DE KUIL MET LICHT" };
}

const klaar = (g: Machine, nr: number, ...aan: number[]) => { const r = R(g); r.torches = r.torches.map((_, i) => aan.includes(i)); leg(g, nr); };
const bal = (g: Machine, x: number, y: number, vx: number, vy: number) => { g.flippers.forEach((f) => (f.on = false)); Object.assign(g.balls[0], { x, y, vx, vy, onPlunger: false }); };
const hoofd = { x: 284, y: 560, r: 192 }, mond = { x: 284, y: 600, r: 58 }, banen = { x: 284, y: 126, z: 6, r: 96 }, kuil = { x: 86, y: 308, r: 56 }, poort = { x: 532, y: 826, z: 8, r: 60 };
/** Zo mik je: welke flipper, en hoe ver de bal is als je slaat. */
const MUIL = [0, 59] as const, D = [1, 58] as const;

export const demos: Record<string, Demo> = {
  afschieten: [
    { tekst: "Bovenin zijn drie baantjes: A, B en C.", punt: banen, duur: 2.8, doe(g) { g.attract(); g.phase = "playing"; g.protect(9999); } },
    { tekst: "Hou vast en laat los. Hoe langer, hoe harder.", punt: { x: 566, y: 1000, r: 74 }, duur: 2 },
    { tekst: "Hou vast en laat los. Hoe langer, hoe harder.", punt: { x: 566, y: 1000, r: 74 }, duur: 0.4, doe(g) { g.pull(true); } },
    { tekst: "Valt hij door een baantje, dan brandt die fakkel meteen.", duur: 5, doe(g) { g.pull(false); } },
  ],
  fakkels: [
    { tekst: "Valt je bal door A, B of C, dan gaat die fakkel aan.", punt: banen, duur: 2.6, doe(g) { klaar(g, 1); bal(g, 232, 70, 0, 30); } },
    { tekst: "Links en rechts zitten de doelen D en E.", punt: { x: 40, y: 415, z: 8, r: 58 }, schot: D, duur: 4, doe(g) { klaar(g, 1, 0, 1); }, klaar: (g) => R(g).torches[3] },
    { tekst: "Aan! Bij vijf fakkels is zijn mond het meeste waard.", punt: hoofd, duur: 3.6 },
  ],
  muil: [
    { tekst: "Alle vijf de fakkels branden. Hij heeft honger.", punt: hoofd, duur: 3, doe(g) { klaar(g, 0, 0, 1, 2, 3, 4); } },
    { tekst: "Nu in zijn mond...", punt: mond, schot: MUIL, duur: 4, klaar: (g) => R(g).breath > 0 },
    { tekst: "1.000 punten en een vrije bal! Daarna gaan de fakkels weer uit.", duur: 4 },
  ],
  kuilen: [
    { tekst: "Naast de kuilen zit een lampje. De kuil met licht steekt een fakkel aan.", punt: kuil, duur: 3.4, doe(g) { klaar(g, 0, 0); R(g).side = true; } },
    { tekst: "Zo dus.", punt: kuil, duur: 4, doe(g) { bal(g, 104, 262, -70, 60); }, klaar: (g) => R(g).gate },
    { tekst: "En de poort rechtsonder gaat open.", punt: poort, duur: 3.4 },
  ],
  poort: [
    { tekst: "Rechtsonder zit een poortje. Een kuil zet hem open.", punt: poort, duur: 3.2, doe(g) { klaar(g, 0); R(g).gate = true; g.gate("poort", false); } },
    { tekst: "Je bal rolt erdoor, terug naar het begin.", punt: poort, duur: 2.6, doe(g) { bal(g, 528, 760, 0, 90); } },
    { tekst: "Daarna gaat hij weer dicht.", duur: 3 },
  ],
  einde: [
    { tekst: "Drie fakkels aan, en dan rolt je bal weg...", punt: hoofd, duur: 2.8, doe(g) { klaar(g, 0, 0, 2, 3); } },
    { tekst: "Elke fakkel is nog 100 punten waard. Ze blijven aan voor je volgende bal.", duur: 5.5, doe(g) { g.saveLeft = 0; bal(g, 284, 1000, 0, 120); } },
  ],
};
