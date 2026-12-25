import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const SCHERM = { x: 298, y: 612, r: 74 }, RAMEN = { x: 236, y: 451, r: 52 };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: "links", naam: ["Afschieten", "The plunge"],
    tekst: ["Schiet hard af. De bal rolt over de boog en valt links achter de kleine flipper langs. Dat levert meer dan 5 miljoen punten op.", "Plunge hard. The ball rolls around the top and drops behind the small flipper on the left. That's worth more than 5 million points."],
    stappen: [
      { zeg: ["De bal komt met vaart over de boog naar links...", "The ball races around the top to the left..."], punt: { x: 50, y: 330, z: 8, r: 70 }, bal: [330, 48, -520, 0], doe: (_, k) => { k.begin = true; }, duur: 0.9 },
      { zeg: ["...en valt achter de kleine flipper langs. Raak!", "...and drops behind the small flipper. Got it!"], punt: "links", duur: 3.4 },
    ],
  },
  {
    id: "monster", icon: "vuur", punt: "schep", naam: ["Monstergevecht", "Monster battle"],
    tekst: ["Schiet de linker en de rechter helling op, en dan in het gat rechts. Kies met je flippers een monster. Je hebt 60 tellen, en wat je raakt blijft staan.", "Shoot the left and right ramps, then the hole on the right. Pick a monster with your flippers. You get 60 seconds, and your hits are kept."],
    stappen: [
      { zeg: ["Links is al gehaald. Nu nog de rechter helling.", "The left ramp is done. Now the right one."], punt: "strijd-2", doe: (s) => s.kant.zet([0]) },
      { zeg: ["Omhoog!", "Up you go!"], schot: "trap-r" },
      { zeg: ["Schiet in het gat en kies je monster.", "Shoot the hole and pick your monster."], schot: "schep", doe: (s) => s.klaarS.aan() },
      { zeg: ["Dit is Gigan: raak acht keer een helling. Om en om telt dubbel.", "This is Gigan: hit a ramp eight times. Alternating counts double."], punt: "trap-l", doe: (s) => { s.klappen[0] = 3; s.begin(0); } },
    ],
  },
  {
    id: "gebouw", icon: "bal", punt: "gebouw", naam: ["Het gebouw", "The building"],
    tekst: ["Raak het gebouw en de hellingen tot alle vensters rood zijn. Schiet dan in het gebouw: drie ballen! Na zes jackpots brandt daar de superjackpot.", "Hit the building and the ramps until all windows are red. Then shoot the building: three balls! After six jackpots it's lit for a super jackpot."],
    stappen: [
      { zeg: ["De onderste verdieping is nog heel. Die sloop je met een schot op het gebouw.", "The bottom floor is still standing. A shot at the building takes it down."], punt: RAMEN, doe: (s) => s.sloop.zet([0, 1, 2]) },
      { zeg: ["Raak!", "Hit it!"], schot: "gebouw" },
      { zeg: ["Alles is rood. Nog een keer...", "All red. Once more..."], schot: "gebouw", doe: (s) => { s.sloop.zet(4); s.klaarG.aan(); } },
      { zeg: ["...en je speelt met drie ballen.", "...and you're playing with three balls."], speel: true, duur: 7 },
    ],
  },
  {
    id: "robot", icon: "schud", punt: "mecha", naam: ["De robot", "The robot"],
    tekst: ["Laat de rechter spinner twintig keer draaien. Schiet er weer door en Mechagodzilla zet zijn schild op. Raak de drie delen, en dan nog eens de spinner: drie ballen.", "Spin the right spinner twenty times. Shoot it again and Mechagodzilla raises his shield. Hit all three parts, then the spinner once more: three balls."],
    stappen: [
      { zeg: ["De robot staat aan. Schiet door de spinner.", "The robot is on. Shoot through the spinner."], schot: "mecha", doe: (s) => { s.fase.n = 1; } },
      { zeg: ["Zijn schild: twee doelen en de spinner.", "His shield: two targets and the spinner."], punt: "schild-1", doe: (s) => { s.fase.n = 2; s.schild.zet([1, 2]); } },
      { zeg: ["Het laatste stuk...", "The last part..."], schot: "schild-1" },
      { zeg: ["Weg is het schild. De spinner start nu het spel met drie ballen.", "The shield is gone. The spinner now starts three-ball play."], schot: "mecha", doe: (s) => { s.fase.n = 3; } },
    ],
  },
  {
    id: "tanks", icon: "doel", punt: "tank-klaar", naam: ["Tanks", "Tanks"],
    tekst: ["Twee schoten hebben een groen lampje. Raak zo tien tanks en schiet in het gat: twee ballen. Stop dan vier tanks, en raak het doel links voor de superjackpot.", "Two shots have a green light. Hit ten tanks that way and shoot the hole: two balls. Then stop four tanks and hit the target on the left for the super jackpot."],
    stappen: [
      { zeg: ["Negen tanks geraakt. Er staat er een bij de linker helling.", "Nine tanks down. There's one at the left ramp."], punt: "t-trap-l", doe: (s) => { s.tanks.n = 9; s.zetTanks(["trap-l", "brug"]); } },
      { zeg: ["Dat is tien!", "That makes ten!"], schot: "trap-l" },
      { zeg: ["Nu het gat.", "Now the hole."], schot: "schep", doe: (s) => { s.tanks.n = 10; s.klaarT.aan(); } },
      { zeg: ["Vier tanks gestopt: het doel links geeft de superjackpot.", "Four tanks stopped: the left target scores the super jackpot."], schot: "maser", doe: (s) => { s.superT.aan(); } },
    ],
  },
  {
    id: "brug", icon: "omlaag", punt: "brug", naam: ["De brug", "The bridge"],
    tekst: ["Branden de oranje lampjes, raak de brug dan vier keer en hij stort in. Schiet de helling op die knippert en je speelt met twee ballen.", "When the orange lights are on, hit the bridge four times and it collapses. Shoot the flashing ramp and you play with two balls."],
    stappen: [
      { zeg: ["Drie keer geraakt. De brug wankelt.", "Three hits. The bridge is shaking."], punt: "brug", doe: (s) => { s.brugAan.aan(); s.barst.n = 3; } },
      { zeg: ["Nog één keer...", "One more..."], schot: "brug" },
      { zeg: ["Ingestort! De linker helling knippert.", "Down it goes! The left ramp is flashing."], schot: "trap-l", doe: (s) => { s.brugUit[1].uit(); s.brugUit[0].aan(); } },
      { zeg: ["Twee ballen. Na vier jackpots telt de brug dubbel.", "Two balls. After four jackpots the bridge counts double."], speel: true, duur: 6 },
    ],
  },
  {
    id: "straal", icon: "lamp", punt: "draai", naam: ["De hittestraal", "The heat ray"],
    tekst: ["De middelste spinner laadt de straal op. Is hij vol, hou dan de knop op de kast ingedrukt: alle brandende schoten zijn raak. Online gaat dat vanzelf.", "The center spinner charges the ray. When it's full, hold the button on the cabinet: every lit shot counts as a hit. Online it fires by itself."],
    stappen: [
      { zeg: ["1 en 2 branden al. Bijna vol.", "1 and 2 are lit. Almost full."], punt: "straal-3", doe: (s) => { s.lading.n = 30; } },
      { zeg: ["Door de spinner!", "Through the spinner!"], schot: "draai", doe: (s) => { s.lading.n = 30; s.begin(0); } },
      { zeg: ["De straal raakt allebei de hellingen tegelijk.", "The ray hits both ramps at once."], punt: { x: 266, y: 390, r: 200 }, duur: 4.5 },
    ],
  },
  {
    id: "schotel", icon: "plus", punt: "b1", naam: ["Vliegende schotel", "Flying saucer"],
    tekst: ["Raak de ronde bumper vijf keer. Knippert hij blauw, raak hem dan snel nog eens en de schotel stort neer. De derde geeft een extra bal.", "Hit the round bumper five times. When it flashes blue, quickly hit it again and the saucer crashes. The third one gives an extra ball."],
    stappen: [
      { zeg: ["Twee schotels zijn al neer. De bumper knippert blauw.", "Two saucers are down. The bumper is flashing blue."], punt: "aanval", doe: (s) => { s.neer.n = 2; s.schotel.aan(30); } },
      { zeg: ["Raak hem!", "Hit it!"], schot: "b1", doe: (s) => { s.neer.n = 2; s.schotel.aan(30); } },
      { zeg: ["Drie schotels: je krijgt een extra bal.", "Three saucers: you get an extra ball."], punt: "opnieuw" },
    ],
  },
  {
    id: "lus", icon: "kroon", punt: "lus", naam: ["Destruction Jackpot", "Destruction Jackpot"],
    tekst: ["Een monster verslagen, of klaar met de tanks of de brug? Schiet in het gebouw. De bal valt bij de kleine flipper. Schiet hem daarmee de lange lus in.", "Beaten a monster, or finished the tanks or the bridge? Shoot the building. The ball drops to the small flipper. Use it to shoot the long loop."],
    stappen: [
      { zeg: ["De tanks zijn verslagen. Het gebouw knippert.", "The tanks are beaten. The building is flashing."], punt: SCHERM, doe: (s) => { s.stad.zet([1]); s.verwoest.aan(); } },
      { zeg: ["Schiet erin...", "Shoot it..."], schot: "gebouw" },
      { zeg: ["...en met de kleine flipper de lus in: meer dan 5 miljoen.", "...then into the loop with the small flipper: over 5 million."], schot: "lus", doe: (s) => { s.inslag.aan(20); } },
    ],
  },
];
