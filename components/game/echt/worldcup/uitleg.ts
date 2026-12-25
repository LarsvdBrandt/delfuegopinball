import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const VOETBAL = { x: 277, y: 674, r: 74 }, RIJ = { x: 212, y: 742, r: 150 }, DOEL = { x: 243, y: 196, z: 14, r: 74 }, WORP = { x: 560, y: 690, z: 20, r: 82 };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "munt", icon: "munt", punt: WORP, naam: ["Coin Toss", "Coin Toss"],
    tekst: ["Je eerste schot valt door een van drie gaten. Een nieuw gat geeft 5 miljoen, het tweede 10 en het derde 30 miljoen en een stad. Een gat dat je al had, geeft 1 miljoen.", "Your first shot drops through one of three holes. A new hole pays 5 million, the second 10 and the third 30 million plus a city. A hole you already had pays 1 million."],
    stappen: [
      { zeg: ["Je schiet de bal af en hij valt in een nieuw gat: 5 miljoen.", "You plunge the ball and it drops into a new hole: 5 million."], punt: WORP, bal: [566, 1000, 0, -820], doe: (s, k) => { k.begin = true; }, duur: 3 },
      { zeg: ["De andere twee had je al. Nu is het derde gat 30 miljoen waard, en je bent meteen in de eerste stad.", "You already had the other two. Now the third hole pays 30 million and takes you straight to the first city."], punt: WORP, bal: [566, 1000, 0, -820], doe: (s, k) => { k.begin = true; s.munt.splice(0, 3, true, false, true); }, duur: 4.6 },
    ],
  },
  {
    id: "goal", icon: "doel", punt: DOEL, naam: ["Het doel", "The goal"],
    tekst: ["Schiet langs de keeper: 10 miljoen. Elke goal telt ook mee voor je bonus. Daarna rol je eerst over de vier sterren, dan is het doel weer open. Aan het begin van elke bal is het altijd open.", "Shoot past the goalie: 10 million. Every goal adds to your bonus too. Then roll over the four stars to open the goal again. It is always open at the start of a ball."],
    stappen: [
      { zeg: ["Wacht tot de keeper opzij staat en schiet.", "Wait until the goalie is off to the side, then shoot."], schot: "goal", doe: (s) => s.vrijDoel() },
      { zeg: ["Nu eerst weer over de vier sterren.", "Now roll over the four stars again."], punt: "ster-2", doe: (s) => { s.doel.uit(); s.sterren.zet([0]); } },
      { zeg: ["Ligt de bal links in het kuiltje? Druk op een flipper en hij schiet op doel. Dat telt altijd.", "Is the ball in the little pit on the left? Press a flipper and it shoots at the goal. That always counts."], punt: { x: 214, y: 294, r: 34 }, bal: [214, 306, 0, -40], doe: (s, k) => { s.vrijDoel(); k.na(1.3, () => { const b = s.inKuil(); if (b) b.held = 0.02; }); } },
      { zeg: ["Rolt de bal in een kuil aan de zijkant? Dan is dit doeltje 10 tellen lang 10 miljoen waard: de vrije trap.", "Did the ball roll into a pit at the side? Then this target is worth 10 million for 10 seconds: the free kick."], schot: "vrije", doe: (s) => s.vrije.aan(10) },
    ],
  },
  {
    id: "steden", icon: "wereld", punt: RIJ, naam: ["Negen steden", "Nine cities"],
    tekst: ["Raak de twee hellingen. Dan brandt Travel en breng je de bal met de linkerlus naar de volgende stad. De eerste drie steden zijn 10 miljoen waard, dan 15, dan 20.", "Hit both ramps. That lights Travel, and the left loop takes you to the next city. The first three cities are worth 10 million each, then 15, then 20."],
    stappen: [
      { zeg: ["De rechterhelling is al geraakt. Nu de linker. Schiet je hard, dan komt de bal rechts terug.", "The right ramp is done. Now the left one. Shoot it hard and the ball comes back on the right."], schot: "rl", doe: (s) => { s.kaart.add("rr"); } },
      { zeg: ["Travel brandt. Schiet in de linkerlus.", "Travel is lit. Shoot the left loop."], schot: "lus", doe: (s) => { s.stad.n = 1; if (!s.reis.is) s.reis.aan(); } },
      { zeg: ["Na Boston telt het draaihekje: 40 miljoen, maar het loopt snel terug.", "After Boston the spinner counts: 40 million, but it drops fast."], schot: "lus", doe: (s) => { s.stad.n = 3; s.reis.uit(); s.thee.aan(20); } },
      { zeg: ["Na Washington ligt er een extra bal in de schuilplaats.", "After Washington an extra ball waits in the hideout."], punt: "extra", doe: (s) => { s.stad.n = 6; s.thee.uit(); s.extra.aan(); } },
    ],
  },
  {
    id: "bal", icon: "bal", punt: VOETBAL, naam: ["De voetbal", "The soccer ball"],
    tekst: ["Elk schot met een wit lampje geeft de voetbal een stukje licht. Brandt hij helemaal, dan schiet je op een helling een bal op slot. Schiet daarna in de tv, dan speel je met beide ballen.", "Every shot with a white light fills part of the soccer ball. When all of it is lit, a ramp locks a ball. Then shoot the TV to play with both balls."],
    stappen: [
      { zeg: ["Nog één stukje.", "One more part."], schot: "rl", doe: (s) => { s.kracht.zet([0, 1, 2, 3]); } },
      { zeg: ["De voetbal is vol. Dezelfde helling zet je bal op slot.", "The ball is full. The same ramp now locks your ball."], schot: "rl", doe: (s) => { s.kracht.zet([]); if (!s.lock.is) s.lock.aan(); }, duur: 5 },
      { zeg: ["Met de volgende bal schiet je in de tv.", "With your next ball, shoot the TV."], schot: "tv", doe: (s, k) => { s.lock.uit(); s.wacht(true); k.g.single(); } },
      { zeg: ["Twee ballen in het spel.", "Two balls in play."], speel: true, duur: 6 },
    ],
  },
  {
    id: "duel", icon: "kroon", punt: "goal", naam: ["Land na land", "Country by country"],
    tekst: ["Met twee ballen speel je tegen andere landen. Een goal wint de wedstrijd: van 20 miljoen tegen Rusland tot 250 tegen Duitsland. Schiet na elke zege op een helling voor het volgende land.", "With two balls you play other countries. One goal wins the match: from 20 million against Russia up to 250 against Germany. After each win, shoot a ramp to meet the next country."],
    stappen: [
      { zeg: ["Rusland is de eerste. Goal: 20 miljoen.", "Russia comes first. Goal: 20 million."], schot: "goal", doe: (s, k) => { s.goals.n = 0; s.multi.start(); k.g.single(); s.vrijDoel(); } },
      { zeg: ["Een helling brengt je naar het volgende land.", "A ramp takes you to the next country."], schot: "rl", doe: (s) => { s.rang.n = 14; s.multi.licht(false); } },
      { zeg: ["Duitsland is de laatste: 250 miljoen. Daarna is elke helling en elke goal 50 miljoen.", "Germany is the last one: 250 million. After that every ramp and every goal pays 50 million."], schot: "goal", doe: (s) => { s.rang.n = 1; s.ronde.n = -1; s.multi.licht(); s.vrijDoel(); } },
      { zeg: ["Maak eerst veel goals: na elke twee begin je een land verder.", "Score plenty of goals first: every two let you start one country further on."], punt: "pijl-goal", doe: (s) => { s.goals.n = 4; } },
    ],
  },
  {
    id: "tv", icon: "tv", punt: "tv", naam: ["De tv", "The TV"],
    tekst: ["De tv brandt aan het begin van elke bal en na elke vierde goal. Schiet erin voor een ronde van 20 tellen. Er zijn er vier, altijd in dezelfde volgorde.", "The TV is lit at the start of each ball and after every fourth goal. Shoot it for a round of 20 seconds. There are four, always in the same order."],
    stappen: [
      { zeg: ["Big Goal Round: drie goals, voor 15, 15 en 30 miljoen.", "Big Goal Round: three goals, for 15, 15 and 30 million."], schot: "goal", doe: (s) => { s.tvNu.n = 1; s.tvAan.uit(); s.big.start(); s.vrijDoel(); } },
      { zeg: ["Dan 20 tellen lang een extra bal in de schuilplaats.", "Then an extra ball in the hideout for 20 seconds."], punt: "hide", doe: (s) => { s.big.stop(); s.tvNu.n = 2; s.rondeExtra.start(); } },
      { zeg: ["Hit the Goalie: raak de keeper zelf, elke keer 10 miljoen.", "Hit the Goalie: hit the goalie himself, 10 million each time."], punt: DOEL, doe: (s) => { s.rondeExtra.stop(); s.tvNu.n = 3; s.raakKeeper.start(); } },
      { zeg: ["Where's Striker: de drie Striker-doelen, voor 15, 15 en 25 miljoen.", "Where's Striker: the three Striker targets, for 15, 15 and 25 million."], schot: "striker2", doe: (s) => { s.raakKeeper.stop(); s.tvNu.n = 4; s.waar.start(); } },
    ],
  },
  {
    id: "striker", icon: "huis", punt: "hide", naam: ["De schuilplaats", "The hideout"],
    tekst: ["Raak de drie Striker-doelen samen zeven keer, dan is STRIKER vol. Schiet in het gat rechts van het doel voor een verrassing: een extra bal, drie goals, drie steden of iets anders.", "Hit the three Striker targets seven times in total to spell STRIKER. Then shoot the hole to the right of the goal for a surprise: an extra ball, three goals, three cities or something else."],
    stappen: [
      { zeg: ["Nog één letter.", "One more letter."], schot: "striker2", doe: (s) => { s.prijs.uit(); s.letters.n = 6; } },
      { zeg: ["Schiet in de schuilplaats. Aan het begin van elke bal brandt hij al.", "Shoot the hideout. It is already lit at the start of each ball."], schot: "hide", doe: (s) => { s.letters.n = 0; if (!s.prijs.is) s.prijs.aan(); }, duur: 5 },
    ],
  },
  {
    id: "redden", icon: "opnieuw", punt: "magneet", naam: ["Je bal redden", "Saving your ball"],
    tekst: ["Linksonder schiet een duwer je bal terug. Boven de linkerflipper pakt een magneet hem vast. Op de echte kast druk je daarvoor zelf op de tweede knop links. Hier gaat het vanzelf.", "At the bottom left a kicker shoots your ball back. A magnet above the left flipper can catch it. On the real machine you press the second button on the left for that. Here it works by itself."],
    stappen: [
      { zeg: ["De duwer staat klaar en schiet de bal terug.", "The kicker is ready and shoots the ball back."], punt: "kickback", bal: [41, 760, 0, 60], doe: (s) => { if (!s.duw.is) s.duw.aan(); }, duur: 2.6 },
      { zeg: ["Weer klaarzetten: rolt de bal rechts binnen, raak dan meteen het doeltje links.", "To set it again: when the ball rolls in on the right, hit the target on the left right away."], schot: "hoek", doe: (s) => { s.duw.uit(); s.hoek.aan(6); } },
      { zeg: ["De magneet pakt de bal en geeft hem aan je flipper.", "The magnet catches the ball and hands it to your flipper."], punt: "magneet", bal: [250, 800, 0, 240], doe: (s) => { if (!s.magneet.is) s.magneet.aan(); }, duur: 3 },
      { zeg: ["Weer klaarzetten gaat andersom: links binnen, doeltje rechts.", "Setting it again works the other way round: in on the left, target on the right."], schot: "redder", doe: (s) => { s.magneet.uit(); s.redder.aan(6); } },
    ],
  },
  {
    id: "finale", icon: "beker", punt: "stad-9", naam: ["De finale", "The final"],
    tekst: ["Na de negende stad schiet je in de tv voor de finale tegen Duitsland: 45 tellen, vijf ballen, en elke bal komt terug. Elke goal is 75 miljoen. Win je, dan komt er 500 miljoen bij.", "After the ninth city, shoot the TV for the final against Germany: 45 seconds, five balls, and every ball comes back. Each goal is worth 75 million. Win and you get 500 million more."],
    stappen: [
      { zeg: ["Alle steden gehad. Schiet in de tv.", "All cities done. Shoot the TV."], schot: "tv", doe: (s) => { s.stad.n = 9; } },
      { zeg: ["Maak meer goals dan Duitsland. Zij scoren ook, om de tien tellen ongeveer.", "Score more goals than Germany. They score too, about every ten seconds."], speel: true, duur: 12 },
      { zeg: ["Staat het gelijk? Dan wint de volgende goal.", "Is it a tie? Then the next goal wins."], punt: "goal" },
    ],
  },
];
