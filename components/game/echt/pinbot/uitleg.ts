import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";
import type { Kit } from "../kit";

const WIEL = { x: 280, y: 750, r: 116 }, KLEINTJE = { x: 280, y: 750, r: 62 }, VAKKEN = { x: 566, y: 440, r: 46 };
const kop = { x: 262, y: 224, z: 20, r: 120 };
/** Alsof er al met twee ballen gespeeld wordt en er een bal in de kop ligt. */
const midden = (s: Staat, k: Kit, fase: number) => { s.shuttle.n = 0; s.fase.n = fase; s.multi.loopt = true; k.keer = 2; k.g.locked.kop = 1; };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: VAKKEN, naam: ["Afschieten", "The plunge"],
    tekst: ["In de afschietbaan zitten vijf gaten. Mik op 200.000: schiet hard, maar niet helemaal vol. Mag je binnen dezelfde bal nog eens afschieten, dan telt het schot dubbel, daarna driedubbel en zo verder.", "There are five holes in the plunger lane. Aim for 200,000: plunge hard, but not all the way. If you get to plunge again on the same ball, the shot counts double, then triple, and so on."],
    stappen: [
      { zeg: ["Het rode gat is het meeste waard.", "The red hole is worth the most."], punt: VAKKEN, doe: (_, k) => { k.begin = true; }, bal: [566, 1000, 0, -1130], duur: 2.6 },
      { zeg: ["Vanuit elk gat komt de bal bij de bumpers uit.", "Every hole sends the ball up to the bumpers."], punt: { x: 480, y: 204, r: 90 }, duur: 2.5 },
    ],
  },
  {
    id: "stem", icon: "geluid", punt: "trap", naam: ["Geef haar een stem", "Give her a voice"],
    tekst: ["Alles draait om de linker helling. Brandt de shuttle, dan gaat de bal naar het Pin-Bot bord en mag je opnieuw afschieten. Het schot daarna geeft de robot een stem: 250.000 punten.", "Everything is about the left ramp. If the shuttle is lit, the ball goes to the Pin-Bot board and you plunge again. The next shot gives the robot a voice: 250,000 points."],
    stappen: [
      { zeg: ["De mond knippert. Schiet links omhoog.", "The mouth is flashing. Shoot up the left ramp."], punt: "mond", doe: (s) => { s.shuttle.n = 0; } },
      { zeg: ["De bal rolt zo de kop in...", "The ball rolls right into the head..."], schot: "trap", doe: (s) => { s.shuttle.n = 0; } },
      { zeg: ["...en ze kan praten.", "...and she can talk."], punt: kop },
    ],
  },
  {
    id: "ogen", icon: "oog", punt: "oog-1", naam: ["Geef haar ogen", "Give her eyes"],
    tekst: ["Leg nu met de linker helling twee ballen in de kop, in elk oog één. De eerste is 250.000 waard, de tweede 500.000. Dan speel je met twee ballen en telt bijna alles dubbel.", "Now use the left ramp to put two balls in the head, one in each eye. The first is worth 250,000, the second 500,000. Then you play with two balls and almost everything counts double."],
    stappen: [
      { zeg: ["Eén oog is klaar. Het tweede knippert.", "One eye is done. The second is flashing."], punt: { x: 259, y: 212, r: 62 }, doe: (s, k) => { s.shuttle.n = 0; s.fase.n = 2; k.g.locked.kop = 1; } },
      { zeg: ["Nog een bal in de kop...", "Another ball in the head..."], schot: "trap", doe: (s, k) => { s.shuttle.n = 0; s.fase.n = 2; k.g.locked.kop = 1; } },
      { zeg: ["...en ze gooit ze allebei terug.", "...and she throws both of them back."], speel: true, duur: 6 },
    ],
  },
  {
    id: "rad", icon: "opnieuw", punt: WIEL, naam: ["Het grote rad", "The Big Wheel"],
    tekst: ["Leg tijdens de multiball weer twee ballen in de kop: de robot wordt een mens, voor 750.000. Lukt dat nog een keer, dan krijg je 2 miljoen en draait het grote rad. De hoofdprijs is 50 miljoen.", "During multiball, put two balls in the head again: the robot turns human, for 750,000. Do it once more and you get 2 million and the Big Wheel spins. Its top prize is 50 million."],
    stappen: [
      { zeg: ["De eerste bal ligt al vast. Nu de tweede.", "The first ball is already locked. Now the second."], schot: "trap", doe: (s, k) => { midden(s, k, 4); s.groot.straks(1); } },
      { zeg: ["Het grote rad draait...", "The Big Wheel spins..."], punt: WIEL, duur: 4.2 },
    ],
  },
  {
    id: "miljard", icon: "kroon", punt: "miljard", naam: ["De Billion Shot", "The Billion Shot"],
    tekst: ["Op het grote rad staat ook BILLION. Stopt het daar, schiet dan binnen 12 tellen de middelste helling op. Dat ene schot is een miljard punten.", "BILLION is on the Big Wheel too. If it stops there, shoot the center ramp within 12 seconds. That one shot is worth a billion points."],
    stappen: [
      { zeg: ["Het rad stopte op BILLION. Je hebt 12 tellen.", "The wheel stopped on BILLION. You have 12 seconds."], punt: "miljard", doe: (s) => s.miljard.aan(20) },
      { zeg: ["Recht omhoog!", "Straight up the middle!"], schot: "hart", doe: (s) => s.miljard.aan(20) },
    ],
  },
  {
    id: "lussen", icon: "route", punt: { x: 285, y: 566, r: 118 }, naam: ["Drie lussen", "Three loops"],
    tekst: ["Links, midden en rechts zit een schot dat steeds meer waard wordt: links en rechts tot 500.000, het midden tot een miljoen. Wacht je langer dan 8 tellen, dan zakt de waarde weer.", "Left, center and right each have a shot that keeps growing: left and right up to 500,000, the center up to a million. Wait longer than 8 seconds and the value drops again."],
    stappen: [
      { zeg: ["De middelste helling staat op 100.000.", "The center ramp is at 100,000."], punt: "midden-2", doe: (s) => s.midden.zet(1) },
      { zeg: ["Raak...", "Got it..."], schot: "hart", doe: (s) => s.midden.zet(1) },
      { zeg: ["...en de volgende is een miljoen.", "...and the next one is a million."], schot: "hart", doe: (s) => s.midden.zet(2) },
    ],
  },
  {
    id: "combo", icon: "grafiek", punt: "lus-r", naam: ["Achter elkaar", "Loop combos"],
    tekst: ["Vier lussen vlak achter elkaar is 500.000 extra. Daarna moet je er vijf halen, dan zes, en krijg je een miljoen. De reeks van tien is een miljard waard.", "Four loops in quick succession is 500,000 extra. Next you need five, then six, for a million each. The run of ten is worth a billion."],
    stappen: [
      { zeg: ["De rechter lus brengt de bal terug naar je linker flipper.", "The right loop brings the ball back to your left flipper."], schot: "lus-r", doe: (s) => s.rechts.zet(0) },
      { zeg: ["Dus nog een keer!", "So go again!"], schot: "lus-r", doe: (s) => { s.rechts.zet(1); } },
    ],
  },
  {
    id: "jackpot", icon: "munt", punt: "wiel", naam: ["Klein rad en jackpot", "Small Wheel and jackpot"],
    tekst: ["De baan helemaal links laat het kleine rad draaien: punten, een extra ball of de jackpot. Brandt JACKPOT, schiet dan binnen 20 tellen hier nog eens. Hij is 1 tot 8 miljoen waard; de bumpers maken hem hoger.", "The far left lane spins the Small Wheel: points, an extra ball or the jackpot. If JACKPOT is lit, shoot here again within 20 seconds. It is worth 1 to 8 million; the bumpers build it up."],
    stappen: [
      { zeg: ["Helemaal langs de linkerkant.", "All the way up the left side."], schot: "wiel", doe: (s) => { s.klein.straks(0); } },
      { zeg: ["Het kleine rad stopt op de jackpot.", "The Small Wheel stops on the jackpot."], punt: KLEINTJE, duur: 2.6 },
      { zeg: ["Nu snel nog een keer!", "Quick, once more!"], schot: "wiel", doe: (s) => s.jackpot.aan(20) },
    ],
  },
  {
    id: "bonus", icon: "plus", punt: "groen-2", naam: ["Drie groene doelen", "Three green targets"],
    tekst: ["Raak alle drie de groene doelen. Je bonus aan het eind van je bal telt dan een keer vaker, zo vaak als je wilt.", "Hit all three green targets. Your end of ball bonus then counts one more time, as often as you like."],
    stappen: [
      { zeg: ["Nog één doel.", "One more target."], schot: "groen-2", doe: (s) => s.groen.zet([0, 2]) },
      { zeg: ["Je bonus telt nu dubbel.", "Your bonus now counts double."], punt: { x: 280, y: 892, r: 88 } },
    ],
  },
];
