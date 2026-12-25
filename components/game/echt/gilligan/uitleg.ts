import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const HART = { x: 298, y: 698, r: 104 }, WEG = { x: 284, y: 870, r: 118 };
export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "spul", icon: "doel", punt: HART, naam: ["Zeven ingrediënten", "Seven ingredients"],
    tekst: ["Verzamel alles voor de vulkaandrank: ananas, schelpen, touw, schildpadeieren, krimpkop, bananen en kokosnoten. De volgorde maakt niet uit. Wat je hebt, blijft branden.", "Collect everything for the lava drink: pineapples, shells, rope, turtle eggs, shrunken head, bananas and coconuts. Any order will do. What you have stays lit."],
    stappen: [
      { zeg: ["Zes van de zeven branden. Alleen het touw mist nog.", "Six of the seven are lit. Only the rope is missing."], punt: HART, doe: (s) => s.spul.zet([0, 1, 3, 4, 5, 6]) },
      { zeg: ["Dat ligt in de rechter baan.", "You'll find it in the right lane."], schot: "touw" },
      { zeg: ["Alles binnen. Nu wil de ketel een bal.", "Got it all. Now the pot wants a ball."], punt: "ketel", doe: (s) => { if (!s.spul.vol) s.spul.zet(7); s.ketel.aan(); } },
    ],
  },
  {
    id: "waar", icon: "route", punt: "schildpad", naam: ["Waar ligt wat?", "Where is it?"],
    tekst: ["Ananas en kokosnoten zijn elk drie doelen. Voor de eieren schiet je drie keer in de linker baan. Schelpen liggen in de lagune, bananen op het groene doel naast de helling.", "Pineapples and coconuts are three targets each. For the eggs, shoot the left lane three times. Shells are in the lagoon, bananas on the green target next to the ramp."],
    stappen: [
      { zeg: ["Twee eieren zijn al geraapt.", "Two eggs are already in the basket."], punt: "schildpad", doe: (s) => s.ei.zet(2) },
      { zeg: ["De linker baan in voor de derde.", "Up the left lane for the third."], schot: "schildpad", doe: (s) => s.ei.zet(2) },
      { zeg: ["Het groene doel is één keer raken.", "The green target takes just one hit."], schot: "banaan" },
    ],
  },
  {
    id: "ketel", icon: "vuur", punt: "ketel", naam: ["De ketel", "The pot"],
    tekst: ["Heb je alle zeven ingrediënten? Schiet dan in de ketel, het gat rechts van het midden. Je brouwt de drank, en daarna is de helling aan de beurt.", "Got all seven ingredients? Shoot the pot, the saucer right of center. That brews the drink, and then it's time for the ramp."],
    stappen: [
      { zeg: ["Alle zeven branden, dus de ketel knippert.", "All seven are lit, so the pot is flashing."], punt: "ketel", doe: (s) => { s.spul.zet(7); s.ketel.aan(); } },
      { zeg: ["Erin!", "In it goes!"], schot: "ketel", doe: (s) => { s.spul.zet(7); s.ketel.aan(); } },
    ],
  },
  {
    id: "kona", icon: "kroon", punt: "schat", naam: ["De vulkaan", "The volcano"],
    tekst: ["De eerste keer de helling op is 1 miljoen. Dan heb je 45 tellen voor nog vijf keer: 2, 3, 4 en 5 miljoen, en als laatste de schat van 50 miljoen. Te laat? Dan zoek je alles opnieuw.", "The first ramp scores 1 million. Then you have 45 seconds for five more: 2, 3, 4 and 5 million, and finally the treasure of 50 million. Too late? Then you collect everything again."],
    stappen: [
      { zeg: ["Vijf keer gehaald. Nog één keer en de schat is van jou.", "Five made. One more and the treasure is yours."], punt: WEG, doe: (s) => { s.kona.start(); s.kona.n = 4; } },
      { zeg: ["De helling op!", "Up the ramp!"], schot: "jungle", doe: (s) => { if (!s.kona.loopt) { s.kona.start(); s.kona.n = 4; } } },
    ],
  },
  {
    id: "eiland", icon: "opnieuw", punt: { x: 135, y: 205, z: 62, r: 84 }, naam: ["Het draaiende eiland", "The spinning island"],
    tekst: ["Boven aan de helling ligt een eilandje dat na elke bal draait. De bal komt dus niet steeds bij dezelfde flipper terug. Leer de helling daarom van links én van rechts te raken.", "At the top of the ramp is a little island that turns after every ball. So the ball doesn't always return to the same flipper. Learn to hit the ramp from both sides."],
    stappen: [
      { zeg: ["Deze keer rolt hij links omlaag.", "This time it comes down on the left."], schot: "jungle", doe: (s) => { s.kant.n = 0; } },
      { zeg: ["De volgende gaat rechtsom.", "The next one goes around to the right."], schot: "jungle", doe: (s) => { s.kant.n = 1; }, duur: 5.5 },
    ],
  },
  {
    id: "top", icon: "schud", punt: "top", naam: ["Het gat rechtsboven", "The top saucer"],
    tekst: ["Vier prijzen schuiven steeds door: de duwer aan, een ingrediënt cadeau, of een Jungle Run van 500.000 of van 1 miljoen. Komt de bal net van een bumper, dan krijg je alleen punten.", "Four awards keep moving along: light the kickback, a free ingredient, or a Jungle Run worth 500,000 or 1 million. If the ball just hit a bumper, you only get points."],
    stappen: [
      { zeg: ["De bal valt in het gat...", "The ball drops into the saucer..."], punt: "top", bal: [437, 92, 0, 40], duur: 1.4 },
      { zeg: ["...en je krijgt wat er op dat moment brandt.", "...and you get whatever is lit at that moment."], punt: "top", duur: 2.6 },
    ],
  },
  {
    id: "jungle", icon: "stopwatch", punt: "jungle", naam: ["Jungle Run", "Jungle Run"],
    tekst: ["Elke keer de helling op is meer waard: in stappen van 500.000 tot 5 miljoen, of in stappen van 1 miljoen tot 10 miljoen. Doe je er langer dan 7 tellen over, dan stopt het.", "Every trip up the ramp is worth more: in steps of 500,000 up to 5 million, or in steps of 1 million up to 10 million. Take longer than 7 seconds and it ends."],
    stappen: [
      { zeg: ["Drie keer achter elkaar. De vierde is 4 miljoen waard.", "Three in a row. The fourth is worth 4 million."], punt: "jungle", doe: (s) => { s.rennen(1_000_000); s.ren.n = 3; } },
      { zeg: ["Snel weer omhoog!", "Quick, up again!"], schot: "jungle", doe: (s) => { s.rennen(1_000_000); s.ren.n = 3; } },
    ],
  },
  {
    id: "lagoon", icon: "bericht", punt: "lagune", naam: ["LAGOON", "LAGOON"],
    tekst: ["Raak de zes blauwe doelen, of rol door de binnenbanen voor een letter. Compleet? In de lagune ligt een verrassing: punten, een bonusbal, of heel soms een tweede bal erbij.", "Hit the six blue targets, or roll through the inlanes for a letter. Complete? A mystery waits in the lagoon: points, a bonus ball, or once in a while a second ball in play."],
    stappen: [
      { zeg: ["Alleen de laatste letter nog.", "Just the last letter to go."], punt: "lagune", doe: (s) => s.lagoon.zet(5) },
      { zeg: ["Raak de N.", "Hit the N."], schot: "lagoon-6" },
      { zeg: ["Haal je verrassing op.", "Collect your mystery."], schot: "lagune", doe: (s) => s.geheim.aan() },
      { zeg: ["Met twee ballen brandt de Jungle Run, zonder klok.", "With two balls the Jungle Run is lit, without a clock."], speel: true, duur: 6, doe: (s) => { if (!s.multi.loopt) s.multi.start(); } },
    ],
  },
  {
    id: "duwer", icon: "uit", punt: { x: 41, y: 786, r: 74 }, naam: ["De duwer", "Kickback"],
    tekst: ["Rolt je bal links weg, dan schiet de duwer hem terug en krijg je zijn prijs. Elke binnenbaan die brandt maakt die prijs beter. Met de flippers schuif je het lampje op.", "If your ball drains on the left, the kickback shoots it back and pays its award. Each lit inlane improves that award. Use the flippers to move the light."],
    stappen: [{ zeg: ["De duwer staat aan en is 500.000 waard.", "The kickback is lit and worth 500,000."], punt: { x: 41, y: 786, r: 74 }, bal: [41, 766, 0, 60], doe: (s) => { s.kick.aan(); s.waarde.n = 1; }, duur: 4 }],
  },
];
