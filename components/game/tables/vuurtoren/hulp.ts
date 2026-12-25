// Hulp bij De Vuurtoren: waar de pijl wijst, en de voorbeelden bij de uitleg.
import { type Demo, leg } from "../../demo";
import type { Machine } from "../../engine";
import type { Wijs } from "../../load";
import { DOELEN, KOLK, ROOS, type Shot, SHOTS } from "./layout";
import type { VuurtorenRules } from "./rules";

const DOEL: Record<Shot, [x: number, y: number, z: number]> = {
  vaargeul: [48, 380, 10], wenteltrap: [165, 456, 6], draaikolk: [KOLK.x, KOLK.y + 8, 4], haven: [375, 440, 4], golfbreker: [480, 450, 6], zeegat: [620, 380, 12],
};
const R = (g: Machine) => g.rules as VuurtorenRules;

export function wijs(g: Machine): Wijs | null {
  const r = R(g), doel = r.rescue > 0 || (r.allGoals && !r.multi) ? "haven" : r.force === 12 && !r.multi ? "draaikolk" : SHOTS[r.beam], [x, y, z] = DOEL[doel];
  return { x, y, z, tekst: `SCHIET: ${doel.toUpperCase()}` };
}

/** Eén bal, klaar op een flipper, en het licht op een vast schot. */
const klaar = (g: Machine, nr: number, licht: Shot = "haven") => {
  const r = R(g);
  r.skill = -1;
  g.gate("wissel", false);
  r.beam = r.sweep = SHOTS.indexOf(licht);
  r.turn = 99;
  leg(g, nr);
};
const bal = (g: Machine, x: number, y: number, vx: number, vy: number) => { g.flippers.forEach((f) => (f.on = false)); Object.assign(g.balls[0], { x, y, vx, vy, layer: 0, onPlunger: false }); };
const rond = { x: KOLK.x, y: KOLK.y, r: 88 }, kompas = { x: ROOS.x, y: ROOS.y, r: 146 }, haven = { x: 375, y: 436, r: 56 }, lanen = { x: 462, y: 150, z: 6, r: 112 }, sos = { x: 40, y: 546, z: 8, r: 72 }, boei = { x: 40, y: 838, r: 66 };
/** Zo mik je: welke flipper, en hoe ver de bal is als je slaat. */
const HAVEN = [0, 50] as const, IN = [0, 20] as const, TRAP = [1, 66] as const, O = [1, 72] as const, LETTER = [3, 22] as const;

export const demos: Record<string, Demo> = {
  afschieten: [
    { tekst: "N-O-Z-W zijn de windstreken. Eentje knippert: daar moet de bal door.", punt: lanen, duur: 3.2, doe(g) { g.attract(); g.phase = "playing"; g.protect(9999); R(g).skill = 0; } },
    { tekst: "Hou vast en laat los. Hoe langer, hoe harder.", punt: { x: 666, y: 1000, r: 74 }, duur: 2 },
    { tekst: "Hou vast en laat los. Hoe langer, hoe harder.", punt: { x: 666, y: 1000, r: 74 }, duur: 0.4, doe(g) { g.pull(true); } },
    { tekst: "Raak? Dat is 1 miljoen. Zo'n eerste schot heet een skill shot.", duur: 5, doe(g) { g.pull(false); } },
  ],
  licht: [
    { tekst: "De lamp schijnt op een pijl. Dat schot moet je hebben.", punt: { x: 375, y: 470, r: 84 }, duur: 3.4, doe(g) { klaar(g, 0); } },
    { tekst: "Raak...", schot: HAVEN, duur: 4, klaar: (g) => R(g).ships > 0 },
    { tekst: "Een schip is binnen! Zijn lampje brandt en het licht draait door.", punt: { x: 375, y: 530, r: 44 }, duur: 3.6 },
    { tekst: "Alle zes de schepen binnen is 5 miljoen.", duur: 3.4, doe(g) { klaar(g, 0); R(g).fleet = [true, true, true, true, false, true]; } },
  ],
  kolk: [
    { tekst: "Dit is de draaikolk. Hij trekt je bal naar binnen.", punt: rond, duur: 2.8, doe(g) { klaar(g, 0); R(g).lockLit = true; } },
    { tekst: "Schiet hem erin en hij blijft liggen.", schot: IN, duur: 5, klaar: (g) => (g.locked.draaikolk ?? 0) > 0 },
    { tekst: "De drie lampjes tellen mee. Er liggen er nu twee.", punt: { x: 242, y: 570, r: 44 }, duur: 3, doe(g) { klaar(g, 0); g.locked.draaikolk = 2; } },
    { tekst: "Met de derde...", schot: IN, duur: 5, klaar: (g) => R(g).multi === "kolk" },
    { tekst: "...komen ze alle drie los. Elk schot is nu extra punten waard.", speel: true, duur: 8 },
  ],
  kompas: [
    { tekst: "De cijfers aan de rand zijn de windkracht. Nu waait het zeven.", punt: kompas, duur: 3.6, doe(g) { klaar(g, 0); R(g).wind = 7.5; } },
    { tekst: "De vier grote rondjes zijn je opdrachten. Gelukt? Dan blijft het rondje aan.", punt: kompas, duur: 4, doe(g) { Object.assign(R(g).goals, { storm: true, kolk: true }); } },
    { tekst: "Alle vier aan? Dan knippert de ster: tijd voor Springtij.", punt: kompas, duur: 4, doe(g) { DOELEN.forEach((d) => (R(g).goals[d] = true)); } },
  ],
  storm: [
    { tekst: "Elke tik tegen een boei maakt meer wind.", punt: { x: 446, y: 268, z: 30, r: 92 }, duur: 3.4, doe(g) { klaar(g, 0); R(g).wind = 9.9; bal(g, 440, 180, 20, 60); } },
    { tekst: "Windkracht 12! Nu de draaikolk in.", punt: rond, schot: IN, duur: 5, doe(g) { klaar(g, 0); R(g).wind = 12.5; }, klaar: (g) => R(g).multi === "storm" },
    { tekst: "Storm: 3 ballen, en elk schot is een jackpot.", speel: true, duur: 9 },
  ],
  vollicht: [
    { tekst: "Schiet de Wenteltrap op.", punt: { x: 160, y: 440, z: 8, r: 60 }, schot: TRAP, duur: 4, doe(g) { klaar(g, 1, "wenteltrap"); }, klaar: (g) => g.balls[0]?.layer === 1 },
    { tekst: "Boven is een eigen kamer, met een eigen flipper. Gooi L-I-C-H-T om.", punt: { x: 220, y: 230, z: 46, r: 130 }, duur: 3, doe(g) { klaar(g, 3); R(g).back = 0; for (const l of "liht") g.gate(`licht-${l}`, false); } },
    { tekst: "Nog één...", schot: LETTER, duur: 4, klaar: (g) => R(g).wide > 0 },
    { tekst: "Vol licht! De lamp schijnt 45 seconden drie keer zo breed.", duur: 5 },
  ],
  sos: [
    { tekst: "Links zitten drie doelen: S, O en S.", punt: sos, duur: 2.8, doe(g) { klaar(g, 1); R(g).sos = [true, false, true]; } },
    { tekst: "Alleen de O nog...", punt: sos, schot: O, duur: 4, klaar: (g) => R(g).rescue > 0 },
    { tekst: "Een boot in nood! Het bedrag loopt terug, dus snel naar de Haven.", punt: haven, schot: HAVEN, duur: 4.5, doe(g) { klaar(g, 0); }, klaar: (g) => R(g).goals.sos },
    { tekst: "Gered!", duur: 3.6 },
  ],
  boei: [
    { tekst: "Aan de zijkant rolt je bal weg. Maar nu brandt de reddingsboei.", punt: boei, duur: 3.4, doe(g) { klaar(g, 0); R(g).boei = true; } },
    { tekst: "Weg... en weer terug. Dat werkt één keer.", punt: boei, duur: 2.4, doe(g) { bal(g, 40, 776, 0, 40); } },
    { tekst: "Weg... en weer terug. Dat werkt één keer.", duur: 3 },
  ],
  springtij: [
    { tekst: "Alle vier de opdrachten zijn gelukt en de ster knippert.", punt: { ...ROOS, r: 56 }, duur: 3, doe(g) { klaar(g, 0); DOELEN.forEach((d) => (R(g).goals[d] = true)); } },
    { tekst: "Nu de Haven in...", punt: haven, schot: HAVEN, duur: 4, klaar: (g) => R(g).multi === "springtij" },
    { tekst: "Springtij! Vier ballen, 75 seconden. Raak twintig keer iets.", speel: true, duur: 8 },
    { tekst: "De laatste...", schot: HAVEN, duur: 4, doe(g) { klaar(g, 0); R(g).tide.hits = 19; }, klaar: (g) => R(g).multi === "" },
    { tekst: "De haven is veilig. 40 miljoen!", duur: 4.6 },
  ],
};
