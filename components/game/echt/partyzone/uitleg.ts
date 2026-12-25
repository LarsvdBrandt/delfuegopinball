import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const TANK = { x: 248, y: 790, r: 128 }, GASTEN = { x: 396, y: 440, r: 78 }, PRIJZEN = { x: 446, y: 664, r: 88 };
const huisje = { x: 503, y: 264, z: 40, r: 72 };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: "prijs", naam: ["Afschieten", "The plunge"],
    tekst: ["Schiet de bal niet te hard en niet te zacht, dan valt hij in het schuine baantje naast B-O-P. Dat is de Door Prize: een miljoen, en elke keer een miljoen meer.", "Not too hard and not too soft, and the ball drops into the slanted lane next to B-O-P. That's the Door Prize: a million, and a million more every time."],
    stappen: [
      { zeg: ["De ster knippert. Hier moet hij in.", "The star is flashing. That's where it should go."], punt: "prijs", doe: (_, k) => { k.begin = true; }, bal: [368, 84, 0, 0], duur: 0.4 },
      { zeg: ["Raak! Een miljoen bij de deur.", "Got it! A million at the door."], punt: "prijs", duur: 3 },
    ],
  },
  {
    id: "gasten", icon: "spelers", punt: huisje, naam: ["Nodig drie gasten uit", "Invite three guests"],
    tekst: ["Elke bal in het paarse huisje is een gast. Bij drie gasten begint Happy Hour, met twee ballen. Daarna telt alles dubbel tot je bal voorbij is. De volgende keer moet je eerst een verzoeknummer halen.", "Every ball in the purple cottage is a guest. Three guests start Happy Hour, with two balls. After that everything counts double until your ball ends. Next time you need a song request first."],
    stappen: [
      { zeg: ["Twee gasten zijn er al.", "Two guests are already here."], punt: GASTEN, doe: (s) => { s.gasten.n = 2; s.passen.n = 1; } },
      { zeg: ["Nog één bal in het huisje...", "One more ball in the cottage..."], schot: "huis", doe: (s) => { s.gasten.n = 2; s.passen.n = 1; } },
      { zeg: ["...en het feest begint met twee ballen.", "...and the party starts with two balls."], speel: true, duur: 7 },
    ],
  },
  {
    id: "bigbang", icon: "vuur", punt: TANK, naam: ["De Big Bang", "The Big Bang"],
    tekst: ["In Happy Hour vul je de raket bij de dansvloer en de komiek. Is hij boven de 7 miljoen, schiet dan een bal in de raket: 10 miljoen. De tweede bal is de Big Bang: 20 tot 50 miljoen.", "During Happy Hour you fuel the rocket at the dance lane and the comic. Once it goes past 7 million, shoot a ball into the rocket: 10 million. The second ball is the Big Bang: 20 to 50 million."],
    stappen: [
      { zeg: ["De meter staat vol en BIG BANG knippert.", "The meter is full and BIG BANG is flashing."], punt: "knal", doe: (s) => { s.multi.loopt = true; s.zetKnal(); } },
      { zeg: ["Er ligt al een bal in. Nu de tweede!", "One ball is already in. Now the second!"], schot: "slot", doe: (s, k) => { s.multi.loopt = true; s.zetKnal(); k.g.locked.slot = 1; } },
      { zeg: ["Knal! En je speelt gewoon door.", "Bang! And you just keep playing."], speel: true, duur: 5 },
    ],
  },
  {
    id: "raket", icon: "grafiek", punt: "raket", naam: ["De Rock-It", "The Rock-It"],
    tekst: ["Met één bal is de linker helling elke keer 100.000 meer waard, tot 2 miljoen. Na 6 keer brandt er een extra ball, en na 14 keer nog een.", "With one ball, the left ramp is worth 100,000 more every time, up to 2 million. After 6 shots an extra ball is lit, and after 14 another one."],
    stappen: [
      { zeg: ["Vijf keer geraakt. De zesde komt eraan.", "Five so far. Here comes the sixth."], schot: "raket", doe: (s) => { s.ozon.n = 5; } },
      { zeg: ["Het rondje brandt: de volgende is een extra ball.", "The circle is lit: the next one is an extra ball."], punt: "extra", doe: (s) => s.extra.aan() },
    ],
  },
  {
    id: "komiek", icon: "schud", punt: "komiek", naam: ["De komiek", "The comic"],
    tekst: ["Raak alle drie de HA doelen en de komiek brandt even. Aan het begin van je spel brandt hij al. Hij geeft een verrassing: punten, meer bonus, een tijdje overal 100.000, of meteen twee ballen.", "Hit all three HA targets and the comic lights for a moment. He starts your game lit. He gives a surprise: points, more bonus, a while of 100,000 for everything, or two balls right away."],
    stappen: [
      { zeg: ["Nog één keer HA.", "One more HA."], schot: "ha-3", doe: (s) => { s.grap.uit(); s.ha.zet(2); } },
      { zeg: ["Nu snel naar de komiek.", "Now quickly to the comic."], schot: "komiek", doe: (s) => s.grap.aan(20) },
    ],
  },
  {
    id: "verzoek", icon: "geluid", punt: "verzoek", naam: ["Verzoeknummers", "Song requests"],
    tekst: ["Raak de twee doelen in het midden en schiet dan in het gat ertussen: 250.000. Draait de dj net zijn lievelingsplaat, dan krijg je 5 miljoen en de keer daarna nog meer.", "Hit the two targets in the center, then shoot the hole between them: 250,000. If the DJ happens to be playing his favorite record, you get 5 million, and more the next time."],
    stappen: [
      { zeg: ["Nog één doel.", "One more target."], schot: "vraag-2", doe: (s) => s.vraag.zet(1) },
      { zeg: ["De dj draait zijn lievelingsplaat. In het gat!", "The DJ is playing his favorite. Into the hole!"], schot: "verzoek", doe: (s) => { s.noot.aan(); s.dj.aan(20); } },
    ],
  },
  {
    id: "dansen", icon: "bal", punt: "dans", naam: ["Danswedstrijd", "Dance contest"],
    tekst: ["Rol bovenin door B, O en P. Je bonus gaat omhoog en de dansvloer brandt. Schiet erin en elke tik van een bumper is 100.000 waard, tot er 5 tellen geen bumper geraakt is.", "Roll through B, O and P at the top. Your bonus goes up and the dance lane lights. Shoot it and every bumper hit is worth 100,000, until 5 seconds pass without one."],
    stappen: [
      { zeg: ["Alleen de O nog.", "Only the O is left."], punt: "bop-2", doe: (s) => s.bop.zet([0, 2]), bal: [266, 88, 0, 0], duur: 1.4 },
      { zeg: ["De discobal knippert. Schiet door deze baan.", "The disco ball is flashing. Shoot this lane."], schot: "dans", doe: (s) => s.vloer.aan() },
      { zeg: ["Alle bumpers 100.000!", "All bumpers 100,000!"], punt: { x: 266, y: 232, r: 92 }, duur: 3 },
    ],
  },
  {
    id: "payoff", icon: "munt", punt: "payoff", naam: ["Helemaal losgaan", "Way out of control"],
    tekst: ["Raak de vier doelen rechts en schiet dan in de baan erachter. Eerst is dat 5 miljoen, daarna bumpers van een miljoen, dan 10 tellen alles keer tien. Ook zonder licht is hij miljoenen waard.", "Hit the four targets on the right, then shoot the lane behind them. First it's 5 million, then million-point bumpers, then 10 seconds of everything times ten. Even unlit it's worth millions."],
    stappen: [
      { zeg: ["Alle vier geraakt: 5 miljoen brandt.", "All four hit: 5 million is lit."], punt: PRIJZEN, doe: (s) => s.payoff.aan() },
      { zeg: ["Schiet achter de doelen langs.", "Shoot in behind the targets."], schot: "payoff", doe: (s) => s.payoff.aan() },
      { zeg: ["De tweede keer zijn dit de bumpers.", "The second time, it's the bumpers."], punt: "wat-2" },
    ],
  },
  {
    id: "eten", icon: "beker", punt: "hap-2", naam: ["Eten, drinken, lachen", "Eat, Drink, B. Merry"],
    tekst: ["Raak de vijf doelen links. Dan is de raket 1 miljoen waard, daarna de komiek 2 miljoen en het midden 3 miljoen. Voor de laatste twee heb je maar een paar tellen.", "Hit the five targets on the left. Then the rocket is worth 1 million, after that the comic 2 million and the center 3 million. You only get a few seconds for the last two."],
    stappen: [
      { zeg: ["Eerst eten: de raket.", "Eat first: the rocket."], schot: "raket", doe: (s) => s.eten.aan() },
      { zeg: ["Dan drinken: de komiek.", "Then drink: the comic."], schot: "komiek", doe: (s) => { s.grap.uit(); s.drank.aan(20); } },
      { zeg: ["En lachen: het midden.", "And be merry: the center."], schot: "verzoek", doe: (s) => { s.noot.uit(); s.vrolijk.aan(20); } },
    ],
  },
];
