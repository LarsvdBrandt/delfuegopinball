import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

/** Multiball loopt al, met zoveel jackpots binnen. */
const bezig = (s: Staat, jackpots = 0) => { s.multi.loopt = true; s.jackpots.n = jackpots; s.kristallen.leeg(); s.straal.uit(); s.op.was = false; s.kern.aan(); };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: { x: 290, y: 926, r: 110 }, naam: ["Afschieten", "The plunge"],
    tekst: ["Schiet af als het vijandelijke schip midden in het vizier staat. Dat is 1 miljoen bij bal 1, 2 bij bal 2 en 3 bij bal 3. Er net naast is een kwart daarvan.", "Launch when the enemy ship is in the center of the crosshairs. That's 1 million on ball 1, 2 on ball 2 and 3 on ball 3. A near miss is worth a quarter of that."],
    stappen: [
      { zeg: ["Hier loopt een lampje heen en weer. Op de echte kast vliegt er een schip over het scherm.", "Here a light moves back and forth. On the real machine a ship flies across the display."], punt: { x: 290, y: 926, r: 110 }, doe: (s, k) => { s.toon.n = 1; k.g.single().held = 9; } },
      { zeg: ["Brandt het middelste? Schiet!", "Is the middle one lit? Fire!"], punt: "x-6", bal: [566, 900, 0, -1700], doe: (s, k) => { s.toon.n = 0; k.prijs("DIRECT HIT", 1_000_000, "skill", true, "flits"); }, duur: 3.4 },
    ],
  },
  {
    id: "kristallen", icon: "doel", punt: "kr-4", naam: ["Acht kristallen", "Eight crystals"],
    tekst: ["Pak ze alle acht: de twee hellingen, de twee doelen naast het midden, de twee binnenbanen, en S-T-A-R en T-R-E-K allemaal om. Wat knippert, moet je nog.", "Collect all eight: both ramps, the two targets beside the center, both inlanes, and all of S-T-A-R and T-R-E-K. The flashing ones are the ones you still need."],
    stappen: [
      { zeg: ["Elke ruit met een nummer is een kristal. Deze knippert nog.", "Each numbered diamond is a crystal. This one is still flashing."], punt: "kr-2", doe: (s) => s.kristallen.zet([0, 2, 4]) },
      { zeg: ["Haal de rechterhelling en je hebt nummer 2.", "Make the right ramp and number 2 is yours."], schot: "rechts", doe: (s) => s.kristallen.zet([0, 2, 4]) },
      { zeg: ["Voor je eerste multiball geeft het gat links er elke keer een cadeau.", "Before your first multiball the left scoop gives you one for free every time."], schot: "kristal", doe: (s) => s.kristallen.zet([0, 1, 2, 4]) },
    ],
  },
  {
    id: "transporter", icon: "bal", punt: "transporter", naam: ["De transporter", "The transporter"],
    tekst: ["Alle acht? Raak het doel in het midden. De linkerhelling gaat 30 tellen omhoog: schiet eronderdoor en je speelt met drie ballen. Te laat? Raak het middendoel opnieuw.", "Got all eight? Hit the center target. The left ramp lifts for 30 seconds: shoot under it and you play with three balls. Too late? Hit the center target again."],
    stappen: [
      { zeg: ["Kristal 4 knippert. Raak het doel in het midden...", "Crystal 4 is flashing. Hit the center target..."], schot: "schommel", doe: (s) => { s.kristallen.zet(8); s.kern.aan(); } },
      { zeg: ["...en schiet onder de linkerhelling door.", "...and shoot under the left ramp."], schot: "transporter", doe: (s) => { s.kristallen.zet(8); s.kern.uit(); s.straal.aan(30); } },
      { zeg: ["Drie ballen!", "Three balls!"], speel: true, duur: 5 },
    ],
  },
  {
    id: "jackpots", icon: "kroon", punt: "jackpot", naam: ["Jackpots", "Jackpots"],
    tekst: ["Raak in multiball het middendoel en schiet binnen 15 tellen onder de linkerhelling. Dat is 5, 10, 15, 20 en 25 miljoen, dan 50 en daarna 100. Haal na elke jackpot eerst een helling.", "In multiball, hit the center target, then shoot under the left ramp within 15 seconds: 5, 10, 15, 20 and 25 million, then 50, then 100. Make a ramp after each jackpot."],
    stappen: [
      { zeg: ["Eerst het middendoel.", "The center target first."], schot: "schommel", doe: (s) => bezig(s) },
      { zeg: ["Dan onder de helling door: jackpot!", "Then under the ramp: jackpot!"], schot: "transporter", doe: (s) => { bezig(s); s.kern.uit(); s.straal.aan(15); } },
      { zeg: ["Eén helling, en het middendoel knippert weer voor de volgende.", "One ramp, and the center target flashes again for the next one."], schot: "rechts", doe: (s) => { bezig(s, 1); s.kern.uit(); s.rampEerst.n = 1; } },
      { zeg: ["De zesde is 50 miljoen.", "The sixth is worth 50 million."], schot: "transporter", doe: (s) => { bezig(s, 5); s.kern.uit(); s.straal.aan(15); } },
    ],
  },
  {
    id: "hellingen", icon: "opnieuw", punt: "rechts", naam: ["Ramp Millions", "Ramp Millions"],
    tekst: ["Een wissel stuurt de bal om en om naar links en rechts. Haal binnen 5 tellen de helling die groen knippert. Dan is elke helling 1 miljoen, tot je er 5 tellen geen haalt.", "A diverter sends the ball left and right in turn. Make the ramp that flashes green within 5 seconds. Then every ramp is worth 1 million, until you go 5 seconds without one."],
    stappen: [
      { zeg: ["Haal een helling...", "Make one ramp..."], schot: "rechts" },
      { zeg: ["...en meteen de andere, die groen knippert.", "...and right away the other one, flashing green."], schot: "links", doe: (s) => { s.millions.groen = "rechts"; s.millions.over = 5; } },
      { zeg: ["Rood? Dan levert elke helling 1 miljoen op.", "Red? Now every ramp is worth 1 million."], schot: "rechts", doe: (s) => { s.millions.rood = true; s.millions.over = 5; } },
    ],
  },
  {
    id: "miljoenen", icon: "vuur", punt: "miljoenen", naam: ["Unlimited Millions", "Unlimited Millions"],
    tekst: ["Elke helling zet een lampje aan in de rij aan die kant. Alle vijf links en rechts? Dan is het middendoel 20 tellen lang 3 miljoen waard, en elke keer 1 miljoen meer.", "Each ramp lights one lamp in the row on that side. All five on both sides? Then the center target is worth 3 million for 20 seconds, plus 1 million more each time."],
    stappen: [
      { zeg: ["Nog één lampje rechts.", "One more light on the right."], schot: "rechts", doe: (s) => { s.fasL.zet(5); s.fasR.zet(4); } },
      { zeg: ["Nu het middendoel: 3 miljoen, dan 4, dan 5...", "Now the center target: 3 million, then 4, then 5..."], schot: "schommel", doe: (s) => { s.fasL.leeg(); s.fasR.leeg(); if (!s.veel.loopt) s.veel.start(); } },
    ],
  },
  {
    id: "scanner", icon: "zoek", punt: "scanner", naam: ["De scanner", "The scanner"],
    tekst: ["Het gat rechts geeft altijd een verrassing: een hogere bonus, een extra bal op de rechterhelling, bumpers van 100.000, een ijsplaneet of 20 tellen waarin alles 200.000 is.", "The scoop on the right always gives a surprise: a bigger bonus, an extra ball at the right ramp, 100,000 bumpers, an ice planet, or 20 seconds where every hit is 200,000."],
    stappen: [
      { zeg: ["Schiet erin en kijk wat je krijgt. Op de echte kast kan het ook een spelletje op het scherm zijn.", "Shoot it and see what you get. On the real machine it can also be a video game on the display."], schot: "scanner", doe: (s) => { s.gekozen.wat = "extra"; } },
      { zeg: ["Een extra bal! Haal hem op bij de rechterhelling.", "An extra ball! Collect it at the right ramp."], schot: "rechts", doe: (s) => s.extra.aan() },
    ],
  },
  {
    id: "ijsplaneten", icon: "stopwatch", punt: "ijs-l", naam: ["IJsplaneten", "Ice planets"],
    tekst: ["Kreeg je een ijsplaneet? Gooi binnen 15 tellen de vier doelen aan die kant om. Links is een extra bal, rechts 10 miljoen. Doelen die al om liggen, tellen mee.", "Got an ice planet? Knock down the four targets on that side within 15 seconds. Left is an extra ball, right is 10 million. Targets that are already down count."],
    stappen: [
      { zeg: ["De rechter planeet knippert. Er staat nog één doel.", "The right planet is flashing. One target left."], punt: "ijs-r", doe: (s) => { s.zetBank("trek", 3); s.ijsR.aan(15); } },
      { zeg: ["Raak: 10 miljoen.", "Hit it: 10 million."], schot: "trek-4", doe: (s) => { s.zetBank("trek", 3); s.ijsR.aan(15); } },
    ],
  },
  {
    id: "duwer", icon: "sleutel", punt: "kick", naam: ["Laser Kick", "Laser Kick"],
    tekst: ["Links buiten schiet een duwer je bal terug, één keer per bal. Weer aanzetten? Schiet door de vlammenbaan rechts naast de helling.", "In the left outlane a kicker shoots your ball back, once per ball. To relight it, shoot the lane with the flames, to the right of the ramp."],
    stappen: [
      { zeg: ["Brandt de pijl? Dan krijg je je bal terug.", "Is the arrow lit? Then you get your ball back."], punt: "kick", bal: [41, 700, 0, 60], doe: (s) => s.kick.aan(), duur: 3.6 },
      { zeg: ["Is hij uit? Dit schot zet hem weer aan.", "Is it off? This shot lights it again."], schot: "baan-r", doe: (s) => s.kick.uit() },
    ],
  },
];
