import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "illusies", icon: "sleutel", punt: "kist", naam: ["De toverkist", "The magic trunk"],
    tekst: ["Raak de kist in het midden drie keer. Hij draait en laat een gat zien. Schiet daarin en een van de acht illusies begint.", "Hit the trunk in the middle three times. It turns and shows a hole. Shoot it to start one of the eight illusions."],
    stappen: [
      { zeg: ["Twee keer geraakt. Nog één keer.", "Hit twice. One more to go."], schot: "kist", doe: (s) => { s.kist.n = 2; } },
      { zeg: ["De kist is open. Schiet de bal erin.", "The trunk is open. Shoot the ball in."], schot: "kistgat", doe: (s) => s.klaar.aan() },
      { zeg: ["De illusie begint: 30 tellen om te scoren. In het boek zie je welke er loopt.", "The illusion starts: 30 seconds to score. The book shows which one is running."], punt: { x: 284, y: 860, r: 112 } },
    ],
  },
  {
    id: "multiball", icon: "bal", punt: "magic-3", naam: ["Drie ballen", "Three balls"],
    tekst: ["Elke helling geeft een letter van MAGIC. Compleet? Schiet twee ballen door de lus achter de kist en de derde tegen de kist: drie ballen.", "Each ramp gives a letter of MAGIC. Complete it, shoot two balls through the loop behind the trunk and the third at the trunk: three balls."],
    stappen: [
      { zeg: ["Nog één letter. Elke helling is goed.", "One more letter. Either ramp will do."], schot: "helling-m", doe: (s) => s.magic.zet(4) },
      { zeg: ["Nu door de lus. De bal blijft achter de kist liggen.", "Now through the loop. The ball stays behind the trunk."], schot: "slot", doe: (s) => s.slot.aan() },
      { zeg: ["Er liggen er twee klaar. De derde tegen de kist...", "Two balls are waiting. The third one at the trunk..."], schot: "kistgat", doe: (s, k) => { s.slot.uit(); s.derde.aan(); k.g.locked.slot = 2; } },
      { zeg: ["...en je speelt met drie ballen.", "...and you're playing with three balls."], speel: true, duur: 7 },
    ],
  },
  {
    id: "jackpot", icon: "kroon", punt: "kistgat", naam: ["Jackpot", "Jackpot"],
    tekst: ["Raak tijdens multiball de kist twee keer en schiet dan in het gat: 50 miljoen of meer. De volgende jackpot kost drie keer raken, daarna vier.", "In multiball, hit the trunk twice, then shoot its hole: 50 million or more. The next jackpot takes three hits, then four."],
    stappen: [
      { zeg: ["Eén keer geraakt. Nog een keer.", "One hit so far. Once more."], schot: "kist", doe: (s, k) => { s.multi.loopt = true; k.multi = s.multi; s.geraakt.n = 1; } },
      { zeg: ["Het gat is open. Pak de jackpot!", "The hole is open. Grab the jackpot!"], schot: "kistgat", doe: (s, k) => { s.multi.loopt = true; k.multi = s.multi; s.multi.licht(); } },
    ],
  },
  {
    id: "theatre", icon: "pijl", punt: "links", naam: ["THEATRE", "THEATRE"],
    tekst: ["De baan helemaal links geeft steeds een letter van THEATRE. Bij zeven letters heb je 12 tellen om de kist te raken: minstens 50 miljoen.", "The lane on the far left gives a letter of THEATRE each time. After seven letters you have 12 seconds to hit the trunk: at least 50 million."],
    stappen: [
      { zeg: ["Zes letters branden. Nog één.", "Six letters are lit. One to go."], punt: { x: 284, y: 734, r: 126 }, doe: (s) => s.theatre.zet(6) },
      { zeg: ["Helemaal links omhoog...", "Up the far left lane..."], schot: "links", doe: (s) => s.theatre.zet(6) },
      { zeg: ["En nu snel de kist!", "And now the trunk, quickly!"], schot: "kist", doe: (s) => s.applaus.aan(12) },
    ],
  },
  {
    id: "klok", icon: "klok", punt: "rechts", naam: ["De klok", "The clock"],
    tekst: ["De baan helemaal rechts zet de klok een uur vooruit. Om 6 uur brandt links een extra bal. Om 12 uur is elke tik op de kist 10 tot 24 miljoen.", "The lane on the far right moves the clock one hour. At 6 an extra ball lights on the left. At 12 every hit on the trunk scores 10 to 24 million."],
    stappen: [
      { zeg: ["Het is 5 uur.", "It's 5 o'clock."], punt: "pijl-rechts", doe: (s, k) => { s.uur.n = 5; k.zeg("5 O'CLOCK"); } },
      { zeg: ["Rechts omhoog: 6 uur!", "Up the right lane: 6 o'clock!"], schot: "rechts", doe: (s) => { s.uur.n = 5; } },
      { zeg: ["De extra bal brandt. Haal hem links op.", "The extra ball is lit. Collect it on the left."], punt: "extra", doe: (s) => s.extra.aan() },
      { zeg: ["Om 12 uur schiet je zo vaak je kunt op de kist.", "At 12 o'clock, hit the trunk as often as you can."], schot: "kist", doe: (s) => { s.extra.uit(); s.nacht.start(); } },
    ],
  },
  {
    id: "zaag", icon: "samen", punt: "vastebal", naam: ["Twee ballen", "Two balls"],
    tekst: ["Raak de vaste bal drie keer (later zes). Schiet links rond en dan rechts rond: twee ballen. De vaste bal is nu 30 tot 70 miljoen per keer.", "Hit the captive ball three times (later six). Shoot the left orbit, then the right: two balls. The captive ball now scores 30 to 70 million."],
    stappen: [
      { zeg: ["Raak de vaste bal nog één keer.", "Hit the captive ball one more time."], schot: "vastebal", doe: (s) => { s.zaag.n = 2; } },
      { zeg: ["Links omhoog: de bal verdwijnt.", "Up the left: the ball vanishes."], schot: "weg", doe: (s) => s.vanish.aan() },
      { zeg: ["Rechts omhoog en hij is terug.", "Up the right and it's back."], schot: "rechts", doe: (s, k) => { k.g.locked.weg = 1; s.vanish.uit(); s.terug.aan(); } },
      { zeg: ["Schiet nu steeds op de vaste bal.", "Now keep shooting the captive ball."], punt: "vastebal", speel: true, duur: 6 },
    ],
  },
  {
    id: "luik", icon: "omlaag", punt: "luik", naam: ["Het valluik", "The trapdoor"],
    tekst: ["Raak de doeltjes naast de middelste helling samen vier keer. Schiet de helling op en dan in het luik: 15 miljoen en een verrassing.", "Hit the small targets beside the center ramp four times in total. Shoot that ramp, then the trapdoor: 15 million and a surprise."],
    stappen: [
      { zeg: ["Drie keer geraakt. Nog één keer.", "Three hits so far. One more."], schot: "luikje-r", doe: (s) => { s.luikjes.n = 3; } },
      { zeg: ["Dan de middelste helling op.", "Then up the center ramp."], schot: "helling-m", doe: (s) => s.valluik.aan() },
      { zeg: ["Het luik staat open. Mik erin.", "The trapdoor is open. Aim for it."], schot: "luik", doe: (s) => s.luik.aan(20) },
    ],
  },
  {
    id: "bonus", icon: "beker", punt: "boven-1", naam: ["Bonus", "Bonus"],
    tekst: ["Maak de twee baantjes bovenin af. Je bonus telt dan 2, 4, 6 en 8 keer. Daarna is het steeds 5 miljoen. Duw niet te hard: bij tilt is je bonus weg.", "Complete the two top lanes. Your bonus counts 2, 4, 6 and 8 times. After that it's 5 million each. Don't nudge too hard: a tilt wipes your bonus."],
    stappen: [
      { zeg: ["Links brandt al. Nu nog rechts.", "The left one is lit. Now the right one."], punt: { x: 374, y: 126, z: 6, r: 70 }, bal: [400, 62, 0, 0], doe: (s) => s.boven.zet(1), duur: 3 },
      { zeg: ["Je bonus telt nu dubbel. Bij acht keer is hij op zijn hoogst.", "Your bonus now counts double. Eight times is the maximum."], punt: { x: 374, y: 126, z: 6, r: 70 }, doe: (_, k) => { k.bonusKeer = 2; } },
    ],
  },
  {
    id: "finale", icon: "finish", punt: { x: 284, y: 962, r: 66 }, naam: ["De finale", "The finale"],
    tekst: ["Maak THEATRE af, speel multiball, haal 12 uur en start alle acht illusies. Schiet dan links de lus in. 12 schoten in 60 tellen: 500 miljoen.", "Finish THEATRE, play multiball, reach 12 o'clock and start all eight illusions. Then shoot the loop from the left. 12 shots in 60 seconds: 500 million."],
    stappen: [
      { zeg: ["Vier stenen, voor elke opdracht één.", "Four gems, one for each task."], punt: { x: 284, y: 962, r: 66 }, doe: (s) => { s.sterren.fill(true); s.finaleKlaar.aan(); } },
      { zeg: ["Links de lus in: de finale begint.", "Into the loop from the left: the finale begins."], schot: "rond-l", doe: (s) => s.finaleKlaar.aan() },
      { zeg: ["Bijna elk schot is nu 50 miljoen.", "Almost every shot is worth 50 million now."], speel: true, duur: 7, doe: (s) => s.finale.start() },
    ],
  },
];
