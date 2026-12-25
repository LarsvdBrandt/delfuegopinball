import type { Taal } from "./taal";

// Het verhaal achter bekende kasten, op de groep uit het register (alle uitvoeringen samen). Alleen wat in de bron staat; niets erbij bedenken.
type Verhaal = Record<Taal, string> & { bron: [name: string, href: string] };
const wiki = (page: string): [string, string] => ["Wikipedia", `https://en.wikipedia.org/wiki/${page}`];

const VERHALEN: Record<string, Verhaal> = {
  G43oq: {
    nl: "Muizen tegen een man met een dikke sigaar, getekend als een stripverhaal. Ward Pemberton ontwierp de kast en voor Brian Eddy, later bekend van Medieval Madness, was het de eerste kast waar hij aan meewerkte. Er zijn er zo'n 3.000 gemaakt.\n\nJij bent de muis. Spel MOUSE TRAP en de banen buitenom gaan open: zet daar twee ballen vast en je speelt met drie. Spel op de ramps CHEESE voor een verrassing.",
    en: "Mice against a man with a fat cigar, drawn like a comic strip. Ward Pemberton designed it, and for Brian Eddy, later known for Medieval Madness, it was the first machine he worked on. About 3,000 were made.\n\nYou are the mouse. Spell MOUSE TRAP to open the locks on the outer lanes: lock two balls there and you play with three. Spell CHEESE on the ramps for a mystery award.",
    bron: ["Pinside", "https://pinside.com/pinball/machine/mousin-around"],
  },
  G42qQ: {
    nl: "Gemaakt voor 25 jaar Star Trek, vlak voor de zesde film. James Doohan, die Scotty speelde, sprak zelf zijn tekst in en kreeg daarvoor een kast. Kirk hoor je niet: met William Shatner kwam er geen afspraak. Er zijn er 4.400 gemaakt.\n\nJe moet de warpmotor weer aan de praat krijgen. Verzamel negen kristallen, raak daarna het grote kristal en schiet de bal in de transporter: dan speel je met drie ballen.",
    en: "Built for 25 years of Star Trek, just before the sixth film. James Doohan, who played Scotty, recorded his own lines and was paid with a machine. You won't hear Kirk: no deal was made with William Shatner. 4,400 were made.\n\nYour job is to get the warp drive running again. Collect nine crystals, hit the big one, then shoot the ball into the transporter: that starts three balls.",
    bron: wiki("Star_Trek_(1991_pinball)"),
  },
  G4do5: {
    nl: "Brian Eddy wilde de sciencefiction van de jaren 50 eren, maar dan met een knipoog. Tekenaar Doug Watson bedacht de Marsmannetjes met vier armen en sprak ze zelf in.\n\nDe aarde wordt aangevallen. Schiet de vliegende schotels kapot en verover daarna Mars. Vier Marsmannetjes binnen 30 seconden geeft een tweede bal.",
    en: "Brian Eddy wanted to celebrate 1950s science fiction, with a wink. Artist Doug Watson came up with the four-armed Martians and voiced them himself.\n\nEarth is under attack. Destroy the flying saucers, then conquer Mars. Four Martians within 30 seconds gets you a second ball.",
    bron: wiki("Attack_from_Mars"),
  },
  G5pe4: {
    nl: "De grappen komen van schrijvers van The Second City, een theater in Chicago. Tina Fey sprak de jonkvrouwen in. Er zijn er 4.016 gemaakt.\n\nIn het midden staat een kasteel met een echte ophaalbrug. Beuk hem open en verwoest zes kastelen. Drie ballen in het kasteel start de multiball.",
    en: "The jokes come from writers at The Second City, a theatre in Chicago. Tina Fey voiced the damsels. 4,016 were made.\n\nThe castle in the middle has a real drawbridge. Bash it open and destroy six castles. Three balls locked in the castle starts multiball.",
    bron: wiki("Medieval_Madness"),
  },
  G4ODR: {
    nl: "Pat Lawlor wilde deze kast per se maken: de tv-serie uit 1964 was als kind zijn favoriet. Raul Julia nam er speciaal tekst voor op. Met ruim 20.000 stuks is het de best verkochte elektronische flipperkast ooit.\n\nLoop alle kamers van het landhuis af. Spel GREED en de boekenkast draait open: daarachter zet je je ballen vast voor de multiball.",
    en: "Pat Lawlor really wanted to make this one: the 1964 TV series was his favourite as a child. Raul Julia recorded lines especially for it. With over 20,000 made it is the best-selling solid state pinball machine ever.\n\nVisit every room of the mansion. Spell GREED and the bookcase swings open: lock your balls behind it for multiball.",
    bron: wiki("The_Addams_Family_(pinball)"),
  },
  GrXzD: {
    nl: "Na het succes van The Addams Family mocht Pat Lawlor maken wat hij wilde. Dat duurde 16 maanden. Er zit een echte kauwgomballenautomaat in, en een bal van keramiek die niets merkt van de magneten.\n\nMaak alle 14 vakken van de deur vol en je speelt 45 seconden met zes ballen.",
    en: "After the success of The Addams Family, Pat Lawlor could make whatever he liked. It took 16 months. It has a working gumball machine, and a ceramic ball that ignores the magnets.\n\nLight all 14 panels of the door and you get 45 seconds with six balls.",
    bron: wiki("Twilight_Zone_(pinball)"),
  },
  Gr3EW: {
    nl: "De zes klassieke monsters van filmstudio Universal, samen in een rockband. George Gomez ontwierp hem en er zijn er 3.361 gemaakt.\n\nZoek voor elk monster zijn instrument en laat de band spelen. Zet Frankenstein in elkaar met zes lichaamsdelen en je krijgt drie ballen.",
    en: "Universal's six classic film monsters, together in a rock band. George Gomez designed it and 3,361 were made.\n\nFind every monster's instrument and get the band playing. Build Frankenstein from six body parts and you get three balls.",
    bron: wiki("Monster_Bash_(pinball)"),
  },
  GrNWn: {
    nl: "Je zit in 1959 in een drive-inbioscoop. De film zelf is van 1954, maar zo pasten er vijf hits uit de jaren 50 bij. In het speelveld zit een hologram van het monster.\n\nSpel F-I-L-M om de film te starten. Het monster heeft het meisje verstopt: zoek haar, red haar en pak de jackpot.",
    en: "It is 1959 and you are at a drive-in cinema. The film itself is from 1954, but this way five 1950s hits fitted in. The playfield holds a hologram of the creature.\n\nSpell F-I-L-M to start the movie. The creature has hidden the girl: find her, rescue her and take the jackpot.",
    bron: wiki("Creature_from_the_Black_Lagoon_(pinball)"),
  },
  G5Dz7: {
    nl: "Rudy, de pratende pop in het midden, kreeg zijn naam van de dochter van ontwerper Pat Lawlor. Het idee komt van een pretpark in Chicago dat in 1967 dichtging.\n\nZet de klok op middernacht. Rudy valt in slaap, met zijn mond open. Schiet de bal erin en de multiball begint.",
    en: "Rudy, the talking dummy in the middle, was named by designer Pat Lawlor's daughter. The idea comes from an amusement park in Chicago that closed in 1967.\n\nMove the clock to midnight. Rudy falls asleep with his mouth open. Shoot the ball in and multiball starts.",
    bron: wiki("FunHouse_(pinball)"),
  },
  G5BLE: {
    nl: "John Popadiuk ontwierp een goochelshow in een kast, met verborgen magneten en een toverkist die echt ronddraait. Er zijn er 6.600 gemaakt.\n\nJij bent de goochelaar. Raak de kist om trucs te starten, en uiteindelijk de multiball.",
    en: "John Popadiuk designed a magic show in a cabinet, with hidden magnets and a trunk that really turns. 6,600 were made.\n\nYou are the magician. Hit the trunk to start tricks, and in the end multiball.",
    bron: wiki("Theatre_of_Magic"),
  },
  G5Wxd: {
    nl: "Voor deze kast ging het team eerst zelf vissen op Lake Michigan. Een Franse klant wilde hem moeilijker, dus kreeg elke kast kortere flippers. Een enorme fout, zei ontwerper Mark Ritchie later.\n\nVang de grootste vis. Zet drie ballen vast in de werphengel en de multiball begint.",
    en: "For this one the team first went fishing themselves on Lake Michigan. A French distributor wanted it harder, so every machine got shorter flippers. A huge mistake, designer Mark Ritchie said later.\n\nCatch the biggest fish. Lock three balls in the fishing rod and multiball starts.",
    bron: wiki("Fish_Tales_(pinball)"),
  },
  GRQKz: {
    nl: "Raften op een wilde rivier: Dennis Nordman tekende er ramps bij die net zo hard slingeren. Er zijn er 7.008 gemaakt.\n\nSchiet steeds op het gevaar dat knippert, dan zakt je vlot verder de rivier af. Na acht vlotten ben je bij Wet Willy's. Rechtsboven kijkt Bigfoot mee.",
    en: "Rafting down a wild river: Dennis Nordman drew ramps that twist just as hard. 7,008 were made.\n\nKeep shooting the hazard that flashes and your raft moves down the river. After eight rafts you reach Wet Willy's. Bigfoot watches from the top right.",
    bron: wiki("White_Water_(pinball)"),
  },
  GR9Bx: {
    nl: "Gemaakt naast de film: ontwerper Steve Ritchie ging langs bij James Cameron en kreeg echte rekwisieten mee. Arnold Schwarzenegger sprak zelf zijn tekst in. De bal afschieten met een knop en de ball saver zaten voor het eerst in deze kast.\n\nDe schedel legt je bal in een kanon. Richt, schiet op het lampje dat brandt en je hebt twee ballen.",
    en: "Made alongside the film: designer Steve Ritchie visited James Cameron and got real props to work with. Arnold Schwarzenegger recorded his own lines. The automatic plunger and the ball saver made their debut here.\n\nThe skull loads your ball into a cannon. Aim, hit the lit target and you have two balls.",
    bron: wiki("Terminator_2:_Judgment_Day_(pinball)"),
  },
  GR6d8: {
    nl: "Eerst zou dit een kast over de film Under Siege worden, tot Star Trek vrijkwam. De studio wilde geen geweld. Patrick Stewart en Brent Spiner hoor je zelf.\n\nVlieg zeven missies en je bereikt de Final Frontier. Zet drie ballen vast en je vecht tegen de Borg.",
    en: "This was first going to be a machine about the film Under Siege, until Star Trek became available. The studio wanted no violence. You hear Patrick Stewart and Brent Spiner themselves.\n\nFly seven missions to reach the Final Frontier. Lock three balls and you take on the Borg.",
    bron: wiki("Star_Trek:_The_Next_Generation_(pinball)"),
  },
  G4xZy: {
    nl: "Williams kon kiezen tussen Star Wars en Indiana Jones, en koos Indy. John Rhys-Davies nam nieuwe teksten op als Sallah. Het was de eerste Williams-kast met het nieuwe DCS-geluid.\n\nSpeel twaalf scènes uit de films na. Zet je bal vast in het gouden beeld en je krijgt er drie.",
    en: "Williams could choose between Star Wars and Indiana Jones, and picked Indy. John Rhys-Davies recorded new lines as Sallah. It was the first Williams machine with the new DCS sound.\n\nPlay twelve scenes from the films. Lock your ball in the golden idol and you get three.",
    bron: wiki("Indiana_Jones:_The_Pinball_Adventure"),
  },
  GweeP: {
    nl: "Keith Elwin maakte hem in de stijl van de oude Japanse films, met het nummer Godzilla van Blue Öyster Cult erbij.\n\nBuitenaardse wezens besturen de monsters om de aarde leeg te roven. Jij bent Godzilla en houdt ze tegen.",
    en: "Keith Elwin made it in the style of the old Japanese films, with Blue Öyster Cult's song Godzilla.\n\nAliens control the monsters to steal the Earth's resources. You are Godzilla and you stop them.",
    bron: wiki("Godzilla_(pinball)"),
  },
  G43W4: {
    nl: "Steve Ritchie bouwde een concert in een kast: twaalf nummers, met de klok van Hells Bells en de trein van Rock 'n' Roll Train erin.\n\nKies een nummer. Elk nummer heeft zijn eigen schoten en werkt toe naar een multiball. Raak de klok en hij luidt echt.",
    en: "Steve Ritchie built a concert in a cabinet: twelve songs, with the bell from Hells Bells and the train from Rock 'n' Roll Train inside.\n\nPick a song. Each has its own shots and builds up to multiball. Hit the bell and it really swings.",
    bron: wiki("AC/DC_(pinball)"),
  },
  GrE7e: {
    nl: "Pat Lawlor maakte een kast over stormjagers in Kansas. Drie draaiende schijven slingeren je bal weg, en bovenop zit een ventilator die echt in je gezicht blaast. Dat was nog nooit gedaan.\n\nDuw de storm over het kompas en je mag je ballen vastzetten voor de multiball.",
    en: "Pat Lawlor made a machine about storm chasers in Kansas. Three spinning discs throw your ball around, and a fan on top really blows in your face. That had never been done.\n\nPush the storm round the compass and you can lock your balls for multiball.",
    bron: wiki("Whirlwind_(pinball)"),
  },
};

/** Zoekt op de groep van een registernummer, zoals G43oq in G43oq-MJp02. */
export const verhaalVan = (opdbId: string | null | undefined): Verhaal | undefined => VERHALEN[opdbId?.split("-")[0] ?? ""];
