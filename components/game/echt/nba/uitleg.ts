import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const RING = { x: 128, y: 102, z: 58, r: 62 }, SCHIJF = { x: 283, y: 577, z: 4, r: 108 }, VAK = { x: 285, y: 852, z: 4, r: 108 }, BUMPERS = { x: 278, y: 192, z: 14, r: 106 }, MANDEN = { x: 316, y: 478, z: 4, r: 142 };
/** Alles uit, zodat een voorbeeld laat zien waar het om gaat. */
const rustig = (s: Staat) => { s.stop(); s.drie.leeg(); s.drieK.uit(); s.rebound.uit(); s.kies.uit(); s.klaarM.uit(); s.lussen.n = 0; };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "ring", icon: "bal", punt: RING, naam: ["Raak de ring", "Hit the basket"],
    tekst: ["Er zijn drie manieren om te scoren: de stalen helling, de doorzichtige helling en de vrije worp uit het All-Star-gat. De eerste is 600.000 punten, elke volgende 100.000 meer.", "There are three ways to score: the steel ramp, the clear ramp and the free throw from the All Star hole. The first pays 600,000, each next one 100,000 more."],
    stappen: [
      { zeg: ["Hier hangt de ring. Een magneet in het bord vangt de bal.", "This is the basket. A magnet in the board catches the ball."], punt: RING, doe: rustig },
      { zeg: ["Over de stalen helling gaat hij er recht in.", "The steel ramp sends it straight in."], schot: "links", doe: rustig },
      { zeg: ["Uit dit gat gooit de kast hem zelf naar de ring.", "From this hole the machine throws it at the basket."], schot: "allstar", doe: rustig },
    ],
  },
  {
    id: "drie", icon: "route", punt: MANDEN, naam: ["Triple Double", "Triple Double"],
    tekst: ["Scoor op alle drie de manieren, vlak na elkaar. De volgorde maakt niet uit, maar de klok loopt. Zo verdien je een kampioensring.", "Score in all three ways, one soon after the other. The order does not matter, but the clock is running. That earns you a championship ring."],
    stappen: [
      { zeg: ["Drie oranje ballen, een voor elke manier.", "Three orange balls, one for each way."], punt: MANDEN, doe: (s) => { rustig(s); s.drie.zet([0, 2]); s.drieK.aan(25); } },
      { zeg: ["Alleen de rechter helling mist nog.", "Only the right ramp is missing."], schot: "rechts", doe: (s) => { rustig(s); s.drie.zet([0, 2]); s.drieK.aan(25); } },
      { zeg: ["Triple Double! De ring brandt.", "Triple Double! The ring is lit."], punt: "kring-5", doe: (s) => s.kringen.zet([4]) },
    ],
  },
  {
    id: "nba", icon: "samen", punt: "nba", naam: ["N-B-A Multiball", "N-B-A Multiball"],
    tekst: ["Schiet twee keer in de lange gang voor drie ballen. Raak dan alle zeven pijlen. Daarna brandt Super Star tussen de bumpers: een superjackpot van minstens 1,65 miljoen.", "Shoot the long lane twice for three balls. Then hit all seven arrows. After that Super Star is lit between the bumpers: a super jackpot of at least 1.65 million."],
    stappen: [
      { zeg: ["Het groene lampje brandt. Nog een keer raken.", "The green light is on. Hit it once more."], schot: "nba", doe: (s) => { rustig(s); s.klaarM.aan(); } },
      { zeg: ["Drie ballen! Elke pijl is een jackpot.", "Three balls! Every arrow is a jackpot."], speel: true, duur: 8, doe: (s) => { if (!s.nbaM.loopt) s.nbaM.start(); } },
      { zeg: ["Alle zeven gehad? Dan midden door, naar Super Star.", "Got all seven? Then up the middle to Super Star."], schot: "ster", doe: (s) => { s.som.n = 1_650_000; s.superS.aan(); } },
    ],
  },
  {
    id: "allstar", icon: "schema", punt: SCHIJF, naam: ["All-Star-spellen", "All Star games"],
    tekst: ["Raak de gele doelen links en rechts. De eerste keer is één per kant genoeg. Schiet dan in het All-Star-gat voor een van de zes spellen rond de schijf.", "Hit the yellow targets left and right. The first time one per side is enough. Then shoot the All Star hole for one of the six games around the disc."],
    stappen: [
      { zeg: ["Rechts staat S-T-A-R. Eén doel raken is genoeg.", "On the right is S-T-A-R. One target is enough."], schot: "star-3", doe: (s) => { rustig(s); s.all.zet(3); s.star.zet(0); s.compleet.n = 0; s.volg.n = 0; } },
      { zeg: ["Kijk welk spel knippert, en schiet in het gat.", "See which game is flashing, and shoot the hole."], schot: "allstar", doe: (s) => { rustig(s); s.volg.n = 3; s.kies.aan(); } },
      { zeg: ["H-O-R-S-E: raak wat knippert. Elk raak schot is een letter.", "H-O-R-S-E: hit what flashes. Every good shot is a letter."], speel: true, duur: 8, doe: (s) => { if (!s.horse.loopt) s.horse.start(); } },
    ],
  },
  {
    id: "vuur", icon: "vuur", punt: { x: 480, y: 316, z: 30, r: 88 }, naam: ["In vuur en vlam", "On fire"],
    tekst: ["Elke keer de rechter helling is een letter van F-I-R-E. Bij de vierde krijg je vier ballen, en elke bal in de ring is meer waard. Verloren ballen komen terug tot de klok op nul staat.", "Every right ramp shot is a letter of F-I-R-E. The fourth one starts four balls, and every basket is worth more. Lost balls come back until the clock hits zero."],
    stappen: [
      { zeg: ["Alleen de E mist nog.", "Only the E is missing."], schot: "rechts", doe: (s) => { rustig(s); s.fire.zet(3); } },
      { zeg: ["Vier ballen. Gooi zo veel mogelijk in de ring.", "Four balls. Make as many baskets as you can."], speel: true, duur: 9, doe: (s) => { if (!s.vuur.loopt) s.vuur.start(); } },
    ],
  },
  {
    id: "fastbreak", icon: "stopwatch", punt: "lus-r", naam: ["Fast Break", "Fast Break"],
    tekst: ["De twee buitenste banen tellen samen af naar een Fast Break. Raak dan snel weer een van de twee: hoe langer je wacht, hoe minder het waard is.", "The two outer lanes count down together to a Fast Break. Then quickly hit either one again: the longer you wait, the less it pays."],
    stappen: [
      { zeg: ["Nog één keer door een buitenbaan.", "One more outer lane shot."], schot: "lus-l", doe: (s) => { rustig(s); s.lussen.n = 2; } },
      { zeg: ["De waarde zakt. Schiet meteen weer!", "The value is dropping. Shoot again right away!"], schot: "lus-r", doe: (s) => { if (!s.snel.loopt) { s.top.n = 500_000; s.snel.start(); } } },
    ],
  },
  {
    id: "rebound", icon: "schud", punt: "rebound", naam: ["Rebound", "Rebound"],
    tekst: ["Na genoeg tikken op de bumpers brandt Rebound. Links ligt een bal die altijd in zijn eigen gang blijft. Schiet daar hard tegenaan.", "After enough bumper hits Rebound is lit. On the left is a ball that always stays in its own lane. Hit it hard."],
    stappen: [
      { zeg: ["Eerst de bumpers.", "First the bumpers."], punt: BUMPERS, doe: rustig },
      { zeg: ["Rebound brandt. Raak de vaste bal!", "Rebound is lit. Hit the captive ball!"], schot: "rebound", doe: (s) => { rustig(s); s.rebound.aan(); } },
    ],
  },
  {
    id: "dubbel", icon: "plus", punt: { x: 262, y: 320, z: 8, r: 62 }, naam: ["Meer punten", "More points"],
    tekst: ["Gooi de drie valdoelen M-V-P om: 20 tellen lang telt alles dubbel. De letters H-O-O-P in de banen onderin maken je bonus hoger. Met de flippers schuif je ze door.", "Knock down the three M-V-P drop targets: everything counts double for 20 seconds. The H-O-O-P letters in the bottom lanes raise your bonus. The flippers move them along."],
    stappen: [
      { zeg: ["Het laatste valdoel van M-V-P.", "The last M-V-P drop target."], schot: "mvp-1", doe: (s, k) => { rustig(s); s.mvp.zet([1, 2]); k.g.gate("mvp-2", false); k.g.gate("mvp-3", false); k.g.raise("mvp-1"); } },
      { zeg: ["Alles dubbel! Scoor nu snel.", "Everything doubled! Score quickly now."], schot: "links", doe: (s) => { if (!s.dubbel.is) s.dubbel.aan(20); } },
    ],
  },
  {
    id: "ringen", icon: "beker", punt: VAK, naam: ["Zes kampioensringen", "Six championship rings"],
    tekst: ["Bijna alles wat je doet levert een ring op. De zes namen staan onderin. Heb je ze allemaal, dan begint de finale: 60 tellen, vier ballen, en gooien maar.", "Almost everything you do earns a ring. The six names are at the bottom. Get them all and the finals begin: 60 seconds, four balls, keep shooting baskets."],
    stappen: [
      { zeg: ["Vijf ringen branden. Alleen Rebound nog.", "Five rings are lit. Only Rebound to go."], punt: VAK, doe: (s) => { rustig(s); s.kringen.zet([0, 1, 3, 4, 5]); s.rebound.aan(); } },
      { zeg: ["De finale! Alleen de ring telt nu.", "The finals! Only the basket counts now."], speel: true, duur: 10, doe: (s) => { s.kringen.zet(6); if (!s.finale.loopt) s.finale.start(); } },
    ],
  },
];
