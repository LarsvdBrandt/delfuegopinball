import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const LUIK = ["luik-1", "luik-2", "luik-3"];

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: "boven-2", naam: ["Afschieten", "The plunge"],
    tekst: ["Bovenin zijn drie baantjes. Laat de bal door het baantje vallen dat knippert voor extra punten en een hogere jackpot.", "There are three lanes at the top. Drop the ball through the flashing one for extra points and a higher jackpot."],
    stappen: [
      { zeg: ["Eén van de drie baantjes knippert. Daar moet de bal door.", "One of the three lanes is flashing. That's where the ball should go."], punt: { x: 319, y: 212, z: 6, r: 90 }, bal: [273, 146, 0, 0], doe: (_, k) => { k.begin = true; }, duur: 0.1 },
      { zeg: ["Raak! 100.000 punten bij je eerste bal, 300.000 bij je derde.", "Got it! 100,000 points on your first ball, 300,000 on your third."], punt: { x: 319, y: 212, z: 6, r: 90 }, bal: [273, 142, 0, 20], doe: (_, k) => { k.begin = true; k.lamp("boven-1", () => 3); k.g.fieldsOn = {}; } },
    ],
  },
  {
    id: "vallen", icon: "doel", punt: "muis-3", naam: ["MOUSE TRAP", "MOUSE TRAP"],
    tekst: ["Raak de letters links en rechts. Is MOUSE TRAP compleet, dan staan er twee vallen klaar: in de grote lus en in de steeg.", "Hit the letters on the left and right. Complete MOUSE TRAP and two traps are set: in the big loop and in the right lane."],
    stappen: [
      { zeg: ["Links staat MOUSE, rechts TRAP. Er mist nog één letter.", "MOUSE is on the left, TRAP on the right. One letter to go."], doe: (s) => s.muis.zet([0, 1, 3, 4, 5, 6, 7, 8]) , punt: { x: 120, y: 626, z: 10, r: 104 } },
      { zeg: ["Raak de U...", "Hit the U..."], schot: "muis-3" },
      { zeg: ["De vallen staan open. Vang in allebei een bal.", "The traps are set. Catch a ball in each one."], punt: "val-l" },
    ],
  },
  {
    id: "multiball", icon: "bal", punt: "val-r", naam: ["Drie ballen", "Three balls"],
    tekst: ["Schiet een bal in elke val, dan speel je met drie ballen. Raak daarna allebei de vallen nog eens: de jackpot brandt 15 tellen in het muizengat.", "Shoot a ball into each trap and you play with three balls. Hit both traps again and the jackpot is lit in the mouse hole for 15 seconds."],
    stappen: [
      { zeg: ["In de linker val ligt al een bal. De rechter staat nog open.", "One ball is already in the left trap. The right one is still open."], punt: "val-r", doe: (s, k) => { s.val[1].aan(); k.g.locked["val-l"] = 1; } },
      { zeg: ["Schiet hem de steeg in...", "Shoot it up the right lane..."], schot: "val-r" },
      { zeg: ["...en je speelt met drie ballen.", "...and you're playing with three balls."], speel: true, duur: 7 },
    ],
  },
  {
    id: "jackpot", icon: "kroon", punt: "trap-r", naam: ["Jackpot", "Jackpot"],
    tekst: ["Het muizengat zit op de rechter helling. De jackpot begint op 1 miljoen en groeit tot 4 miljoen: met een goed eerste schot en met kaas.", "The mouse hole is on the right ramp. The jackpot starts at 1 million and grows to 4 million: with a good first shot and with cheese."],
    stappen: [
      { zeg: ["Twee vallen gezet, dus de jackpot brandt.", "Both traps are set, so the jackpot is lit."], punt: "trap-r", doe: (s) => { s.jackpot.n = 2_500_000; s.multi.loopt = true; s.multi.licht(); s.muizengat.aan(15); } },
      { zeg: ["Omhoog, het muizengat in!", "Up the ramp, into the mouse hole!"], schot: "trap-r" },
    ],
  },
  {
    id: "kaas", icon: "plus", punt: "kaas-3", naam: ["CHEESE", "CHEESE"],
    tekst: ["De linker helling, de rechter helling en de steeg geven elk een letter van CHEESE. Compleet? Dan ligt er een verrassing in het muizengat.", "The left ramp, right ramp and right lane each give a letter of CHEESE. Complete it and a mystery award waits in the mouse hole."],
    stappen: [
      { zeg: ["Nog één letter en de kaas is compleet.", "One more letter and the cheese is complete."], punt: { x: 281, y: 836, r: 112 }, doe: (s) => s.kaas.zet(5) },
      { zeg: ["Een van de hellingen is genoeg.", "Either ramp will do."], schot: "trap-l" },
      { zeg: ["Haal nu je verrassing op in het muizengat.", "Now collect your surprise in the mouse hole."], schot: "trap-r", doe: (s) => s.gatOpen.aan() },
    ],
  },
  {
    id: "luik", icon: "schema", punt: "luik-2", naam: ["1-2-3", "1-2-3"],
    tekst: ["Raak de drie doelen op volgorde. Het luik zakt en de middelste helling ligt open. Die maakt letters van MILLION los op de andere hellingen.", "Hit the three targets in order. They drop and the center ramp opens. It lights letters of MILLION on the other ramps."],
    stappen: [
      { zeg: ["1 en 2 zijn al geraakt. Nu de 3.", "1 and 2 are done. Now number 3."], punt: "luik-2", doe: (s, k) => { s.cijfer.zet(2); k.g.gate(LUIK[0], false); k.g.gate(LUIK[1], false); } },
      { zeg: ["Raak!", "Hit it!"], schot: "luik-3" },
      { zeg: ["Het luik is open. Schiet de helling op.", "It's open. Shoot the center ramp."], schot: "trap-m", doe: (_, k) => LUIK.forEach((id) => k.g.gate(id, false)) },
      { zeg: ["Links en rechts brandt nu een letter van MILLION. Zeven letters is een miljoen.", "Left and right now light a letter of MILLION. Seven letters is worth a million."], punt: { x: 470, y: 118, r: 120 }, doe: (s) => { s.letter.aan(); s.miljoen.zet(3); } },
    ],
  },
  {
    id: "lus", icon: "opnieuw", punt: "lus", naam: ["De grote lus", "The big loop"],
    tekst: ["De bal rolt achterlangs en komt rechts door de steeg terug. Schiet meteen weer: elke keer is hij meer waard. Bij de vierde brandt een extra bal.", "The ball rolls around the back and returns through the right lane. Shoot again right away: it's worth more every time. The fourth one lights an extra ball."],
    stappen: [
      { zeg: ["Drie keer achter elkaar gehaald. Nog één.", "Three in a row. One more."], punt: "lus", doe: (s) => { s.lus.n = 3; } },
      { zeg: ["Snel weer omhoog...", "Quickly, up again..."], schot: "lus" },
      { zeg: ["Nu brandt de extra bal op de hellingen.", "Now the extra ball is lit on the ramps."], punt: "extra", doe: (s) => s.extra.aan() },
    ],
  },
  {
    id: "dubbel", icon: "samen", punt: "steeg", naam: ["Dubbele punten", "Double scoring"],
    tekst: ["Haal twee keer achter elkaar de rechter helling. Schiet dan snel in de steeg: 15 tellen lang telt alles dubbel.", "Make the right ramp twice in a row. Then quickly shoot the right lane: everything scores double for 15 seconds."],
    stappen: [
      { zeg: ["Na twee keer de helling knippert 2x.", "After two ramps the 2x flashes."], punt: "dubbel", doe: (s) => s.twee.aan(20) },
      { zeg: ["Raak het doel achterin de steeg.", "Hit the target at the end of the lane."], schot: "steeg-doel", doe: (s) => s.twee.aan(20) },
    ],
  },
  {
    id: "duwer", icon: "uit", punt: { x: 41, y: 800, r: 60 }, naam: ["De redder", "Kickback"],
    tekst: ["Rolt je bal links weg, dan schiet de duwer hem terug. Dat werkt één keer per bal. Met 1-2-3 zet je hem weer aan.", "If your ball drains on the left, the kickback shoots it back. It works once per ball. Complete 1-2-3 to light it again."],
    stappen: [{ zeg: ["Het lampje brandt, dus de duwer staat klaar.", "The light is on, so the kickback is ready."], punt: { x: 41, y: 810, r: 70 }, bal: [41, 766, 0, 60], doe: (s) => s.kick.aan(), duur: 4 }],
  },
];
