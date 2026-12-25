import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const BEKER = { x: 286, y: 851, z: 6, r: 96 }, MAND = { x: 269, y: 190, z: 70, r: 66 }, VLOER = { x: 262, y: 262, z: 6, r: 150 }, BUMPERS = { x: 425, y: 375, z: 14, r: 92 };
/** Alles uit, zodat een voorbeeld laat zien waar het om gaat. */
const rustig = (s: Staat) => { s.verfL.uit(); s.verfR.uit(); s.tip.uit(); s.slam.uit(); s.alley.uit(); s.snel.uit(); s.driePt.uit(); };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "ring", icon: "bal", punt: "midden", naam: ["Raak de ring", "Hit the basket"],
    tekst: ["Je telt punten zoals bij basketbal: 1, 2 of 3 per keer. De middelste helling gooit de bal in de ring. Brandt er niets, dan is dat een vrije worp van 1 punt.", "You score like in basketball: 1, 2 or 3 at a time. The center ramp throws the ball into the basket. With nothing lit, that is a free throw for 1 point."],
    stappen: [
      { zeg: ["Dit is de ring. Hier maak je de meeste punten.", "This is the basket. Most points are made here."], punt: MAND, doe: rustig },
      { zeg: ["Schiet de middelste helling op.", "Shoot the center ramp."], schot: "midden", doe: rustig },
      { zeg: ["Raak! Twaalf vrije worpen geven een extra bal bij Bob.", "It's in! Twelve free throws light an extra ball at Bob's."], punt: "bob" },
    ],
  },
  {
    id: "combo", icon: "route", punt: { x: 286, y: 752, z: 6, r: 78 }, naam: ["Twee schoten achter elkaar", "Two shots in a row"],
    tekst: ["Vier combinaties geven elk 2 punten. Baan links, baan rechts of een helling, en dan snel naar de ring. Of eerst helling rechts en dan helling links: een dunk.", "Four combinations score 2 points each. Left orbit, right orbit or a ramp, then quickly the basket. Or the right ramp followed by the left ramp: a slam dunk."],
    stappen: [
      { zeg: ["Begin met de rechter helling.", "Start with the right ramp."], schot: "rechts", doe: rustig },
      { zeg: ["Nu is de linker helling een dunk.", "Now the left ramp is a slam dunk."], schot: "links", doe: (s) => { rustig(s); s.slam.aan(20); } },
      { zeg: ["Twee punten. Alle vier gedaan? Dan brandt een extra bal.", "Two points. Made all four? Then an extra ball is lit."], punt: { x: 286, y: 752, z: 6, r: 78 }, doe: (s) => s.combos.zet([1]) },
    ],
  },
  {
    id: "shoot", icon: "samen", punt: { x: 296, y: 558, z: 6, r: 176 }, naam: ["S-H-O-O-T", "S-H-O-O-T"],
    tekst: ["Elk groot schot heeft een letter. Heb je ze alle vijf, dan komt er een tweede bal bij. Dan geeft elke letter die knippert 2 punten.", "Every major shot has a letter. Collect all five and a second ball joins in. From then on each flashing letter scores 2 points."],
    stappen: [
      { zeg: ["Alleen de H knippert nog.", "Only the H is still flashing."], punt: "shoot-2", doe: (s) => { rustig(s); s.letters.zet([0, 2, 3, 4]); } },
      { zeg: ["Die zit voor de linker helling.", "It sits in front of the left ramp."], schot: "links", doe: (s) => { rustig(s); s.letters.zet([0, 2, 3, 4]); } },
      { zeg: ["Twee ballen! Elke letter is weer raak.", "Two balls! Every letter counts again."], speel: true, duur: 8, doe: (s) => { if (!s.rondom.loopt) s.rondom.start(); } },
    ],
  },
  {
    id: "verf", icon: "spelers", punt: VLOER, naam: ["Onder de ring", "In the paint"],
    tekst: ["Brandt een zijbaan, dan komt de bal onder de ring. Geef over met de flippers, weg van de verdediger, en schiet met de knop voorop: 2 punten. Gescoord vanaf alle vier? Drie ballen!", "Shoot a lit orbit to get under the basket. Pass with the flippers, away from the defender, and shoot with the front button: 2 points. Scored from all four? Three balls!"],
    stappen: [
      { zeg: ["Vier plekken onder de ring. Rood is de verdediger.", "Four spots under the basket. Red is the defender."], punt: VLOER, doe: (s) => { rustig(s); s.verfL.aan(); s.plekken.zet([1, 2]); } },
      { zeg: ["De linker baan brandt.", "The left orbit is lit."], schot: "lus-l", doe: (s) => { rustig(s); s.verfL.aan(); s.plekken.zet([1, 2]); } },
      { zeg: ["Geef over tot je vrij staat. Hier schiet hij dan vanzelf.", "Pass until you are free. Here it then shoots by itself."], punt: VLOER, speel: true, duur: 7 },
    ],
  },
  {
    id: "bumpers", icon: "stopwatch", punt: BUMPERS, naam: ["De bumpers", "The bumpers"],
    tekst: ["Genoeg tikken op de bumpers starten steeds een nieuwe opdracht. Je krijgt 24 tellen en 3 punten per raak schot. De vierde opdracht is met twee ballen.", "Enough bumper hits start the next challenge. You get 24 seconds and 3 points per good shot. The fourth challenge has two balls."],
    stappen: [
      { zeg: ["Vier opdrachten, op volgorde.", "Four challenges, in order."], punt: { x: 394, y: 731, z: 6, r: 74 }, doe: (s) => { rustig(s); s.hoopsVak.zet([0]); s.beurt.n = 1; } },
      { zeg: ["Nu telt alleen de linker helling: 3 punten per keer.", "Now only the left ramp counts: 3 points each time."], schot: "links", doe: (s) => { rustig(s); s.hoopsVak.zet([0, 1]); if (!s.hook.loopt) s.hook.start(); } },
      { zeg: ["Ga door tot de klok op nul staat.", "Keep going until the clock hits zero."], speel: true, duur: 6 },
    ],
  },
  {
    id: "bob", icon: "munt", punt: "bob", naam: ["De kraam van Bob", "Crazy Bob's"],
    tekst: ["Schiet links in de kraam voor een van de vier spelletjes. Bij de hotdog is elk groot schot 3 punten, en de klok begint telkens opnieuw. Goed antwoord op de vraag: 10 punten.", "Shoot the stand on the left for one of four games. With the hot dog every major shot is worth 3 points and resets the clock. A right answer in the quiz: 10 points."],
    stappen: [
      { zeg: ["Pizza, hotdog, vraag en frisdrank.", "Pizza, hot dog, quiz and soda."], punt: { x: 169, y: 748, z: 6, r: 74 }, doe: (s) => { rustig(s); s.eten.zet([0]); } },
      { zeg: ["Schiet in de kraam. De hotdog is aan de beurt.", "Shoot the stand. The hot dog is next."], schot: "bob", doe: (s) => { rustig(s); s.eten.zet([0]); } },
      { zeg: ["Alles knippert: 3 punten per schot.", "Everything flashes: 3 points a shot."], speel: true, duur: 8 },
    ],
  },
  {
    id: "drie", icon: "vuur", punt: "drie-2", naam: ["Driepunter", "Three pointer"],
    tekst: ["Raak de drie paarse doelen 3, P en T. Je volgende schot op de linker of middelste helling is 3 punten waard. Pas op: van die doelen springt de bal hard terug.", "Hit the three purple targets 3, P and T. Your next shot up the left or center ramp is worth 3 points. Careful: the ball bounces back hard from those targets."],
    stappen: [
      { zeg: ["Alleen de P mist nog.", "Only the P is missing."], schot: "drie-2", doe: (s) => { rustig(s); s.doelen.zet([0, 2]); } },
      { zeg: ["Nu brandt de 3 voor de ring.", "Now the 3 is lit for the basket."], schot: "midden", doe: (s) => { rustig(s); s.driePt.aan(); } },
      { zeg: ["Drie punten in één keer.", "Three points in one go."], punt: MAND },
    ],
  },
  {
    id: "redding", icon: "opnieuw", punt: "pass-1", naam: ["Bal terug", "Ball back"],
    tekst: ["Raak allebei de gele doelen rechts. Dan krijg je de bal één keer terug uit de linker buitenbaan. Op je laatste bal geeft de rechter nog een kans: scoor binnen 10 tellen.", "Hit both yellow targets on the right. Then the left outlane gives your ball back once. On your last ball the right one gives a last chance: score within 10 seconds."],
    stappen: [
      { zeg: ["Raak het tweede gele doel.", "Hit the second yellow target."], schot: "pass-1" },
      { zeg: ["De linker buitenbaan brandt.", "The left outlane is lit."], punt: "uit-l", doe: (s) => s.inworp.aan() },
      { zeg: ["Valt hij daar? Dan krijg je hem terug.", "Lost it there? You get it back."], punt: "uit-l", bal: [40, 780, 0, 120], duur: 5, doe: (s) => s.inworp.aan() },
    ],
  },
  {
    id: "beker", icon: "beker", punt: BEKER, naam: ["De beker", "The trophy"],
    tekst: ["Zes lampen rond de beker: combinaties, bumpers, 20 punten, een 1, 2 en 3, twee keer meer ballen en Bob. Alles klaar? Versla de computer voor een ring. Een ring telt zwaarder dan punten.", "Six lights around the trophy: combos, bumpers, 20 points, a 1, 2 and 3, both multiballs and Bob's. All done? Beat the computer for a ring. A ring beats any number of points."],
    stappen: [
      { zeg: ["Zes opdrachten rond de beker.", "Six tasks around the trophy."], punt: BEKER, doe: (s) => { rustig(s); s.taken.zet([0, 1, 2, 3, 4]); } },
      { zeg: ["Alles brandt: 24 tellen tegen de computer. Elke bal in de ring is 2 punten.", "All lit: 24 seconds against the computer. Every basket is 2 points."], speel: true, duur: 10, doe: (s) => { s.taken.zet([0, 1, 2, 3, 4, 5]); if (!s.finale.loopt) s.finale.start(); } },
      { zeg: ["Win je, dan krijg je een kampioensring.", "Win and you get a championship ring."], punt: { x: 469, y: 720, z: 6, r: 44 }, doe: (s) => s.ringen.zet([0]) },
    ],
  },
];
