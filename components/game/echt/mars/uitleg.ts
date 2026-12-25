import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const LANES = { x: 192, y: 140, r: 78 }, KRING = { x: 284, y: 756, r: 150 }, RIM = { x: 282, y: 646, r: 146 }, MIDDEN = { x: 282, y: 440, r: 86 }, VAK = { x: 337, y: 432, r: 74 };
/** Zet een opdracht klaar, met zoveel schade. */
const zet = (s: Staat, id: Parameters<Staat["start"]>[0], deel = 0) => { if (s.op.id !== id) s.start(id); Object.assign(s.op, { deel, omhoog: false }); };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: LANES, naam: ["Afschieten", "The plunge"],
    tekst: ["Laat de bal door het baantje vallen dat brandt. Je wisselt het lampje met je flippers. Dat is 500.000 punten, en elke keer 100.000 meer.", "Drop the ball through the lit lane. Your flippers move the light. That's 500,000 points, and 100,000 more each time."],
    stappen: [
      { zeg: ["De bal is onderweg. Zet het lampje goed.", "The ball is on its way. Move the light."], punt: LANES, bal: [566, 960, 0, -1590], duur: 3, doe: (s, k) => { k.begin = true; k.g.gate("klep", true); s.eerste(1); } },
      { zeg: ["Hou je de linker flipper vast bij het afschieten? Dan komt de bal langs links terug.", "Hold the left flipper while you launch? Then the ball comes back down the left side."], punt: "baan-l", bal: [566, 960, 0, -1700], duur: 3.2, doe: (s, k) => { k.begin = false; k.g.gate("klep", false); s.super10.aan(12); } },
      { zeg: ["Raak nu meteen een helling of buitenbaan voor 1 miljoen en drie raketten.", "Hit a ramp or orbit right away for 1 million and three missiles."], schot: "ramp-l", doe: (s) => s.super10.aan(12) },
    ],
  },
  {
    id: "opdrachten", icon: "vuur", punt: KRING, naam: ["Negen opdrachten", "Nine modes"],
    tekst: ["Er loopt altijd een opdracht. Voor je eerste bal kies je met de flippers: eerst Fuel of eerst Weapons, elk met drie opdrachten. Heb je beide af, dan volgt Saucer. Schiet op de rode pijlen.", "A mode is always running. Before your first ball, the flippers choose: Fuel first or Weapons first, three modes each. Finish both and Saucer follows. Shoot the red arrows."],
    stappen: [
      { zeg: ["DRIVE-IN loopt. Bijna elk schot doet schade.", "DRIVE-IN is running. Almost every shot does damage."], punt: KRING, doe: (s) => zet(s, "film") },
      { zeg: ["Een treffer: 20 procent erbij.", "A hit: 20 percent more damage."], schot: "ramp-r", doe: (s) => zet(s, "film", 0.4) },
      { zeg: ["Het schermpje laat zien hoe ver je bent.", "The display shows how far along you are."], schot: "ramp-l", doe: (s) => zet(s, "film", 0.6) },
    ],
  },
  {
    id: "klep", icon: "pijl", punt: MIDDEN, naam: ["De klep", "The center ramp"],
    tekst: ["Is de schade groot genoeg, dan komt de klep in het midden omhoog. Schiet eroverheen en de opdracht is klaar. De volgende begint meteen.", "Once you've done enough damage, the ramp in the center rises. Shoot over it to finish the mode. The next one starts right away."],
    stappen: [
      { zeg: ["Nog één treffer...", "One more hit..."], schot: "baan-c", doe: (s) => { zet(s, "film", 0.85); s.slot.uit(); } },
      { zeg: ["De klep staat omhoog. Recht door het midden!", "The ramp is up. Straight up the middle!"], schot: "klap", doe: (s) => { zet(s, "film", 1); s.op.omhoog = true; } },
      { zeg: ["Klaar! De bal valt achterin op de bumpers.", "Done! The ball drops onto the bumpers at the back."], punt: { x: 150, y: 226, r: 90 }, duur: 3 },
    ],
  },
  {
    id: "raketten", icon: "pin", punt: "raket-ramp-l", naam: ["Raketten", "Missiles"],
    tekst: ["Raak dezelfde helling of buitenbaan twee keer in een bal. De tweede keer vuur je een raket af. De eerste is 500.000 waard, elke volgende 100.000 meer. Bij 20 brandt er een extra bal.", "Hit the same ramp or orbit twice in one ball. The second time you fire a missile. The first is worth 500,000, each next one 100,000 more. At 20 an extra ball is lit."],
    stappen: [
      { zeg: ["De eerste keer gaat het rode rondje branden.", "The first time, the red circle lights up."], schot: "ramp-l", doe: (s) => { s.rondjes.clear(); zet(s, "film"); } },
      { zeg: ["Nog een keer, en je raket is weg.", "Once more, and your missile is away."], schot: "ramp-l", doe: (s) => { s.rondjes.add("ramp-l"); zet(s, "film"); } },
    ],
  },
  {
    id: "vangen", icon: "slot", punt: VAK, naam: ["Drie keer vangen", "Three captures"],
    tekst: ["De smalle baan rechts van het midden: de eerste keer zet je het groene lampje aan, de tweede keer vang je een schotel. Na drie keer vangen krijg je drie ballen.", "The narrow lane right of center: the first shot turns on the green light, the second captures a saucer. After three captures you get three balls."],
    stappen: [
      { zeg: ["Het groene lampje brandt en je hebt er al twee.", "The green light is on and you already have two."], punt: VAK, doe: (s) => { s.vang.n = 2; s.slot.aan(); } },
      { zeg: ["De baan in...", "Into the lane..."], schot: "baan-c", doe: (s) => { s.vang.n = 2; s.slot.aan(); } },
      { zeg: ["Tien schotels op elk schot, daarna het grote schip in het midden.", "Ten saucers on every shot, then the big ship in the center."], speel: true, duur: 7, doe: (s) => { if (!s.salvo.loopt) s.salvo.start(); } },
    ],
  },
  {
    id: "marsmannetjes", icon: "spelers", punt: { x: 470, y: 616, r: 66 }, naam: ["Zeven marsmannetjes", "Seven martians"],
    tekst: ["Links en rechts staan drie doelen, en eentje naast het midden. Heb je alle zeven, schiet dan in het gat rechts. Raak er nog twee en ga over de klep: twee ballen, elk schot 1 miljoen.", "There are three targets on each side and one next to the center. Got all seven? Shoot the scoop on the right. Hit two more, then go over the ramp: two balls, 1 million per shot."],
    stappen: [
      { zeg: ["Zes van de zeven branden. Nog eentje, rechts.", "Six of seven are lit. One to go, on the right."], schot: "ma-7", doe: (s) => { s.strijd.aan = false; s.zeven.zet([0, 1, 2, 3, 4, 5]); } },
      { zeg: ["Nu het gat rechtsboven.", "Now the scoop, upper right."], schot: "scoop", doe: (s) => { s.strijd.aan = false; s.extra.uit(); s.aanval.aan(); } },
      { zeg: ["Twee geraakt, dus de klep staat omhoog.", "Two are down, so the ramp is up."], schot: "klap", doe: (s) => { s.aanval.uit(); Object.assign(s.strijd, { aan: true, n: 2 }); } },
      { zeg: ["Twee ballen in het spel. Op de hellingen loopt de grote.", "Two balls in play. The big one is on the ramps."], speel: true, duur: 6, doe: (s) => { if (!s.marsje.loopt) s.marsje.start(); } },
    ],
  },
  {
    id: "geluk", icon: "munt", punt: "scoop", naam: ["Stroke of Luck", "Stroke of Luck"],
    tekst: ["Laat je bal door alle vier de banen onderin rollen. De lampjes schuif je met je flippers. Dan ligt er een verrassing in het gat: punten, raketten, een schotellampje of extra ballen.", "Roll your ball through all four lanes at the bottom. Your flippers move the lights. Then there's a surprise in the scoop: points, missiles, a saucer light or extra balls."],
    stappen: [
      { zeg: ["Drie lampjes branden. De helling brengt je bal naar de vierde.", "Three lights are on. The ramp takes your ball to the fourth."], schot: "ramp-l", doe: (s) => { s.geluk.uit(); s.vier.zet([0, 2, 3]); } },
      { zeg: ["Het gele lampje brandt. In het gat!", "The yellow light is on. Into the scoop!"], schot: "scoop", doe: (s) => { s.extra.uit(); s.aanval.uit(); s.geluk.aan(); } },
    ],
  },
  {
    id: "golf", icon: "golf", punt: MIDDEN, naam: ["Bonus Wave", "Bonus Wave"],
    tekst: ["Drie opdrachten van een groep klaar? Dan krijg je vier ballen. Elk schot levert buit op. De pijl die het snelst knippert telt dubbel, en springt dan naar een andere plek.", "Finished the three modes of a group? You get four balls. Every shot collects an item. The arrow that flashes fastest counts double, then jumps to another spot."],
    stappen: [
      { zeg: ["De derde opdracht van deze groep is bijna klaar.", "The third mode of this group is almost done."], schot: "klap", doe: (s) => { s.gedaan.clear(); s.gedaan.add("parijs"); s.gedaan.add("straal"); s.kiezen.groep = "wapens"; zet(s, "tv", 1); s.op.omhoog = true; } },
      { zeg: ["Vier ballen! Buit blijft het hele spel tellen: bij 5, 10 en 20 een jackpot, bij 40 het moederschip.", "Four balls! Items count all game: a jackpot at 5, 10 and 20, and the mothership at 40."], speel: true, duur: 8, doe: (s) => { if (!s.golf.loopt) { s.op.id = ""; s.golf.start(); } } },
    ],
  },
  {
    id: "finale", icon: "finish", punt: RIM, naam: ["Attack Mars", "Attack Mars"],
    tekst: ["Maak een opdracht helemaal af en er gaat een lampje op de schotel branden. Met alle negen, drie Bonus Waves en het moederschip mag je Mars aanvallen. Het laatste schot is 100 miljoen.", "Finish a mode completely and a light on the saucer turns on. With all nine, three Bonus Waves and the mothership, you can attack Mars. The last shot is worth 100 million."],
    stappen: [
      { zeg: ["Alle negen lampjes branden en de klep staat omhoog.", "All nine lights are on and the ramp is up."], punt: RIM, doe: (s) => { s.lichten.n = 9; s.golven.n = 3; s.moeders.n = 1; } },
      { zeg: ["Recht door het midden.", "Straight up the middle."], schot: "klap", doe: (s) => { s.lichten.n = 9; s.golven.n = 3; s.moeders.n = 1; } },
      { zeg: ["Drie schepen in het midden, dan vier schoten rondom, en dan het grote brein.", "Three ships in the center, then four shots around, and then the big brain."], speel: true, duur: 7, doe: (s) => { if (!s.finale.loopt) s.finale.start(); } },
    ],
  },
];
