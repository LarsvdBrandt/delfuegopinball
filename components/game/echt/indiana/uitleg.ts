import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const ENT = ["ent-e", "ent-n", "ent-t"], HART = { x: 279, y: 650, r: 132 }, BORD = { x: 116, y: 258, z: 62, r: 178 }, BAANTJES = { x: 293, y: 122, z: 6, r: 112 };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "indy", icon: "speel", punt: BAANTJES, naam: ["INDY", "INDY"],
    tekst: ["Bovenin zijn vier baantjes: I, N, D en Y. Haal ze alle vier en je bonus gaat omhoog, van 2x tot 8x. De lichtjes schuiven mee als je een flipper indrukt.", "There are four lanes at the top: I, N, D and Y. Get all four and your bonus goes up, from 2x to 8x. The lights move along when you press a flipper."],
    stappen: [
      { zeg: ["Alleen de D is nog uit.", "Only the D is still off."], punt: BAANTJES, bal: [315, 70, 0, 0], doe: (s) => s.indy.zet([0, 1, 3]), duur: 0.1 },
      { zeg: ["De bal valt erdoor. INDY is compleet: je bonus telt nu dubbel.", "The ball drops through. INDY is complete: your bonus now counts double."], punt: BAANTJES, bal: [315, 68, 0, 20], doe: (s, k) => { s.indy.zet([0, 1, 3]); k.g.fieldsOn = { rustig: true }; } },
    ],
  },
  {
    id: "opdrachten", icon: "klok", punt: "start", naam: ["Twaalf opdrachten", "Twelve modes"],
    tekst: ["Schiet in het gat links, dan start de opdracht die knippert. Meestal heb je 30 tellen. Op de kast in de zaal tellen deze punten pas mee na je bal, dus niet te hard duwen.", "Shoot the hole on the left to start the flashing mode. Most last 30 seconds. On the real machine these points are added after your ball, so don't tilt."],
    stappen: [
      { zeg: ["Op de kaartjes in het midden knippert de opdracht die aan de beurt is.", "On the cards in the middle, the next mode flashes."], punt: HART, doe: (s) => { s.gespeeld.zet([0, 1]); s.nu.n = 4; } },
      { zeg: ["Schiet in het gat links...", "Shoot the hole on the left..."], schot: "start", doe: (s) => { s.binnen.uit(); s.nu.n = 4; } },
      { zeg: ["...en deze opdracht begint: elke helling en elke lus is 8 miljoen.", "...and this mode starts: every ramp and every loop is worth 8 million."], schot: "rl", doe: (s) => s.apen.start() },
    ],
  },
  {
    id: "pad", icon: "route", punt: "rr", naam: ["ADVENTURE", "ADVENTURE"],
    tekst: ["Raak de negen letters van ADVENTURE. Daarna brengt de rechter helling je naar het pad linksboven. Kantel het met je flippers en rol over de lichtjes: vanaf 5 miljoen per stuk.", "Hit the nine letters of ADVENTURE. Then the right ramp takes you to the path at the top left. Tilt it with your flippers and roll over the lights: 5 million or more each."],
    stappen: [
      { zeg: ["A-D-V links, E-N-T in het midden, U-R-E rechts. Alleen de U mist nog.", "A-D-V on the left, E-N-T in the middle, U-R-E on the right. Only the U is missing."], schot: "ure-u", doe: (s) => s.letters.zet([0, 1, 2, 3, 4, 5, 7, 8]) },
      { zeg: ["Nu knippert de rechter helling. Omhoog!", "Now the right ramp is flashing. Up you go!"], schot: "rr", doe: (s) => { s.letters.leeg(); s.padAan.aan(); } },
      { zeg: ["Druk links of rechts om het bord te kantelen. Rol over de lichtjes.", "Press left or right to tilt the board. Roll over the lights."], punt: BORD, duur: 5.5, doe: (s, k) => { k.na(0.8, () => s.kantel(1)); k.na(1.9, () => s.kantel(0)); } },
    ],
  },
  {
    id: "slot", icon: "slot", punt: "slot", naam: ["Drie ballen", "Three balls"],
    tekst: ["Raak E, N en T in het midden. Ze zakken weg en erachter ligt een gat. Leg daar drie ballen in, dan speel je met drie ballen tegelijk. Elke bal komt terug uit de tempel rechts.", "Hit E, N and T in the middle. They drop and there is a hole behind them. Lock three balls in it to play with all three at once. Each ball returns from the temple on the right."],
    stappen: [
      { zeg: ["E en T liggen al. Nu de N.", "E and T are down. Now the N."], schot: "ent-n", doe: (s) => s.om("ent-e", "ent-t") },
      { zeg: ["Het gat is open. Er liggen al twee ballen in, dit is de derde.", "The hole is open. Two balls are already in there, this is the third."], schot: "slot", doe: (s, k) => { s.om(...ENT); s.lok.n = 2; k.g.locked.slot = 2; } },
      { zeg: ["Drie ballen!", "Three balls!"], speel: true, duur: 7 },
    ],
  },
  {
    id: "jackpot", icon: "kroon", punt: "rl", naam: ["Jackpots", "Jackpots"],
    tekst: ["Met drie ballen: links omhoog zet de jackpot aan, rechts omhoog haalt hem op. Dat is 20, 25 en 30 miljoen. Leg je een bal terug in het gat, dan telt de jackpot 15 tellen dubbel.", "With three balls: the left ramp lights the jackpot, the right ramp collects it. That is 20, 25 and 30 million. Put a ball back in the hole and jackpots count double for 15 seconds."],
    stappen: [
      { zeg: ["Eerst de linker helling: de jackpot gaat aan.", "First the left ramp: this lights the jackpot."], schot: "rl", doe: (s, k) => { s.multi.start(); k.g.single(); } },
      { zeg: ["Dan de rechter helling: 20 miljoen!", "Then the right ramp: 20 million!"], schot: "rr", doe: (s) => s.multi.licht() },
      { zeg: ["Na drie jackpots knippert de vaste bal: 80 miljoen.", "After three jackpots the captive ball flashes: 80 million."], schot: "bal", doe: (s) => { s.multi.superAan = true; s.multi.brandt = false; s.multi.n = 3; s.om("hek"); } },
    ],
  },
  {
    id: "vast", icon: "bal", punt: "hek", naam: ["De vaste bal", "Captive ball"],
    tekst: ["Boven aan de blauwe baan zit een bal die niet weg kan. Raak het doel ervoor drie keer. Raak daarna binnen 20 tellen de bal zelf, dan speel je met twee ballen.", "At the top of the blue lane sits a ball that can't leave. Hit the target in front of it three times. Then hit the ball itself within 20 seconds to play with two balls."],
    stappen: [
      { zeg: ["Al twee keer geraakt. Nog één keer het doel.", "Hit twice already. The target one more time."], schot: "hek", doe: (s) => { s.tik.n = 2; } },
      { zeg: ["Het doel ligt plat. Snel, raak de bal!", "The target is down. Quick, hit the ball!"], schot: "bal", doe: (s) => { s.om("hek"); s.los.aan(20); } },
      { zeg: ["Twee ballen. De vaste bal is nu 10 miljoen waard, en elke keer 5 meer.", "Two balls. The captive ball is now worth 10 million, and 5 more each time."], speel: true, duur: 6 },
    ],
  },
  {
    id: "vliegtuigen", icon: "stopwatch", punt: { x: 279, y: 703, r: 136 }, naam: ["Vliegtuigen", "Biplanes"],
    tekst: ["Rolt je bal door een binnenbaan, schiet dan binnen 8 tellen op de helling aan de overkant. Zes keer? Dan loopt er 40 miljoen terug: schiet snel achter E-N-T.", "When your ball rolls through an inlane, shoot the opposite ramp within 8 seconds. Six times? Then 40 million counts down: quickly shoot behind E-N-T."],
    stappen: [
      { zeg: ["De bal komt door de binnenbaan links. Nu telt de rechter helling.", "The ball comes through the left inlane. Now the right ramp counts."], punt: "in-l", bal: [83, 772, 0, 20], doe: (s) => { s.vlieg.zet(5); s.binnen.uit(); s.jacht[1].aan(20); }, duur: 2.4 },
      { zeg: ["Raak: het zesde vliegtuig.", "Got it: the sixth plane."], schot: "rr", doe: (s) => { s.vlieg.zet(5); s.jacht[1].aan(20); } },
      { zeg: ["Schiet snel in het gat achter E-N-T, voor de punten op zijn.", "Quickly shoot the hole behind E-N-T before the points run out."], schot: "slot", doe: (s) => { s.om(...ENT); s.gevecht.aan(20); } },
    ],
  },
  {
    id: "lot", icon: "schud", punt: "hand", naam: ["Hand of Fate", "Hand of Fate"],
    tekst: ["Brandt het lampje in een binnenbaan? Dan is het gat links 10 tellen lang een verrassing: punten, een snelle multiball, een extra bal en meer. INDY zet de lampjes weer aan.", "Is an inlane lit? Then the hole on the left is a mystery award for 10 seconds: points, a quick multiball, an extra ball and more. INDY lights the inlanes again."],
    stappen: [
      { zeg: ["De bal rolt over het lampje...", "The ball rolls over the light..."], punt: "in-r", bal: [485, 772, 0, 20], doe: (s) => s.binnen.aan(), duur: 2.4 },
      { zeg: ["...en in het gat links ligt een verrassing.", "...and a surprise waits in the hole on the left."], schot: "start", doe: (s) => s.hand.aan(20) },
    ],
  },
  {
    id: "eeuwig", icon: "beker", punt: "eeuwig", naam: ["Eternal Life", "Eternal Life"],
    tekst: ["Het eindspel. Speel alle twaalf opdrachten en schiet nog eens in het gat links. Je krijgt zes ballen. Raak alle dertig plekken op de tafel en je krijgt een miljard punten.", "The final. Play all twelve modes, then shoot the hole on the left once more. You get six balls. Hit all thirty spots on the table for one billion points."],
    stappen: [
      { zeg: ["Alle twaalf opdrachten zijn gespeeld.", "All twelve modes have been played."], punt: HART, doe: (s) => { s.gespeeld.zet(12); s.binnen.uit(); } },
      { zeg: ["Schiet in het gat links...", "Shoot the hole on the left..."], schot: "start", doe: (s) => { s.gespeeld.zet(12); s.binnen.uit(); } },
      { zeg: ["...en ga met zes ballen voor het miljard.", "...and go for the billion with six balls."], speel: true, duur: 9 },
    ],
  },
];
