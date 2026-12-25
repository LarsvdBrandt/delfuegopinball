import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const WIJZER = { x: 280, y: 766, r: 104 }, TREDEN = { x: 47, y: 357, r: 84 }, PLANK = { x: 284, y: 940, r: 84 };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: { x: 262, y: 60, r: 34 }, naam: ["Afschieten", "The plunge"],
    tekst: ["Schiet net hard genoeg om in het gat achter het hoofd te vallen. De eerste keer is dat 250.000, elke keer 250.000 meer, tot 1 miljoen.", "Plunge just hard enough to drop into the hole behind the head. It scores 250,000 at first and 250,000 more each time, up to 1 million."],
    stappen: [
      { zeg: ["Het gat zit helemaal bovenin.", "The hole is at the very top."], punt: { x: 262, y: 60, r: 34 } },
      { zeg: ["Niet te zacht en niet te hard...", "Not too soft and not too hard..."], punt: { x: 262, y: 60, r: 34 }, bal: [574, 240, 0, -870], doe: (_, k) => { k.begin = true; }, duur: 3.5 },
    ],
  },
  {
    id: "klok", icon: "klok", punt: WIJZER, naam: ["De klok", "The clock"],
    tekst: ["De klok begint op 8 uur en moet naar half twaalf. De linker helling geeft 15 tot 30 minuten, het gat bovenin 15, de blauwe doelen 5.", "The clock starts at 8:00 and has to reach 11:30. The left ramp gives 15 to 30 minutes, the top scoop 15, the blue targets 5."],
    stappen: [
      { zeg: ["De pijlen zijn de uren, de cijfers de minuten.", "The arrows are the hours, the numbers the minutes."], punt: WIJZER },
      { zeg: ["De helling: een kwartier erbij.", "The ramp: fifteen minutes more."], schot: "helling" },
      { zeg: ["Een blauw doel: vijf minuten.", "A blue target: five minutes."], schot: "stap-p" },
    ],
  },
  {
    id: "multiball", icon: "bal", punt: "gang", naam: ["Drie ballen", "Three balls"],
    tekst: ["Bij half twaalf leg je twee ballen op slot in de gang midden achterin. Het hoofd valt in slaap. Schiet in zijn mond: 1 miljoen en drie ballen.", "At 11:30, lock two balls in the hallway at the back center. The head falls asleep. Shoot its open mouth: 1 million and three balls."],
    stappen: [
      { zeg: ["Half twaalf! De gang is open.", "11:30! The hallway is open."], schot: "gang", doe: (s, k) => { s.klok.n = 705; k.g.locked.gang = 1; s.slot.aan(); } },
      { zeg: ["Middernacht. Het hoofd slaapt, met zijn mond open.", "Midnight. The head is asleep, with its mouth open."], schot: "mond", duur: 7, doe: (s, k) => { s.klok.n = 720; k.g.locked.gang = 2; s.slot.uit(); s.slaap.aan(); } },
    ],
  },
  {
    id: "jackpot", icon: "kroon", punt: "luik", naam: ["Jackpot", "Jackpot"],
    tekst: ["Schiet met drie ballen in het valluik, met de bovenste flipper. Eerst 2 miljoen, dan steeds 1 meer, tot 10. De linker helling zet het weer open.", "With three balls, shoot the trapdoor with the upper flipper. First 2 million, then 1 more each time, up to 10. The left ramp reopens it."],
    stappen: [
      { zeg: ["Het luik staat open. Schiet!", "The trapdoor is open. Shoot!"], schot: "luik", doe: (s, k) => { s.multi.loopt = true; k.multi = s.multi; s.multi.licht(); } },
      { zeg: ["Dicht? De linker helling zet het weer open.", "Closed? The left ramp opens it again."], schot: "helling", doe: (s, k) => { s.multi.loopt = true; k.multi = s.multi; s.schat.n = 1; s.multi.licht(false); } },
    ],
  },
  {
    id: "spiegel", icon: "oog", punt: { x: 254, y: 200, r: 84 }, naam: ["De spiegel", "The mirror"],
    tekst: ["Raak het hoofd tegen de kaak, dan brandt de spiegel. Schiet in het gat bovenin voor de prijs die knippert. Er zijn er zes.", "Hit the head on the jaw to light the mirror. Shoot the top scoop to win the award that is flashing. There are six."],
    stappen: [
      { zeg: ["Zes prijzen. De bumpers draaien het lampje rond.", "Six awards. The bumpers move the light around."], punt: { x: 254, y: 200, r: 84 } },
      { zeg: ["Een tik op de kaak.", "Knock it on the jaw."], schot: "kaak" },
      { zeg: ["De spiegel brandt. Haal de prijs op.", "The mirror is lit. Collect the award."], schot: "spiegel", doe: (s) => { s.wijzer.n = 1; s.spiegel.aan(); } },
    ],
  },
  {
    id: "trap", icon: "schema", punt: TREDEN, naam: ["De gekke trap", "The crazy steps"],
    tekst: ["Is de trap open, dan brengt de linker helling je bij een tweede plunjer, links. Hoe harder je schiet, hoe hoger de trede en hoe beter de prijs.", "When the steps are open, the left ramp takes you to a second plunger on the left. The harder you shoot, the higher the step and the prize."],
    stappen: [
      { zeg: ["Vier treden. Wat brandt, geeft een prijs.", "Four steps. A lit one gives an award."], punt: TREDEN, doe: (s) => s.trap.aan() },
      { zeg: ["Met de linker helling kom je bij de tweede plunjer.", "The left ramp takes you to the second plunger."], schot: "trap", duur: 7, doe: (s) => s.trap.aan() },
      { zeg: ["Online kies je de trede met je linker flipper, op het goede moment.", "Online you pick the step with your left flipper, at the right moment."], punt: TREDEN, doe: (s) => s.trap.aan() },
    ],
  },
  {
    id: "loopplank", icon: "opnieuw", punt: "rond-r", naam: ["Buitenom", "The gangway"],
    tekst: ["De linker binnenbaan zet de rechter buitenbaan aan, en andersom. Elke keer is hij meer waard: van 75.000 tot 250.000, en dan een extra bal.", "The left inlane lights the right orbit, and the other way round. It grows each time: from 75,000 to 250,000, then an extra ball."],
    stappen: [
      { zeg: ["Rechts loopt de baan tussen de bumpers door.", "On the right, the lane runs between the bumpers."], schot: "rond-r", doe: (s) => { s.wil["rond-r"].n = 1; } },
      { zeg: ["Bij de flippers zie je wat de volgende waard is.", "The lights near the flippers show what the next one is worth."], punt: PLANK, doe: (s) => { s.plank.n = 1; } },
      { zeg: ["Links gaat het langs de bovenste flipper omhoog.", "On the left it goes up past the upper flipper."], schot: "rond-l", doe: (s) => { s.plank.n = 1; s.wil["rond-l"].n = 1; } },
    ],
  },
  {
    id: "hond", icon: "doel", punt: "hond-2", naam: ["Superdog", "Superdog"],
    tekst: ["Dit win je bij de spiegel of met een volle schietbeurt op de trap. De drie doelen in het midden zijn 20 tellen lang 200.000 of meer waard.", "Win this at the mirror or with a full plunge on the steps. The three targets in the middle score 200,000 or more for 20 seconds."],
    stappen: [
      { zeg: ["De drie doelen branden: raak ze zo vaak je kunt.", "The three targets are lit: hit them as often as you can."], schot: "hond-3", doe: (s) => s.hond.start() },
      { zeg: ["Elke keer 25.000 meer.", "25,000 more each time."], schot: "hond-2", doe: (s) => { s.hond.start(); s.hond.n = 1; } },
    ],
  },
];
