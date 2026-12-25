import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const HUIS = { x: 289, y: 862, r: 100 }, LETTERS = { x: 372, y: 477, r: 66 }, DOOS = { x: 388, y: 188, r: 34 }, BUMPERS = { x: 134, y: 486, r: 118 };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: DOOS, naam: ["Afschieten", "The plunge"],
    tekst: ["Schiet net hard genoeg voor het gat rechtsboven. Eerst 2 miljoen, daarna steeds 1 miljoen meer, tot 5. Dit kan bij elke bal die je afschiet.", "Plunge just hard enough for the hole at the top right. First 2 million, then 1 million more each time, up to 5. It works on every plunge."],
    stappen: [
      { zeg: ["Het gat zit rechtsboven, naast de rode doos.", "The hole is at the top right, next to the red box."], punt: DOOS },
      { zeg: ["Niet te zacht en niet te hard...", "Not too soft and not too hard..."], punt: DOOS, bal: [566, 1000, 0, -1400], doe: (_, k) => { k.begin = true; }, duur: 3.5 },
    ],
  },
  {
    id: "landhuis", icon: "huis", punt: HUIS, naam: ["Het landhuis", "The mansion"],
    tekst: ["Brandt het lampje bij de stoel in het midden? Schiet erin voor de kamer die knippert. Haal een helling om het lampje weer aan te zetten.", "Is the light at the chair in the middle on? Shoot it to win the flashing room. Make a ramp to light it again."],
    stappen: [
      { zeg: ["Twaalf kamers. De bumpers wisselen welke er knippert.", "Twelve rooms. The bumpers change which one is flashing."], punt: HUIS },
      { zeg: ["In de stoel: deze kamer is 9 miljoen.", "Into the chair: this room is 9 million."], schot: "stoel", doe: (s) => { s.wijzer.n = 0; s.stoel.aan(); } },
      { zeg: ["Een helling zet het lampje weer aan.", "A ramp turns the light back on."], schot: "beer", doe: (s) => { s.gehad[0] = true; s.wijzer.n = 5; s.stoel.uit(); } },
    ],
  },
  {
    id: "multiball", icon: "bal", punt: LETTERS, naam: ["Multiball", "Multiball"],
    tekst: ["Raak de boekenkast rechts achterin vijf keer voor GREED. Leg twee ballen op slot in de kluis erachter en schiet er nog een in: drie ballen.", "Hit the bookcase at the back right five times for GREED. Lock two balls in the vault behind it, then shoot one more: three balls."],
    stappen: [
      { zeg: ["Elke tik op de boekenkast is een letter.", "Every hit on the bookcase is a letter."], schot: "kast", doe: (s) => s.greed.zet(3) },
      { zeg: ["GREED is af, de kast is open. Nu de kluis.", "GREED is done, the bookcase is open. Now the vault."], schot: "kluis", doe: (s, k) => { s.greed.zet(5); s.slot.aan(); k.g.gate("kast", false); } },
      { zeg: ["Twee ballen op slot? De derde begint het feest.", "Two balls locked? The third one starts the party."], schot: "kluis", duur: 7, doe: (s, k) => { s.greed.zet(5); s.slot.aan(); k.g.locked.kluis = 2; k.g.gate("kast", false); } },
    ],
  },
  {
    id: "jackpot", icon: "kroon", punt: "trein", naam: ["Jackpot", "Jackpot"],
    tekst: ["Gebruik de flipper rechtsboven. De treinbaan is een jackpot van 10 tot 25 miljoen. De zijhelling eronder telt dubbel, later zelfs driedubbel.", "Use the upper right flipper. The train lane is a jackpot of 10 to 25 million. The side ramp below it pays double, later even triple."],
    stappen: [
      { zeg: ["Tijdens de multiball: de trein is de jackpot.", "During multiball: the train is the jackpot."], schot: "trein", doe: (s, k) => { s.nr.n = 1; s.multi.loopt = true; k.multi = s.multi; s.multi.licht(); s.groot.aan(); } },
      { zeg: ["De zijhelling eronder is dubbel zoveel.", "The side ramp below it is worth twice as much."], schot: "zij", doe: (s, k) => { s.nr.n = 1; s.multi.loopt = true; k.multi = s.multi; s.multi.licht(); s.groot.aan(); } },
      { zeg: ["De kluis zet de dubbele jackpot weer aan.", "The vault lights the double jackpot again."], schot: "kluis", doe: (s, k) => { s.nr.n = 1; s.multi.loopt = true; k.multi = s.multi; s.multi.licht(); s.groot.uit(); k.g.gate("kast", false); } },
    ],
  },
  {
    id: "berenhelling", icon: "beker", punt: "beer", naam: ["De middelste helling", "The center ramp"],
    tekst: ["Elke keer is een Bear Kick: 100.000 bonus. Bij 8 brandt een extra bal, in het gat links van de helling. Bij 15 krijg je een kamer cadeau.", "Each one is a Bear Kick: 100,000 bonus. At 8 an extra ball lights, in the hole left of the ramp. At 15 you get a room for free."],
    stappen: [
      { zeg: ["De achtste keer: nu brandt de extra bal.", "The eighth time: now the extra ball is lit."], schot: "beer", doe: (s) => { s.beer.n = 7; } },
      { zeg: ["Haal hem op in de baan links van de helling.", "Collect it in the lane left of the ramp."], schot: "thing", doe: (s) => { s.beer.n = 8; s.extra.aan(); } },
    ],
  },
  {
    id: "thing", icon: "steek", punt: "zij", naam: ["THING", "THING"],
    tekst: ["De zijhelling geeft een letter van THING en 2 tot 10 miljoen. Vijf letters? Schiet in het gat links van de middelste helling: 5 miljoen of meer.", "The side ramp gives a letter of THING and 2 to 10 million. Five letters? Shoot the hole left of the center ramp: 5 million or more."],
    stappen: [
      { zeg: ["Met de flipper rechtsboven op de zijhelling.", "Use the upper right flipper for the side ramp."], schot: "zij", doe: (s) => { s.thing.n = 4; } },
      { zeg: ["THING is af. De prijs ligt in de middenbaan.", "THING is done. The prize is in the center lane."], schot: "thing", doe: (s) => { s.thing.n = 5; s.thingAan.aan(); } },
    ],
  },
  {
    id: "grave", icon: "doel", punt: "doel-r", naam: ["GRAVE", "GRAVE"],
    tekst: ["Vijf plekken geven een letter van GRAVE. Af is 2 miljoen, en elke keer 1 miljoen meer, tot 10. De bumpers worden er ook meer waard van.", "Five spots give a letter of GRAVE. Completing it scores 2 million, plus 1 million more each time, up to 10. It also upgrades the bumpers."],
    stappen: [
      { zeg: ["Elke groene letter ligt bij zijn eigen schot.", "Every green letter sits at its own shot."], schot: "doel-r" },
      { zeg: ["De laatste letter: GRAVE is af.", "The last letter: GRAVE is complete."], schot: "beer", doe: (s) => s.graf.zet([0, 1, 2, 4]) },
    ],
  },
  {
    id: "kerkhof", icon: "vuur", punt: BUMPERS, naam: ["Het kerkhof", "The graveyard"],
    tekst: ["De bumpers sparen punten, van 1 tot 4 miljoen. Haal ze op met de flipper linksboven, in het gat rechts. Knippert 5X, dan telt het vijf keer.", "The bumpers build up 1 to 4 million points. Collect them with the upper left flipper, in the hole on the right. If 5X is lit, it counts five times."],
    stappen: [
      { zeg: ["Hoe meer tikken, hoe meer er in de pot zit.", "The more hits, the bigger the pot."], punt: BUMPERS, bal: [160, 560, -120, -700], duur: 4 },
      { zeg: ["Met de flipper linksboven in het moeras: 5X!", "Upper left flipper into the swamp: 5X!"], schot: "moeras", doe: (s) => { s.kerkhof.n = 2_000_000; s.vijf.aan(20); } },
      { zeg: ["Links binnendoor gerold? Dan slaat de kast zelf.", "Rolled down the left inlane? Then the machine flips for you."], punt: { x: 84, y: 690, r: 46 }, bal: [330, 460, 0, -1500], duur: 5, doe: (s) => { s.kerkhof.n = 2_000_000; s.flits.aan(20); } },
    ],
  },
  {
    id: "rondleiding", icon: "finish", punt: "kamer-13", naam: ["De rondleiding", "The grand tour"],
    tekst: ["Alle twaalf kamers gehad? De dertiende, met het vraagteken, is het eindspel: meteen 50 miljoen, en alle kamers op tijd komen nog eens langs.", "Got all twelve rooms? The thirteenth, with the question mark, is the final mode: 50 million at once, and every timed room comes back."],
    stappen: [
      { zeg: ["Alle kamers zijn aan. Alleen het vraagteken nog.", "Every room is lit. Only the question mark is left."], punt: "kamer-13", doe: (s) => { s.gehad.fill(true); s.stoel.aan(); } },
      { zeg: ["In de stoel: de rondleiding begint.", "Into the chair: the tour begins."], schot: "stoel", duur: 7, doe: (s) => { s.gehad.fill(true); s.stoel.aan(); } },
    ],
  },
];
