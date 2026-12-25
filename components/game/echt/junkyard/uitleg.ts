import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const PRENT = { x: 284, y: 776, r: 146 }, REIZEN = { x: 262, y: 592, r: 92 }, KRAAN = { x: 284, y: 216, z: 10, r: 96 }, POT = { x: 111, y: 92, z: 62, r: 70 }, WIEL = { x: 566, y: 700, z: 17, r: 54 };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: WIEL, naam: ["Afschieten", "The plunge"],
    tekst: ["In de afschietbaan draait een wieltje. Elke tik schuift één prijs op, en waar het stopt, dat krijg je. Vaak is dat een stuk schroot. De bal komt links uit de koelkast.", "There is a spinner in the plunger lane. Every tick moves on one prize, and you get the one it stops on. Often that's a piece of junk. The ball comes out of the fridge on the left."],
    stappen: [
      { zeg: ["Vijf prijzen. Onder de score zie je welke nu aan de beurt is.", "Five prizes. The line under the score shows the current one."], punt: WIEL, bal: [566, 1010, 0, -1400], doe: (s) => s.draai(), duur: 1.4 },
      { zeg: ["Het wieltje staat stil: dit is je prijs. En daar komt de bal, uit de koelkast.", "The spinner has stopped: that's your prize. And here comes the ball, out of the fridge."], punt: { x: 86, y: 560, z: 50, r: 76 }, duur: 4.5 },
    ],
  },
  {
    id: "schroot", icon: "zoek", punt: PRENT, naam: ["Tien stukken schroot", "Ten pieces of junk"],
    tekst: ["Zoek alle tien de stukken. Je begint met het broodrooster. Samen worden het machines: tv en windwijzer zijn een radar; fiets, ventilator en badkuip een auto.", "Find all ten pieces. You start with the toaster. Together they become machines: TV and weathervane make a radar; bicycle, fan and bath tub make a car."],
    stappen: [
      { zeg: ["Wat je hebt, brandt. Wat knippert, krijg je bij het volgende stuk.", "Lit means you have it. The flashing one is the next piece you get."], punt: PRENT, doe: (s) => { s.krijg("tv"); s.wijs("haan"); s.rit.n = 0; } },
      { zeg: ["Bij JUNK op de busbaan levert een rit een stuk op...", "When JUNK is lit on the bus ramp, a ride gives you a piece..."], schot: "bus", doe: (s) => { s.wijs("haan"); s.rit.n = 0; } },
      { zeg: ["...en nu heb je een radar.", "...and now you have a radar."], punt: "a-radar" },
    ],
  },
  {
    id: "bus", icon: "route", punt: "bus", naam: ["De bus", "The bus"],
    tekst: ["Elke keer de busbaan telt als een rit. Bij rit 2, 5, 9 en 14 krijg je een verrassing van de Magic Bus. De rit ervoor geeft een stuk schroot.", "Every shot up the bus ramp counts as a ride. Ride 2, 5, 9 and 14 bring a surprise from the Magic Bus. The ride before it gives a piece of junk."],
    stappen: [
      { zeg: ["Vier ritten gehad. MAGIC knippert.", "Four rides done. MAGIC is flashing."], punt: "magisch", doe: (s) => { s.rit.n = 4; } },
      { zeg: ["Omhoog met de bus!", "Up with the bus!"], schot: "bus", doe: (s) => { s.rit.n = 4; } },
      { zeg: ["Wat je krijgt, is elke keer een verrassing.", "What you get is a surprise every time."], punt: "bus", duur: 3.4 },
    ],
  },
  {
    id: "toilet", icon: "golf", punt: POT, naam: ["Het toilet", "The toilet"],
    tekst: ["De bal draait rondjes in de pot en spoelt dan door. Brandt CHOOSE, dan kies je met de flippers zelf een stuk schroot. Dat gaat branden na schroot van de bus.", "The ball spins around the bowl and then gets flushed. When CHOOSE is lit, you pick a piece of junk with the flippers. Junk from the bus lights it."],
    stappen: [
      { zeg: ["CHOOSE knippert. Schiet de linkerbaan op.", "CHOOSE is flashing. Shoot the left ramp."], schot: "toilet", doe: (s) => s.choose.aan() },
      { zeg: ["Kies met links en rechts terwijl de bal draait...", "Choose with left and right while the ball spins..."], punt: POT, duur: 4.6, doe: (s, k) => { for (let i = 0; i < 4; i++) k.na(0.3 + i * 0.5, () => s.kiesVerder(1)); } },
      { zeg: ["...en wat knippert als hij doorspoelt, is van jou.", "...and whatever is flashing when it flushes is yours."], punt: PRENT },
    ],
  },
  {
    id: "kraan", icon: "bal", punt: "kogel", naam: ["De sloopkogel", "The wrecking ball"],
    tekst: ["Elke klap tegen de kogel is een letter van MULTIBALL. Het gat erachter geeft er drie. Is het woord vol, dan gaat de kogel omhoog. Schiet in het gat voor drie ballen.", "Every hit on the ball gives a letter of MULTIBALL. The hole behind it gives three. When the word is complete, the ball lifts. Shoot the hole to play with three balls."],
    stappen: [
      { zeg: ["Nog één letter. Raak de kogel!", "One more letter. Hit the ball!"], schot: "kogel", doe: (s) => { s.letters.n = 8; } },
      { zeg: ["De kogel hangt hoog en het gat is vrij.", "The ball is up and the hole is open."], schot: "kraan", doe: (s) => { s.letters.n = 9; s.kogelWeg(); } },
      { zeg: ["Drie ballen! Het gat is nu de jackpot: 1 miljoen of meer. Daarna zakt de kogel. Wie erlangs komt, krijgt 3 miljoen.", "Three balls! The hole is now the jackpot: 1 million or more. Then the ball drops. Get past it for 3 million."], speel: true, duur: 8 },
    ],
  },
  {
    id: "hond", icon: "flipper", punt: "dog", naam: ["De hond", "The dog"],
    tekst: ["Schiet drie keer bij de hond voor D, O en G. De vierde keer start een spelletje op het scherm: ram op je flippers om weg te rennen. Daar win je schroot mee.", "Shoot the dog three times for D, O and G. The fourth shot starts a game on the display: hammer the flippers to run away. It wins you junk."],
    stappen: [
      { zeg: ["Alleen de G ontbreekt nog.", "Only the G is missing."], schot: "dog", doe: (s) => { s.video.uit(); s.hond.zet(2); } },
      { zeg: ["DOG knippert. Nog een keer.", "DOG is flashing. Once more."], schot: "dog", doe: (s) => { s.hond.leeg(); s.video.aan(); } },
      { zeg: ["Rennen! Hoe sneller je drukt, hoe meer punten, tot 1 miljoen.", "Run! The faster you press, the more you score, up to 1 million."], punt: "dog", duur: 7.5, doe: (s, k) => { for (let i = 0; i < 20; i++) k.na(0.6 + i * 0.24, () => s.drukOp(0)); } },
    ],
  },
  {
    id: "avonturen", icon: "wereld", punt: REIZEN, naam: ["Vier avonturen", "Four adventures"],
    tekst: ["Met een machine start je een avontuur in het riool. Raak daarna vijf keer wat knippert: 200.000 en een vuurpijl per keer. In de lucht is het zelfs 1 miljoen of meer.", "With a machine you start an adventure in the sewer. Then hit five flashing shots: 200,000 and a firework each. In the air it's even 1 million or more."],
    stappen: [
      { zeg: ["De auto is klaar. START knippert bij het riool.", "The car is ready. START is flashing at the sewer."], punt: "avontuur", doe: (s) => { s.krijg("fiets", "fan", "bad"); s.radar.gespeeld = true; } },
      { zeg: ["Het riool in!", "Into the sewer!"], schot: "riool", doe: (s) => { s.krijg("fiets", "fan", "bad"); s.radar.gespeeld = true; s.race.gespeeld = false; } },
      { zeg: ["De race: alle vijf de grote schoten in 20 tellen.", "The race: all five big shots within 20 seconds."], schot: "bus", doe: (s) => { if (!s.race.loopt) s.race.start(); s.rit.n = 2; } },
    ],
  },
  {
    id: "ruimte", icon: "vuur", punt: "ruimte", naam: ["De ruimte in", "Outer Space"],
    tekst: ["Tien stukken schroot en vier avonturen gedaan? Dan ga je via het riool de ruimte in, met vier ballen. Elke vuurpijl geeft 3 tellen extra bescherming.", "Got ten pieces of junk and played four adventures? Then the sewer takes you into Outer Space with four balls. Every firework adds 3 seconds of protection."],
    stappen: [
      { zeg: ["Alles verzameld: OUTER SPACE knippert.", "You have it all: OUTER SPACE is flashing."], punt: "ruimte", doe: (s) => s.alles(20) },
      { zeg: ["Naar het riool...", "To the sewer..."], schot: "riool", doe: (s) => s.alles(20) },
      { zeg: ["Schiet alle vijf de lampen uit voordat ze weer aangaan. Dat is 10 miljoen.", "Shoot out all five lights before they come back on. That's 10 million."], speel: true, duur: 9 },
    ],
  },
  {
    id: "recycle", icon: "opnieuw", punt: { x: 41, y: 800, r: 56 }, naam: ["Terugkomen", "Recycle"],
    tekst: ["Raak de drie blauwe doelen links of rechts. Aan die kant brandt dan RECYCLE. Rolt je bal daar weg, dan mag je hem gewoon opnieuw afschieten.", "Hit the three blue targets on the left or right. RECYCLE lights on that side. If your ball drains there, you simply plunge it again."],
    stappen: [
      { zeg: ["Links nog één doel.", "One target to go on the left."], schot: "li-2", doe: (s) => s.onder[0].zet([0, 2]) },
      { zeg: ["RECYCLE brandt, dus deze bal is niet weg.", "RECYCLE is lit, so this ball isn't lost."], punt: { x: 41, y: 800, r: 60 }, bal: [41, 770, 0, 60], doe: (s) => s.terugL.aan(), duur: 6 },
    ],
  },
];
