import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const RASTER = { x: 442, y: 142, z: 58, r: 100 }, KNOP = { x: 281, y: 852, r: 98 }, BOVENIN = { x: 192, y: 166, z: 6, r: 92 };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: "boven-2", naam: ["Afschieten", "The plunge"],
    tekst: ["Bovenin knippert één van de drie baantjes. Met de flipperknoppen schuif je dat lampje onder de bal. Goed gemikt is 25 miljoen, en elke volgende keer meer.", "One of the three lanes at the top is flashing. Use the flipper buttons to move that light under the ball. It's worth 25 million, and more every time."],
    stappen: [
      { zeg: ["De bal is onderweg. Schuif het lampje naar het goede baantje.", "The ball is on its way. Move the light to the right lane."], punt: BOVENIN, bal: [566, 900, 0, -1640], duur: 1.9, doe: (s, k) => { k.begin = true; k.g.gate("klep", true); s.knipper(2); k.na(1, () => s.knipper(1)); } },
      { zeg: ["Raak! De vierde keer is het al 95 miljoen.", "Got it! The fourth time it's worth 95 million."], punt: BOVENIN, duur: 3 },
    ],
  },
  {
    id: "opdrachten", icon: "download", punt: KNOP, naam: ["Vijf opdrachten", "Five modes"],
    tekst: ["Schiet in de middenbaan als de pijl knippert. De opdracht die op dat moment brandt, begint. Je krijgt 25 tellen om de knipperende schoten te raken.", "Shoot the center lane when its arrow is flashing. The mode that is lit at that moment starts. You get 25 seconds to hit the flashing shots."],
    stappen: [
      { zeg: ["Het licht springt steeds naar een andere opdracht.", "The light keeps jumping to another mode."], punt: KNOP, doe: (s) => s.start.aan() },
      { zeg: ["Schiet in de middenbaan...", "Shoot the center lane..."], schot: "midden", doe: (s) => { s.start.aan(); s.slot.uit(); } },
      { zeg: ["Dit is UPLOAD: raak de twee hellingen en de twee buitenbanen.", "This is UPLOAD: hit both ramps and both outer loops."], schot: "ramp-r", doe: (s) => { s.vijf.forEach((m) => m.stop()); s.upload.start(); } },
    ],
  },
  {
    id: "hand", icon: "slot", punt: RASTER, naam: ["De grijphand", "The hand"],
    tekst: ["Na de start van een opdracht knipperen er groene pijlen. Schiet daar en de metalen hand pakt je bal. Jij kiest het vak, en elk vak heeft een eigen prijs.", "Once a mode has started, green arrows flash. Shoot there and the metal hand grabs your ball. You choose the slot, and every slot has its own award."],
    stappen: [
      { zeg: ["Drie schoten staan open voor de hand.", "Three shots are open for the hand."], punt: "midden", doe: (s) => { s.start.uit(); s.slot.aan(); } },
      { zeg: ["De bal gaat langs de spinner omhoog...", "The ball goes up past the spinner..."], schot: "draai", doe: (s) => { s.start.uit(); s.slot.aan(); } },
      { zeg: ["Kies een vak. Op de echte kast stuur je de hand, hier schuif je het lampje.", "Pick a slot. On the real game you steer the hand, here you move the light."], punt: RASTER, duur: 4.6, doe: (s, k) => { for (const t of [0.7, 1.3, 1.9]) k.na(t, () => s.schuif(1)); } },
    ],
  },
  {
    id: "multiball", icon: "kroon", punt: "vak-5", naam: ["Drie ballen en jackpots", "Three balls and jackpots"],
    tekst: ["Drie ballen in het raster en ze komen alle drie los. Elk vak hoort bij een schot: daar zit de jackpot. Liggen ze op een rij, dan is elke jackpot driedubbel.", "Three balls in the grid and all three are released. Every slot belongs to a shot: that's where the jackpot is. In a row? Then every jackpot is worth triple."],
    stappen: [
      { zeg: ["Er liggen er al twee. Vak 9 maakt de rij af.", "Two are in. Slot 9 completes the row."], punt: RASTER, doe: (s) => { s.start.uit(); s.vakken.splice(0, 9, 0, 4); Object.assign(s.kies, { aan: true, vak: 8 }); } },
      { zeg: ["Vak 5 hoort bij de rechter helling. Op een rij is dat 150 miljoen.", "Slot 5 belongs to the right ramp. In a row that's 150 million."], schot: "ramp-r", doe: (s) => { s.kies.aan = false; s.vakken.splice(0, 9, 0, 4, 8); s.multi.loopt = s.multi.brandt = true; } },
      { zeg: ["Drie ballen, drie plekken met een jackpot.", "Three balls, three places with a jackpot."], speel: true, duur: 7, doe: (s) => s.multi.start() },
    ],
  },
  {
    id: "spike", icon: "pijl", punt: "spies-3", naam: ["Throwing Spike", "Throwing Spike"],
    tekst: ["De linker helling brengt de bal bij je linker flipper. Schiet dan binnen 5 tellen op de rechter helling of de rechter baan. Zes keer, en elke keer een andere prijs.", "The left ramp feeds your left flipper. Then shoot the right ramp or right loop within 5 seconds. Six times, with a different award every time."],
    stappen: [
      { zeg: ["Eerst de linker helling...", "First the left ramp..."], schot: "ramp-l" },
      { zeg: ["...en dan snel de rechter.", "...then quickly the right one."], schot: "ramp-r", doe: (s) => { s.spies.n = 2; s.gooi.aan(20); } },
      { zeg: ["De derde prijs is de beste: elke draai van de spinner is nu 10 miljoen bonus.", "The third award is the best: every spin of the spinner is now 10 million bonus."], schot: "draai", doe: (s) => { s.spies.n = 3; s.miljoen.aan(); s.slot.uit(); } },
    ],
  },
  {
    id: "yakuza", icon: "stopwatch", punt: "ramp-l", naam: ["Yakuza Strike", "Yakuza Strike"],
    tekst: ["Raak elke helling drie keer. Dan is 35 tellen lang elk schot raak. Schiet snel: een treffer begint op 60 miljoen en zakt naar 25 miljoen.", "Hit each ramp three times. Then every shot scores for 35 seconds. Shoot fast: a hit starts at 60 million and drops to 25 million."],
    stappen: [
      { zeg: ["De rode driehoeken tellen mee. Er mist er nog één, links.", "The red triangles keep count. One to go, on the left."], punt: "rood-l-2", doe: (s) => { s.rood[0].zet(2); s.rood[1].zet(3); } },
      { zeg: ["De laatste...", "The last one..."], schot: "ramp-l" },
      { zeg: ["Nu is alles raak, zo vaak je wilt.", "Now everything scores, as often as you like."], schot: "ramp-r", doe: (s) => { if (!s.yakuza.loopt) s.yakuza.start(); } },
    ],
  },
  {
    id: "bob", icon: "plus", punt: "bob", naam: ["Crazy Bob's", "Crazy Bob's"],
    tekst: ["Opdracht gehaald? Haal bij Bob 200 miljoen en een power item op. Is er niets bezig, dan zet Bob de volgende opdracht voor je klaar.", "Finished a mode? Collect 200 million and a power item at Bob's. If nothing is running, Bob gets the next mode ready for you."],
    stappen: [
      { zeg: ["De pijl knippert: er ligt iets voor je klaar.", "The arrow is flashing: something is waiting for you."], punt: "bob", doe: (s) => s.bob.aan() },
      { zeg: ["Rustig mikken en ophalen.", "Take aim and collect it."], schot: "bob", doe: (s) => s.bob.aan() },
    ],
  },
  {
    id: "powerdown", icon: "finish", punt: "kracht", naam: ["Power Down", "Power Down"],
    tekst: ["Het eindspel. Speel alle vijf de opdrachten, verzamel 300 gigabytes en schiet in de middenbaan. Je krijgt vier ballen die steeds terugkomen, tot de stroom op is.", "The finale. Play all five modes, collect 300 gigabytes and shoot the center lane. You get four balls that keep coming back until the power runs out."],
    stappen: [
      { zeg: ["Alle vijf gespeeld en genoeg gigabytes: de rode driehoek knippert.", "All five played and enough gigabytes: the red triangle is flashing."], punt: KNOP, doe: (s) => { s.vijf.forEach((m) => { m.gespeeld = true; }); s.gb.n = 300; s.slot.uit(); s.start.aan(); } },
      { zeg: ["De middenbaan in...", "Into the center lane..."], schot: "midden" },
      { zeg: ["Alle schoten branden. Hoe eerder je raakt, hoe meer het oplevert.", "Every shot is lit. The sooner you hit, the more it scores."], speel: true, duur: 7, doe: (s) => { if (!s.neer.loopt) s.neer.start(); } },
    ],
  },
  {
    id: "redder", icon: "opnieuw", punt: { x: 41, y: 800, r: 60 }, naam: ["De redder", "Mnemonic Recovery"],
    tekst: ["Rolt je bal links weg terwijl het gele lampje brandt, dan krijg je hem terug. Dat werkt één keer. Raak het doel rechts, achter de gele lampjes, twee keer en hij staat weer klaar.", "If your ball drains on the left while the yellow light is on, you get it back. It works once. Hit the target on the right, behind the yellow lights, twice to light it again."],
    stappen: [
      { zeg: ["Het lampje brandt, dus de bal komt terug.", "The light is on, so the ball comes back."], punt: { x: 41, y: 810, r: 70 }, bal: [41, 766, 0, 60], doe: (s) => s.kick.aan(), duur: 4 },
      { zeg: ["Lampje uit? Het doel achter de gele lampjes zet hem weer aan.", "Light off? The target behind the yellow lights turns it back on."], schot: "geel", doe: (s) => { s.kick.uit(); s.geel.zet(1); } },
    ],
  },
];
