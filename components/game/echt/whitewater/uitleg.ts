import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const BOVEN = { x: 352, y: 262, z: 50, r: 150 }, RIVIER = { x: 278, y: 708, r: 168 }, KOLK = { x: 390, y: 672, r: 84 }, STER = { x: 242, y: 500, r: 46 };

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "bovenveld", icon: "flipper", punt: BOVEN, naam: ["Het bovenveld", "Upper playfield"],
    tekst: ["De afgeschoten bal rolt over het schuine veldje bovenin. De flipper daar gaat mee met de rechterknop. Schiet meteen in de waterval: 1 miljoen, en elke keer een miljoen meer, tot 5.", "The plunged ball rolls across the small tilted playfield at the top. The flipper there moves with the right button. Shoot the waterfall right away: 1 million, then a million more each time, up to 5."],
    stappen: [
      { zeg: ["De bal komt bovenin binnen en rolt naar de flipper.", "The ball arrives at the top and rolls to the flipper."], punt: BOVEN, bal: [566, 450, 0, -960], duur: 1.5 },
      { zeg: ["Druk op de rechterknop en schiet in de waterval: Insanity Falls.", "Press the right button and shoot the waterfall: Insanity Falls."], schot: "insanity", doe: (s) => { s.vers(); s.zet("drop"); } },
    ],
  },
  {
    id: "gevaren", icon: "route", punt: RIVIER, naam: ["De rivier af", "Down the river"],
    tekst: ["Zeven banen hebben een oranje pijl. Raak de pijlen die knipperen, dan vaart je vlot verder. Elke etappe is meer waard: 4 miljoen, dan 6, tot 20. Je moet ook steeds meer pijlen raken.", "Seven shots have an orange arrow. Hit the ones that flash and your raft moves on. Each leg is worth more: 4 million, then 6, up to 20. You also need to hit more and more arrows."],
    stappen: [
      { zeg: ["Je vlot is bij de 6. Er knippert nog één pijl.", "Your raft is at the 6. One arrow is still flashing."], punt: "pijl-drop", doe: (s) => { s.vlot.n = 2; s.zet("drop"); s.rode.n = 1; } },
      { zeg: ["Schiet erop: Disaster Drop.", "Shoot it: Disaster Drop."], schot: "drop", doe: (s) => { s.vlot.n = 2; s.zet("drop"); s.val.n = 0; } },
      { zeg: ["Het vlot vaart door naar de 8: 8 miljoen. Nu knipperen er drie nieuwe pijlen.", "The raft moves on to the 8: 8 million. Now three new arrows are flashing."], punt: "vlot-4", doe: (s) => { s.vlot.n = 3; s.zet("boulder", "spine", "boomerang"); } },
    ],
  },
  {
    id: "kolk", icon: "opnieuw", punt: "bluff", naam: ["De draaikolk", "The whirlpool"],
    tekst: ["Knippert het gele lampje op het bovenveld? Schiet in de waterval, dan gaat het rode aan. Schiet daarna in Bigfoot Bluff. Je krijgt wat er blauw knippert bij de bumpers, zoals 25 tellen alles maal 5.", "Is the yellow light on the upper playfield flashing? Shoot the waterfall to light the red one. Then shoot Bigfoot Bluff. You get whatever flashes blue near the bumpers, like 25 seconds of 5X scoring."],
    stappen: [
      { zeg: ["Eerst geel: schiet in de waterval.", "Yellow first: shoot the waterfall."], schot: "insanity", doe: (s) => { s.rode.n = 0; s.zet("drop"); } },
      { zeg: ["Het blauwe lampje dat knippert laat zien wat je krijgt. De bumpers wisselen het.", "The flashing blue light shows what you get. The bumpers change it."], punt: KOLK, doe: (s) => { s.rode.n = 1; s.nu.n = 5; } },
      { zeg: ["Nu rood: schiet in Bigfoot Bluff.", "Now red: shoot Bigfoot Bluff."], schot: "bluff", doe: (s) => { s.rode.n = 1; s.nu.n = 5; s.zet("drop"); } },
      { zeg: ["25 tellen lang telt alles vijf keer.", "Everything counts five times for 25 seconds."], speel: true, duur: 6 },
    ],
  },
  {
    id: "slot", icon: "slot", punt: "nowayout", naam: ["Drie ballen", "Three balls"],
    tekst: ["Raak de twee groene doelen naast No Way Out. Dan gaat daar het slot open en schiet je er een bal in. Bij drie ballen op slot speel je met alle drie. De volgende keer moet elk doel twee keer.", "Hit both green targets next to No Way Out. That opens the lock, so you can shoot a ball in there. Lock three balls to play with all three. Next time you need to hit each target twice."],
    stappen: [
      { zeg: ["Er liggen al twee ballen op slot. Nog één groen doel.", "Two balls are locked already. One more green target."], schot: "groen-1", doe: (s, k) => { s.tik[1] = 1; s.lok.n = 2; k.g.locked.nowayout = 2; s.zet("drop"); } },
      { zeg: ["Het slot is open. Schiet de derde bal erin.", "The lock is open. Shoot the third ball in."], schot: "nowayout", doe: (s, k) => { s.open.n = 1; s.lok.n = 2; k.g.locked.nowayout = 2; } },
      { zeg: ["Ze komen een voor een boven.", "They come up one by one."], speel: true, duur: 8 },
    ],
  },
  {
    id: "jackpot", icon: "kroon", punt: "insanity", naam: ["Jackpots", "Jackpots"],
    tekst: ["Met drie ballen geeft de waterval een jackpot: 10 miljoen, en 2 miljoen meer per etappe. Schiet de ballen die boven komen er meteen in. Lukt dat drie keer, dan tellen al je jackpots driedubbel.", "With three balls the waterfall pays a jackpot: 10 million, plus 2 million per leg. Shoot the balls in as soon as they come up. Do that three times and all your jackpots count triple."],
    stappen: [
      { zeg: ["De eerste bal, meteen raak: 10 miljoen.", "The first ball, straight in: 10 million."], schot: "insanity", doe: (s, k) => { s.vlot.n = 0; s.zet("drop"); s.multi.start(); k.g.single(); s.vroeg(true); } },
      { zeg: ["De tweede ook: 20 miljoen.", "The second one too: 20 million."], schot: "insanity", doe: (s) => { s.multi.n = 1; s.vroeg(true); } },
      { zeg: ["En de derde: 30 miljoen. Zo blijft het tot je nog maar één bal hebt.", "And the third: 30 million. It stays that way until you are down to one ball."], schot: "insanity", doe: (s) => { s.multi.n = 2; s.vroeg(true); } },
    ],
  },
  {
    id: "river", icon: "grafiek", punt: "riv-v", naam: ["RIVER", "RIVER"],
    tekst: ["Maak RIVER met de blauwe doelen links, of laat de bal door een binnenbaan rollen als het lampje daar brandt. Dan word je klasse hoger, tot 6. Je bonus en de oranje pijlen tellen zo vaak.", "Spell RIVER with the blue targets on the left, or roll through an inlane while its light is on. Your class goes up, to 6 at most. Your bonus and the orange arrows are multiplied by it."],
    stappen: [
      { zeg: ["Alleen de V mist nog.", "Only the V is missing."], schot: "riv-v", doe: (s) => { s.letters.zet([0, 1, 3, 4]); s.klasse.n = 1; } },
      { zeg: ["Of zo: druk op een flipper tot het lampje bij de goede baan staat.", "Or like this: press a flipper until the light is at the right lane."], punt: "in-r", bal: [485, 740, 0, 20], doe: (s) => { s.letters.zet([0, 1, 2, 3]); s.schuif.n = 2; }, duur: 2.4 },
    ],
  },
  {
    id: "doelen", icon: "doel", punt: { x: 354, y: 556, z: 12, r: 104 }, naam: ["Rood en wit", "Red and white"],
    tekst: ["De drie rode doelen zetten linksonder een duwer klaar die je bal terugschiet. Raak de twee witte doelen allebei vier keer. Dan is Bigfoot Bluff 20 tellen lang elke keer 10 miljoen waard.", "The three red targets set a kicker at the bottom left that saves your ball. Hit both white targets four times. Bigfoot Bluff is then worth 10 million each time for 20 seconds."],
    stappen: [
      { zeg: ["Nog één rood doel, dan staat de duwer klaar.", "One more red target and the kicker is ready."], schot: "rood-2", doe: (s) => { s.rood.zet([0, 2]); s.duw.uit(); } },
      { zeg: ["En nog één wit doel, dan is Bigfoot aan de beurt.", "And one more white target, then it's Bigfoot's turn."], schot: "voet-1", doe: (s) => { s.voetTel.n = 3; s.wit.zet([1]); } },
      { zeg: ["Schiet in Bigfoot Bluff: 10 miljoen per keer.", "Shoot Bigfoot Bluff: 10 million each time."], schot: "bluff", doe: (s) => { s.rode.n = 0; s.zet("drop"); s.voeten.start(); } },
    ],
  },
  {
    id: "goud", icon: "sleutel", punt: "mijn", naam: ["Gold Rush", "Gold Rush"],
    tekst: ["Links zit een gat onder de oranje rots: de Lost Mine. Daar vind je een zaklamp, een kaart en een sleutel. Met de sleutel start Gold Rush: twee ballen, en alles wat je raakt is 250.000 waard.", "On the left a hole hides under the orange rock: the Lost Mine. In there you find a flashlight, a map and a key. The key starts Gold Rush: two balls, and everything you hit is worth 250,000."],
    stappen: [
      { zeg: ["De zaklamp en de kaart heb je al.", "You already have the flashlight and the map."], punt: "g-kaart", doe: (s) => { s.spul.n = 2; } },
      { zeg: ["Schiet in de mijn voor de sleutel...", "Shoot the mine for the key..."], schot: "mijn", doe: (s) => { s.spul.n = 2; } },
      { zeg: ["...en de goudkoorts begint.", "...and the gold rush begins."], speel: true, duur: 7 },
    ],
  },
  {
    id: "einde", icon: "beker", punt: STER, naam: ["Wet Willie's", "Wet Willie's"],
    tekst: ["De ster is het einde van de rivier. Nog één keer alle pijlen, en Wet Willie's begint: zeven pijlen van 10 miljoen. Daarna verspringt er 25 tellen lang één pijl. Raak die voor 100 miljoen.", "The star is the end of the river. Hit all arrows once more and Wet Willie's begins: seven arrows worth 10 million each. After that one arrow moves around for 25 seconds. Hit it for 100 million."],
    stappen: [
      { zeg: ["Alle zeven pijlen knipperen. Je hebt er alle tijd voor.", "All seven arrows are flashing. Take all the time you need."], punt: STER, doe: (s) => { s.vlot.n = 9; s.willie.n = 1; s.rode.n = 1; s.zet("boulder", "spine", "nowayout", "drop", "boomerang", "insanity", "bluff"); } },
      { zeg: ["De laatste van de zeven.", "The last one of the seven."], schot: "drop", doe: (s) => { s.vlot.n = 9; s.willie.n = 1; s.val.n = 0; s.zet("drop"); } },
      { zeg: ["Nu verspringt de pijl. Hij begint hier, dus snel: 100 miljoen!", "Now the arrow moves around. It starts here, so be quick: 100 million!"], schot: "drop", doe: (s) => { s.willie.n = 2; s.val.n = 0; s.reis.start(); } },
      { zeg: ["Ook alle zes de kolken gehad, en klasse 6? Dan geeft je volgende multiball 200 miljoen extra.", "Played all six whirlpool modes and reached class 6 too? Then your next multiball adds 200 million."], punt: KOLK, doe: (s) => { s.vol.zet(6); s.hoger(6); } },
    ],
  },
];
