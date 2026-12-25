import { uitleg as basis } from "../cactus/uitleg";
import type { Onderdeel } from "../tafel";
import type { Staat } from "./tafel";

const deel = (id: string) => basis.find((o) => o.id === id) as Onderdeel<Staat>;

export const uitleg: readonly Onderdeel<Staat>[] = [
  deel("afschieten"),
  {
    ...deel("vijf"),
    tekst: ["Raak de vijf grote schoten elk drie keer. Dan slaat de kudde op hol: vier ballen, en elk schot is raak. Waar de lampjes knipperen, krijg je het dubbele.", "Make each of the five major shots three times. That starts Stampede: four balls, and every shot scores. Where the lights flash, you get double."],
    stappen: [...deel("vijf").stappen.slice(0, 2), { ...deel("vijf").stappen[2], zeg: ["...en de kudde slaat op hol, met vier ballen.", "...and the herd breaks loose, with four balls."] }],
  },
  {
    id: "hellingen", icon: "klok", punt: "rivier", naam: ["Drie hellingen", "Three ramps"],
    tekst: ["Elke helling heeft een eigen opdracht van 30 tellen. Links jaag je over de rivier: drie keer omhoog. Rechts stop je drie bankrovers. In het midden red je Polly van de trein, met vijf schoten.", "Each ramp has its own 30-second mode. Left is a river chase: three ramp shots. Right you stop three bank robbers. Center you save Polly from the train, with five shots."],
    stappen: [
      { zeg: ["De bank wordt overvallen. Op elke helling staat een rover.", "The bank is being robbed. There's a robber on each ramp."], punt: { x: 316, y: 440, r: 220 }, doe: (s) => s.overval.start() },
      { zeg: ["Schiet de middelste neer...", "Get the one in the middle..."], schot: "trein", doe: (s) => { if (!s.overval.loopt) s.overval.start(); } },
      { zeg: ["Nog twee, links en rechts.", "Two more, left and right."], punt: { x: 316, y: 440, r: 220 } },
    ],
  },
  {
    ...deel("mijn"),
    tekst: ["Schiet in de mijn om het slot aan te zetten. De eerste keer kun je daarna alle drie de ballen achter elkaar vastzetten. In de multiball levert elk schot een jackpot op, en de mijn de Mother Lode.", "Shoot the mine to light the lock. The first time, you can then lock all three balls in a row. In multiball every shot is a jackpot, and the mine holds the Mother Lode."],
  },
  {
    id: "dronk", icon: "schud", punt: "kroes", naam: ["Drunk Multiball", "Drunk Multiball"],
    tekst: ["Raak de bierpul vijf keer en schiet op de saloon. Je speelt met drie ballen, maar je flipperknoppen zitten andersom. Elke tik op de pul zet een jackpot van 2 miljoen klaar.", "Hit the beer mug five times, then shoot the saloon. You play with three balls, but your flipper buttons are reversed. Every hit on the mug lights a 2 million jackpot."],
    stappen: [
      { zeg: ["Vier keer geraakt. Nog één slok.", "Four hits so far. One more sip."], punt: "kroes", doe: (s) => { s.meer.pul.n = 4; } },
      { zeg: ["Raak de pul...", "Hit the mug..."], schot: "kroes", doe: (s) => { s.meer.pul.n = 4; } },
      { zeg: ["...en schiet dan op de saloon.", "...then shoot the saloon."], schot: "bart", doe: (s) => s.meer.dronkAan.aan() },
      { zeg: ["Drie ballen. Links is nu rechts.", "Three balls. Left is now right."], speel: true, duur: 7, doe: (s) => { if (!s.meer.dronk.loopt) s.meer.dronk.start(); s.meer.jackpot("trein", "lus"); } },
    ],
  },
  {
    id: "aliens", icon: "wereld", punt: "truc", naam: ["Aliens", "Aliens"],
    tekst: ["Heb je de twee lussen vol, schiet daar dan nog drie keer doorheen. Een schotel landt en je speelt met drie ballen. Raak de schotel voor 1 miljoen en daarna de aliens die opduiken.", "Once both loops are complete, shoot through them three more times. A saucer lands and you play with three balls. Hit the saucer for 1 million, then the aliens that pop up."],
    stappen: [
      { zeg: ["Beide lussen zijn vol. Nog één keer erdoor.", "Both loops are complete. One more time through."], punt: "truc", doe: (s) => { s.tel.lus.n = s.tel.truc.n = 3; s.meer.kruid.n = 2; } },
      { zeg: ["De rechter lus in.", "Into the right loop."], schot: "truc", doe: (s) => { s.tel.lus.n = s.tel.truc.n = 3; s.meer.kruid.n = 2; } },
      { zeg: ["Daar zijn ze. Raak de schotel waar de pijl knippert.", "Here they come. Hit the saucer where the arrow flashes."], speel: true, duur: 8, doe: (s) => { if (!s.meer.aliens.loopt) s.meer.aliens.start(); } },
    ],
  },
  deel("bart"),
  deel("boeven"),
  {
    id: "ster", icon: "beker", punt: { x: 284, y: 700, r: 150 }, naam: ["Bionic Bart", "Bionic Bart"],
    tekst: ["Is de ster vol, dan wacht Bionic Bart in de saloon. Raak de schoten die branden om je wapen te laden en schiet dan op hem. Na drie treffers ligt hij neer en brandt High Noon in de mijn.", "With the star complete, Bionic Bart waits in the saloon. Hit the lit shots to load your weapon, then shoot him. After three hits he's down and High Noon is lit at the mine."],
    stappen: [
      { zeg: ["Laden: raak een schot waar de pijl knippert.", "Load up: hit a shot with a flashing arrow."], punt: { x: 316, y: 440, r: 220 }, doe: (s) => { s.ster.zet(5); s.meer.laad(false); } },
      { zeg: ["Geladen. Nu op Bart!", "Loaded. Now for Bart!"], schot: "bart", doe: (s) => { s.meer.klap.n = 2; s.meer.laad(true); } },
      { zeg: ["Hij ligt neer. Schiet in de mijn voor High Noon: vier ballen en 20 boeven.", "He's down. Shoot the mine for High Noon: four balls and 20 bad guys."], schot: "mijn", doe: (s) => { s.ster.zet(5); s.noonAan.aan(); } },
    ],
  },
];
