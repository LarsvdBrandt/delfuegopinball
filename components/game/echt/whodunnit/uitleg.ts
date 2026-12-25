import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const M = 1_000_000, KAARTEN = { x: 284, y: 890, r: 122 }, KNOPPEN = { x: 287, y: 533, r: 104 };
export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "taxi", icon: "zoek", punt: "taxi-2", naam: ["Aanwijzingen", "Clues"],
    tekst: ["Raak de vier doelen T-A-X-I links. Compleet? Dan heb je een aanwijzing: de eerste is 10 miljoen waard, elke volgende 10 miljoen meer. Bij vijf in één zaak brandt een extra bal.", "Hit the four T-A-X-I targets on the left. Complete them for a clue: the first is worth 10 million, each next one 10 million more. Five in one case lights an extra ball."],
    stappen: [
      { zeg: ["Alleen de X mist nog.", "Only the X is missing."], punt: { x: 104, y: 512, z: 8, r: 78 }, doe: (s) => s.taxi.zet([0, 1, 3]) },
      { zeg: ["Raak hem.", "Hit it."], schot: "taxi-3" },
      { zeg: ["Een aanwijzing! Nu gaat de telefoon.", "A clue! Now the phone is ringing."], punt: "telefoon", doe: (s) => { if (!s.vraag.is) s.vraag.aan(); } },
    ],
  },
  {
    id: "telefoon", icon: "bel", punt: "telefoon", naam: ["De telefoon", "The telephone"],
    tekst: ["Na een aanwijzing schiet je in de telefoon om een verdachte te ondervragen. De volgende keer wijs je iemand aan. Fout is niet erg: je krijgt 20, dan 30, dan 40 miljoen.", "After a clue, shoot the telephone to question a suspect. The next time you accuse someone. A wrong guess is fine: it pays 20, then 30, then 40 million."],
    stappen: [
      { zeg: ["Wie knippert is verdacht. Het vaste lampje is het slachtoffer.", "Flashing means suspect. The steady light is the victim."], punt: KAARTEN, doe: (s) => { s.verdacht(2); s.vraag.aan(); } },
      { zeg: ["Bel om de volgende te ondervragen.", "Call to question the next one."], schot: "telefoon", doe: (s) => { s.verdacht(2); s.vraag.aan(); } },
      { zeg: ["Eén over. Wijs hem aan!", "One left. Make your accusation!"], schot: "telefoon", doe: (s) => { s.verdacht(1); s.wie.aan(); } },
    ],
  },
  {
    id: "jacht", icon: "stopwatch", punt: "trein", naam: ["De achtervolging", "The chase"],
    tekst: ["Heb je de juiste? Dan heb je 15 tellen voor de rechter helling of de linker baan, let op welke knippert. Schiet daarna meteen in de telefoon: de prijs zakt van 100 naar 25 miljoen.", "Got the right one? You have 15 seconds for the right ramp or the left orbit, whichever flashes. Then shoot the phone right away: its value drops from 100 to 25 million."],
    stappen: [
      { zeg: ["De taxi neemt de rechter helling.", "The taxi takes the right ramp."], punt: "trein", doe: (s) => { s.rit.trein.aan(20); }, duur: 2.4 },
      { zeg: ["Erachteraan!", "Follow it!"], schot: "trein", doe: (s) => { s.rit.trein.aan(20); } },
      { zeg: ["En nu snel de telefoon.", "And now the phone, quickly."], schot: "telefoon", doe: (s) => { s.waarde.n = 100 * M; s.haast.aan(24); } },
    ],
  },
  {
    id: "dak", icon: "kroon", punt: "etage-10", naam: ["Op het dak", "On the roof"],
    tekst: ["Vier ballen tegelijk. Elk groot schot geeft een jackpot, zo hoog als wat je bij de telefoon hebt gepakt. Daarna begint een nieuwe zaak.", "Four balls at once. Every major shot scores a jackpot, as high as the value you collected at the phone. After that a new case begins."],
    stappen: [
      { zeg: ["Alle pijlen knipperen. Elk schot is raak.", "All the arrows are flashing. Every shot counts."], punt: { x: 290, y: 430, r: 250 }, doe: (s) => { s.waarde.n = 80 * M; s.dak.loopt = true; } },
      { zeg: ["Vier ballen, 80 miljoen per schot.", "Four balls, 80 million a shot."], speel: true, duur: 8, doe: (s) => { s.waarde.n = 80 * M; s.dak.loopt = false; s.dak.start(); } },
    ],
  },
  {
    id: "lift", icon: "schema", punt: "stop", naam: ["De lift", "The elevator"],
    tekst: ["Drie gangen in het midden: links gaat de lift omhoog, rechts omlaag, en in het midden stap je uit. Elke verdieping heeft een eigen prijs. Voor het penthouse heb je de sleutel rechts nodig.", "Three lanes in the center: left takes the elevator up, right takes it down, and the middle gets you out. Every floor has its own award. The penthouse needs the key target on the right."],
    stappen: [
      { zeg: ["De lift staat op 2. Schiet links om te stijgen.", "The elevator is on 2. Shoot left to go up."], schot: "op", doe: (s) => { s.nu.n = 2; } },
      { zeg: ["Op 3 ligt bewijs van 25 miljoen. Stap uit.", "Floor 3 holds evidence worth 25 million. Get out."], schot: "stop", doe: (s) => { s.gehad.clear(); s.nu.n = 3; } },
      { zeg: ["In het penthouse is elk schot 20 tellen lang 10 miljoen meer waard.", "In the penthouse every shot is worth 10 million more, for 20 seconds."], punt: KNOPPEN, doe: (s) => { s.nu.n = 9; s.feest.start(); } },
    ],
  },
  {
    id: "kelder", icon: "samen", punt: "etage-0", naam: ["De kelder", "The basement"],
    tekst: ["Ga met de lift naar B en stap uit: drie ballen. De roulettebaan en het riool geven steeds de jackpot. Die begint op 75 miljoen en groeit 1 miljoen per bumper, het hele spel door.", "Take the elevator to B and get out: three balls. The roulette lane and the sewer always score the jackpot. It starts at 75 million and grows 1 million per bumper, all game long."],
    stappen: [
      { zeg: ["De lift staat in de kelder.", "The elevator is in the basement."], punt: KNOPPEN, doe: (s) => { s.gehad.clear(); s.nu.n = 0; } },
      { zeg: ["Uitstappen...", "Get out..."], schot: "stop", doe: (s) => { s.gehad.clear(); s.nu.n = 0; } },
      { zeg: ["...en rechts schieten voor jackpots.", "...and shoot the right side for jackpots."], speel: true, duur: 8, doe: (s) => { if (!s.kelder.loopt) s.kelder.start(); } },
    ],
  },
  {
    id: "gokkast", icon: "schud", punt: "rol-2", naam: ["De gokkast", "The slot machine"],
    tekst: ["Bij een brandende 7 draaien de drie rollen: bij de telefoon, de roulettebaan of het riool. Drie dezelfde is een prijs. Heb je er twee, schiet dan snel op iets wat knippert.", "A lit 7 spins the three reels: at the phone, the roulette lane or the sewer. Three of a kind wins an award. If you get two, quickly shoot anything that flashes."],
    stappen: [
      { zeg: ["Twee keer BAR. Een derde is 100 miljoen.", "Two BARs. A third is worth 100 million."], punt: { x: 287, y: 636, r: 112 }, doe: (s) => s.tweede("bars") },
      { zeg: ["Het riool knippert ook. Erin!", "The sewer is flashing too. Shoot it!"], schot: "riool", doe: (s) => s.tweede("bars") },
    ],
  },
  {
    id: "roulette", icon: "munt", punt: "roulette", naam: ["Roulette", "Roulette"],
    tekst: ["Schiet de rechter baan één keer om de roulette aan te zetten, en nog eens om in te zetten. De spinner kiest het bedrag. Rood of zwart: win je, dan krijg je je inzet erbij, anders ben je hem kwijt.", "Shoot the right lane once to light roulette, and again to place a bet. The spinner picks the amount. Red or black: win and you gain your bet, lose and it's gone."],
    stappen: [
      { zeg: ["De roulette brandt, en je speelt op rood.", "Roulette is lit, and you're on red."], punt: "roulette", doe: (s, k) => { s.inzet.aan(); s.spinRou.uit(); k.g.score = 200 * M; } },
      { zeg: ["Draaien maar.", "Give it a spin."], schot: "roulette", doe: (s, k) => { s.inzet.aan(); s.spinRou.uit(); k.g.score = 200 * M; } },
      { zeg: ["Win of verlies: je bonus telt daarna een keer extra.", "Win or lose, your bonus multiplier goes up by one."], punt: "inzet" },
    ],
  },
];
