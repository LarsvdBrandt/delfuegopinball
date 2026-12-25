import type { Onderdeel } from "../tafel";
import { ACHT, NEGEN, ROYAL, type Staat, STRAAT } from "./tafel";

const TAFEL = { x: 284, y: 872, r: 112 }, SCHACHT = { x: 552, y: 470, r: 122 }, MIDDEN = { x: 306, y: 362, r: 66 };
/** Laat alle kaarten van een rij zakken, behalve `over`. */
const bijna = (s: Staat, rij: readonly string[], over: string) => { s.zetOp(...rij); rij.forEach((id) => { if (id !== over) s.laat(id); }); s.hand.over = [over]; };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: SCHACHT, naam: ["Afschieten", "The plunge"],
    tekst: ["In de afschietbaan zitten gaten boven elkaar. Schiet je harder, dan valt de bal in een hoger gat. Gat 1 opent het slot, gat 2 start een opdracht, gat 3 maakt elke bumper 2 miljoen waard.", "There are holes above each other in the shooter lane. Shoot harder to drop into a higher hole. Hole 1 lights the lock, hole 2 starts a mode, hole 3 makes every bumper worth 2 million."],
    stappen: [
      { zeg: ["Halve kracht: de bal valt in gat 2.", "Half power: the ball drops into hole 2."], punt: SCHACHT, bal: [566, 960, 0, -1590], duur: 1.4, doe: (s, k) => { k.begin = true; s.kies(4); Object.assign(s.mik, { gat: -1, soort: "begin" }); } },
      { zeg: ["Raak! Er begint een opdracht, en de bal slingert langs de bumpers naar je flipper.", "Got it! A mode starts, and the ball winds past the bumpers to your flipper."], punt: TAFEL, duur: 4 },
    ],
  },
  {
    id: "hand", icon: "kopie", punt: MIDDEN, naam: ["De pokerhand", "The poker hand"],
    tekst: ["Het lampje dat knippert zegt welke kaarten je zoekt. Schiet ze allemaal om en je wint de hand. Dat is 5 miljoen en een fiche. Elke volgende winst op rij levert 5 miljoen meer op.", "The flashing light tells you which cards you need. Knock them all down to win the hand. That's 5 million and a chip. Every win in a row is worth 5 million more."],
    stappen: [
      { zeg: ["Hier zoek je drie achten, midden op het veld.", "Here you need three eights, in the middle."], punt: MIDDEN, doe: (s) => s.geef("three") },
      { zeg: ["Twee zijn al om. Nu de laatste...", "Two are down. Now the last one..."], schot: "acht-2", doe: (s) => { s.geef("three"); bijna(s, ACHT, "acht-2"); s.hand.fout = 1; s.af.n = 9; } },
      { zeg: ["Hand gewonnen! Daarna krijg je een nieuwe.", "You win the hand! Then you get a new one."], punt: TAFEL, duur: 3 },
    ],
  },
  {
    id: "wissels", icon: "kruis", punt: { x: 520, y: 625, r: 66 }, naam: ["Verkeerde kaart", "Wrong card"],
    tekst: ["Je begint met 12 wissels. Elke kaart die je niet zoekt kost er één. Zijn ze op, dan ben je de hand en je reeks kwijt. Win je zonder fout, dan telt de hand driedubbel.", "You start with 12 discards. Every card you don't need costs one. Run out and you lose the hand and your streak. Win without a mistake and the hand counts triple."],
    stappen: [
      { zeg: ["Je zoekt achten, maar dit is een negen.", "You need eights, but this is a nine."], schot: "negen-2", doe: (s) => { s.geef("three"); s.af.n = 12; } },
      { zeg: ["Geen enkele fout gemaakt? Dan is het 15 miljoen in plaats van 5.", "Not a single mistake? Then it's 15 million instead of 5."], schot: "acht-1", doe: (s) => { s.geef("three"); bijna(s, ACHT, "acht-1"); } },
    ],
  },
  {
    id: "lift", icon: "pijl", punt: "lift", naam: ["Durf je meer?", "Raise or fold"],
    tekst: ["Schiet met een nieuwe hand in de lift. Rechts is verhogen: twee fiches en dubbele punten als je wint. Links is weggooien: je krijgt een andere hand en houdt je reeks.", "Shoot the up-kicker with a new hand. Right is raise: two chips and double points if you win. Left is fold: you get another hand and keep your streak."],
    stappen: [
      { zeg: ["De lift zit rechts van de boot.", "The up-kicker is to the right of the boat."], schot: "lift", doe: (s) => s.geef("straight") },
      { zeg: ["Kies met de flipperknoppen. Wacht je te lang, dan verhoog je.", "Choose with the flipper buttons. Wait too long and you raise."], punt: "lift", duur: 3.4 },
    ],
  },
  {
    id: "opdrachten", icon: "munt", punt: TAFEL, naam: ["Vijf fiches", "Five chips"],
    tekst: ["Met vijf fiches begint de opdracht die op tafel knippert. De bumpers wisselen steeds welke dat is. Je krijgt 30 tellen om de knipperende schoten te raken.", "Five chips start the mode that is flashing on the table. The bumpers keep changing which one that is. You get 30 seconds to hit the flashing shots."],
    stappen: [
      { zeg: ["Vier fiches binnen, nog één te gaan.", "Four chips in, one to go."], punt: TAFEL, doe: (s) => { s.fiches.zet(4); s.kies(4); } },
      { zeg: ["De laatste kaart van deze hand...", "The last card of this hand..."], schot: "twee-l", doe: (s) => { s.geef("pair"); s.hand.over = ["twee-l"]; s.fiches.zet(4); s.kies(4); } },
      { zeg: ["COACH is begonnen: de helling is 10 miljoen, en elke keer 10 miljoen meer.", "COACH has started: the ramp is 10 million, and 10 million more each time."], schot: "ramp", doe: (s) => { if (!s.coach.loopt) s.coach.start(); } },
    ],
  },
  {
    id: "slot", icon: "slot", punt: "wiel", naam: ["Drie ballen in het rad", "Three balls in the wheel"],
    tekst: ["De helling zet het slot open. Schiet daarna in de linker baan: het rad van de boot houdt je bal vast. Bij de derde bal komen ze alle drie los.", "The ramp lights the lock. Then shoot the left loop: the paddle wheel holds your ball. On the third ball all three are released."],
    stappen: [
      { zeg: ["Eerst de helling...", "First the ramp..."], schot: "ramp", doe: (s) => { s.slot.nodig = 1; s.slot.n = 2; } },
      { zeg: ["...en dan de linker baan in.", "...and then into the left loop."], schot: "wiel", doe: (s) => { s.slot.nodig = 0; s.slot.n = 2; } },
      { zeg: ["Drie ballen tegelijk in het spel.", "Three balls in play at once."], speel: true, duur: 6, doe: (s) => { if (!s.multi.loopt) s.multi.start(); } },
    ],
  },
  {
    id: "jackpots", icon: "kroon", punt: "jackpot", naam: ["Jackpots op de helling", "Jackpots on the ramp"],
    tekst: ["Met drie ballen in het spel geeft de helling drie keer een jackpot. Daarna zakken de kaarten langs de boot. Raak de bal die erachter ligt voor minstens 250 miljoen.", "With three balls in play the ramp gives a jackpot three times. Then the cards along the boat drop. Hit the ball behind them for at least 250 million."],
    stappen: [
      { zeg: ["De helling is de jackpot. Hij groeit bij alles wat je raakt.", "The ramp is the jackpot. It grows with everything you hit."], schot: "ramp", doe: (s) => { s.multi.loopt = s.multi.brandt = true; s.multi.n = 2; } },
      { zeg: ["Nu ligt de bal onder de boot vrij: de Super Jackpot.", "Now the ball under the boat is open: the Super Jackpot."], schot: "vang", doe: (s) => { Object.assign(s.multi, { loopt: true, brandt: false, superAan: true }); s.zakken(); } },
    ],
  },
  {
    id: "mystery", icon: "zoek", punt: "mystery", naam: ["Verrassing", "Mystery"],
    tekst: ["Schiet drie keer door een buitenbaan en het vraagteken gaat aan. De helling geeft dan een verrassing: van 50 miljoen tot een extra bal of een bonus die 20 keer telt.", "Shoot the outer loops three times to light the question mark. The ramp then gives a mystery award: from 50 million to an extra ball or a bonus that counts 20 times."],
    stappen: [
      { zeg: ["De derde keer rond...", "The third time around..."], schot: "baan-r", doe: (s) => { s.rondje.n = 2; s.slot.nodig = 1; } },
      { zeg: ["Het vraagteken knippert, dus op naar de helling.", "The question mark is flashing, so go for the ramp."], schot: "ramp", doe: (s) => s.wat.aan() },
    ],
  },
  {
    id: "kampioen", icon: "beker", punt: "kampioen", naam: ["Het pokertoernooi", "Poker Championship"],
    tekst: ["Het eindspel. Speel alle vijf de opdrachten en win weer vijf fiches. Dan krijg je vier ballen. Schiet alle vier de rijen kaarten om en haal de jackpot in de lift.", "The finale. Play all five modes and win five more chips. Then you get four balls. Knock down all four rows of cards and collect the jackpot in the up-kicker."],
    stappen: [
      { zeg: ["Alle vijf gespeeld: de ster knippert.", "All five played: the star is flashing."], punt: TAFEL, doe: (s) => { s.vijf.forEach((m) => { m.gespeeld = true; }); s.fiches.zet(4); } },
      { zeg: ["De eerste 30 tellen komt elke bal terug.", "For the first 30 seconds every ball comes back."], speel: true, duur: 6, doe: (s) => { if (!s.kamp.loopt) s.kamp.start(); } },
      { zeg: ["Alle rijen om? Dan ligt de jackpot in de lift.", "All rows down? Then the jackpot is in the up-kicker."], schot: "lift", doe: (s) => { if (!s.kamp.loopt) s.kamp.start(); [...ACHT, ...NEGEN, ...STRAAT, ...ROYAL].forEach((id) => s.laat(id)); Object.assign(s.beker, { rijen: [0, 1, 2, 3], open: true, pot: 190_000_000 }); } },
    ],
  },
];
