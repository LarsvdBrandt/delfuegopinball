import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";
import { KOMPAS, SCHIJF, ZEE } from "./indeling";

const PLEIN = { x: 438, y: 178, z: 6, r: 92 }, SCHIP = { x: ZEE.x, y: ZEE.y - 40, z: 0, r: 104 }, WIEL = { x: SCHIJF.x, y: SCHIJF.y - 24, z: 0, r: 66 }, ROOS = { x: KOMPAS.x, y: KOMPAS.y, r: 122 };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: PLEIN, naam: ["Afschieten", "The plunge"],
    tekst: ["De bal valt door een van drie baantjes. Links start een rondje rum, het midden is 250.000 punten waard en rechts schiet je op het schip. Alle drie samen geven de sleutel.", "The ball drops through one of three lanes. Left starts a rum combo, the middle is worth 250,000 and right fires at the ship. All three together give you the key."],
    stappen: [
      { zeg: ["Het middelste baantje: over de plank.", "The middle lane: walk the plank."], punt: PLEIN, bal: [438, 132, 0, 20], doe: (s) => { s.banen.zet([0, 2]); s.plank.n = 250_000; }, duur: 3.4 },
      { zeg: ["Alle drie vol: je hebt de sleutel van de kist.", "All three lit: you have the key to the chest."], punt: "sleutel-2", doe: (s) => { s.sleutel.aan(); } },
    ],
  },
  {
    id: "schip", icon: "doel", punt: SCHIP, naam: ["Het schip", "The ship"],
    tekst: ["Schiet eerst de zeilen kapot en daarna de romp. Bij het eerste schip zijn dat twee keer twee treffers, elk volgend schip heeft er meer nodig. Zinkt het, dan komt het zeemonster.", "Shoot down the sails, then hit the hull. The first ship takes two hits for each, every next ship takes more. Sink it and the kraken comes up."],
    stappen: [
      { zeg: ["Dit schip heeft nog één zeil.", "This ship has one sail left."], schot: "schip", doe: (s) => { s.zeil.n = 1; s.romp.n = 0; } },
      { zeg: ["De zeilen zijn weg. Nu de romp.", "The sails are gone. Now the hull."], schot: "schip", doe: (s) => { s.zeil.n = 2; s.romp.n = 0; } },
      { zeg: ["Raak! Het zinkt.", "Hit! It's going down."], schot: "schip", doe: (s) => { s.zeil.n = 2; s.romp.n = 1; } },
    ],
  },
  {
    id: "monster", icon: "kroon", punt: "kraken", naam: ["Het zeemonster", "The kraken"],
    tekst: ["Je speelt met twee ballen. Schiet door de open baan: elk schot is een jackpot en maakt het monster zwakker. Is het bijna op, dan loopt de prijs terug van 3 naar 1 miljoen.", "You play with two balls. Shoot through the open lane: every shot is a jackpot and weakens the kraken. When it's nearly beaten, the prize drops from 3 to 1 million."],
    stappen: [
      { zeg: ["Het schip is weg en de baan ligt open. Elk schot is een jackpot.", "The ship is gone and the lane is open. Every shot is a jackpot."], schot: "kraken", doe: (s) => { s.kraken.loopt = true; s.zak(); s.zetMonster(100, "gevecht"); } },
      { zeg: ["Bijna verslagen. Snel nog één keer!", "Almost beaten. One more, quickly!"], schot: "kraken", doe: (s) => { s.kraken.loopt = true; s.zak(); s.zetMonster(0, "haast"); s.haastK.aan(20); } },
      { zeg: ["Verslagen. Nu telt elk schot, en steeds meer.", "Beaten. Now every shot scores, and more each time."], schot: "tortuga", doe: (s) => { s.kraken.loopt = true; s.zak(); s.zetMonster(0, "dans"); } },
    ],
  },
  {
    id: "jones", icon: "vuur", punt: "jones", naam: ["Davy Jones", "Davy Jones"],
    tekst: ["Zink je het vierde schip, dan speel je met vier ballen. Het schip slingert nu heen en weer. Raak het acht keer: elke klap is meer waard, en de laatste geeft 5 miljoen extra.", "Sink the fourth ship and you play with four balls. The ship now rocks wildly. Hit it eight times: every blow is worth more, and the last one adds 5 million."],
    stappen: [
      { zeg: ["Vier schepen gezonken. Dit is het grote gevecht.", "Four ships sunk. This is the big fight."], punt: SCHIP, doe: (s) => { s.schepen.n = 4; s.davy.loopt = true; s.klap.n = 6; } },
      { zeg: ["Elke treffer telt voor meer.", "Every hit counts for more."], schot: "schip", doe: (s) => { s.schepen.n = 4; s.davy.loopt = true; s.klap.n = 6; } },
      { zeg: ["De laatste klap!", "The final blow!"], schot: "schip", doe: (s) => { s.schepen.n = 4; s.davy.loopt = true; s.klap.n = 7; } },
    ],
  },
  {
    id: "tortuga", icon: "samen", punt: WIEL, naam: ["Tortuga", "Tortuga"],
    tekst: ["Op de draaischijf tolt de bal tegen de doelen en maakt hij het woord TORTUGA. Daarna leg je hier ballen op slot: je hebt 10 tellen per bal. Met alle ballen los telt alles tot vier keer.", "On the spinning disc the ball hits targets to spell TORTUGA. After that you lock balls here, with 10 seconds for each. When they all let go, scoring goes up to 4X."],
    stappen: [
      { zeg: ["De bal tolt en de letters gaan aan. Dan zakt het paaltje en rolt hij terug.", "The ball spins and the letters light up. Then the post drops and it rolls back."], schot: "tortuga", doe: (s) => { s.letters.zet(4); }, duur: 9 },
      { zeg: ["Het woord is af. Deze bal gaat op slot.", "The word is complete. This ball gets locked."], schot: "tortuga", doe: (s) => { s.letters.zet(7); s.slot.aan(); } },
      { zeg: ["Alle ballen los. Alles telt nu dubbel of meer.", "All balls are free. Everything now scores double or more."], speel: true, duur: 6, doe: (s) => { if (!s.tortuga.loopt) s.tortuga.start(); } },
    ],
  },
  {
    id: "kist", icon: "sleutel", punt: "kist", naam: ["De kist", "The chest"],
    tekst: ["Zonder sleutel zit de kist dicht. Heb je hem, dan geeft elk schot een letter van HEART en branden er vier jackpots. Is het woord af, schiet dan nog eens: drie ballen.", "Without the key the chest stays shut. With it, every shot adds a letter to HEART and lights four jackpots. Finish the word and shoot again for three balls."],
    stappen: [
      { zeg: ["Je hebt de sleutel. Dit is de laatste letter.", "You have the key. This is the last letter."], schot: "kist", doe: (s) => { s.sleutel.aan(); s.hart.zet(4); } },
      { zeg: ["HEART is vol. Nog één keer op de kist.", "HEART is complete. Hit the chest once more."], schot: "kist", doe: (s) => { s.sleutel.aan(); s.hart.zet(5); } },
      { zeg: ["Vier schoten met een jackpot. Hier is er een.", "Four shots with a jackpot. Here's one."], schot: "lus-r", doe: (s) => { s.hartM.loopt = true; s.potten.forEach((p) => p.aan()); } },
      { zeg: ["Maak HEART nog eens vol voor meer dan 2 miljoen.", "Complete HEART again for more than 2 million."], schot: "kist", doe: (s) => { s.sleutel.aan(); s.hartM.loopt = true; s.hart.zet(5); s.super4.n = 3; } },
    ],
  },
  {
    id: "aap", icon: "stopwatch", punt: "jack", naam: ["De aap", "The monkey"],
    tekst: ["Schiet vier keer op de klapbrug in het midden. Dan brandt er 2 miljoen, maar dat zakt razendsnel naar 500.000. Schiet er meteen weer op.", "Shoot the center flip ramp four times. That lights 2 million, but it drops to 500,000 very fast. Shoot it again right away."],
    stappen: [
      { zeg: ["Drie van de vier. Nog één.", "Three out of four. One more."], schot: "jack", doe: (s) => { s.aapje.zet(3); } },
      { zeg: ["Snel, de prijs loopt terug!", "Quick, the prize is dropping!"], schot: "jack", doe: (s) => { s.aap.aan(13); } },
    ],
  },
  {
    id: "piraten", icon: "spelers", punt: "piraat-3", naam: ["Zes piraten", "Six pirates"],
    tekst: ["Naast de schoten staan zes groene doelen. Raak ze alle zes en schiet in de middelste baan. Dan rollen de dobbelstenen: je krijgt een prijs, van 250 punten tot een extra bal.", "Six green targets stand beside the shots. Hit all six, then shoot the center lane. The dice roll for a prize, from 250 points up to an extra ball."],
    stappen: [
      { zeg: ["Vijf geraakt. Deze mist nog.", "Five hit. This one is left."], schot: "piraat-3", doe: (s) => { s.zes.zet([0, 1, 3, 4, 5]); } },
      { zeg: ["Nu de middelste baan in.", "Now up the center lane."], schot: "kompas", doe: (s) => { s.dobbel.aan(); } },
    ],
  },
  {
    id: "kompas", icon: "route", punt: ROOS, naam: ["Het kompas", "The compass"],
    tekst: ["Bij elke windstreek horen twee opdrachten. Heb je er twee naast elkaar, haal dan de prijs in de middelste baan. Alle vier op? Dan waait het: vier ballen en prijzen tot 5 miljoen.", "Each direction has two goals. Finish both, then collect the reward in the center lane. Got all four? The winds rise: four balls and prizes up to 5 million."],
    stappen: [
      { zeg: ["Noord is klaar: schip gezonken en zwaardgevecht gewonnen.", "North is ready: ship sunk and sword fight won."], punt: "streek-noord", doe: (s) => { s.taak.zet([0, 1]); } },
      { zeg: ["Haal de prijs op in het midden.", "Collect the reward in the center."], schot: "kompas", doe: (s) => { s.taak.zet([0, 1]); s.gehaald.zet(0); } },
      { zeg: ["Alle vier gehaald: vier ballen, en één schot loopt terug vanaf 2 miljoen.", "All four collected: four balls, and one shot counts down from 2 million."], speel: true, duur: 7, doe: (s) => { s.taak.zet(8); s.gehaald.zet(4); if (!s.vier.loopt) s.vier.start(); } },
    ],
  },
];
