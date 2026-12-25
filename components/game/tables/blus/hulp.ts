// Hulp bij Blus het vuur: waar de pijl wijst, en de voorbeelden bij de uitleg.
import { type Demo, leg } from "../../demo";
import type { Machine } from "../../engine";
import type { Wijs } from "../../load";
import { FUEGO, type BlusRules } from "./rules";
import { RING, type Shot } from "./layout";

const DOEL: Record<Shot, [x: number, y: number, z: number, tekst: string]> = {
  ladder: [62, 400, 24, "SCHIET: LADDERWAGEN"], slang: [119, 404, 24, "SCHIET: SLANG"], haard: [246, 322, 20, "SCHIET: VUURHAARD"], hydrant: [316, 398, 24, "SCHIET: HYDRANT"], sirene: [394, 400, 24, "SCHIET: SIRENE"],
};
const LETTER = { f: [28, 524], u: [34, 555], e: [39, 585], g: [396, 535], o: [389, 575] } as const;

export function wijs(g: Machine): Wijs | null {
  const r = g.rules as BlusRules, [doel] = r.wants();
  if (doel === "del") return { x: 178, y: 334, z: 20, tekst: r.bankDown || r.multi ? "SCHIET: KELDER" : "GOOI D-E-L OM" };
  if (doel === "fuego") {
    const i = r.letters.indexOf(false), [x, y] = LETTER[FUEGO[Math.max(0, i)]];
    return { x, y, z: 20, tekst: "RAAK F-U-E-G-O" };
  }
  const p = DOEL[doel as Shot];
  if (!p) return null;
  const bij = doel !== "haard" ? "" : { inferno: "VUURHAARD: INFERNO", blussen: "VUURHAARD: 3 BALLEN", super: "VUURHAARD: JACKPOT", brand: "VUURHAARD: BRAND", "": "" }[r.ready];
  return { x: p[0], y: p[1], z: p[2], tekst: bij || p[3] };
}

const R = (g: Machine) => g.rules as BlusRules;
/** Eén bal, klaar op een flipper. */
const klaar = (g: Machine, nr: number) => {
  R(g).skill = -1;
  g.gate("wissel", false);
  leg(g, nr);
};
/** Doelen van D-E-L die al om zijn. */
const om = (g: Machine, ...x: string[]) => { R(g).bankBack = 0; x.forEach((l) => g.gate(`del-${l}`, false)); };
const HAARD = { x: 246, y: 326, z: 8, r: 46 }, KELDER = { x: 178, y: 330, z: 8, r: 50 }, NOOD = { x: 36, y: 780, r: 66 }, KRING = { x: RING.x, y: RING.y, r: 94 }, TANK = { x: 213, y: 552, r: 78 };
const LINKS = { x: 44, y: 556, z: 8, r: 62 }, RECHTS = { x: 382, y: 556, z: 8, r: 56 }, LANEN = { x: 284, y: 116, z: 6, r: 74 };
/** Zo mik je: welke flipper, en hoe ver de bal is als je slaat. */
export const MIK = { haard: [1, 29], hydrant: [0, 46], slang: [1, 45], l: [1, 35], kelder: [0, 28], f: [0, 41], o: [1, 56] } as const;

export const demos: Record<string, Demo> = {
  afschieten: [
    { tekst: "Bovenin knippert een van de baantjes B-L-U-S. Daar moet de bal door.", punt: LANEN, duur: 3.2, doe(g) { g.attract(); g.phase = "playing"; g.protect(9999); R(g).skill = 2; } },
    { tekst: "Hou vast en laat los. Hoe langer, hoe harder.", punt: { x: 433, y: 890, r: 56 }, duur: 2 },
    { tekst: "Hou vast en laat los. Hoe langer, hoe harder.", punt: { x: 433, y: 890, r: 56 }, duur: 0.57, doe(g) { g.pull(true); } },
    { tekst: "Raak? Dat is 1 miljoen. Zo'n eerste schot heet een skill shot.", duur: 5, doe(g) { g.pull(false); } },
  ],
  brand: [
    { tekst: "Dit gat is de Vuurhaard. Daar begint elke brand.", punt: HAARD, duur: 2.6, doe(g) { klaar(g, 1); } },
    { tekst: "Schiet de bal erin.", schot: MIK.haard, duur: 4, klaar: (g) => !!R(g).brand },
    { tekst: "Brand in de keuken! De vlammen staan op wat je moet raken.", duur: 3.6 },
    { tekst: "Raak ze voor de tijd om is.", schot: MIK.hydrant, duur: 3, doe(g) { klaar(g, 0); } },
    { tekst: "Alles geraakt? Dan is de brand geblust.", schot: MIK.slang, duur: 5.5, doe(g) { klaar(g, 1); const r = R(g); r.flames = [0, 1, 0, 0, 0]; if (r.brand) { r.brand.hit = [true, false, true, true, true]; r.brand.got = 4; } } },
  ],
  kring: [
    { tekst: "Dit is je scorekaart. Elk rondje is een brand. De brand die nu komt, knippert.", punt: KRING, duur: 4, doe(g) { klaar(g, 0); } },
    { tekst: "Geblust? Dan blijft het rondje aan.", punt: KRING, duur: 3.4, doe(g) { const r = R(g); r.done = [true, true, false, false, false]; r.next = 2; } },
    { tekst: "Alle vijf aan? Dan knippert de vlam in het midden: tijd voor Inferno.", punt: KRING, duur: 4.4, doe(g) { R(g).done.fill(true); } },
  ],
  blussen: [
    { tekst: "Dit is de watertank. Elke helling is 20 procent water.", punt: TANK, duur: 3, doe(g) { klaar(g, 0); R(g).tank = 80; } },
    { tekst: "Nog één helling en hij is vol.", schot: MIK.hydrant, duur: 4, klaar: (g) => R(g).tank >= 100 },
    { tekst: "Tank vol. Nu de Vuurhaard in.", punt: HAARD, duur: 2.4, doe(g) { klaar(g, 1); } },
    { tekst: "Raak...", schot: MIK.haard, duur: 4, klaar: (g) => R(g).multi === "blussen" },
    { tekst: "Blussen! Drie ballen, en elke vlam die je raakt is minstens 1 miljoen.", speel: true, duur: 9 },
  ],
  kelder: [
    { tekst: "Voor de Kelder staan drie doelen: D, E en L. Die moeten om.", punt: KELDER, duur: 3, doe(g) { klaar(g, 1); om(g, "d", "e"); } },
    { tekst: "Nog één...", schot: MIK.l, duur: 4, klaar: (g) => R(g).bankDown },
    { tekst: "De Kelder is open. Schiet je bal erin en hij blijft daar liggen.", schot: MIK.kelder, duur: 4.6, doe(g) { klaar(g, 0); }, klaar: (g) => (g.locked.kelder ?? 0) > 0 },
    { tekst: "Er liggen er nu twee. Met de derde...", punt: KELDER, duur: 2.6, doe(g) { klaar(g, 0); g.locked.kelder = 2; om(g, "d", "e", "l"); } },
    { tekst: "...komen ze alle drie los.", schot: MIK.kelder, duur: 4.6, klaar: (g) => R(g).multi === "uitslaand" },
    { tekst: "Uitslaande brand! Elke helling is nu een jackpot.", speel: true, duur: 8 },
  ],
  fuego: [
    { tekst: "Aan de linkerkant staan drie doelen: F, U en E.", punt: LINKS, duur: 2.8, doe(g) { klaar(g, 0); const r = R(g); r.kick = false; r.lit = false; r.letters = [false, true, true, true, true]; } },
    { tekst: "Rechts staan G en O. Een lampje dat brandt heb je al.", punt: RECHTS, duur: 3 },
    { tekst: "Alleen de F nog...", punt: { x: 40, y: 526, z: 8, r: 34 }, schot: MIK.f, duur: 4, klaar: (g) => R(g).kick },
    { tekst: "Compleet! Een half miljoen, de nooduitgang is open en er kan weer een brand beginnen.", punt: NOOD, duur: 4.6 },
  ],
  nooduitgang: [
    { tekst: "Aan de zijkant rolt je bal weg. Links zit de nooduitgang. Brandt het witte lampje, dan is hij open.", punt: NOOD, duur: 4, doe(g) { klaar(g, 0); } },
    { tekst: "Je bal wordt teruggeschoten. Gered!", punt: NOOD, duur: 2.6, doe(g) { Object.assign(g.balls[0], { x: 27, y: 690, vx: 0, vy: 60 }); g.flippers.forEach((f) => (f.on = false)); } },
    { tekst: "Lampje uit? Dan is hij dicht en ben je de bal kwijt.", punt: NOOD, duur: 3, doe(g) { klaar(g, 0); R(g).kick = false; R(g).kickOff = 0; } },
    { tekst: "Raak alle letters van F-U-E-G-O en hij gaat weer open.", schot: MIK.f, duur: 5.5, doe(g) { R(g).letters = [false, true, true, true, true]; } },
  ],
  lanen: [
    { tekst: "Elk baantje heeft een lampje. Alle vier aan en je bonus telt meer.", punt: LANEN, duur: 3, doe(g) { klaar(g, 0); R(g).lanes = [true, true, false, true]; Object.assign(g.balls[0], { x: 333, y: 60, vx: 0, vy: 0, onPlunger: true }); } },
    { tekst: "Met de flipperknop schuiven de lampjes een plek op. Zo valt je bal in een baantje dat nog uit is.", punt: LANEN, duur: 2.6, doe(g) { g.flip(1, true); } },
    { tekst: "Vol! Je bonus aan het eind van de bal telt nu dubbel. Dat gaat tot 6 keer.", duur: 4.4, doe(g) { g.flip(1, false); Object.assign(g.balls[0], { x: 333, y: 70, vx: 0, vy: 60, onPlunger: false }); } },
  ],
  inferno: [
    { tekst: "Alle vijf branden zijn geblust en de grote vlam knippert.", punt: KRING, duur: 3, doe(g) { klaar(g, 1); R(g).done.fill(true); } },
    { tekst: "Nu de Vuurhaard in...", punt: HAARD, schot: MIK.haard, duur: 4, klaar: (g) => R(g).multi === "inferno" },
    { tekst: "Inferno! Vier ballen, 90 seconden, en alles staat in brand.", speel: true, duur: 7 },
    { tekst: "De laatste vlam...", schot: MIK.hydrant, duur: 4, doe(g) { klaar(g, 0); const r = R(g); r.flames = [0, 0, 0, 1, 0]; r.spread = 99; r.extra.points = true; }, klaar: (g) => R(g).saved > 0 },
    { tekst: "Del Fuego is gered. 50 miljoen!", duur: 5 },
  ],
};
