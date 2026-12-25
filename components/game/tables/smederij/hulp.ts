// Hulp bij De Smederij: waar de pijl wijst, en de voorbeelden bij de uitleg.
import { type Demo, leg } from "../../demo";
import type { Machine } from "../../engine";
import type { Wijs } from "../../load";
import type { SmederijRules } from "./rules";

const R = (g: Machine) => g.rules as SmederijRules;
const letterY = (i: number) => 298 + i * 36.4;

export function wijs(g: Machine): Wijs | null {
  const r = R(g);
  if ((g.locked.oven ?? 0) > 0 && r.times === 1) return { x: 295, y: 424, z: 4, tekst: "SLA OP HET AAMBEELD" };
  if (r.hot || r.times > 1) return { x: 510, y: letterY(r.at), z: 14, tekst: "RAAK I-J-Z-E-R" };
  return r.ovenOpen ? { x: 112, y: 330, z: 6, tekst: "SCHIET: OVEN" } : { x: 152, y: 446, z: 12, tekst: "GOOI DE BLOKKEN OM" };
}

const klaar = (g: Machine, nr: number) => { const r = R(g); r.skill = false; r.back.ijzer = r.back.blok = 0; g.gate("klep", false); leg(g, nr); };
const om = (g: Machine, ...ids: string[]) => ids.forEach((id) => g.gate(id, false));
const bal = (g: Machine, x: number, y: number, vx: number, vy: number) => { g.flippers.forEach((f) => (f.on = false)); Object.assign(g.balls[0], { x, y, vx, vy, onPlunger: false }); };
const oven = { x: 140, y: 400, z: 6, r: 78 }, aambeeld = { x: 295, y: 414, z: 8, r: 58 }, letters = { x: 496, y: 371, z: 10, r: 112 }, cirkel = { x: 284, y: 700, r: 180 }, banen = { x: 295, y: 126, z: 6, r: 96 }, ster = { x: 40, y: 846, r: 62 };
/** Zo mik je: welke flipper, en hoe ver de bal is als je slaat. */
const OVEN = [1, 62] as const, AAMBEELD = [1, 44] as const, Z = [0, 66] as const, SCHOUW = [0, 61] as const;

export const demos: Record<string, Demo> = {
  afschieten: [
    { tekst: "Bovenin zijn drie banen. Eentje knippert: daar moet de bal door.", punt: banen, duur: 3.2, doe(g) { g.attract(); g.phase = "playing"; g.protect(9999); R(g).keer = 2; } },
    { tekst: "Hou vast en laat los. Hoe langer, hoe harder.", punt: { x: 566, y: 1000, r: 74 }, duur: 2 },
    { tekst: "Hou vast en laat los. Hoe langer, hoe harder.", punt: { x: 566, y: 1000, r: 74 }, duur: 0.4, doe(g) { g.pull(true); } },
    { tekst: "Raak? 20.000 punten, en je bonus wordt hoger. Zo'n eerste schot heet een skill shot.", duur: 5, doe(g) { g.pull(false); } },
  ],
  ijzer: [
    { tekst: "Vijf letters. De letter die knippert levert het meeste op.", punt: letters, duur: 3.2, doe(g) { klaar(g, 0); const r = R(g); r.bars = 1; r.at = 2; om(g, "ijzer-i", "ijzer-j", "ijzer-e", "ijzer-r"); } },
    { tekst: "Alleen de Z nog...", punt: { x: 510, y: letterY(2), z: 12, r: 40 }, schot: Z, duur: 4, klaar: (g) => R(g).bars > 1 },
    { tekst: "Voor de tweede keer om. Nu brandt de extra bal, aan de zijkant.", punt: ster, duur: 3.8 },
  ],
  oven: [
    { tekst: "Voor de oven staan drie blokken achter elkaar. Er is er nog eentje over.", punt: oven, duur: 3, doe(g) { klaar(g, 1); om(g, "blok-1", "blok-2"); } },
    { tekst: "Weg ermee...", punt: oven, schot: OVEN, duur: 4, klaar: (g) => R(g).ovenOpen },
    { tekst: "De oven is open. Bal erin!", schot: OVEN, duur: 4, doe(g) { klaar(g, 1); om(g, "blok-1", "blok-2", "blok-3"); }, klaar: (g) => R(g).hot },
    { tekst: "Heet ijzer! De bal blijft in de oven. 20 seconden lang telt I-J-Z-E-R driedubbel.", punt: letters, duur: 3.6, doe(g) { klaar(g, 0); R(g).at = 2; } },
    { tekst: "Sla als het heet is.", schot: Z, duur: 4 },
  ],
  aambeeld: [
    { tekst: "In de oven liggen twee ballen te wachten.", punt: { x: 108, y: 306, z: 10, r: 60 }, duur: 2.8, doe(g) { klaar(g, 1); g.locked.oven = 2; } },
    { tekst: "Sla op het aambeeld...", punt: aambeeld, schot: AAMBEELD, duur: 4, klaar: (g) => R(g).times > 1 },
    { tekst: "...en ze komen los. Met drie ballen telt alles driedubbel.", speel: true, duur: 9 },
  ],
  bonus: [
    { tekst: "De cijfers in de cirkel zijn je bonus. Elk doel is een stap erbij.", punt: cirkel, duur: 3.6, doe(g) { klaar(g, 0); R(g).bonusCount = 17; } },
    { tekst: "Door de baan die knippert telt hij dubbel.", punt: banen, duur: 2.6, doe(g) { R(g).keer = 0; bal(g, 243, 66, 0, 40); } },
    { tekst: "Is je bal weg, dan krijg je hem: 17.000 keer 2.", duur: 5.5, doe(g) { klaar(g, 0); const r = R(g); r.keer = 1; r.bonusCount = 17; g.saveLeft = 0; bal(g, 284, 990, 0, 120); } },
  ],
  draaiers: [
    { tekst: "Twee keer I-J-Z-E-R gehad? Dan is elke draai van dit plaatje 800 punten.", punt: { x: 424, y: 352, z: 17, r: 52 }, duur: 3.4, doe(g) { klaar(g, 0); R(g).bars = 2; } },
    { tekst: "En een harde bal draait hem heel vaak rond.", schot: SCHOUW, duur: 4 },
  ],
  extra: [
    { tekst: "Aan de zijkant rolt je bal weg. Maar nu brandt de ster.", punt: ster, duur: 3.2, doe(g) { klaar(g, 0); const r = R(g); r.extraLit = true; r.swap = false; } },
    { tekst: "Je krijgt er een bal bij. De ster springt heen en weer bij elke tik tegen de driehoeken.", duur: 4.4, doe(g) { bal(g, 41, 786, 0, 40); } },
  ],
};
