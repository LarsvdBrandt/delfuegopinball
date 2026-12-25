import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const FEATURES = { x: 284, y: 890, r: 110 }, LETTERS = { x: 156, y: 551, r: 90 }, BADGES = { x: 284, y: 560, r: 230 };
/** M-Ball of 6-Ball loopt al, in deze ronde. */
const bezig = (s: Staat, fase: number) => { s.dyn.uit(); s.mbal.loopt = true; s.fase.n = fase; };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: LETTERS, naam: ["Afschieten", "The plunge"],
    tekst: ["De letters van CRANE knipperen om de beurt. Raak met je eerste bal de letter die op dat moment brandt: 2 miljoen bij bal 1, 3 bij bal 2 en 4 bij bal 3.", "The letters of CRANE flash one by one. Hit the letter that's lit at that moment with your plunge: 2 million on ball 1, 3 on ball 2 and 4 on ball 3."],
    stappen: [
      { zeg: ["Het licht loopt heen en weer. Kies je moment.", "The light moves back and forth. Pick your moment."], punt: LETTERS, doe: (s, k) => { s.toon.n = 1; k.g.single().held = 9; } },
      { zeg: ["Los!", "Go!"], punt: LETTERS, bal: [566, 900, 0, -1500], doe: (s, k) => { s.toon.n = 2; k.begin = true; }, duur: 3.4 },
    ],
  },
  {
    id: "dynamiet", icon: "vuur", punt: "m", naam: ["Dynamite Features", "Dynamite Features"],
    tekst: ["Brandt het gele lampje? Schiet in het middelste gat en er start een van de tien opdrachten. De bumpers kiezen welke. Het brandt bij elke nieuwe bal en na elke helling.", "Is the yellow light on? Shoot the center scoop to start one of ten features. The bumpers choose which one. It's lit on every new ball and after every ramp."],
    stappen: [
      { zeg: ["Dit zijn de tien opdrachten. Wat knippert, is aan de beurt.", "These are the ten features. The flashing one is next."], punt: FEATURES },
      { zeg: ["Schiet in het gat...", "Shoot the scoop..."], schot: "m", doe: (s) => { s.kies.n = 0; s.dyn.aan(); } },
      { zeg: ["...en 20 tellen lang is alles wat je raakt 250.000 of meer waard.", "...and for 20 seconds everything you hit is worth 250,000 or more."], speel: true, duur: 6 },
      { zeg: ["Daarna zet de helling het gele lampje weer aan.", "After that, the ramp turns the yellow light back on."], schot: "dak", doe: (s) => { s.knal.stop(); s.dyn.uit(); } },
    ],
  },
  {
    id: "woorden", icon: "kroon", punt: "woord-2", naam: ["Last Action Hero", "Last Action Hero"],
    tekst: ["Haal de woorden LAST, ACTION en HERO, elk 10 miljoen. Dan komen er zes ballen, en 25 tellen lang komt elke bal terug. Het rechter gat zet het volgende woord klaar.", "Collect the words LAST, ACTION and HERO, 10 million each. You get six balls, and every ball comes back for 25 seconds. The right scoop lines up the next word."],
    stappen: [
      { zeg: ["Nog één woord. Eerst het rechter gat...", "One word left. First the right scoop..."], schot: "scoop", doe: (s) => { s.gespeeld.zet([10, 11]); s.kies.n = 3; } },
      { zeg: ["...en dan het gat in het midden.", "...then the center scoop."], schot: "m", doe: (s) => { s.gespeeld.zet([10, 11]); s.kies.n = 12; s.dyn.aan(); } },
      { zeg: ["Zes ballen! Elke 50 tikken leveren minstens 10 miljoen op, en 8 tellen extra.", "Six balls! Every 50 hits score at least 10 million, plus 8 more seconds."], speel: true, duur: 8 },
      { zeg: ["Alle tien opdrachten ook gedaan? Dan is het middelste gat tot 20 miljoen waard.", "Played all ten features too? Then the center scoop is worth up to 20 million."], schot: "m", doe: (s) => { s.lah.loopt = false; s.gespeeld.zet(13); s.dyn.uit(); s.start(s.premiere, 1_000_000); s.premiere.over = 9; } },
    ],
  },
  {
    id: "mball", icon: "bal", punt: "bal-r", naam: ["M-Ball", "M-Ball"],
    tekst: ["Raak de twee vaste ballen samen 8 keer en schiet in het middelste gat: drie ballen. De jackpot ligt op de helling. Schiet daarna binnen 10 tellen de kraanbaan: dubbel.", "Hit the two captive balls 8 times in total, then shoot the center scoop for three balls. The jackpot is on the ramp. Then shoot the crane lane within 10 seconds for double."],
    stappen: [
      { zeg: ["Zeven keer geraakt. Nog één tik tegen de vaste bal.", "Seven hits so far. One more tap on the captive ball."], schot: "bal-r", doe: (s) => { s.dyn.uit(); s.tikken.n = 7; } },
      { zeg: ["Het gat in het midden brandt groen.", "The center scoop is lit green."], schot: "m", doe: (s) => { s.dyn.uit(); s.klaarM.aan(); } },
      { zeg: ["Jackpot op de helling: minstens 15 miljoen.", "The ramp is the jackpot: at least 15 million."], schot: "dak", doe: (s) => { bezig(s, 1); s.klaarM.uit(); s.j1.aan(); } },
      { zeg: ["En nu snel de kraanbaan, voor het dubbele.", "Now quickly the crane lane, for double."], schot: "kraan", doe: (s) => { bezig(s, 1); s.j1.uit(); s.j2.aan(20); } },
    ],
  },
  {
    id: "zes", icon: "samen", punt: BADGES, naam: ["6-Ball", "6-Ball"],
    tekst: ["Haal je ook de dubbele jackpot, dan zijn er zes ballen. Pak de vier badges en de kraan voor 30 miljoen. Dan nog eens de badges, en de helling is 50 miljoen per bal.", "Get the double jackpot too and you play six balls. Collect the four badges, then the crane for 30 million. Get the badges again and the ramp is worth 50 million per ball."],
    stappen: [
      { zeg: ["De badges zijn de vier sterren. Drie heb je er al, pak de laatste.", "The badges are the four stars. You have three, now get the last one."], schot: "scoop", doe: (s) => { bezig(s, 2); s.badges.zet(3); } },
      { zeg: ["De kraanbaan is nu 30 miljoen.", "The crane lane is now worth 30 million."], schot: "kraan", doe: (s) => bezig(s, 3) },
      { zeg: ["Weer vier badges? Dan de helling: 50 miljoen voor elke bal in het spel.", "Four badges again? Now the ramp: 50 million for every ball in play."], schot: "dak", doe: (s, k) => { bezig(s, 5); k.g.serve(2); } },
      { zeg: ["En binnen 10 tellen de kraanbaan: 100 miljoen per bal.", "And within 10 seconds the crane lane: 100 million per ball."], schot: "kraan", doe: (s, k) => { bezig(s, 6); s.j2.aan(20); k.g.serve(2); } },
    ],
  },
  {
    id: "kraan", icon: "slot", punt: "kraan-3", naam: ["De kraan", "The crane"],
    tekst: ["Raak de vijf doelen, maar niet de gevarenbalk erachter: dan begin je opnieuw. Daarna is de kraanbaan 10 miljoen en zakt snel. De kraan houdt je bal vast voor M-Ball.", "Hit the five targets, but not the danger bar behind them, or you start over. Then the crane lane is worth 10 million and dropping. The crane keeps your ball for M-Ball."],
    stappen: [
      { zeg: ["Nog één doel.", "One target to go."], schot: "kraan-5", doe: (s) => { s.dyn.uit(); s.zetBank(4); } },
      { zeg: ["Nu snel de baan naar de kraan.", "Now quickly the lane to the crane."], schot: "kraan", doe: (s) => { s.dyn.uit(); s.haast.aan(20); s.slot.aan(); } },
      { zeg: ["De bal ligt vast, je krijgt een nieuwe. Er passen er twee in, goed voor M-Ball met vijf ballen.", "The ball is locked and you get a new one. The crane holds two, so M-Ball can start with five balls."], punt: "slot-1", doe: (s, k) => { s.slot.uit(); k.g.single().held = 9; } },
    ],
  },
  {
    id: "ripper", icon: "opnieuw", punt: "ripper", naam: ["De Ripper", "The Ripper"],
    tekst: ["Deze baan slaat je bal keihard terug. Gaat hij er meteen uit, dan krijg je hem terug. Zes keer raken spelt RIPPER: 7,5 miljoen, en elke treffer telt er een half miljoen bij.", "This lane fires the ball back very hard. Lose it right away and you get it back. Six hits spell RIPPER: 7.5 million, and every hit adds half a million."],
    stappen: [
      { zeg: ["Vijf letters. Nog één keer...", "Five letters. One more time..."], schot: "ripper", doe: (s) => { s.dyn.uit(); s.ripper.zet(5); s.buit.n = 10_000_000; } },
      { zeg: ["...en de pot is van jou.", "...and the pot is yours."], punt: "rip-3" },
    ],
  },
  {
    id: "kip", icon: "route", punt: "kip", naam: ["Second Cousin Frank", "Second Cousin Frank"],
    tekst: ["Haal twee keer achter elkaar de helling en schiet dan in het kippengat: minstens 3 miljoen. Het kippengat geeft zelf ook punten: na 2 keer 5 miljoen, na 5 keer 10 miljoen.", "Make the ramp twice in a row, then shoot the chicken scoop: at least 3 million. The chicken scoop pays by itself too: 5 million after 2 shots, 10 million after 5."],
    stappen: [
      { zeg: ["De eerste keer komt de bal rechts terug. Nu de tweede keer...", "The first time the ball returns on the right. Now the second time..."], schot: "dak", doe: (s, k) => { s.dyn.uit(); k.geraakt = ["dak"]; } },
      { zeg: ["...komt hij links, klaar voor het kippengat.", "...it returns on the left, ready for the chicken scoop."], schot: "kip", doe: (s, k) => { s.dyn.uit(); k.geraakt = ["dak", "dak"]; s.frank.n = 3_200_000; } },
    ],
  },
  {
    id: "wild", icon: "plus", punt: "wild", naam: ["Wild Card", "Wild Card"],
    tekst: ["Loopt er een opdracht? Rol door de linker binnenbaan en schiet binnen 5 tellen in het rechter gat: de opdracht telt dubbel. De linker vaste bal geeft één keer nieuwe tijd.", "Is a feature running? Roll through the left inlane and shoot the right scoop within 5 seconds: the feature scores double. The left captive ball resets the timer once."],
    stappen: [
      { zeg: ["De opdracht To The Roof loopt en de Wild Card knippert.", "To The Roof is running and the Wild Card is flashing."], schot: "scoop", doe: (s) => { s.dyn.uit(); s.start(s.dakM, 5_000_000); s.wild.aan(9); } },
      { zeg: ["De helling is nu 10 miljoen in plaats van 5.", "The ramp is now worth 10 million instead of 5."], schot: "dak" },
      { zeg: ["Op de echte kast zit ook een knop: Smart Missile. Die geeft één keer per potje alles wat brandt.", "The real machine also has a button: Smart Missile. Once per game it gives you everything that's lit."], punt: "raket" },
    ],
  },
];
