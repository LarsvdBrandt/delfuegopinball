import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

/** Multiball met drie ballen loopt al; de jackpot brandt links (0) of rechts (1). */
const bezig = (s: Staat, zij: number, extra = 0) => { s.multi.loopt = true; s.fase.n = 0; Object.assign(s.jp, { aan: true, zij, paar: 0, extra, n: zij }); };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: "pot-2", naam: ["Drie potten", "Three pots"],
    tekst: ["Doseer je schietkracht: in de schietbaan liggen drie potten en bij één brandt het licht. Raak je die, dan is dat 2 miljoen bij bal 1, 3 bij bal 2 en 4 bij bal 3.", "Mind your plunge: there are three pots in the shooter lane and one of them is lit. Land in that one for 2 million on ball 1, 3 on ball 2 and 4 on ball 3."],
    stappen: [
      { zeg: ["Hier brandt nummer 2. Zacht is pot 1, harder is pot 3, vol is erlangs.", "Number 2 is lit here. Soft reaches pot 1, harder pot 3, full power misses them all."], punt: "pot-2-lamp", doe: (s, k) => { s.toon.n = 1; s.mikPot.n = 1; k.g.single().held = 9; } },
      { zeg: ["Een stukje uittrekken dus...", "So pull it back just a bit..."], punt: "pot-2", bal: [566, 900, 0, -960], doe: (s) => { s.toon.n = 1; s.mikPot.n = 1; s.af.los = true; }, duur: 4 },
    ],
  },
  {
    id: "achtbaan", icon: "grafiek", punt: "achtbaan", naam: ["De achtbaan", "Windcoaster"],
    tekst: ["De linkerhelling is eerst 250.000. Elke keer raak wordt hij meer waard: 500.000, 750.000, 1, 2 en dan 3 miljoen. Haal je hem 15 tellen niet, dan zakt hij weer.", "The left ramp starts at 250,000. Every time you make it the value goes up: 500,000, 750,000, 1, 2 and then 3 million. Go 15 seconds without it and it drops again."],
    stappen: [
      { zeg: ["Raak, en de volgende keer is hij meer waard.", "Make it, and next time it's worth more."], schot: "achtbaan" },
      { zeg: ["De bal komt vanzelf terug bij je rechterflipper. Nu is het al 3 miljoen.", "The ball comes right back to your right flipper. By now it's worth 3 million."], schot: "achtbaan", doe: (s) => { s.trede.n = 5; s.sinds.aan(15); } },
    ],
  },
  {
    id: "piratenstad", icon: "doel", punt: "stad-2", naam: ["De piratenstad", "Pirate Town"],
    tekst: ["Gooi de vier doelen links om: je krijgt wat de achtbaan waard is en die gaat twee stappen omhoog. Soms start Pirate Mode: dan is het 12 tellen lang 10 miljoen of een extra bal.", "Knock down the four targets on the left: you score the Windcoaster value and it goes up two steps. Sometimes Pirate Mode starts: 12 seconds for 10 million or an extra ball."],
    stappen: [
      { zeg: ["Er staat er nog één.", "One left standing."], schot: "stad-4", doe: (s) => { s.zetStad(3); s.trede.n = 2; s.sinds.aan(15); } },
      { zeg: ["Knippert er een lamp achter de doelen? Dan heb je 12 tellen.", "Is a light flashing behind the targets? You have 12 seconds."], punt: "kaap-geld", doe: (s) => { s.zetStad(3); s.kaapNu(0); } },
      { zeg: ["Op tijd: 10 miljoen!", "In time: 10 million!"], schot: "stad-4", doe: (s) => { s.zetStad(3); s.buit.n = 0; s.kaap.aan(12); } },
    ],
  },
  {
    id: "schedel", icon: "schema", punt: "schedel", naam: ["De schedel", "The skull"],
    tekst: ["Schiet in de schedel en er staat een opdracht klaar. Het gat rechtsonder start hem. Er zijn er zes en de bumpers kiezen welke. Staat er niets klaar, dan geeft het gat wat punten.", "Shoot the skull to light a mode, then the scoop at the lower right to start it. There are six and the bumpers choose which. With no mode lit, the scoop just gives some points."],
    stappen: [
      { zeg: ["Eerst de schedel...", "First the skull..."], schot: "schedel" },
      { zeg: ["...dan het gat rechts. Hier start Croc Time.", "...then the scoop on the right. This one starts Croc Time."], schot: "beurt", doe: (s) => { s.klaar.aan(); s.kies.n = 3; } },
      { zeg: ["Tien tellen voor de rechterhelling. Het begint op 15 miljoen en telt af naar 10.", "Ten seconds for the right ramp. It starts at 15 million and counts down to 10."], schot: "krokodil", doe: (s) => s.krok.start() },
    ],
  },
  {
    id: "opdrachten", icon: "route", punt: { x: 366, y: 778, r: 90 }, naam: ["Zes opdrachten", "Six modes"],
    tekst: ["Croc Time, 20 miljoen in de schedel, 5 miljoen zo, bumpers van 50.000, bonus maal 10, of 15 tellen waarin elke tik 500.000 is. Alle zes gehad? Dan start Bangarang.", "Croc Time, 20 million at the skull, an instant 5 million, 50,000 bumpers, 10X bonus, or 15 seconds where every hit is 500,000. Played all six? Then Bangarang is next."],
    stappen: [
      { zeg: ["Skull 20 Mil: binnen 10 tellen nog eens in de schedel.", "Skull 20 Mil: back into the skull within 10 seconds."], schot: "schedel", doe: (s) => s.twintig.start() },
      { zeg: ["Alle zes gehad? Het gat rechts start Bangarang.", "All six done? The right scoop starts Bangarang."], schot: "beurt", doe: (s) => { s.gedaan.zet(6); s.klaar.aan(); } },
      { zeg: ["30 tellen lang is dit 5 miljoen, net als de achtbaan, de klokkenwinkel en de schedel.", "For 30 seconds this is worth 5 million, and so are the Windcoaster, the clock shop and the skull."], schot: "baan-r", doe: (s) => { s.gedaan.leeg(); if (!s.aftellen.loopt) s.aftellen.start(); } },
    ],
  },
  {
    id: "negen", icon: "slot", punt: "klok", naam: ["Negen doelen", "Nine targets"],
    tekst: ["Raak alle negen doelen: drie aan elke kant van de schedel en drie links ervan. Dan brandt het slot in de klokkenwinkel. Elke pot die je bij het afschieten raakt, geeft je er één.", "Hit all nine targets: three on each side of the skull and three further left. That lights the lock in the clock shop. Every pot you hit with the plunger gives you one."],
    stappen: [
      { zeg: ["Dit is de laatste.", "This is the last one."], schot: "b-2", doe: (s) => s.drie.zet([0, 1, 2, 3, 5, 6, 7, 8]) },
      { zeg: ["Het slot brandt. Schiet in de klokkenwinkel.", "The lock is lit. Shoot the clock shop."], punt: "klok", doe: (s) => { s.drie.zet(9); s.slot.aan(); } },
    ],
  },
  {
    id: "multiball", icon: "bal", punt: "klok", naam: ["Multiball starten", "Starting multiball"],
    tekst: ["Schiet in de klokkenwinkel en je mag een nieuwe bal afschieten. Raak je de pot met licht, dan speel je met drie ballen. Nog een keer raak is 10 miljoen. Meteen mis? Dan zijn het er twee.", "Shoot the clock shop and you get a new ball to plunge. Hit the lit pot and you play with three balls. Hit a second one for 10 million. Miss the first and you only get two balls."],
    stappen: [
      { zeg: ["Het slot brandt...", "The lock is lit..."], schot: "klok", doe: (s) => { s.drie.zet(9); s.slot.aan(); } },
      { zeg: ["De eerste pot was al raak. Nu de tweede...", "The first pot was a hit. Now the second..."], punt: "pot-2", bal: [566, 900, 0, -960], doe: (s) => { s.fase.n = 2; s.mikPot.n = 1; s.af.los = true; s.af.wacht = false; }, duur: 3.6 },
      { zeg: ["...en je speelt met drie ballen.", "...and you're playing with three balls."], speel: true, duur: 5 },
    ],
  },
  {
    id: "jackpots", icon: "kroon", punt: "krokodil", naam: ["Jackpots", "Jackpots"],
    tekst: ["De jackpot is om en om links en rechts, te beginnen op de achtbaan. Hij is 5 miljoen, en elke bumper en elk doel maakt hem 1 miljoen hoger. Na elk paar begint hij 5 miljoen hoger.", "Jackpots alternate between the ramps, left one first. Each starts at 5 million, and every bumper and target adds 1 million. After each pair the next starts 5 million higher."],
    stappen: [
      { zeg: ["Eerst links: 5 miljoen.", "Left first: 5 million."], schot: "achtbaan", doe: (s) => bezig(s, 0) },
      { zeg: ["Vier bumpers later is de rechter al 9 miljoen.", "Four bumper hits later the right one is worth 9 million."], schot: "krokodil", doe: (s) => bezig(s, 1, 4) },
      { zeg: ["Maar twee ballen? Leg er eerst één terug in de klokkenwinkel en haal binnen 12 tellen een helling.", "Only two balls? First put one back in the clock shop, then make a ramp within 12 seconds."], punt: "klok" },
    ],
  },
  {
    id: "kickback", icon: "opnieuw", punt: "kick", naam: ["Kickback en knikkers", "Kickback and marbles"],
    tekst: ["Links buiten schiet een duwer je bal één keer terug. Weer aan? Raak het doel naast het gat rechtsonder. Rolt je bal weg langs het blauwe licht, dan krijg je nog 500.000 keer het balnummer.", "In the left outlane a kicker returns your ball once. Relight it with the target next to the lower right scoop. Drain past the blue light and you still get 500,000 times the ball number."],
    stappen: [
      { zeg: ["Brandt de pijl? Dan krijg je je bal terug.", "Is the arrow lit? Then you get your ball back."], punt: "kick", bal: [41, 700, 0, 60], doe: (s) => s.kick.aan(), duur: 3.4 },
      { zeg: ["Uit? Dit doel zet hem weer aan.", "Is it off? This target lights it again."], schot: "slinger", doe: (s) => s.kick.uit() },
      { zeg: ["Het blauwe licht wisselt bij elke tik op je flipper.", "The blue light changes sides with every flip."], punt: "knikker-r", doe: (s, k) => { s.kant.n = 1; k.g.single().held = 9; } },
    ],
  },
];
