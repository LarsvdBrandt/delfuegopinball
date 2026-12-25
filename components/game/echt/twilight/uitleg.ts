import type { Onderdeel } from "../tafel";
import { PANELEN, type Staat } from "./tafel";

const DEUR = { x: 279, y: 749, r: 122 }, VELD = { x: 104, y: 440, r: 92 };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: "oranje", naam: ["Afschieten", "The plunge"],
    tekst: ["Schiet heel zacht. Rood is 2 miljoen, oranje 5 miljoen, geel 10 miljoen. Te hard? Dan valt de bal in het gat en krijg je maar 1 miljoen.", "Plunge very softly. Red is 2 million, orange 5 million, yellow 10 million. Too hard? The ball drops in the hole for just 1 million."],
    stappen: [
      { zeg: ["Rood, oranje, geel: hoe verder, hoe beter.", "Red, orange, yellow: the further, the better."], punt: { x: 566, y: 564, r: 54 }, doe: (s) => s.eerste(true) },
      { zeg: ["Zacht: de bal haalt net geel.", "Soft: the ball just reaches yellow."], punt: "geel", bal: [566, 700, 0, -578], doe: (s) => s.eerste(true), duur: 4.5 },
      { zeg: ["Te hard: de bal valt in het gat.", "Too hard: the ball drops in the hole."], punt: { x: 566, y: 494, r: 30 }, bal: [566, 700, 0, -720], doe: (s) => s.eerste(true), duur: 3.5 },
    ],
  },
  {
    id: "deur", icon: "schema", punt: DEUR, naam: ["De deur", "The door"],
    tekst: ["Op de deur staan 14 opdrachten. De linker helling zet de piano klaar, de rechter de gokkast. Schiet daarin en een opdracht begint.", "The door holds 14 modes. The left ramp lights the piano, the right ramp the slot machine. Shoot a lit one to start a mode."],
    stappen: [
      { zeg: ["Elk raam is een opdracht. Het raam dat knippert is aan de beurt.", "Each window is a mode. The flashing one is next."], punt: DEUR },
      { zeg: ["De rechter helling zet de gokkast klaar.", "The right ramp lights the slot machine."], schot: "helling-r", doe: (s) => { s.gok.uit(); s.piano.uit(); } },
      { zeg: ["Schiet in de gokkast. Die kiest een opdracht voor je.", "Shoot the slot machine. It picks a mode for you."], schot: "gokkast", doe: (s) => s.gok.aan() },
      { zeg: ["De piano start het raam dat knippert.", "The piano starts the flashing window."], schot: "piano", doe: (s) => { s.gespeeld[0] = true; s.wijzer.n = 4; s.piano.aan(); } },
    ],
  },
  {
    id: "multiball", icon: "bal", punt: "slot", naam: ["Drie ballen", "Three balls"],
    tekst: ["De linker helling geeft GUM, de rechter BALL. Schiet dan in het slot, rechts achterin. Start daarna op de linker helling met drie ballen.", "The left ramp gives GUM, the right ramp BALL. Then shoot the lock at the back right. After that, the left ramp starts three balls."],
    stappen: [
      { zeg: ["Links omhoog voor GUM...", "Up the left for GUM..."], schot: "helling-l" },
      { zeg: ["...rechts omhoog voor BALL.", "...up the right for BALL."], schot: "helling-r", doe: (s) => s.kauwgom.zet(1) },
      { zeg: ["Het slot is open. Leg er een bal in.", "The lock is open. Put a ball in it."], schot: "slot", doe: (s) => s.slot.aan() },
      { zeg: ["Nu weer links omhoog: drie ballen!", "Now up the left again: three balls!"], schot: "helling-l", duur: 8, doe: (s, k) => { k.g.locked.slot = 1; s.start.aan(); } },
    ],
  },
  {
    id: "jackpot", icon: "kroon", punt: "piano", naam: ["Jackpot", "Jackpot"],
    tekst: ["Schiet in de piano met de flipper linksboven. Eén bal in het slot is 15 miljoen, twee is 40 miljoen. Elk 5-miljoendoel doet er 5 miljoen bij. De camera zet hem weer aan.", "Shoot the piano with the upper left flipper. One ball in the lock makes it 15 million, two make it 40. Each 5 Million target adds 5 million. The camera relights it."],
    stappen: [
      { zeg: ["De rechter helling brengt de bal naar de flipper linksboven.", "The right ramp drops the ball at the upper left flipper."], punt: { x: 200, y: 462, r: 50 }, doe: (s, k) => { s.multi.loopt = true; k.multi = s.multi; } },
      { zeg: ["Schiet hem zo de piano in: jackpot!", "Shoot it straight into the piano: jackpot!"], schot: "piano", doe: (s, k) => { s.multi.loopt = true; k.multi = s.multi; s.multi.licht(); } },
      { zeg: ["De doelen met een 5 maken de jackpot hoger.", "The targets marked 5 raise the jackpot."], schot: "vijf-1", doe: (s, k) => { s.multi.loopt = true; k.multi = s.multi; } },
    ],
  },
  {
    id: "automaat", icon: "opnieuw", punt: "spiraal-r", naam: ["De ballenautomaat", "The ball machine"],
    tekst: ["Na GUM en BALL ruil je rechts buitenom een bal. Is het de witte? Die is lichter en sneller. Schiet hem weer rechtsom: drie ballen.", "After GUM and BALL, the right orbit swaps your ball. Is it the white one? It's lighter and faster. Shoot it up the same way: three balls."],
    stappen: [
      { zeg: ["Rechts buitenom: je krijgt een bal uit de automaat.", "Around the right: you get a ball from the machine."], schot: "spiraal-r", doe: (s) => { s.geladen.n = 0; s.automaat.aan(); } },
      { zeg: ["De witte bal! Schiet hem terug.", "The white ball! Shoot it back."], schot: "spiraal-r", doe: (s) => s.wit.aan() },
      { zeg: ["Drie ballen, en alles telt extra.", "Three balls, and everything scores extra."], speel: true, duur: 7, doe: (s) => s.mania.start() },
    ],
  },
  {
    id: "kleinveld", icon: "steek", punt: VELD, naam: ["Het kleine veld", "The mini playfield"],
    tekst: ["Bij 3 lifters, en bij elke 10, brandt de rechter helling. Boven duw je de bal met magneten. Haal in 10 tellen het gat voor dubbele punten.", "At 3 hitchhikers, and at every 10, the right ramp lights. Up there you move the ball with magnets. Reach the hole in 10 seconds for double points."],
    stappen: [
      { zeg: ["Een lifter tel je in het baantje links, boven de bumpers.", "Hitchhikers are counted in the lane on the left, above the bumpers."], punt: "lift", bal: [330, 540, -900, 40], doe: (s) => { s.eerste(false); s.lifters.n = 2; }, duur: 3 },
      { zeg: ["De rechter helling brandt.", "The right ramp is lit."], schot: "helling-r", doe: (s) => s.macht.aan() },
      { zeg: ["Je flipperknoppen zijn nu magneten: links en rechts.", "Your flipper buttons are magnets now: left and right."], punt: VELD, duur: 9, doe: (s) => s.zelf() },
    ],
  },
  {
    id: "klok", icon: "klok", punt: "klok", naam: ["De klok", "The clock"],
    tekst: ["Raak het doel tussen de hellingen. Elke keer brandt er een doel van 5 miljoen. Alle zeven aan? Dan is de klok 10 miljoen waard.", "Hit the target between the ramps. Each hit lights a 5 million target. All seven lit? The clock is worth 10 million."],
    stappen: [
      { zeg: ["Raak de klok: er gaat een 5 aan.", "Hit the clock: a 5 lights up."], schot: "klok" },
      { zeg: ["Raak dat doel voor 5 miljoen.", "Hit that target for 5 million."], schot: "vijf-1", doe: (s) => s.vijf.zet(1) },
      { zeg: ["Alle zeven branden. De klok is nu 10 miljoen.", "All seven are lit. The clock is now 10 million."], schot: "klok", doe: (s) => s.vijf.zet(7) },
    ],
  },
  {
    id: "extrabal", icon: "plus", punt: "extra", naam: ["Extra bal", "Extra ball"],
    tekst: ["De linker helling en het slot geven elk een robot. Bij acht robots brandt de extra bal in het slot, rechts achterin.", "The left ramp and the lock each give you a robot. At eight robots the extra ball is lit at the lock, back right."],
    stappen: [
      { zeg: ["Zeven robots. Nog één keer links omhoog.", "Seven robots. One more time up the left."], schot: "helling-l", doe: (s) => { s.robots.n = 7; } },
      { zeg: ["De ster brandt: pak de extra bal in het slot.", "The star is lit: get the extra ball at the lock."], schot: "slot", doe: (s) => { s.robots.n = 8; s.extra.aan(); } },
    ],
  },
  {
    id: "eindspel", icon: "finish", punt: "raadsel", naam: ["Het eindspel", "The final mode"],
    tekst: ["Alle 14 opdrachten gespeeld? Het volgende schot in de piano of gokkast geeft zes ballen. Bijna alles brandt en ballen komen steeds terug.", "Played all 14 modes? The next piano or slot machine shot gives you six balls. Nearly everything is lit and lost balls keep coming back."],
    stappen: [
      { zeg: ["De deur is vol. Schiet in de gokkast.", "The door is full. Shoot the slot machine."], schot: "gokkast", doe: (s) => { s.gespeeld.fill(true, 0, PANELEN.length); s.gok.aan(); } },
      { zeg: ["Zes ballen! Raak zoveel je kunt.", "Six balls! Hit as much as you can."], speel: true, duur: 9, doe: (s) => s.zone.start() },
    ],
  },
];
