# Een echte kast nabouwen

Elke kast uit de zaal krijgt een speelbare versie met een klikbare uitleg. De schoten en regels zijn die van de echte kast, vereenvoudigd. **De tekeningen zijn helemaal van onszelf.**

## Bestanden per kast

| Bestand | Wat |
|---|---|
| `<kast>/tafel.ts` | indeling, lampjes en spelregels (`export const kast = maakKast<Staat>({...})`) |
| `<kast>/uitleg.ts` | de onderdelen van de uitleg, elk met een voorbeeld op de tafel |
| `<kast>/kunst.ts` | kleuren en tekening (`export const kunst = maakKunst({...})`) |
| `<kast>/mik.json` | wordt gemaakt door `mik.mjs`, begin met `{}` |
| `vpx/web/echt/<kast>.mjs` | het 3D-speelgoed (`export function speelgoed({...})`) |

`mousin/` is het voorbeeld: lees die vier bestanden eerst, en daarna `stukken.ts`, `kit.ts`, `kunst.ts` en `tafel.ts`. Naam, jaar en scherm staan in `lijst.ts`. Een kast staat op de site zodra hij in `lijst.ts` en in `laad.ts` staat.

## Werkwijze

```
node vpx/web/mik.mjs <kast>             # waar mik je voor elk schot + schets: vpx/.bouw/web/schets-<kast>.png
node vpx/web/proef.mjs <kast>           # honderd potjes en alle voorbeelden; moet "goed" zeggen
node vpx/web/bak.mjs --proef <kast>     # 3D-proefbeeld: vpx/.bouw/web/proef-<kast>.png
npx tsc --noEmit | grep echt/<kast>     # typefouten
```

1. **Indeling.** Meet het echte speelveld op (zie hieronder) en zet alles op zijn echte plek. Draai `mik.mjs` en bekijk de schets. Elk hoofdschot moet rechtstreeks te raken zijn, liefst met een raam van 2 of meer. Zijdoelen mogen smaller.
2. **Regels.** Neem de kern van de echte kast: het eerste schot, de hoofdopdracht, de multiball(s), de jackpots, de extra bal en wat hem bijzonder maakt. Vijf tot acht dingen, liever goed dan veel. Aantallen en bedragen zoals op de echte kast: bezoekers lezen de uitleg en lopen daarna naar de kast in de zaal. Een zeldzaam eindspel hoeft in de potjes niet voor te komen, als een voorbeeld het maar laat zien. `proef.mjs` laat zien wat vaak en nooit gebeurt: elke gewone multiball en modus moet voorkomen.
3. **Uitleg.** Zes tot negen onderdelen. Korte zinnen, gewone woorden, in het Nederlands (je-vorm) en Engels. Hoogstens 200 tekens per tekst. Geen gedachtestreepjes. Leg uit wat je moet doen en wat het oplevert. Elk onderdeel heeft een voorbeeld van 1 tot 4 stappen: laat eerst zien waar het om gaat (`punt`, `doe` zet de stand klaar), dan het schot (`schot`), dan wat er gebeurt.
4. **Tekening.** Bekijk het proefbeeld echt en verbeter tot het klopt.

## Zoals het echte speelveld

De eigenaar wil dat je de kast uit de zaal herkent: **dezelfde onderdelen op dezelfde plek**. Meet dus eerst en teken daarna.

```
node vpx/web/leg.mjs <kast> <foto> "318,768=192,975" "545,768=376,975" ...   # plek op de foto = plek op ons veld
```

Het hulpje trekt een foto van het speelveld recht naar onze maten (`leg-<kast>-foto.png`) en legt onze indeling eroverheen (`leg-<kast>.png`). Gebruik de assen van de twee onderste flippers, en links en rechts de binnenkant van de kast, voor en achter. Daarna lees je elke plek zo af. Wat hoog zit (hellingen, bumperkappen, speelgoed) staat op een schuine foto te ver naar achteren: kijk naar de voet. De foto is alleen om te meten en komt nooit in de repo.

- **Plek en aantal.** Flippers, bumpers, hellingen, lussen, gaten, doelen, spinners, baantjes en groot speelgoed: even veel als op de echte kast, en hoogstens zo'n 25 van hun echte plek. Alleen verder weg als de bal er anders niet langs kan.
- **Hellingen** lopen zoals de echte: zelfde ingang, zelfde bocht of kruising, zelfde kant weer omlaag, plastic waar het plastic is en draad waar het draad is.
- **Lampjes.** De belangrijke lampjes op hun echte plek, met hun echte vorm (pijl, rond, vlak) en kleur, in dezelfde rijen, bogen of cirkels.
- **Kleuren.** Veld, rand, rubbers, flippers, hellingen en bumperkappen in de kleuren van de echte kast. Is het veld zwart-rood geblokt, dan is het bij ons ook zwart-rood geblokt.
- **Hart van het veld.** Hetzelfde onderwerp op dezelfde plek, in onze eigen tekenstijl. Dus wel een radar waar een radar zit, maar niet de plaat natekenen: geen logo's, gezichten of figuren (zie Tekening).
- **Klaar?** Leg `leg.mjs` er nog eens overheen, en zet het proefbeeld naast de foto. Wie de kast kent, moet hem meteen herkennen.

## Ruimte

Het veld is 600 bij 1100, y loopt naar de speler. Speelruimte x 22 tot 546, het midden is x 284. De flippers staan op y 975, de driehoeken op y 790 tot 900, de binnenbanen op x 60-106 en 462-508. De afschietbaan zit rechts van x 546. De bal is 12 in straal, dus een doorgang is minstens 36 breed.

- Hellingen beginnen rond y 440-480, met ongeveer 54 breed vrije ruimte, en gaan omhoog naar het midden toe. Het stijgende stuk is doorzichtig plastic, daarna wordt het een draadbaan. Draadbanen gaan over alles heen, dus laat ze langs de rand lopen en niet over lampjes met letters.
- `naar: "l"` of `"r"` brengt de bal naar de binnenbaan. Komen er meer banen aan dezelfde kant uit, dan delen ze het laatste stuk (zie `TERUG` in mousin) of liggen ze boven elkaar, met een iets andere hoogte. Houd bochten ruimer dan de halve breedte van de baan, anders komt er een vouw in (zie `keer` in cactus en `bocht` in mousin).
- Bovenin (y onder 130) komt de afgeschoten bal van rechts over de boog. Gebruik `bovenbanen(...)` of `klep(x)`, anders rolt hij links weer omlaag.
- Doodlopende hoeken waar een bal kan blijven liggen: maak ze schuin of dicht met `muur`. Vooral achter schoten, tussen twee hellingen in. Duurt `proef.mjs` veel langer dan een halve minuut, dan ligt er ergens een bal klem. `proef.mjs` meldt waar een bal vastlag.
- Een helling van draad: `wireFrom` minstens 0.05, bij 0 loopt het bakken vast.
- Lampjes met letters: maat 12 tot 16, zo ver uit elkaar dat ze niet raken, niet onder draadbanen. Pijlen met `pijl(stukken, schot)` voor elk hoofdschot. Hoogstens 96 lampjes.
- In het midden onderin (y 560 tot 860) hoort het hart van de kast: een tekening met daaromheen de lampjes van de opdrachten. Kijk hoe de echte kast dat doet.

## Regels en teksten

- Op het scherm van de kast staat Engels, hoogstens 21 tekens per regel, hoofdletters.
- `namen` zijn de schoten voor de hulpregel (`SCHIET: ...`), hoogstens 13 tekens in beide talen. Het Engelse woord voor een baan die elke speler kent mag blijven (spinner, bumper, multiball, jackpot).
- Pijlen knipperen vanzelf bij `licht`, `modus` en `multiball`. Met `k.wil(...)` kies je waar een beginner op moet schieten.
- Een gat dat maar soms open is: `k.alleenAls(id, () => ...)`. Kan `mik.mjs` een schot daardoor niet vinden, zet dan de stand klaar bij `vrij`.
- `k.houd` is hoe lang een gat de bal vasthoudt; `-1` legt hem op slot. Daarna `g.serve(1)` voor een nieuwe bal. De laatste bal op slot start de multiball met `multi.start(gaten)`, zet dan `houd` niet op -1.
- Valdoelen die alleen soms opspringen: `g.gate(id, false)` bij `bijSpel` en `bijBal`, `g.raise(id)` als ze nodig zijn. Zet ze bij `vrij` omhoog, anders vindt `mik.mjs` ze niet. Voorbeeld: `cactus/`.
- Komen de regels niet uit de Pinball Primer of een rulesheet uit het register, zet de bron dan bij `bron` in `lijst.ts`.
- `k.begin` (het openingsschot) staat bij elke stap van een voorbeeld weer uit. Gaat een voorbeeld over het afschieten, zet hem dan in elke stap aan met `doe`.
- `uitleg.ts` haalt uit `tafel.ts` alleen types (`import type`). Deelt hij een maat of lijst met de tafel, zet die dan in een eigen bestand of in `uitleg.ts`. Anders wachten ze bij het laden op elkaar en is de waarde leeg.
- `punt` in de uitleg is een schot, een lampje of een plek (`{ x, y, r }`), geen gat.
- Alleen `g.rng()` of `k.kies(...)` voor geluk, nooit `Math.random`.

## Tekening

De stijl is strak en helder, zoals een nette illustratie: grote vlakken, dikke lijnen, twee of drie hoofdkleuren plus een lichte en een donkere. Het moet in een oogopslag deze kast zijn door kleur, sfeer en voorwerpen.

- **Zelf verzinnen.** Geen logo's, geen nagetekende platen, geen gezichten van acteurs, spelers of bestaande figuren, geen kostuums die iemand herkenbaar maken. Wel voorwerpen en plekken: een toverkist, een klok, een vliegtuig, een golf, een dinosaurus van onszelf.
- Vier tot acht losse tekeningen op het veld, op plekken waar geen lampje staat. Laat ruimte over; een vol veld is onrustig. Geen losse kleine frutsels.
- Teksten op het veld kort, met `naam(...)`. Niets onder een lampje.
- Een of twee stukken 3D-speelgoed die de kast maken wat hij is, op de plek van de echte. Bouw ze uit `Vorm` (`draai`, `blok`, `buis`, `plaat`) of als uitgesneden plaat met `staand(...)`: die leunt achterover en krijgt je eigen tekening. De camera kijkt van boven met 30 graden schuin, dus de bovenkant telt het meest. Laat speelgoed op `PLAAT` (hoogte 30) staan als de bal eronderdoor moet, en dek geen lampjes, gaten of doelen af.
- `lamp("gi", x, y, z, kleur, kracht)` is gewoon licht, groep `"vuur"` flakkert.
- Moet er iets los bewegen, zoals een schip dat zinkt of een hert dat rijdt, geef dat dan met `drie` mee in `kunst.ts`. Voorbeelden: `pirates/schip.ts` en `bigbuck/hert.ts`.
