import type { Onderdeel } from "../tafel";
import { HOOFD, RASTER } from "./indeling";
import type { Staat } from "./tafel";

const KOP = { x: HOOFD[0], y: 190, z: 30, r: 78 }, TEMPEL = { x: 113, y: 160, z: 60, r: 106 }, VAKJES = { x: RASTER.x[1], y: RASTER.y[1], r: 76 }, KOLOM = { x: 338, y: 490, r: 96 }, BLOKKEN = { x: 284, y: 892, r: 88 };
/** Een multiball die al loopt, met deze jackpots nog aan. */
const loopt = (j: { m: { loopt: boolean; brandt: boolean }; vul(x?: readonly string[]): void }, brand?: readonly string[]) => { j.m.loopt = j.m.brandt = true; j.vul(brand); };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "luik", icon: "speel", punt: "luik", naam: ["Eerste schot en luik", "Skill shot and scoop"],
    tekst: ["Je eerste schot van rechts in het luik geeft 1 miljoen, en elke keer 1 miljoen meer. Later spel je daar BOZO. Van onderen maak je BELIEVE IT, OR en NOT! voor een raadselprijs.", "Your first shot into the side of the scoop is worth 1 million, plus 1 million more each time. Later that side spells BOZO. From below you collect BELIEVE IT, OR and NOT! for a mystery."],
    stappen: [
      { zeg: ["De flipper rechtsboven schiet zo in de zijkant van het luik.", "The upper right flipper shoots straight into the side of the scoop."], schot: "bozo", doe: (s) => { s.eerste.n = 1; s.skills.n = 0; } },
      { zeg: ["De zin is af. Van onderen in het luik voor je prijs.", "The phrase is complete. Shoot the scoop from below for your award."], schot: "luik", doe: (s) => { s.eerste.n = 0; s.zin.n = 3; } },
    ],
  },
  {
    id: "kop", icon: "oog", punt: KOP, naam: ["De stenen kop", "The stone head"],
    tekst: ["De middelste baan loopt in de mond van de kop. Daar liggen vijf prijzen op volgorde: punten, een weetje, de Bigfootpot, een open slot en een multiball. De eerste krijg je cadeau.", "The centre lane runs into the head's mouth. Five awards wait there in order: points, an odd fact, the Bigfoot value, a lit lock and multiball. The first one is a gift."],
    stappen: [
      { zeg: ["Het tweede plaatje knippert: een weetje met een puntenprijs.", "The second plate is flashing: an odd fact with a points award."], schot: "hoofd", doe: (s) => { s.kop.n = 1; s.kopAan.n = 1; } },
      { zeg: ["De vierde prijs opent het slot op de rechter helling.", "The fourth award lights the lock on the right ramp."], schot: "hoofd", doe: (s) => { s.kop.n = 3; s.kopAan.n = 1; } },
      { zeg: ["Knippert er niets? De middelste helling zet de volgende prijs klaar.", "Nothing flashing? The centre ramp lights the next award."], schot: "tempel", doe: (s) => { s.geweest.n = 1; s.kop.n = 0; s.kopAan.n = 0; s.slot.uit(); } },
    ],
  },
  {
    id: "multiball", icon: "samen", punt: "slotpijl", naam: ["Sloten en multiball", "Locks and multiball"],
    tekst: ["Leg twee ballen vast op de rechter helling en schiet dan in de kop: drie ballen. Beide hellingen en de bovenlus geven een jackpot. Elk beeldje dat je hebt maakt die 50.000 meer waard.", "Lock two balls on the right ramp, then shoot the head: three balls. Both ramps and the upper loop score a jackpot. Every idol you own adds 50,000 to it."],
    stappen: [
      { zeg: ["Het slot is open. De bal blijft boven op de helling liggen.", "The lock is lit. The ball stays up on the ramp."], schot: "rechts", doe: (s) => { s.slot.aan(); }, duur: 4 },
      { zeg: ["Twee ballen liggen vast. Nu nog de kop.", "Two balls are locked. Now shoot the head."], schot: "hoofd", doe: (s) => { s.slot.uit(); s.kop.n = 4; s.kopAan.n = 1; } },
      { zeg: ["Een jackpot op de bovenlus. Hij gaat uit als je hem pakt.", "A jackpot at the upper loop. It goes out once you collect it."], schot: "lus-boven", doe: (s) => { s.beeld.n = 6; loopt(s.gewoon); } },
    ],
  },
  {
    id: "super", icon: "beker", punt: "super", naam: ["Superjackpot", "Super jackpot"],
    tekst: ["Alle drie de jackpots gepakt? Dan brandt de superbaan, vlak boven de bovenlus. De bumpers kiezen de waarde: 1 tot 6 miljoen, elk één keer. De zevende start Frog Frenzy met vier ballen.", "Got all three jackpots? Then the super lane lights, just above the upper loop. The bumpers pick the value: 1 to 6 million, each one once. The seventh starts Frog Frenzy with four balls."],
    stappen: [
      { zeg: ["De bumpers wisselen steeds welk blok knippert. 1 geeft ook special, 2 ook een extra bal.", "The bumpers keep changing which block flashes. 1 also lights special, 2 also lights extra ball."], punt: BLOKKEN, doe: (s) => { s.superjack.aan(); s.blok.n = 0; s.keus.n = 1; }, duur: 4 },
      { zeg: ["Met de flipper rechtsboven in de superbaan.", "Use the upper right flipper for the super lane."], schot: "super", doe: (s) => { s.superjack.aan(); s.blok.n = 0; s.keus.n = 5; } },
      { zeg: ["Alle zes gehad: Frog Frenzy. Alles wat je raakt telt.", "All six done: Frog Frenzy. Everything you hit scores."], speel: true, duur: 6, doe: (s) => { if (!s.frog.m.loopt) s.frog.m.start(); } },
    ],
  },
  {
    id: "wereld", icon: "wereld", punt: KOLOM, naam: ["Reis om de wereld", "Around the world"],
    tekst: ["Schiet op de rechter helling: er gaat een werelddeel knipperen. De bumpers wisselen welk. Raak het schuifdoel om te beginnen. Haal je de opdracht, dan krijg je een letter van RIPLEYS.", "Shoot the right ramp and a continent starts flashing. The bumpers change which one. Hit the vary-target to begin. Finish the task and you earn a letter of RIPLEYS."],
    stappen: [
      { zeg: ["Eerst de rechter helling, dan knippert er een werelddeel.", "First the right ramp, then a continent flashes."], schot: "rechts", doe: (s) => { s.klaar.n = 0; s.slot.uit(); s.ripAan.uit(); } },
      { zeg: ["Het schuifdoel start de opdracht.", "The vary-target starts the task."], schot: "vari", doe: (s) => { s.gezien.n = 0b0011; s.welk.n = 0; s.klaar.n = 1; } },
      { zeg: ["Knippert er niets, dan spel je hier RIPOFF. Dat wordt een multiball op de rechter helling.", "Nothing flashing? Then you spell RIPOFF here, for a multiball at the right ramp."], schot: "vari", doe: (s) => { s.klaar.n = 0; s.rip.n = 5; } },
    ],
  },
  {
    id: "opdrachten", icon: "stopwatch", punt: "deel-4", naam: ["Zeven werelddelen", "Seven continents"],
    tekst: ["Asia, Australia, Europe en South America lopen op tijd. Africa, Antarctica en North America speel je met twee ballen en jackpots op de hellingen. Je kunt een tijdopdracht meenemen in een multiball.", "Asia, Australia, Europe and South America are timed. Africa, Antarctica and North America are played with two balls and ramp jackpots. You can bring a timed task into a multiball."],
    stappen: [
      { zeg: ["Asia: laat de twee spinners samen 25 keer draaien.", "Asia: get 25 spins from the two spinners."], schot: "lus-boven", doe: (s) => { s.azie.start(30); } },
      { zeg: ["Europe: raak zes grafstenen.", "Europe: hit six tombstones."], schot: "steen-2", doe: (s) => { s.azie.stop(); s.europa.start(30); s.europa.n = 3; } },
      { zeg: ["Africa: beide jackpots op? Het beeldje zet ze weer aan.", "Africa: both jackpots gone? The idol lights them again."], schot: "idool", doe: (s) => { s.europa.stop(); loopt(s.africa, []); } },
    ],
  },
  {
    id: "atlantis", icon: "kroon", punt: "ripley-4", naam: ["Atlantis", "Atlantis"],
    tekst: ["Zeven letters van RIPLEYS openen Atlantis op het schuifdoel. Je speelt met drie ballen om jackpots van 100.000 per juweel. Zijn ze op, dan zet de kop ze weer aan.", "Seven letters of RIPLEYS open Atlantis at the vary-target. You play three balls for jackpots of 100,000 per jewel. When they're gone, the head lights them again."],
    stappen: [
      { zeg: ["Alle letters branden. Het schuifdoel opent Atlantis.", "All letters are lit. The vary-target opens Atlantis."], schot: "vari", doe: (s) => { s.letter.zet(7); s.juweel.n = 11; s.klaar.n = 0; } },
      { zeg: ["Elf juwelen: elke jackpot is 1.100.000 waard.", "Eleven jewels: every jackpot is worth 1,100,000."], schot: "lus-boven", doe: (s) => { s.letter.leeg(); s.juweel.n = 11; loopt(s.atlantis); } },
      { zeg: ["Alle jackpots gepakt. De kop zet ze weer aan.", "All jackpots collected. The head lights them again."], schot: "hoofd", doe: (s) => { s.letter.leeg(); s.juweel.n = 11; loopt(s.atlantis, []); } },
    ],
  },
  {
    id: "tempel", icon: "schema", punt: TEMPEL, naam: ["De tempel", "The temple"],
    tekst: ["De middelste helling gaat de tempel in. De bal komt eruit bij A, B of C en vult een vakje met een juweel. Drie op een rij geeft een prijs. De rechter helling opent de poort naar B en C.", "The centre ramp leads into the temple. The ball leaves at A, B or C and fills a square with a jewel. Three in a row wins a prize. The right ramp opens the gate to B and C."],
    stappen: [
      { zeg: ["Het cijfer boven de uitgang wijst de rij aan. Dit wordt A3.", "The number above the exit picks the row. This will be A3."], schot: "tempel", doe: (s) => { s.open.n = 0; s.raster.n = 0b000001001; s.code[0] = 2; }, duur: 7 },
      { zeg: ["Kolom A was vol: 200.000 punten. B geeft een rondreis, C dubbele punten.", "Column A was full: 200,000 points. B starts a road trip, C doubles all scoring."], punt: VAKJES, doe: (s) => { s.raster.n = 0b010010100; }, duur: 4.5 },
      { zeg: ["Met de poort open rolt de bal vaak door B of C.", "With the gate open, the ball often leaves through B or C."], schot: "tempel", doe: (s) => { s.open.n = 1; s.raster.n = 0b000100010; }, duur: 7 },
    ],
  },
  {
    id: "beeldje", icon: "plus", punt: "idool", naam: ["Beeldjes en extra bal", "Idols and extra ball"],
    tekst: ["Raak het gouden beeldje linksonder. Hoe meer je er hebt, hoe hoger je jackpots in de gewone multiball. Bij 12 brandt de extra bal op het schuifdoel, bij 40 brandt special.", "Hit the golden idol at the lower left. The more you own, the bigger your jackpots in regular multiball. At 12 extra ball lights at the vary-target, at 40 special lights."],
    stappen: [
      { zeg: ["Nummer twaalf. Tel de lampjes op: 3, 4 en 5.", "Number twelve. Add up the lights: 3, 4 and 5."], schot: "idool", doe: (s) => { s.beeld.n = 11; } },
      { zeg: ["De extra bal brandt. Het schuifdoel geeft hem.", "Extra ball is lit. The vary-target collects it."], schot: "vari", doe: (s) => { s.klaar.n = 0; s.extra.aan(); } },
    ],
  },
];
