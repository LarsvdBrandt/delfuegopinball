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
    nl: "Gemaakt naast de film: ontwerper Steve Ritchie ging langs bij James Cameron en kreeg echte rekwisieten mee. Arnold Schwarzenegger sprak zelf zijn tekst in. De bal afschieten met een knop zat voor het eerst in deze kast.\n\nDe schedel legt je bal in een kanon. Richt, schiet op het lampje dat brandt en je hebt twee ballen.",
    en: "Made alongside the film: designer Steve Ritchie visited James Cameron and got real props to work with. Arnold Schwarzenegger recorded his own lines. The automatic plunger made its debut here.\n\nThe skull loads your ball into a cannon. Aim, hit the lit target and you have two balls.",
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
  G4835: {
    nl: "Er zijn er maar 903 gemaakt, in oktober 1998, en de software was niet af. Eric Priepke maakte hem in 2012 alsnog af met Cactus Canyon Continued, met het ontbrekende einde erbij.\n\nZet drie ballen vast in de goudmijn en versla de drie broers Bart. Vul de vijf punten van je ster en het is High Noon: schiet twintig schurken neer voor de tijd om is.",
    en: "Only 903 were made, in October 1998, and the software was not finished. Eric Priepke completed it in 2012 with Cactus Canyon Continued, adding the missing ending.\n\nLock three balls in the gold mine and beat the three Bart brothers. Fill the five points of your star and it is High Noon: shoot twenty bad guys before time runs out.",
    bron: ["World of Virtual Pinball", "https://worldofvirtualpinball.com/reads/5-landmarks-that-changed-pinball"],
  },
  G42EQ: {
    nl: "Een kast bij de Peter Pan-film Hook. Tim Seckel ontwierp hem en Paul Faris maakte de tekeningen.\n\nRaak de doodskop en daarna het gat rechtsonder: dan start een van de zes opdrachten. Raak alle negen doelen in het midden en je mag je bal vastzetten voor de multiball.",
    en: "A machine for the Peter Pan film Hook. Tim Seckel designed it and Paul Faris did the artwork.\n\nHit the skull, then the hole at the lower right: that starts one of six modes. Hit all nine targets in the middle and you can lock your ball for multiball.",
    bron: ["The Pinball Archive", "https://pinballarchive.com/machines/hook"],
  },
  GRLlj: {
    nl: "Een sloop met een sloopkogel aan een ketting en een wc die je bal doorspoelt. Hij ligt vlak bij Tony's Palace, het gebouw uit WHO dunnit. Er zijn er 3.013 gemaakt.\n\nJe bent een uitvinder en zit 's nachts opgesloten. Bouw machines van rommel: een tv en een windwijzer worden een radar. Aan het eind vecht je in de ruimte tegen de baas van de sloop.",
    en: "A junkyard with a wrecking ball on a chain and a toilet that flushes your ball. It sits close to Tony's Palace, the building from WHO dunnit. 3,013 were made.\n\nYou are an inventor, locked in at night. Build machines from junk: a TV and a weathervane become a radar. At the end you fight the junkyard owner in outer space.",
    bron: wiki("Junk_Yard_(pinball)"),
  },
  G4N6n: {
    nl: "Gemaakt naar het jachtspel uit de speelhal, en de makers daarvan hielpen mee. John Youssi tekende ze allebei.\n\nEr rent een hert op een motortje over het speelveld. Raak het op alle vijf de plekken en je speelt met drie ballen. Raak de ram drie keer en alles telt 20 seconden dubbel.",
    en: "Based on the hunting game from the arcades, and its makers helped out. John Youssi drew them both.\n\nA motorised buck runs across the playfield. Hit it in all five positions and you play with three balls. Hit the ram three times and everything counts double for 20 seconds.",
    bron: ["Tilt.it", "https://www.tilt.it/flipper_pinball/2010/01/big-buck-hunter-stern/"],
  },
  G5K19: {
    nl: "Uitgebracht tijdens de play-offs van 2009, met 20 spelers van 20 teams erop. Het commentaar is van Tim Kitzrow, bekend van de NBA-videospellen.\n\nHier gooi je echt op een basket. Een magneet in het bord houdt je bal even vast en laat hem dan los richting de basket. Bij een vrije worp vliegt hij 30 centimeter door de lucht.",
    en: "Released during the 2009 playoffs, with 20 players from 20 teams on it. The commentary is by Tim Kitzrow, known from the NBA video games.\n\nHere you really shoot at a basket. A magnet in the backboard holds your ball for a moment, then drops it towards the basket. On a free throw it flies 12 inches through the air.",
    bron: ["Stern Pinball", "https://www.sternpinball.com/game/nba-2/"],
  },
  GRBxQ: {
    nl: "Bob Denver sprak zelf de tekst van Gilligan in. Tina Louise ontbreekt: op het glas staat een andere vrouw, met blond haar. Er zijn er zo'n 4.100 gemaakt.\n\nKona, de god van het eiland, moet rustig worden. Verzamel zeven ingrediënten voor het drankje van de professor en schiet in het gat rechts van het midden. Schiet daarna zes keer over de ramp voor de tijd om is.",
    en: "Bob Denver recorded Gilligan's lines himself. Tina Louise is missing: the backglass shows a different woman, with blonde hair. About 4,100 were made.\n\nKona, the god of the island, needs calming down. Collect seven ingredients for the Professor's drink and shoot the hole right of the middle. Then shoot the ramp six times before time runs out.",
    bron: wiki("Gilligan's_Island_(pinball)"),
  },
  GR6W8: {
    nl: "George Gomez haalde de magnetische handschoen uit de film. Die liep slecht, en daardoor verkocht de kast ook minder: er zijn er 2.756 gemaakt. De handschoen had twee keer zo snel gemoeten, zei hij later.\n\nStuur de handschoen met de knoppen en laat je bal in een van de negen vakken vallen. Met drie ballen begint de multiball, en drie op een rij maakt de jackpots hoger.",
    en: "George Gomez took the magnetic glove from the film. That did badly, and it hurt sales of the machine too: 2,756 were made. The glove should have been twice as fast, he said later.\n\nSteer the glove with the buttons and drop your ball in one of nine slots. Three balls start multiball, and three in a row raises the jackpots.",
    bron: wiki("Johnny_Mnemonic_(pinball)"),
  },
  GRpee: {
    nl: "Het begon met een gedicht van Python Anghelo over deze robotvrouw. Het was de laatste kast van Williams met het oude scherm van cijfers en letters. Er zijn er 8.100 gemaakt.\n\nMaak van de robot een mens. Schiet op de linkerramp voor haar stem en daarna voor haar ogen. Zet in de multiball beide ballen weer vast en ze verandert in een vrouw.",
    en: "It began with a poem by Python Anghelo about this robot woman. It was the last Williams machine with the old display of digits and letters. 8,100 were made.\n\nTurn the robot into a human. Shoot the left ramp for her voice and then for her eyes. Lock both balls again during multiball and she changes into a woman.",
    bron: wiki("The_Machine:_Bride_of_Pin-Bot"),
  },
  G50kj: {
    nl: "Een moordmysterie in de stijl van de jaren 40, met een bewerking van Peter Gunn als muziek. Er zijn er 2.416 gemaakt.\n\nLos vijf moorden op. Spel TAXI voor een aanwijzing, ondervraag een verdachte via de telefoon en beschuldig iemand. Heb je het goed, dan eindigt de jacht op het dak, met vier ballen.",
    en: "A murder mystery in 1940s style, with a version of Peter Gunn as its music. 2,416 were made.\n\nSolve five murders. Spell TAXI for a clue, question a suspect over the telephone and accuse someone. Get it right and the chase ends on the roof, with four balls.",
    bron: wiki("Who_Dunnit"),
  },
  G5oBw: {
    nl: "Een feest met figuren uit eerdere kasten: Party Animal, Elvira and the Party Monsters en Dr. Dude. Dennis Nordman ontwierp het en er zijn er 3.862 gemaakt.\n\nSchiet drie keer in het paarse huisje: dan zijn alle gasten binnen en begint de multiball. Raak de twee doelen in het midden en schiet in het gat om een ander nummer aan te vragen.",
    en: "A party with characters from earlier machines: Party Animal, Elvira and the Party Monsters and Dr. Dude. Dennis Nordman designed it and 3,862 were made.\n\nShoot the purple cottage three times: all the guests are in and multiball starts. Hit the two targets in the middle and shoot the hole to request another song.",
    bron: wiki("The_Party_Zone"),
  },
  G42E2: {
    nl: "Gemaakt bij het WK van 1994, met de officiële mascotte erin: de hond Striker. Gottlieb kwam ook met een voetbalkast, maar zonder licentie. Er zijn er 8.743 gemaakt.\n\nSchiet de bal langs de bewegende keeper. Reis langs negen Amerikaanse steden naar de finale en scoor daar in 45 seconden vaker dan Duitsland.",
    en: "Made for the 1994 World Cup, with the official mascot in it: Striker the dog. Gottlieb also made a football machine, but without a licence. 8,743 were made.\n\nShoot the ball past the moving goalkeeper. Travel through nine American cities to the final, and score more goals than Germany there in 45 seconds.",
    bron: wiki("World_Cup_Soccer_(pinball)"),
  },
  G4ZVB: {
    nl: "Eerst zou dit een kast over Cadillacs and Dinosaurs worden, maar die licentie ging naar Williams. Er zijn er 9.008 gemaakt.\n\nDe T-Rex pakt je bal op en slikt hem in. Raak de zes dinosaurussen, voer de T-Rex een bal en je speelt met drie ballen. Speel alle elf opdrachten en het systeem valt uit: 45 seconden met zes ballen.",
    en: "This was first going to be a machine about Cadillacs and Dinosaurs, but that licence went to Williams. 9,008 were made.\n\nThe T-Rex picks up your ball and swallows it. Hit the six dinosaurs, feed the T-Rex a ball and you play with three. Play all eleven modes and the system fails: 45 seconds with six balls.",
    bron: wiki("Jurassic_Park_(pinball)"),
  },
  GrO0D: {
    nl: "George Gomez ontwierp hem in een recordtijd van ongeveer zes maanden. Je scoort zoals in een echte wedstrijd: één, twee of drie punten per keer. Er zijn er 4.414 gemaakt.\n\nKies een team en werk zes opdrachten af. Daarna speel je om de beker. Scoor meer dan de tegenstander en je wint een kampioensring.",
    en: "George Gomez designed it in a record time of about six months. You score like in a real game: one, two or three points at a time. 4,414 were made.\n\nPick a team and complete six tasks. Then you play for the trophy. Outscore the other team and you win a championship ring.",
    bron: wiki("NBA_Fastbreak_(pinball)"),
  },
  GRY2O: {
    nl: "Steve Ritchie begon aan een kast met de naam F-111, maar na het zien van Top Gun werd het de F-14 Tomcat. De stem van de vijand, generaal Yagov, is van hemzelf. Er zijn er 14.502 gemaakt.\n\nSpel TOMCAT en zet drie ballen vast in de rechterbaan: dan speel je met vier. Schiet in de linkerbaan zeven vliegtuigen neer en daarna Yagov. Pas op, daar komt de bal razendsnel terug.",
    en: "Steve Ritchie started on a machine called F-111, but after seeing Top Gun it became the F-14 Tomcat. The voice of the enemy, General Yagov, is his own. 14,502 were made.\n\nSpell TOMCAT and lock three balls in the right lane: then you play with four. Shoot down seven planes in the left lane, and then Yagov. Watch out, the ball comes back very fast there.",
    bron: wiki("F-14_Tomcat_(pinball)"),
  },
  G50Wr: {
    nl: "De eerste kast met Pinball 2000: videobeeld over het speelveld heen. De baas van Williams zei dat dit flipperen kon veranderen, of de volgende Edsel kon worden, een auto van Ford die mislukte. Daarom plet de Marsman op de kopkast een Edsel.\n\nVersla de Marsmannetjes in negen opdrachten. Doe je ze allemaal foutloos en speel je ook Martian en Mothership Multiball, dan mag je Mars aanvallen.",
    en: "The first machine with Pinball 2000: video laid over the playfield. The head of Williams said it could change pinball, or be the next Edsel, a Ford car that failed. That is why the Martian on the backbox crushes an Edsel.\n\nBeat the Martians in nine modes. Finish them all flawlessly, play Martian and Mothership Multiball too, and you can attack Mars.",
    bron: wiki("Revenge_from_Mars"),
  },
  GR6do: {
    nl: "Met 21 nummers, gezongen door de spelers van de musical op Broadway. Een proefkast viel van de vrachtwagen en ging kapot, een andere deed mee in de optocht van Macy's. Er zijn er 4.700 gemaakt.\n\nSpeel de twaalf scènes in de Britse vlag en je krijgt Pinball Wizard, met zes ballen. Er schuift een schijf voor je flippers, zodat je net als Tommy blind speelt.",
    en: "With 21 songs, sung by the Broadway cast of the musical. One prototype fell off the truck and was destroyed, another was in the Macy's parade. 4,700 were made.\n\nPlay the twelve scenes in the Union Jack and you get Pinball Wizard, with six balls. A disc slides over your flippers, so you play blind, just like Tommy.",
    bron: wiki("The_Who's_Tommy_Pinball_Wizard"),
  },
  GRWBd: {
    nl: "Mark Ritchie kreeg het idee bij een restauratiewagen in het Henry Ford-museum. De gasten koos hij door pijltjes op namen te gooien: Babs is Margaret Thatcher en Boris is Boris Jeltsin.\n\nBedien vijf gasten: raak de doelen met hun eten en drinken. Daarna heb je 15 seconden voor de jackpot. Spel DINER op de rechterramp en je mag je bal vastzetten voor de multiball.",
    en: "Mark Ritchie got the idea from a railway dining car in the Henry Ford museum. He picked the customers by throwing darts at names: Babs is Margaret Thatcher and Boris is Boris Yeltsin.\n\nServe five customers: hit the targets with their food and drinks. Then you have 15 seconds for the jackpot. Spell DINER on the right ramp and you can lock your ball for multiball.",
    bron: wiki("Diner_(pinball)"),
  },
  GRWyB: {
    nl: "Pat Lawlor en zijn team maakten hem, met een flipper rechtsboven die met opzet zwak was. De verkoop viel tegen en de verkopers bleven met veel kasten zitten.\n\nReis langs zeven werelddelen en vind het geheime achtste: Atlantis. Raak het gekrompen hoofd en zet via de rechterramp twee ballen vast voor de multiball. Het hoofd geeft ook commentaar op je spel.",
    en: "Pat Lawlor and his team made it, with an upper right flipper that was weak on purpose. Sales were poor and distributors were left with many machines.\n\nTravel the seven continents and find the secret eighth: Atlantis. Hit the shrunken head and lock two balls through the right ramp for multiball. The head also comments on how you play.",
    bron: ["Pinball Aficionado", "https://pinballaficionado.blogspot.com/2014/08/pinball-showcase-ripleys-believe-it-or.html"],
  },
  GR9Nr: {
    nl: "John Trudeau ontwierp hem, vooral naar de eerste film. Ernie Hudson, die Winston speelde, sprak nieuwe tekst in en maakt je wegwijs als nieuw lid van het team.\n\nSpeel negen scènes, van de bibliotheek tot het appartement van Dana Barrett. Vang onderweg spoken: bij 100 begint een multiball waarin je flipperknoppen omgedraaid zijn. Let op het gat tussen de flippers, dat is groter dan normaal.",
    en: "John Trudeau designed it, mainly after the first film. Ernie Hudson, who played Winston, recorded new lines and guides you as a new member of the team.\n\nPlay nine scenes, from the library to Dana Barrett's apartment. Catch ghosts along the way: at 100 a multiball starts in which your flipper buttons are reversed. Mind the gap between the flippers, it is wider than usual.",
    bron: wiki("Ghostbusters_(pinball)"),
  },
  GR7ZX: {
    nl: "Ontwerper Dennis Nordman mocht bij Disney het script van Dead Man's Chest lezen, drie tot vier uur lang in een dichte kamer. De acteurs uit de film wilden niets inspreken, dus hoor je stemmen die erop lijken.\n\nRaak het piratenschip tot het zinkt en je vecht met twee ballen tegen de Kraken. Er zijn vier schepen. Na het vierde wacht Davy Jones.",
    en: "Designer Dennis Nordman got to read the script of Dead Man's Chest at Disney, three to four hours in a closed room. The film's actors would not record any lines, so you hear sound-alikes.\n\nHit the pirate ship until it sinks and you fight the Kraken with two balls. There are four ships. After the fourth, Davy Jones is waiting.",
    bron: ["Knapp Arcade", "https://www.knapparcade.com/blog/a-behindthescenes-look-at-the-development-of-stern-pinballs-20026-pirates-of-the-caribbean"],
  },
  GrN9V: {
    nl: "Gemaakt bij de western met Mel Gibson en Jodie Foster. Het was de laatste kast onder de naam Data East: tijdens de productie werd het bedrijf verkocht aan Sega. Er bestaan er daarom ook een paar met de naam Sega.\n\nJe speelt poker met de doelen. Raak de kaarten die knipperen, want met te veel verkeerde kaarten verlies je je hand. Win vijf fiches en er begint een opdracht.",
    en: "Made for the western with Mel Gibson and Jodie Foster. It was the last machine under the Data East name: the company was sold to Sega during production. That is why a few exist with the Sega name.\n\nYou play poker with the targets. Hit the cards that flash, because too many wrong cards lose you the hand. Win five chips and a mode starts.",
    bron: wiki("Maverick_(film)"),
  },
  GRwyq: {
    nl: "Dit speelveld was eerst bedoeld voor een kast over Tales from the Crypt. Er zijn er 5.505 gemaakt.\n\nJe schiet de bal weg met een pistool. Schiet op de linkerramp en dan in het gat in het midden om opdrachten te starten. Verzamel zo LAST, ACTION en HERO en je speelt met zes ballen.",
    en: "This playfield was first meant for a machine about Tales from the Crypt. 5,505 were made.\n\nYou launch the ball with a pistol. Shoot the left ramp and then the hole in the middle to start modes. Collect LAST, ACTION and HERO that way and you play with six balls.",
    bron: wiki("Last_Action_Hero_(pinball)"),
  },
};

/** Zoekt op de groep van een registernummer, zoals G43oq in G43oq-MJp02. */
export const verhaalVan = (opdbId: string | null | undefined): Verhaal | undefined => VERHALEN[opdbId?.split("-")[0] ?? ""];
