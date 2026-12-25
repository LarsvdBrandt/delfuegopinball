import type { Onderdeel } from "../tafel";
import { GROOT } from "./indeling";
import type { Staat } from "./tafel";

export const uitleg: readonly Onderdeel<Staat>[] = [
  {
    id: "afschieten", icon: "speel", punt: { x: 506, y: 166, z: 20, r: 70 }, naam: ["Afschieten", "The plunge"],
    tekst: ["Je bal draait rondjes in de lasso bovenin. Bij elk rondje schuift de prijs op het scherm door. Waar de bal eruit valt, die prijs krijg je.", "Your ball circles in the lasso at the top. Every lap moves the award on the screen along. You get the one showing when the ball drops out."],
    stappen: [
      { zeg: ["Kijk op het scherm welke prijs er staat.", "Watch the screen to see which award is showing."], punt: { x: 506, y: 166, z: 20, r: 70 }, bal: [212, 64, 0, 0], doe: (_, k) => { k.begin = true; }, duur: 0.1 },
      { zeg: ["De bal valt erdoor en de prijs is van jou.", "The ball drops through and the award is yours."], punt: { x: 190, y: 106, z: 6, r: 70 }, bal: [212, 62, 0, 20], doe: (_, k) => { k.begin = true; } },
    ],
  },
  {
    id: "vijf", icon: "doel", punt: "trein", naam: ["Vijf schoten", "Five shots"],
    tekst: ["Raak de vijf grote schoten elk drie keer. Dan slaat de kudde op hol: drie ballen, en elk schot is 250.000 waard. Waar de lampjes knipperen, krijg je het dubbele.", "Make each of the five major shots three times. That starts Stampede: three balls, and every shot is worth 250,000. Where the lights flash, you get double."],
    stappen: [
      { zeg: ["Drie lampjes per schot. Alleen de trein mist er nog één.", "Three lights per shot. Only the train still needs one."], punt: { x: 284, y: 500, r: 220 }, doe: (s) => GROOT.forEach((x) => { s.tel[x].n = x === "trein" ? 2 : 3; }) },
      { zeg: ["Schiet de trein...", "Shoot the train..."], schot: "trein" },
      { zeg: ["...en de kudde slaat op hol, met drie ballen.", "...and the herd breaks loose, with three balls."], speel: true, duur: 7, doe: (s) => { if (!s.stampede.loopt) s.stampede.start(); } },
    ],
  },
  {
    id: "polly", icon: "klok", punt: "rivier", naam: ["Red Polly", "Save Polly"],
    tekst: ["Maak een helling vol en Polly ligt op het spoor. Schiet binnen 30 tellen vijf keer links of rechts omhoog. De middelste helling stopt de trein even. Gered? Dan brandt een extra bal.", "Complete a ramp and Polly is on the tracks. Shoot the left or right ramp five times in 30 seconds. The center ramp stops the train for a bit. Save her to light an extra ball."],
    stappen: [
      { zeg: ["Vier keer geschoten. Nog één en Polly is veilig.", "Four shots made. One more and Polly is safe."], punt: "rivier", doe: (s) => { s.polly.start(); s.polly.n = 4; } },
      { zeg: ["De linker helling op!", "Up the left ramp!"], schot: "rivier", doe: (s) => { if (!s.polly.loopt) { s.polly.start(); s.polly.n = 4; } } },
      { zeg: ["Gered. Haal je extra bal op in de goudmijn.", "Saved. Collect your extra ball in the gold mine."], punt: "extra", doe: (s) => s.extra.aan() },
    ],
  },
  {
    id: "mijn", icon: "bal", punt: "mijn", naam: ["De goudmijn", "The gold mine"],
    tekst: ["Schiet in de mijn om het slot aan te zetten, en nog eens om je bal vast te zetten. Met drie ballen vast begint de multiball.", "Shoot the mine to light the lock, then again to lock your ball. Lock three balls and multiball starts."],
    stappen: [
      { zeg: ["Er liggen al twee ballen in de mijn, en het slot brandt.", "Two balls are already in the mine, and the lock is lit."], punt: "mijn", doe: (s, k) => { k.g.locked.mijn = 2; s.slot.aan(); } },
      { zeg: ["De derde erbij...", "Add the third..."], schot: "mijn", doe: (s, k) => { k.g.locked.mijn = 2; s.slot.aan(); } },
      { zeg: ["...en ze komen alle drie naar buiten.", "...and all three come out."], speel: true, duur: 7 },
    ],
  },
  {
    id: "lode", icon: "kroon", punt: "mijn", naam: ["Mother Lode", "Mother Lode"],
    tekst: ["In die multiball zijn de vijf schoten elk 500.000 waard. Ze vullen ook de mijn: schiet daarin voor de Mother Lode. Vijf jackpots verdubbelen hem.", "In that multiball the five shots are worth 500,000 each. They also fill the mine: shoot it for the Mother Lode. Five jackpots double it."],
    stappen: [
      { zeg: ["Vijf jackpots gehaald. De mijn zit vol goud.", "Five jackpots collected. The mine is full of gold."], punt: "mijn", doe: (s) => { s.goud.loopt = true; s.lode.n = 1_250_000; s.ader.aan(); } },
      { zeg: ["Haal het eruit!", "Go and get it!"], schot: "mijn", doe: (s) => { s.goud.loopt = true; s.lode.n = 1_250_000; s.ader.aan(); } },
    ],
  },
  {
    id: "bart", icon: "speler", punt: "bart", naam: ["De broers Bart", "The Bart brothers"],
    tekst: ["Schiet op de bandiet in de saloon. De eerste broer valt na 2 keer, de tweede na 4 en de derde na 6. Versla je er een, dan brandt er een duel in de binnenbanen.", "Shoot the bandit in the saloon. The first brother falls after 2 hits, the second after 4, the third after 6. Beat one and a gunfight is lit at the inlanes."],
    stappen: [
      { zeg: ["Deze broer heeft nog één klap nodig.", "This brother needs one more hit."], punt: "bart", doe: (s) => { s.klap.n = 1; } },
      { zeg: ["Raak hem!", "Hit him!"], schot: "bart" },
      { zeg: ["Onderin branden nu allebei de binnenbanen.", "Both inlanes are lit now."], punt: { x: 83, y: 818, r: 50 }, doe: (s) => s.vuur.aan() },
    ],
  },
  {
    id: "duel", icon: "stopwatch", punt: "boef-2", naam: ["Duel", "Gunfight"],
    tekst: ["Rolt je bal door een binnenbaan die brandt, dan springt er één boef op. Raak hem binnen 6 tellen: 750.000 punten en een hogere rang. Sheriff en Marshall leveren het meest op.", "Roll through a lit inlane and one bad guy pops up. Hit him within 6 seconds: 750,000 points and a higher rank. Sheriff and Marshall pay the most."],
    stappen: [
      { zeg: ["Hij springt op. Je hebt één schot.", "He pops up. You have one shot."], punt: "boef-2", doe: (s, k) => { s.trek("vuur", "boef-2"); k.g.raise("boef-2"); }, duur: 2 },
      { zeg: ["Schiet!", "Fire!"], schot: "boef-2", doe: (s) => { s.duel.aan(8); } },
    ],
  },
  {
    id: "boeven", icon: "spelers", punt: "boef-3", naam: ["Vier boeven", "Four bad guys"],
    tekst: ["De doelen onderin aan de zijkant zetten Quick Draw aan. Rol door een binnenbaan en raak de boef snel, want zijn prijs loopt terug. Vier boeven? Showdown, met twee ballen.", "The targets low on the sides light Quick Draw. Roll through an inlane and hit the bad guy fast, because his value counts down. Four bad guys start Showdown, with two balls."],
    stappen: [
      { zeg: ["Drie boeven staan al op je naam. De laatste is er nu.", "Three bad guys are already yours. Here's the last one."], punt: "boef-3", doe: (s) => { s.gehad.zet([0, 1, 3]); s.trek("snel", "boef-3"); }, duur: 2.2 },
      { zeg: ["Raak hem voor de tijd om is.", "Hit him before time runs out."], schot: "boef-3", doe: (s) => s.duel.aan(20) },
      { zeg: ["Nu springen ze alle vier op en speel je met twee ballen.", "Now all four pop up and you play with two balls."], speel: true, duur: 7, doe: (s) => { if (!s.showdown.loopt) s.showdown.start(); } },
    ],
  },
  {
    id: "ster", icon: "beker", punt: { x: 281, y: 836, r: 130 }, naam: ["High Noon", "High Noon"],
    tekst: ["De ster heeft vijf punten: Mother Lode, Stampede, Showdown, drie broers Bart en 10 combo's. Vol? Schiet in de mijn en raak met vier ballen 20 boeven voor 20 miljoen.", "The star has five points: Mother Lode, Stampede, Showdown, three Bart brothers and 10 combos. Complete? Shoot the mine and hit 20 bad guys with four balls for 20 million."],
    stappen: [
      { zeg: ["Alle vijf de punten branden.", "All five points are lit."], punt: { x: 281, y: 836, r: 130 }, doe: (s) => { s.ster.zet(5); s.noonAan.aan(); } },
      { zeg: ["De mijn in, het is twaalf uur.", "Into the mine, it's noon."], schot: "mijn", doe: (s) => { s.ster.zet(5); s.noonAan.aan(); } },
      { zeg: ["Vier ballen, en de boeven blijven opspringen.", "Four balls, and the bad guys keep popping up."], speel: true, duur: 8, doe: (s) => { if (!s.noon.loopt) { s.corral.start(); s.noon.start(); } } },
    ],
  },
];
