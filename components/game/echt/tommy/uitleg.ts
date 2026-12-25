import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

export const VLAG = { x: 225, y: 706 };
const DOEK = { ...VLAG, r: 136 }, SPIEGEL = { x: 420, y: 318, r: 74 }, WOORD = { x: 308, y: 404, r: 84 };
/** Haalt alle opdrachten weg, zodat een voorbeeld schoon begint. */
const schoon = (s: Staat) => { [s.kerst, s.kevin, s.kamp, s.zilver, s.fiddle, s.acid, s.dokter, s.sally, s.bommen].forEach((m) => m.stop()); s.union.uit(); s.klok(); };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: "skill", naam: ["Afschieten", "The plunge"],
    tekst: ["Schiet de bal precies in het gat rechtsboven. Niet te hard en niet te zacht. Goed gemikt is 10 miljoen, en elke volgende keer 5 miljoen meer, tot 50 miljoen.", "Plunge the ball right into the hole at the top right. Not too hard, not too soft. It's worth 10 million, and 5 million more each time, up to 50 million."],
    stappen: [
      { zeg: ["Halve kracht is precies goed.", "Half power is just right."], punt: "skill", bal: [566, 960, 0, -1600], duur: 1.8, doe: (_, k) => { k.begin = true; } },
      { zeg: ["Raak! De bal komt terug door het gat rechts.", "Got it! The ball comes back through the hole on the right."], punt: "scoop-r", duur: 2.6 },
    ],
  },
  {
    id: "union", icon: "schema", punt: DOEK, naam: ["Twaalf opdrachten", "Twelve modes"],
    tekst: ["Op de vlag staan twaalf opdrachten. Schiet door een van de twee buitenbanen en de gaten links en rechts gaan open. Schiet daar in en de opdracht die knippert, begint.", "The flag holds twelve modes. Shoot either outer loop to open the holes on the left and right. Shoot one of those and the flashing mode begins."],
    stappen: [
      { zeg: ["Eerst een buitenbaan...", "First an outer loop..."], schot: "baan-r", doe: (s) => { schoon(s); s.gespeeld.clear(); s.kies("zilver"); } },
      { zeg: ["...en dan in een van de gaten.", "...and then into one of the holes."], schot: "scoop-r", doe: (s) => { schoon(s); s.kies("zilver"); s.union.aan(); } },
      { zeg: ["Dit is SILVER BALL: elk wit doel is 5 miljoen.", "This is SILVER BALL: every white target is 5 million."], schot: "wit-1", doe: (s) => { if (!s.zilver.loopt) { s.zilverN.n = 5_000_000; s.zilver.start(); } } },
    ],
  },
  {
    id: "tijd", icon: "klok", punt: "tijd", naam: ["Extra tijd", "More time"],
    tekst: ["De meeste opdrachten duren 20 tellen. Raak het doel naast het rechter gat en de klok springt terug naar 20. Dat kan één keer per opdracht.", "Most modes last 20 seconds. Hit the target next to the right hole and the clock jumps back to 20. You can do that once per mode."],
    stappen: [
      { zeg: ["FIDDLE ABOUT is bijna voorbij. De zes doelen onderin zijn 5 miljoen of meer.", "FIDDLE ABOUT is nearly over. The six low targets are worth 5 million or more."], punt: "tijd", duur: 2.6, doe: (s) => { schoon(s); s.fiddle.start(9); } },
      { zeg: ["Raak, en je krijgt weer 20 tellen.", "Got it, and you have 20 seconds again."], schot: "tijd", doe: (s) => { schoon(s); s.fiddle.start(6); } },
    ],
  },
  {
    id: "spiegel", icon: "oog", punt: SPIEGEL, naam: ["De spiegel", "The mirror"],
    tekst: ["Links hangt een derde flipper. Die schiet dwars over het veld naar de spiegel. Elke keer raak is een letter van TOMMY. Bij de laatste letter zakt de spiegel.", "There's a third flipper on the left. It shoots right across the table at the mirror. Every hit is a letter of TOMMY. On the last letter the mirror drops."],
    stappen: [
      { zeg: ["De linker knop bedient ook de bovenste flipper.", "The left button works the upper flipper too."], schot: "spiegel", doe: (s) => { schoon(s); s.letters.zet(3); } },
      { zeg: ["Nog één letter...", "One more letter..."], schot: "spiegel", doe: (s) => s.letters.zet(4) },
      { zeg: ["TOMMY is vol en de spiegel is weg. Erachter zit een gat.", "TOMMY is complete and the mirror is gone. There's a hole behind it."], punt: WOORD, duur: 3, doe: (s) => s.letters.zet(5) },
    ],
  },
  {
    id: "multiball", icon: "kroon", punt: "achter", naam: ["Vier ballen en jackpots", "Four balls and jackpots"],
    tekst: ["Schiet in het gat achter de spiegel en er komen vier ballen. De twee hellingen geven samen drie jackpots. Spel dan TOMMY achter de spiegel voor minstens 250 miljoen.", "Shoot the hole behind the mirror and you get four balls. The two ramps give three jackpots. Then spell TOMMY behind the mirror for at least 250 million."],
    stappen: [
      { zeg: ["Recht door de spiegel heen.", "Straight through the mirror."], schot: "achter", doe: (s) => { schoon(s); s.multi1.n = 1; s.letters.zet(5); } },
      { zeg: ["De linker helling is 20 miljoen of meer. De zijhelling telt dubbel.", "The left ramp is 20 million or more. The side ramp counts double."], schot: "ramp-r", doe: (s) => { if (!s.multi.loopt) s.begin(4, 20_000_000); } },
      { zeg: ["TOMMY gespeld? Kies een helling voor de Super Jackpot.", "Spelled TOMMY? Pick a ramp for the Super Jackpot."], schot: "ramp-l", doe: (s) => { Object.assign(s.multi, { loopt: true, brandt: false, superAan: true, n: 8 }); s.pot.gehad = ["ramp-l"]; } },
    ],
  },
  {
    id: "zilver", icon: "bal", punt: "bal", naam: ["De zilveren bal", "The silver ball"],
    tekst: ["Raak de drie witte doelen allemaal twee keer. Bij de eerste keer gaat het lampje knipperen, daarna blijft het aan. Dan is de zilveren bal in het midden 20 miljoen waard.", "Hit all three white targets twice. The first hit makes the light flash, the second keeps it on. Then the silver ball in the middle is worth 20 million."],
    stappen: [
      { zeg: ["Nog één wit doel te gaan.", "One white target to go."], schot: "wit-2", doe: (s) => { schoon(s); s.multi.stop(); s.letters.zet(2); s.wit.stand = [2, 1, 2]; } },
      { zeg: ["Nu recht omhoog, op de zilveren bal.", "Now straight up, at the silver ball."], schot: "bal", doe: (s) => s.zilverbal.aan() },
    ],
  },
  {
    id: "genius", icon: "boek", punt: "genius", naam: ["OK, WOW, GENIUS", "OK, WOW, GENIUS"],
    tekst: ["Elk schot in deze gang is een letter. Je spelt OK, WOW, GOOD, SUPER en GENIUS, van 5 tot 25 miljoen. GOOD geeft ook een extra bal. Het vraagteken geeft een verrassing.", "Every shot up this lane is a letter. You spell OK, WOW, GOOD, SUPER and GENIUS, from 5 to 25 million. GOOD also gives an extra ball. The question mark is a mystery award."],
    stappen: [
      { zeg: ["De laatste letter van WOW: 10 miljoen.", "The last letter of WOW: 10 million."], schot: "genius", doe: (s) => { schoon(s); Object.assign(s.woord, { i: 1, n: 2 }); } },
      { zeg: ["Twee keer de zijhelling zet het vraagteken aan.", "Two side ramps light the question mark."], schot: "genius", doe: (s) => { schoon(s); s.mystery.aan(); } },
    ],
  },
  {
    id: "walker", icon: "omlaag", punt: "ramp-l", naam: ["Captain Walker", "Captain Walker"],
    tekst: ["Schiet vijf keer de linker helling op. Dan vliegt het vliegtuig 20 tellen uit. Elke helling is een bom: links 5 miljoen, de zijhelling 10 miljoen.", "Shoot the left ramp five times. Then the plane takes off for 20 seconds. Every ramp drops a bomb: 5 million on the left, 10 million on the side ramp."],
    stappen: [
      { zeg: ["Dit is de vijfde keer...", "This is the fifth time..."], schot: "ramp-l", doe: (s) => { schoon(s); s.multi.stop(); Object.assign(s.walk, { n: 4, nodig: 5 }); } },
      { zeg: ["Bommen los! De spinners zijn nu ook meer waard.", "Bombs away! The spinners are worth more now too."], schot: "ramp-l", doe: (s) => { if (!s.bommen.loopt) s.bommen.start(); } },
    ],
  },
  {
    id: "wizard", icon: "beker", punt: "u-wizard", naam: ["Pinball Wizard", "Pinball Wizard"],
    tekst: ["Het eindspel. Speel alle twaalf de opdrachten en schiet nog een keer in een gat. Je krijgt zes ballen en alles wat je raakt is 1 miljoen waard.", "The finale. Play all twelve modes and shoot a hole once more. You get six balls and everything you hit is worth 1 million."],
    stappen: [
      { zeg: ["Alle twaalf gespeeld: het midden van de vlag knippert.", "All twelve played: the center of the flag is flashing."], punt: DOEK, doe: (s) => { schoon(s); s.multi.stop(); s.alles(); } },
      { zeg: ["Nog één keer het gat in...", "Into the hole one more time..."], schot: "scoop-r", doe: (s) => { s.alles(); s.union.aan(); } },
      { zeg: ["Op de echte kast schuift er nu een klep voor je flippers. Je speelt dan blind.", "On the real game a shield now covers your flippers. You play blind."], speel: true, duur: 7, doe: (s) => { if (!s.wizard.loopt) s.wizard.start(); } },
    ],
  },
];
