import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const SCENES = { x: 296, y: 470, r: 150 }, TELLER = { x: 284, y: 905, r: 88 };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: { x: 397, y: 122, r: 84 }, naam: ["Afschieten", "The plunge"],
    tekst: ["Bovenin brandt P, K of E. Schuif dat lampje met je flippers naar het baantje waar de bal valt. Raak? Dan krijg je punten en een cadeau.", "P, K or E is lit at the top. Use your flippers to move that light to the lane where the ball will drop. Get it right for points and a gift."],
    stappen: [
      { zeg: ["De bal komt over de boog en valt bovenin.", "The ball comes over the top and drops in."], punt: "pke-p", bal: [390, 52, -760, 90], doe: (s, k) => { k.begin = true; k.g.gate("klep", true); s.kiesBaan(0); }, duur: 0.5 },
      { zeg: ["Het lampje klopt: raak!", "The light matches: got it!"], punt: "pke-p", doe: (_, k) => { k.begin = true; }, duur: 3.2 },
    ],
  },
  {
    id: "slimer", icon: "schud", punt: "slimer", naam: ["Slimer", "Slimer"],
    tekst: ["Raak het doel achter het woord GHOST. Slimer zakt omlaag. Geef hem drie klappen, dan gaan de scènes aan.", "Hit the target behind the word GHOST. Slimer drops down. Hit him three times and the scenes light up."],
    stappen: [
      { zeg: ["Eerst het doel in het midden.", "First the target in the middle."], schot: "ghost" },
      { zeg: ["Daar is hij! Twee klappen gehad, nog één.", "There he is! Two hits down, one to go."], schot: "slimer", doe: (s) => { s.naarBeneden(); s.klap.n = 2; } },
      { zeg: ["Weg. Nu knipperen het linker gat, de linker helling en de rechterlus.", "Gone. The left hole, left ramp and right loop are now flashing."], punt: SCENES, doe: (s) => { s.scenesAan(); }, duur: 4 },
    ],
  },
  {
    id: "scenes", icon: "tv", punt: SCENES, naam: ["De scènes", "The scenes"],
    tekst: ["Start een scène uit de film: linker gat, linker helling of rechterlus. Raak daarna steeds een schot dat knippert. Drie scènes klaar? Dan brandt de extra bal.", "Start a scene from the movie: left hole, left ramp or right loop. Then keep hitting a flashing shot. Finish three scenes and extra ball is lit."],
    stappen: [
      { zeg: ["De linker helling start We Got One.", "The left ramp starts We Got One."], schot: "trap-l", doe: (s) => { s.scenesAan(); } },
      { zeg: ["Eerst een schot links...", "First a shot on the left..."], schot: "links", doe: (s) => { s.zetScene(2, 0); } },
      { zeg: ["...dan een rechts...", "...then one on the right..."], schot: "lus", doe: (s) => { s.zetScene(2, 1); } },
      { zeg: ["...en weer links. Klaar!", "...and left again. Done!"], schot: "trap-l", doe: (s) => { s.zetScene(2, 2); } },
    ],
  },
  {
    id: "super", icon: "kroon", punt: "super", naam: ["Superjackpot", "Super jackpot"],
    tekst: ["Brandt de rode lamp? Schiet dan snel de linker helling op. Elke bal begint hij op 5 miljoen. De spinner links maakt hem hoger, tot 30 miljoen.", "Is the red light on? Quickly shoot the left ramp. It starts at 5 million each ball. The spinner on the left raises it, up to 30 million."],
    stappen: [
      { zeg: ["Laat de spinner draaien: de prijs gaat omhoog.", "Spin the spinner: the value goes up."], schot: "links" },
      { zeg: ["De rode lamp knippert. De linker helling op!", "The red light is flashing. Up the left ramp!"], schot: "trap-l", doe: (s) => { s.superAan(); } },
    ],
  },
  {
    id: "opslag", icon: "bal", punt: "opslag", naam: ["Drie ballen", "Three balls"],
    tekst: ["Brandt de groene lamp? Schiet drie keer de linker helling op. Dan speel je met drie ballen. Raak elk schot met een spook en de superjackpot gaat aan.", "Is the green light on? Shoot the left ramp three times. Now you play with three balls. Hit every shot with a ghost to light the super jackpot."],
    stappen: [
      { zeg: ["De groene lamp brandt. Twee ballen liggen al vast.", "The green light is on. Two balls are already locked."], punt: "opslag", doe: (s) => { s.open.n = 1; s.vast.n = 2; } },
      { zeg: ["Nummer drie...", "Number three..."], schot: "trap-l", doe: (s) => { s.open.n = 1; s.vast.n = 2; } },
      { zeg: ["...en daar gaan ze. Elk knipperend spook is een jackpot.", "...and off they go. Every flashing ghost is a jackpot."], speel: true, duur: 7 },
    ],
  },
  {
    id: "spoken", icon: "doel", punt: TELLER, naam: ["Spoken vangen", "Catching ghosts"],
    tekst: ["Een wit lampje bij een pijl is een spook. Raak dat schot en je hebt hem. Onderin zie je hoeveel je er hebt: bij 20, 40, 60, 80 en 100 gebeurt er iets.", "A white light at an arrow is a ghost. Hit that shot to catch it. The lights near the flippers keep count: something happens at 20, 40, 60, 80 and 100."],
    stappen: [
      { zeg: ["Al 19 gevangen. Bij de rechterlus zit er nog een.", "19 caught already. There's another one at the right loop."], schot: "lus", doe: (s) => { s.zetSpoken(["lus"]); s.vangst.n = 19; } },
      { zeg: ["Dat is 20! Het linker gat geeft nu drie cadeaus.", "That's 20! The left hole now gives three gifts."], schot: "bib", doe: (s) => { s.gids.aan(); } },
    ],
  },
  {
    id: "boeken", icon: "boek", punt: "boeken", naam: ["De boeken", "The books"],
    tekst: ["Raak de losse bal twee keer binnen tien tellen. Er komen twee doelen omhoog. Sla ze allebei om, weer binnen tien tellen, en de superjackpot gaat aan.", "Hit the loose ball twice within ten seconds. Two targets pop up. Knock both down, again within ten seconds, to light the super jackpot."],
    stappen: [
      { zeg: ["Eén keer raak. Nu snel nog eens.", "One hit. Quickly, once more."], schot: "boeken", doe: (s) => { s.beurt.n = 0; s.boek.aan(12); } },
      { zeg: ["Daar staan de twee broers. Links eerst...", "There are the two brothers. Left one first..."], schot: "broer-l", doe: (s) => { s.broers(); } },
      { zeg: ["...en dan rechts. Allebei gevangen!", "...then the right one. Both caught!"], schot: "broer-r" },
    ],
  },
  {
    id: "keer", icon: "plus", punt: "maal-3x", naam: ["Alles keer zes", "Everything times six"],
    tekst: ["Raak de drie doelen links, en daarna drie keer de ballen erboven. Nu knipperen 2X en 3X bij de linker helling. Raak ze: samen tellen je punten zes keer.", "Hit the three targets on the left, then the balls above them three times. Now 2X and 3X flash at the left ramp. Hit both: your points count six times."],
    stappen: [
      { zeg: ["De drie ballen: nog één keer raken.", "The three balls: one more hit."], schot: "ballen", doe: (s) => { s.prijs.splice(0, 4, false, true, false, false); s.stoot.n = 2; } },
      { zeg: ["2X knippert. Raak!", "2X is flashing. Hit it!"], schot: "maal-2x", doe: (s) => { s.maal.forEach((x) => x.aan(30)); } },
      { zeg: ["En 3X erbij: alles telt nu zes keer.", "Add 3X: everything now counts six times."], schot: "maal-3x", doe: (s) => { s.maal[1].aan(30); } },
    ],
  },
];
