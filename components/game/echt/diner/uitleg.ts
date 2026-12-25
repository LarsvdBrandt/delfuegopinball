import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const KLOK = { x: 284, y: 862, r: 128 }, GASTEN = { x: 284, y: 748, r: 132 };
/** Alle klanten op de laatste na bediend, en die wacht alleen nog op zijn chili. */
const bijna = (s: Staat) => { s.bediend.splice(0, 5, true, true, true, true, false); s.gedaan.splice(0, 2, true, false); };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: { x: 566, y: 389, r: 76 }, naam: ["Afschieten", "The plunge"],
    tekst: ["Bij het afschieten loopt een lampje rond. Komt de bal bovenin het bakje als 150 brandt, dan krijg je 150.000 punten keer je balnummer.", "A light moves up and down as you plunge. If the ball reaches the saucer at the top while 150 is lit, you get 150,000 points times your ball number."],
    stappen: [
      { zeg: ["Wacht op het goede moment...", "Wait for the right moment..."], punt: { x: 566, y: 389, r: 76 }, doe: (_, k) => { k.begin = true; }, bal: [260, 80, -160, 0], duur: 0.3 },
      { zeg: ["...en de bal rolt in het bakje bovenin.", "...and the ball rolls into the saucer at the top."], punt: "boven", doe: (_, k) => { k.begin = true; }, bal: [260, 80, -160, 0], duur: 3 },
    ],
  },
  {
    id: "klanten", icon: "spelers", punt: GASTEN, naam: ["Vijf klanten", "Five customers"],
    tekst: ["Elke klant wil twee dingen. Voor het eerste gooi je links de drie doelen om, voor het tweede de drie in het midden. Elke klant geeft aan het eind van je bal 1% van je score als fooi.", "Each customer wants two things. Knock down the three targets on the left for one, the three in the center for the other. Every customer tips 1% of your score when the ball ends."],
    stappen: [
      { zeg: ["Haji wil wortelbier en een hotdog. Het bier staat er al.", "Haji wants a root beer and a hot dog. The beer is done."], punt: { x: 268, y: 494, r: 80 }, doe: (s, k) => { s.gedaan[0] = true; s.rek[1].zet([0, 2]); k.g.gate("midden-1", false); k.g.gate("midden-3", false); } },
      { zeg: ["Nog één doel voor de hotdog.", "One more target for the hot dog."], schot: "midden-2" },
      { zeg: ["Haji is klaar. Het volgende bord knippert.", "Haji is served. The next plate is flashing."], punt: GASTEN },
    ],
  },
  {
    id: "dinetime", icon: "kroon", punt: KLOK, naam: ["Dine-Time", "Dine-Time"],
    tekst: ["Alle vijf bediend? Schiet binnen 15 tellen door de baan met de spinner. Je krijgt een miljoen voor elk uur op de klok, tot 12 miljoen.", "All five served? Shoot the spinner lane within 15 seconds. You get a million for every hour on the clock, up to 12 million."],
    stappen: [
      { zeg: ["Buck wacht nog op zijn chili. De klok staat op 6.", "Buck is still waiting for his chili. The clock says 6."], punt: KLOK, doe: (s, k) => { bijna(s); s.uur.n = 6; s.rek[1].zet([0, 1]); k.g.gate("midden-1", false); k.g.gate("midden-2", false); } },
      { zeg: ["Chili klaar...", "Chili's up..."], schot: "midden-3" },
      { zeg: ["Snel door de spinner!", "Quick, through the spinner!"], schot: "baan", doe: (s) => { s.uur.n = 6; s.dine.aan(15); } },
      { zeg: ["Zes miljoen, en de klok begint opnieuw.", "Six million, and the clock starts over."], punt: KLOK },
    ],
  },
  {
    id: "multiball", icon: "bal", punt: "slot", naam: ["Twee ballen", "Two balls"],
    tekst: ["De rechter helling naar de koffiekop geeft letters van DINER. Is het woord af, dan gaat links het slot open. Leg daar een bal in en schiet de volgende door de spinner.", "The right ramp to the cup gives letters of DINER. Finish the word and the lock opens on the left. Put a ball in it and shoot the next one through the spinner."],
    stappen: [
      { zeg: ["DINER staat er. LOCK brandt.", "DINER is spelled. LOCK is lit."], punt: { x: 134, y: 484, r: 66 }, doe: (s) => s.slot.aan() },
      { zeg: ["Leg de bal in het slot.", "Put the ball in the lock."], schot: "slot" },
      { zeg: ["Nu door de spinner...", "Now through the spinner..."], schot: "baan" },
      { zeg: ["...en je speelt met twee ballen.", "...and you're playing with two balls."], speel: true, duur: 6 },
    ],
  },
  {
    id: "spitsuur", icon: "stopwatch", punt: "rush-1", naam: ["Beat the Rush", "Beat the Rush"],
    tekst: ["Schiet tijdens de multiball door de spinner: dat is Rush 1. Raak dan binnen 20 tellen Rush 2, het gat rechts. Daarna zijn beide hellingen 500.000 waard.", "During multiball, shoot the spinner: that's Rush 1. Then hit Rush 2, the hole on the right, within 20 seconds. After that both ramps score 500,000."],
    stappen: [
      { zeg: ["Rush 1 is binnen. Lampje 2 knippert.", "Rush 1 is done. Light 2 is flashing."], punt: "rush-2", doe: (s) => { s.multi.loopt = true; s.haast.aan(20); } },
      { zeg: ["Rechts in het gat...", "Into the hole on the right..."], schot: "special", doe: (s) => s.haast.aan(20) },
      { zeg: ["...en elke helling is 500.000 waard.", "...and every ramp is worth 500,000."], schot: "kop", doe: (s) => { s.multi.loopt = true; s.spits.n = 2; } },
    ],
  },
  {
    id: "koffie", icon: "opnieuw", punt: { x: 286, y: 92, z: 50, r: 84 }, naam: ["Stir the Cup", "Stir the Cup"],
    tekst: ["Gaat LOCK aan, schiet dan snel nog eens naar de kop. De bal tolt rond in de koffie: 250.000 tot 2,5 miljoen. Je bent dan wel je letters van DINER kwijt.", "When LOCK lights, quickly shoot the cup again. The ball spins around in the coffee: 250,000 to 2.5 million. But you do lose your DINER letters."],
    stappen: [
      { zeg: ["De blauwe pijl met het kopje brandt.", "The blue arrow with the cup is lit."], punt: "roer", doe: (s) => s.roer.aan(20) },
      { zeg: ["Rondje door de koffie!", "A lap through the coffee!"], schot: "kop", doe: (s) => s.roer.aan(20) },
    ],
  },
  {
    id: "kassa", icon: "munt", punt: "kassa", naam: ["De kassa", "Cash register"],
    tekst: ["Haal de linker helling steeds binnen 10 tellen opnieuw. Het begint op 20.000 en groeit met 20.000. Bij 100.000 brandt een extra ball op de grill.", "Keep making the left ramp within 10 seconds. It starts at 20,000 and grows by 20,000. At 100,000 an extra ball is lit at the grill."],
    stappen: [
      { zeg: ["Vier keer achter elkaar gehaald.", "Four in a row."], punt: { x: 62, y: 300, r: 58 }, doe: (s) => s.zetKassa(4) },
      { zeg: ["De vijfde is 100.000 waard...", "The fifth is worth 100,000..."], schot: "kassa", doe: (s) => { s.slot.uit(); s.zetKassa(4); } },
      { zeg: ["...en hier haal je de extra ball.", "...and here you collect the extra ball."], schot: "grill", doe: (s) => s.extra.aan() },
    ],
  },
  {
    id: "eat", icon: "plus", punt: "eat-2", naam: ["E-A-T", "E-A-T"],
    tekst: ["Rol door de drie baantjes bovenin. Je bonus gaat omhoog, de hellingen serveren iets te eten en onderin brandt een baantje dat de klok een uur verder zet.", "Roll through the three lanes at the top. Your bonus goes up, the ramps serve food, and an inlane lights that moves the clock on by an hour."],
    stappen: [
      { zeg: ["Nog één letter.", "One more letter."], punt: "eat-2", doe: (s) => s.eat.zet([0, 2]), bal: [286, 118, 0, 0], duur: 1.4 },
      { zeg: ["Onderin brandt nu een baantje voor de klok.", "Now an inlane is lit for the clock."], punt: "dt-l", doe: (s) => { s.verder.forEach((v) => v.uit()); s.verder[0].aan(); }, bal: [83, 740, 0, 60], duur: 3 },
    ],
  },
  {
    id: "special", icon: "schud", punt: "special", naam: ["Today's Special", "Today's Special"],
    tekst: ["Rolt de bal door de linker binnenbaan, dan brandt rechts even het gat. Schiet erin voor een verrassing: punten, een klant, een uur of een extra ball.", "When the ball rolls through the left inlane, the hole on the right lights briefly. Shoot it for a surprise: points, a customer, an hour or an extra ball."],
    stappen: [
      { zeg: ["De gele pijl rechts brandt een paar tellen.", "The yellow arrow on the right is lit for a few seconds."], punt: "vandaag", doe: (s) => s.vandaag.aan(20) },
      { zeg: ["Rechts in het gat!", "Into the hole on the right!"], schot: "special", doe: (s) => s.vandaag.aan(20) },
    ],
  },
];
