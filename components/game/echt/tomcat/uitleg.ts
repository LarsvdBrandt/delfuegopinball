import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const BAAN = { x: 512, y: 424, r: 84 }, KILLS = { x: 284, y: 900, r: 112 };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "tomcat", icon: "doel", punt: "hoog-2", naam: ["TOMCAT", "TOMCAT"],
    tekst: ["TOM is rood, CAT is blauw. De letters staan bovenin en nog eens aan de zijkant. Is het woord af, dan mag je een bal klaarzetten: schiet hem door de rechter baan.", "TOM is red, CAT is blue. The letters are at the top and again on the sides. Finish the word and you can lock a ball: shoot it through the right orbit."],
    stappen: [
      { zeg: ["Nog één letter: de O.", "One letter to go: the O."], punt: "hoog-2", doe: (s) => s.letters.zet([0, 2, 3, 4, 5]) },
      { zeg: ["Raak hem met de flipper bovenin, dat is het veiligst.", "Hit it with the upper flipper, that's the safest."], schot: "hoog-2" },
      { zeg: ["Rechts knippert nu het rode lampje. Daar mag een bal in.", "The red light is flashing on the right. A ball can go in there."], punt: "slot", doe: (s) => { s.plek.n = 1; } },
    ],
  },
  {
    id: "multiball", icon: "bal", punt: BAAN, naam: ["Vier ballen", "Four balls"],
    tekst: ["Schiet drie ballen door de rechter baan, ze wachten links in de tunnel. Voor elke bal spel je TOMCAT, op je laatste bal telt het voor twee. Schiet dan nog eens: vier ballen.", "Shoot three balls through the right orbit, they wait in the tunnel on the left. Spell TOMCAT for each one, on your last ball it counts for two. Then shoot once more: four balls."],
    stappen: [
      { zeg: ["In de tunnel liggen er al drie klaar.", "Three are already waiting in the tunnel."], punt: { x: 66, y: 210, r: 96 }, doe: (_, k) => { k.g.locked.dek = 3; } },
      { zeg: ["De vierde maakt ze los...", "The fourth sets them free..."], schot: "baan-r" },
      { zeg: ["...en je speelt met vier ballen.", "...and you're playing with four balls."], speel: true, duur: 7 },
    ],
  },
  {
    id: "jackpot", icon: "kroon", punt: "pijl-baan-r", naam: ["Jackpot", "Jackpot"],
    tekst: ["Schiet tijdens de multiball drie keer door de rechter baan: 150.000, 250.000 en dan de jackpot vanaf 703.850. De stand blijft staan voor je volgende multiball.", "During multiball, shoot the right orbit three times: 150,000, 250,000 and then the jackpot from 703,850. Your progress is kept for the next multiball."],
    stappen: [
      { zeg: ["Twee veilige landingen gehad. De jackpot brandt.", "Two safe landings done. The jackpot is lit."], punt: BAAN, doe: (s) => { s.stap.n = 2; s.multi.loopt = true; s.landing.aan(); } },
      { zeg: ["Nog één keer door de rechter baan!", "Once more through the right orbit!"], schot: "baan-r" },
    ],
  },
  {
    id: "yagov", icon: "finish", punt: "yagov", naam: ["Yagov", "Yagov"],
    tekst: ["De linker baan geeft een kill, van A tot en met G. De achtste is Yagov zelf: 250.000 punten en een extra ball. Let op: de bal komt keihard terug op je rechter flipper.", "The left orbit scores a kill, from A to G. The eighth is Yagov himself: 250,000 points and an extra ball. Watch out: the ball comes back very fast at your right flipper."],
    stappen: [
      { zeg: ["Zeven kills. Alleen Yagov is nog over.", "Seven kills. Only Yagov is left."], punt: KILLS, doe: (s) => s.kill.zet(7) },
      { zeg: ["Raak! Een extra ball.", "Got him! An extra ball."], schot: "yagov" },
    ],
  },
  {
    id: "lus", icon: "opnieuw", punt: { x: 316, y: 150, r: 150 }, naam: ["De lus", "The loop"],
    tekst: ["Vlieg een rondje door de lus. Brandt het gele lampje bij de ingang, dan gaat je bonus een stap omhoog, tot 8x. Bij 8x brandt links een extra ball.", "Fly a lap through the loop. If the yellow light at the entrance is lit your bonus goes up a step, up to 8x. At 8x an extra ball is lit on the left."],
    stappen: [
      { zeg: ["Links brandt geel. Door naar 8x.", "Yellow is lit on the left. On to 8x."], punt: "vlieg-l", doe: (s, k) => { k.bonusKeer = 7; s.vlieg[0].aan(); } },
      { zeg: ["Rondje bovenlangs...", "A lap around the top..."], schot: "lus-l" },
      { zeg: ["8x, en de extra ball brandt.", "8x, and the extra ball is lit."], punt: "extra", doe: (s) => s.extra.aan() },
    ],
  },
  {
    id: "streak", icon: "vuur", punt: "heet", naam: ["Hot Streak", "Hot Streak"],
    tekst: ["Raak meteen na een lus een letter bovenin. De eerste is 10.000 waard, en elke volgende 10.000 meer, tot 150.000.", "Hit a letter at the top right after a loop. The first is worth 10,000 and each one after that 10,000 more, up to 150,000."],
    stappen: [
      { zeg: ["Net een lus gevlogen: de letters knipperen.", "Just flew a loop: the letters are flashing."], punt: { x: 306, y: 210, r: 112 }, doe: (s) => { s.heet.aan(20); s.reeks.n = 4; } },
      { zeg: ["Snel, nu is een letter 50.000 waard.", "Quick, now a letter is worth 50,000."], schot: "hoog-5", doe: (s) => { s.heet.aan(20); s.reeks.n = 4; } },
    ],
  },
  {
    id: "start", icon: "pijl", punt: "in-l", naam: ["Launch Bonus", "Launch Bonus"],
    tekst: ["Rolt de bal door de linker binnenbaan, schiet dan meteen door de rechter baan. Dat geeft 50.000, en elke keer 50.000 meer, tot 250.000.", "If the ball rolls through the left inlane, shoot the right orbit straight away. That scores 50,000, and 50,000 more each time, up to 250,000."],
    stappen: [
      { zeg: ["De bal komt door de linker binnenbaan.", "The ball comes through the left inlane."], punt: { x: 83, y: 800, r: 56 }, bal: [83, 750, 0, 60], duur: 1.6 },
      { zeg: ["Meteen rechtsboven in!", "Straight up the right side!"], schot: "baan-r", doe: (s) => s.start.aan(20) },
    ],
  },
  {
    id: "redder", icon: "uit", punt: "kick", naam: ["Rescue", "Rescue"],
    tekst: ["Verlies je de bal links, dan schiet Rescue hem achter TOM langs weer het veld op, één keer per bal. Raak het verlichte cijfer in het midden om hem weer aan te zetten.", "If you lose the ball on the left, Rescue shoots it back behind the TOM targets, once per ball. Hit the lit number in the middle to switch it on again."],
    stappen: [
      { zeg: ["De gele driehoek brandt: Rescue staat klaar.", "The yellow triangle is lit: Rescue is ready."], punt: { x: 41, y: 810, r: 70 }, bal: [41, 766, 0, 60], doe: (s) => s.kick.aan(), duur: 3 },
      { zeg: ["Raak daarna het cijfer dat brandt.", "Then hit the number that is lit."], punt: { x: 304, y: 500, r: 120 } },
    ],
  },
];
