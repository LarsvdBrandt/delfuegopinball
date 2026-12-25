import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

/** Het hart van de tafel: het paneel met de elf lampjes. */
const PANEEL = { x: 284, y: 850, r: 126 }, BOVEN = { x: 391, y: 188, z: 6, r: 92 };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: BOVEN, naam: ["Afschieten", "The plunge"],
    tekst: ["Bovenin knippert één van de drie baantjes. Met je flippers schuif je het licht op. Valt de bal erdoor, dan krijg je 250.000 punten.", "One of the three lanes at the top is flashing. Your flippers move the light. Drop the ball through it for 250,000 points."],
    stappen: [
      { zeg: ["Dit baantje knippert.", "This lane is flashing."], punt: BOVEN, bal: [391, 128, 0, 0], doe: (s, k) => { k.begin = true; s.eerste(1); }, duur: 0.1 },
      { zeg: ["Raak! Alle drie de baantjes samen verhogen je bonus.", "Got it! All three lanes together raise your bonus."], punt: BOVEN, bal: [391, 126, 0, 20], doe: (s, k) => { k.begin = true; s.eerste(1); } },
    ],
  },
  {
    id: "hert", icon: "doel", punt: "hert-4", naam: ["Het hert", "The buck"],
    tekst: ["Het hert rijdt over de schuine rails en stopt op vijf plekken. Raak het op alle vijf. Zit het in de hut rechts, schiet dan op de hut: dan komt het naar buiten.", "The buck rides the diagonal track and stops at five spots. Hit him at all five. If he's hiding on the right, shoot the blind to make him come out."],
    stappen: [
      { zeg: ["Hij zit in zijn hut. Schiet erop.", "He's in his blind. Shoot it."], schot: "hert-6", doe: (s) => { s.patroon.zet([0, 1, 2, 4]); s.zet(5); } },
      { zeg: ["Daar staat hij. Alleen deze plek mist nog.", "There he is. This is the last spot you need."], punt: "hert-4", doe: (s) => { s.patroon.zet([0, 1, 2, 4]); s.zet(3); } },
      { zeg: ["Raak hem!", "Hit him!"], schot: "hert-4", doe: (s) => s.zet(3) },
      { zeg: ["Vijf van de vijf: nu speel je met drie ballen.", "Five out of five: now you play with three balls."], speel: true, duur: 6, doe: (s) => { if (!s.buck.loopt) s.buck.start(); } },
    ],
  },
  {
    id: "buckmultiball", icon: "kroon", punt: "hut", naam: ["Big Buck Multiball", "Big Buck Multiball"],
    tekst: ["Raak het hert voor een jackpot van 150.000. Daarna is het schot erachter het dubbele waard. Alle vijf gedaan? Schiet door de hut: daar krijg je alles nog een keer.", "Hit the buck for a 150,000 jackpot. The shot behind him then pays double. Done all five? Shoot through the blind to collect it all again."],
    stappen: [
      { zeg: ["Vijf jackpots en vier dubbele. De ram mist nog.", "Five jackpots and four doubles. The ram is left."], punt: "ram", doe: (s) => { s.buck.loopt = true; s.zet(6); s.eens.zet(5); s.dubbels.zet([0, 1, 3, 4]); s.som.n = 1_950_000; s.dubbel[2].aan(); } },
      { zeg: ["Dubbele jackpot...", "Double jackpot..."], schot: "ram" },
      { zeg: ["...en nu door de hut voor de superjackpot.", "...and now through the blind for the super jackpot."], schot: "hut", doe: (s) => { s.buck.loopt = true; s.zet(3); s.dubbels.zet(5); s.som.n = 2_250_000; s.fase("super"); } },
    ],
  },
  {
    id: "vogels", icon: "bal", punt: "bird", naam: ["Vogels", "Bird Multiball"],
    tekst: ["Schiet vier keer in de middelste baan. Dan speel je met drie ballen. Haal vijf jackpots en schiet weer in het midden: de superjackpot is 2 miljoen, en nog eens erop is het dubbele.", "Shoot the center lane four times to play with three balls. Collect five jackpots, then shoot the center again: the super is worth 2 million, and one more hit pays double."],
    stappen: [
      { zeg: ["Drie keer geschoten. Nog één.", "Three shots made. One more."], schot: "bird", doe: (s) => { s.zet(5); s.schotV.n = 3; } },
      { zeg: ["Vijf jackpots gehaald. Het midden is nu 2 miljoen waard.", "Five jackpots collected. The center is now worth 2 million."], schot: "bird", doe: (s) => { s.vogel.loopt = true; s.vogels.n = 1; s.bouw.uit(); s.vj.forEach((v) => v.uit()); s.superL.aan(); } },
      { zeg: ["De bal blijft liggen. Raak hem binnen 15 tellen voor 4 miljoen.", "The ball stays there. Hit it within 15 seconds for 4 million."], punt: "bird-2x" },
    ],
  },
  {
    id: "ram", icon: "samen", punt: "ram", naam: ["De ram", "The ram"],
    tekst: ["Schiet drie keer op de ram, naast de helling. Dan telt alles 20 tellen lang dubbel. Pas op: hij trapt de bal hard terug.", "Shoot the ram next to the ramp three times and everything scores double for 20 seconds. Careful: he kicks the ball back hard."],
    stappen: [
      { zeg: ["Al twee keer geraakt.", "Hit twice already."], punt: "ram", doe: (s) => { s.zet(5); s.ram.n = 2; } },
      { zeg: ["De derde keer!", "Third time!"], schot: "ram", doe: (s) => { s.ram.n = 2; } },
      { zeg: ["Nu telt alles dubbel. Bewaar dit voor een grote jackpot.", "Now everything counts double. Save it for a big jackpot."], punt: "dubbel" },
    ],
  },
  {
    id: "elk", icon: "stopwatch", punt: "elk", naam: ["ELK", "ELK"],
    tekst: ["Maak ELK met de binnenbanen onderin of met de linkerlus. Schiet dan snel in de linkerlus: de prijs loopt terug van 300.000 naar 100.000. Op tijd? Dan speel je met twee ballen.", "Spell ELK with the inlanes or the left orbit. Then quickly shoot the left orbit: its value drops from 300,000 to 100,000. Make it and you play with two balls."],
    stappen: [
      { zeg: ["Drie letters, en de tijd loopt.", "Three letters, and time is running."], punt: "elk", doe: (s) => { s.zet(5); s.prooi.aan(20); } },
      { zeg: ["De linkerlus in!", "Up the left orbit!"], schot: "elk", doe: (s) => s.prooi.aan(18) },
      { zeg: ["In de rechterlus staat een klep open. Elke keer dichtschieten is een jackpot.", "A gate opens in the right orbit. Every time you shoot it shut is a jackpot."], schot: "klep", doe: (s, k) => { if (!s.elk.loopt) { s.elk.loopt = true; s.klep.aan(); } k.g.raise("klep"); } },
    ],
  },
  {
    id: "moose", icon: "vuur", punt: "moose", naam: ["MOOSE", "MOOSE"],
    tekst: ["Schiet vijf keer de helling op. Dan heb je 25 tellen om door te gaan: de eerste keer is 200.000 waard, en elke volgende 100.000 meer. De bal komt vanzelf bij je rechterflipper terug.", "Shoot the ramp five times. Then you have 25 seconds to keep going: the first is worth 200,000, and each one after that 100,000 more. The ball returns to your right flipper."],
    stappen: [
      { zeg: ["Nog één keer de helling op.", "One more trip up the ramp."], schot: "moose", doe: (s) => { s.zet(5); s.mooseTel.n = 4; } },
      { zeg: ["De eland is los. Blijf schieten!", "The moose is loose. Keep shooting!"], schot: "moose", doe: (s) => { if (!s.moose.loopt) s.moose.start(); s.moose.n = 2; } },
    ],
  },
  {
    id: "bonusrondes", icon: "beker", punt: "rechts", naam: ["Bonusrondes", "Bonus rounds"],
    tekst: ["Laat de bal 25 keer op de bumpers stuiteren en schiet dan in de rechterlus. Er begint een van zes korte spelletjes. De pijlen wijzen waar je moet schieten.", "Hit the bumpers 25 times, then shoot the right orbit. One of six short games begins. The arrows show you where to shoot."],
    stappen: [
      { zeg: ["Genoeg bumpers geraakt. De ster brandt.", "That's enough bumpers. The star is lit."], punt: "bonus", doe: (s) => { s.zet(5); s.bonus.aan(); } },
      { zeg: ["De rechterlus in.", "Up the right orbit."], schot: "rechts", doe: (s) => s.bonus.aan() },
      { zeg: ["Bij dit spelletje tel je alleen de twee lussen: 200.000, dan 250.000, en zo door.", "In this one only the two orbits count: 200,000, then 250,000, and so on."], punt: "elk", doe: (s) => { s.boars.stop(); [s.frog, s.mug, s.gopher, s.pappy].forEach((m) => m.stop()); s.mars.start(); } },
    ],
  },
  {
    id: "seizoen", icon: "kruis", punt: PANEEL, naam: ["Open Season", "Open Season"],
    tekst: ["Alles wat je haalt, brandt onderin op het veld. Zijn alle elf lampjes aan, schiet dan in het midden: 90 tellen met vier ballen, en elke bal komt terug.", "Everything you achieve lights up just above the flippers. With all eleven lights on, shoot the center: 90 seconds with four balls, and every ball comes back."],
    stappen: [
      { zeg: ["Elf lampjes. Bijna niemand haalt ze allemaal.", "Eleven lights. Almost nobody gets them all."], punt: PANEEL, doe: (s) => { s.zet(5); s.taak.zet(11); s.seizoen.aan(); } },
      { zeg: ["Nu het midden in!", "Now shoot the center!"], schot: "bird", doe: (s) => { s.zet(5); s.taak.zet(11); s.seizoen.aan(); } },
      { zeg: ["Het jachtseizoen is open: elk dier is een half miljoen waard.", "Open season: every animal is worth half a million."], speel: true, duur: 8, doe: (s, k) => { if (!s.seizoenLoopt.loopt) { s.vier.start(); s.seizoenLoopt.start(); k.g.protect(90); } } },
    ],
  },
];
