# Del Fuego: Blus het vuur

Ontwerp van onze eigen flipperkast. De online versie (`components/game`) en de versie voor Visual Pinball X (`vpx/`) volgen allebei dit document. De maten verschillen, de regels en namen niet.

## Verhaal
Middernacht in Weert. In de hal van Del Fuego is een kast doorgebrand en het vuur slaat over. Jij bent de brandweer, de bal is je waterbom. Vul de tank, blus de vijf branden en ga dan het hart in: **Inferno**. Verlies je tijd, dan verspreidt het vuur zich. Red je de hal, dan gaan alle lampen weer aan.

Tijdvak en sfeer: een moderne kast uit de jaren 90 (Williams WPC), dot-matrixscherm, twee ramps, drie ballen in het spel als het heet wordt.

## Speelveld
Standaard Williams WPC: 20,25 x 46 inch, in Visual Pinball 952 x 2162 eenheden (bal 50 eenheden, 1 1/16 inch). Helling 6 tot 6,5 graden. Van onder naar boven:

| Plek | Onderdeel | Naam |
| --- | --- | --- |
| Onderin | 2 flippers, 2 slingshots, 2 inlanes, 2 outlanes | |
| Links, outlane | Kickback | **Nooduitgang** |
| Links | 3 vaste doelen | **F, U, E** |
| Rechts | 2 vaste doelen | **G, O** |
| Links buitenom | Orbit met spinner | **Ladderwagen** |
| Links midden | Ramp, komt uit op de linker inlane | **Slang** |
| Midden | Gat met uitwerper, omringd door vlammen | **Vuurhaard** |
| Midden links | 3 valdoelen, erachter het slot voor ballen | **D, E, L** en de **Kelder** |
| Rechts midden | Ramp die links oversteekt en uitkomt op de rechter inlane | **Hydrant** |
| Rechts buitenom | Orbit | **Sirene** |
| Rechtsboven | 3 bumpers | **Hitte** |
| Bovenin | 4 banen | **B, L, U, S** |
| Rechts | Afschietbaan met veer | |

Vijf hoofdschoten hebben elk een vlam: Ladderwagen, Slang, Vuurhaard, Hydrant, Sirene.

## Water en vuur
Dit is wat de kast eigen maakt.

- **Tank**: elke ramp vult 20 procent. De spinner geeft 1 procent per slag. Is de tank vol, dan staat **Blussen** klaar in de Vuurhaard.
- **Vlammen**: elk hoofdschot kan branden, stand 0 tot 3. Een raak schot haalt er 1 vanaf. Vlam uit geeft punten.
- **Verspreiden**: tijdens een brand komt er om de paar seconden een vlam bij, naast een schot dat al brandt. Hoe hoger de Hitte, hoe sneller, en hoe meer elk schot waard is. Staan alle vijf op 3, dan is de brand verloren.
- **Hitte**: elke bumper verhoogt de hitte. Meer risico, meer punten.

## Branden (modes)
Start in de Vuurhaard als er geen brand loopt. Elke brand duurt 45 seconden.

| Brand | Opdracht | Beloning |
| --- | --- | --- |
| **Keuken** | Alles brandt laag, raak elk hoofdschot 1 keer | 5 miljoen |
| **Zolder** | Alleen de ramps, om en om | 6 miljoen |
| **Werkplaats** | Bumpers en spinner koelen de motor, 40 slagen | 6 miljoen |
| **Kelder** | D, E, L omver, daarna de Kelder in | 7 miljoen |
| **Speelhal** | Volg het vuur, het springt van schot naar schot, 6 keer raak | 8 miljoen |

Een verloren brand kun je opnieuw spelen. Alle vijf geblust: **Inferno**.

## Multiballs
1. **Blussen**, 3 ballen. Tank vol, schiet in de Vuurhaard. Alle vijf schoten branden op 2. Elke geraakte vlam is een jackpot van 1 miljoen. Is alles uit, dan staat de superjackpot in de Vuurhaard: 5 miljoen, daarna slaat alles weer aan en telt elke jackpot dubbel, hoogstens driemaal.
2. **Uitslaande brand**, 3 ballen. Gooi D, E, L om, zet 3 ballen vast in de Kelder. Bij de derde komen ze alle drie vrij. De ramps geven jackpots, de Kelder verdubbelt.
3. **Inferno**, 4 ballen. De finale. Alles brandt op 3 en verspreidt zich. Blus alles binnen 90 seconden. De ballen komen de eerste 20 seconden terug. Gelukt: **Del Fuego gered**, 50 miljoen, alle vlammen worden blauw en het spel begint opnieuw, een stand moeilijker.

## Kleinere regels
- **F-U-E-G-O**: alle vijf doelen: volgende brand staat klaar en de Nooduitgang gaat open.
- **B-L-U-S**: alle vier banen: bonus een stap hoger, tot 6x. Flipperknoppen schuiven de lampjes door.
- **Skill shot**: de brandende baan van B-L-U-S bij het afschieten, 1 miljoen. Houd de linker flipper vast voor de super skill shot via de Slang, 2,5 miljoen.
- **Combo**: ramp naar ramp binnen 4 seconden, 500.000, telkens 250.000 erbij.
- **Extra bal**: na 2 gebluste branden, of bij 30 miljoen.
- **Kluis** (Vuurhaard, als er niets anders klaarstaat): cadeau. Punten, water, een letter, extra tijd, kickback.
- **Balredding**: 12 seconden per bal, 1 keer.
- **Tilt**: twee waarschuwingen, daarna uit en geen bonus.
- **Eindbonus**: gebluste vlammen x 50.000, ramps x 25.000, bumpers x 5.000, maal de B-L-U-S-stap.

## Punten
Slingshot 1.110, bumper 25.000 plus 5.000 per hittestand, doel 20.000, valdoel 40.000, spinner 7.500 per slag, orbit 100.000, ramp 150.000, inlane 10.000, outlane 50.000. Een gewone pot komt uit tussen 5 en 40 miljoen, een heel goede boven de 200 miljoen.

## Beeld en geluid
Kleuren uit het logo: roetzwart, vuuroranje, goud, gloeirood, chroom. Water is het enige blauw op de kast (`#2ea8ff`), zodat je meteen ziet wat helpt. Op het scherm korte Nederlandse kreten: BLUSSEN, TANK VOL, UITSLAANDE BRAND, VUUR UIT, PAS OP, TILT. Al het beeld en geluid is zelf gemaakt, niets komt uit een bestaande kast.
