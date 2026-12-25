import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const KAART = { x: 304, y: 690, r: 150 };
/** Tri-Ball loopt al, in deze ronde. */
const bezig = (s: Staat, fase: number) => { s.tri.loopt = true; s.hap.uit(); s.opdracht.uit(); s.fase.n = fase; };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: "vizier", naam: ["Afschieten", "The plunge"],
    tekst: ["Schiet af als de dino in het vizier loopt. Dat is 2 miljoen bij bal 1, 3 bij bal 2 en 4 bij bal 3, en de bumpers zijn meteen meer waard.", "Launch when the dinosaur walks into the crosshairs. It's worth 2 million on ball 1, 3 on ball 2 and 4 on ball 3, and the bumpers score more too."],
    stappen: [
      { zeg: ["Hier lopen de lampjes over de kaart. Op de echte kast loopt de dino op het scherm.", "Here the lights walk across the map. On the real machine the dinosaur walks on the display."], punt: KAART, doe: (s, k) => { s.toon.n = 1; k.g.single().held = 9; } },
      { zeg: ["Brandt het midden? Schiet!", "Is the middle one lit? Fire!"], punt: "vizier", bal: [566, 900, 0, -1700], doe: (s, k) => { s.toon.n = 0; k.prijs("SKILL SHOT", 2_000_000, "skill", true, "flits"); s.popAan(); }, duur: 3.4 },
    ],
  },
  {
    id: "opdrachten", icon: "schema", punt: "controle", naam: ["Control Room", "Control Room"],
    tekst: ["Schiet in de Control Room en er start een opdracht. Er zijn er elf, de bumpers kiezen welke. Hij brandt aan het begin van elke bal. Weer aan? Raak de Power Shed.", "Shoot the Control Room to start a mode. There are eleven, and the bumpers choose which one. It's lit at the start of each ball. Relight it at the Power Shed."],
    stappen: [
      { zeg: ["Dit is de Control Room. De eerste opdracht is altijd STAMPEDE.", "This is the Control Room. The first mode is always STAMPEDE."], punt: "controle" },
      { zeg: ["Schiet erin...", "Shoot it..."], schot: "controle", doe: (s) => s.opdracht.aan() },
      { zeg: ["...en 20 tellen lang levert alles wat je raakt 300.000 op, en steeds meer.", "...and for 20 seconds everything you hit scores 300,000, and more each time."], speel: true, duur: 5 },
      { zeg: ["Daarna zet de Power Shed hem weer aan.", "Then the Power Shed relights it."], schot: "schuur", doe: (s) => s.opdracht.uit() },
    ],
  },
  {
    id: "dinos", icon: "doel", punt: "her-2", naam: ["Zes dino's", "Six dinosaurs"],
    tekst: ["Raak alle dinodoelen: drie links, vijf in het midden en twee rechts. Zijn de zes dino's compleet, dan staat Tri-Ball klaar. Bij bal 2 en 3 krijg je er drie cadeau.", "Hit all the dinosaur targets: three left, five center, two right. Complete the six dinosaurs and Tri-Ball is ready. On balls 2 and 3 you get three of them for free."],
    stappen: [
      { zeg: ["Op de kaart zie je welke dino's je hebt. Er mist er nog een, rechts.", "The map shows which dinosaurs you have. One is missing, on the right."], punt: KAART, doe: (s) => s.doelrij.zet(9) },
      { zeg: ["Raak hem...", "Hit it..."], schot: "gal", doe: (s) => { s.opdracht.uit(); s.doelrij.zet(9); } },
      { zeg: ["...en de T-Rex heeft honger.", "...and the T-Rex is hungry."], punt: "trex" },
    ],
  },
  {
    id: "triball", icon: "bal", punt: "trex", naam: ["Tri-Ball", "Tri-Ball"],
    tekst: ["Voer een bal aan de T-Rex en je speelt met drie ballen. De helling is nu 15 miljoen, de lus 30 miljoen. Die lus schiet je met de flipper rechtsboven.", "Feed the T-Rex a ball and you play with three. The ramp is now worth 15 million, the upper loop 30 million. Shoot that loop with the upper right flipper."],
    stappen: [
      { zeg: ["Alle dino's compleet? Schiet in het gat voor de T-Rex.", "All dinosaurs done? Shoot the hole in front of the T-Rex."], schot: "trex", doe: (s) => { s.opdracht.uit(); s.doelrij.zet(10); s.hap.aan(); } },
      { zeg: ["Drie ballen! De helling is 15 miljoen...", "Three balls! The ramp is worth 15 million..."], schot: "helling", doe: (s) => { bezig(s, 1); s.potH.aan(); s.potL.aan(); } },
      { zeg: ["...en de lus is 30 miljoen.", "...and the loop is worth 30 million."], schot: "lus", doe: (s) => { bezig(s, 2); s.potL.aan(); } },
    ],
  },
  {
    id: "chaos", icon: "vuur", punt: "chaos-3", naam: ["CHAOS", "CHAOS"],
    tekst: ["Na een jackpot haal je de vijf letters van CHAOS en komen er zes ballen. Spel CHAOS nog eens, voer de T-Rex, en de superjackpot is 100 miljoen per bal.", "After a jackpot, collect the five letters of CHAOS to get six balls. Spell CHAOS again, feed the T-Rex, and the super jackpot is worth 100 million per ball."],
    stappen: [
      { zeg: ["Nog één letter. Op de echte kast geeft de rode knop je er één keer per potje alle letters.", "One letter to go. On the real machine the red button gives you all the letters, once per game."], punt: "chaos-5", doe: (s) => { bezig(s, 2); s.chaos.zet(4); } },
      { zeg: ["De S ligt bij de Power Shed.", "The S is at the Power Shed."], schot: "schuur", doe: (s) => { bezig(s, 2); s.chaos.zet(4); } },
      { zeg: ["Zes ballen!", "Six balls!"], speel: true, duur: 5 },
      { zeg: ["CHAOS nog eens gespeld en de T-Rex gevoerd? Dan is de helling een superjackpot.", "CHAOS spelled again and the T-Rex fed? Then the ramp is a super jackpot."], schot: "helling", doe: (s) => { bezig(s, 5); s.potH.aan(); s.potL.aan(); } },
    ],
  },
  {
    id: "raptorkuil", icon: "opnieuw", punt: "kuil", naam: ["Raptorkuil", "Raptor Pit"],
    tekst: ["De kuil gooit de bal keihard terug, maar mis je hem, dan krijg je hem nog een keer. Raak de kuil snel opnieuw: dan telt alles van net er weer bij op.", "The pit throws the ball back very fast, but if you lose it you get it back. Hit the pit again quickly and everything you just scored is added on top."],
    stappen: [
      { zeg: ["De eerste keer is 2 miljoen.", "The first time is worth 2 million."], schot: "kuil", doe: (s) => s.opdracht.uit() },
      { zeg: ["Knippert de rode driehoek? Meteen nog eens!", "Is the red triangle flashing? Go again right away!"], schot: "kuil", doe: (s) => s.gevaar.aan(9) },
    ],
  },
  {
    id: "ei", icon: "plus", punt: "ei", naam: ["Het ei", "The egg"],
    tekst: ["Na 3 tikken komt het eerste ei uit: 5 miljoen. Dan kost het 4, 5 en 6 tikken, voor 10 miljoen, 15 miljoen en een extra bal. Bij het vierde ei start ook een balregen.", "The first egg hatches after 3 hits: 5 million. Then it takes 4, 5 and 6 hits, for 10 million, 15 million and an extra ball. The fourth egg also starts a rain of balls."],
    stappen: [
      { zeg: ["Twee keer geraakt. De derde tik breekt het ei.", "Hit twice. The third hit cracks the egg."], schot: "ei", doe: (s) => { s.opdracht.uit(); s.tik.n = 2; } },
      { zeg: ["Drie eieren verder. Nu nog één tik...", "Three eggs later. Just one more hit..."], schot: "ei", doe: (s) => { s.uitgekomen.n = 3; s.tik.n = 5; } },
      { zeg: ["...en 25 tellen lang geeft elke tik 5 miljoen en een bal erbij.", "...and for 25 seconds every hit scores 5 million and adds a ball."], schot: "ei", doe: (s) => s.mania.start() },
    ],
  },
  {
    id: "dna", icon: "schud", punt: "bunker", naam: ["Mr. DNA", "Mr. DNA"],
    tekst: ["Haal drie keer de helling en er ligt een verrassing in de bunker linksonder: punten, een extra bal of alles klaar voor Tri-Ball. Daarna kost het 5, 7 en 9 keer.", "Make the ramp three times and a surprise waits in the bunker, lower left: points, an extra ball or Tri-Ball made ready. After that it takes 5, 7 and 9 ramps."],
    stappen: [
      { zeg: ["Twee keer gehaald. Nog één.", "Two ramps made. One more."], schot: "helling", doe: (s) => { s.opdracht.uit(); s.hellingen.n = 2; } },
      { zeg: ["Pak je verrassing. Op de echte kast kies je zelf uit drie.", "Collect your surprise. On the real machine you pick one of three."], schot: "bunker", doe: (s) => { s.opdracht.uit(); s.dna.aan(); } },
    ],
  },
  {
    id: "systeem", icon: "finish", punt: { x: 284, y: 900, r: 110 }, naam: ["System Failure", "System Failure"],
    tekst: ["Alle elf opdrachten gehad? Schiet dan nog eens in de Control Room: zes ballen, 45 tellen lang komt elke bal terug, en alles wat je raakt is 1 miljoen.", "Played all eleven modes? Shoot the Control Room once more: six balls, every ball comes back for 45 seconds, and everything you hit is worth 1 million."],
    stappen: [
      { zeg: ["Alle elf lampjes branden.", "All eleven lights are on."], punt: { x: 284, y: 900, r: 110 }, doe: (s) => s.gespeeld.zet(11) },
      { zeg: ["Nu de Control Room...", "Now the Control Room..."], schot: "controle", doe: (s) => { s.gespeeld.zet(11); s.opdracht.aan(); } },
      { zeg: ["...en het hele park gaat plat.", "...and the whole park shuts down."], speel: true, duur: 7 },
    ],
  },
];
