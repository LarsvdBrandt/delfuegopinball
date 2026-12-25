# Plan Del Fuego Pinball

Opdracht van 25 december 2026, 's nachts zelfstandig uitgevoerd. Vink af wat klaar is.
Volgorde is door de opdrachtgever bepaald: echte toernooien op de echte kasten eerst, de speelkasten zijn voor de grap.

## Regels
- Weinig tekst, vooral geen subtekst. Iconen maken dingen duidelijk. Mag niet als AI aanvoelen.
- Knoppen recht, met afgeronde hoeken. Niet schuin.
- Alles gratis. De repo is openbaar: nooit sleutels of het wachtwoord erin.
- De database is live. Testen maakt alleen eigen testdata en ruimt alleen die op.
- Eigen gegevens staan los van IFPA en Match Play. Externe data is extra en mag wegvallen.
- www.ifpapinball.com weert bots (403). Alleen de officiele API gebruiken.
- Pinball Map: sleutel nodig, bronvermelding met link verplicht (CC BY-SA), geen kloon van hun kaart.

## 1. Echte toernooien, moet bruikbaar zijn op de clubavond
- [x] Knoppen recht met afgeronde hoeken
- [x] Kastenregister: elke bestaande kast met varianten (OPDB), vindbaar vanuit het toernooiformulier en in een keer toe te voegen
- [x] Aanmelden: telefoon onthoudt wie je bent, afmelden kan, jouw potje bovenaan
- [x] Delen en in agenda zetten
- [x] Meer spelvormen en een finale na de voorronde
- [x] Flip Frenzy: doorspelen op tijd, met rij, aftelklok en meteen een nieuw potje
- [x] Echte kasten: pagina per kast met records, score insturen via QR op de kast, host keurt goed
- [x] Spelersprofielen met uitslagen en records
- [x] Clubs, zodat andere clubs ook kunnen meedoen
- [x] Clubavond: aanwezig en betaald afvinken, starten met wie er is, vorige ronde verbeteren
- [x] Kast valt uit: storing melden vanaf de kast, host zet hem uit, hij wordt niet meer geloot
- [x] Hele kastenlijst in een keer plakken
- [x] Groot scherm past zich aan het aantal spelers aan
- [x] Nagelopen door een tweede lezer: nummers van bekende spelers, vrije ronde, ronde terugdraaien, uitgevallen kast, wachtlijst, Match Play achteraf
- [x] Spelers toevoegen met een tik: uit de club, van de wereldranglijst, of een nieuwe naam
- [x] Speler koppelen aan zijn plek op de wereldranglijst, met clubplek en wereldplek ernaast
- [x] Link en QR-code werken altijd, ook als een toernooi nog niet op de site staat
- [x] Vast scherm in de hal (`/tv`): records, ranglijst, volgende toernooi; springt vanzelf naar een toernooi en terug
- [x] Seintje op je telefoon als je moet spelen, ook als de site dicht is
- [x] Deelplaatje per toernooi, na afloop met de top 3
- [x] Posters om te printen: een uitnodiging en een vel voor bij de kasten
- [x] Korte uitleg per spelvorm op de toernooienpagina
- [x] Tweede keer nagelopen: 8 punten hersteld rond Flip Frenzy, verversen en terugzetten
- [x] Rustiger en moderner uiterlijk: dunne lijnen, kleinere koppen, minder vet, geen chroomletters buiten het spel
- [x] Slechte wifi: nette melding, telefoons en schermen blijven staan
- [x] Zuinig verversen: telefoons halen de pagina alleen opnieuw als er iets verandert, zodat een volle zaal gratis blijft
- [x] Elke dag een reservekopie, downloaden in Beheer, terugzetten met een script
- [x] Een stijl over de hele site: zwevende balk op volle breedte, dezelfde kaart voor elke kast, pillen, vonken overal, Font Awesome, alles komt rustig in beeld bij het scrollen
- [x] Nederlands (`/`) en Engels (`/en`), site en beheer. De Nederlandse tekst is de sleutel, `lib/en` vertaalt; `lib/taal.test.ts` ziet wat mist
- [x] Zoeken en vragen in de balk (`/`): spelers, kasten, toernooien, clubs en antwoord op gewone vragen. Zonder betaalde dienst
- [x] Verhaal per echte kast, alleen met feiten uit bronnen (`lib/verhalen.ts`)
## 2. Externe data, elke dag
- [ ] IFPA: wereldranglijst, Nederland, agenda, spelers (gebouwd, ongetest tot er een sleutel is)
- [ ] Match Play: verbonden op 25 december, ophalen lukt. Nog te bekijken met een echt toernooi erin
- [ ] Pinball Map: locaties, evenementen en hoogste scores (gebouwd, ongetest tot er een token is)
- [x] OPDB: 2.434 kasten en 3.499 tips (openbaar)
- [x] Wereldranglijst: 152.017 spelers uit de openbare Match Play Ratings
- [x] Overzicht in Beheer: wat is wanneer opgehaald, wat ging mis
## 3. Online kasten, voor de grap
- [x] Hoofdkast met ramps, gaten en het blusverhaal met multiballs
- [x] Meer kasten, elk met eigen indeling en regels: De Vuurtoren, De Smederij, Vuurvreter
- [x] Topscores per kast
- [x] Tafels in 3D, gebouwd met three. Tot iemand op Start drukt is het een plaatje, dan pas laadt het spel; vonken staan stil tijdens het spelen
- [x] Klikbare uitleg: elk onderdeel heeft een voorbeeld op de tafel zelf
- [x] Verhaal per kast (verzonnen, dat staat erbij) en alles in het Engels
- [x] De 32 kasten uit de zaal staan in de lijst, gekoppeld aan het register
- [x] Elke kast uit de zaal nagebouwd op zijn echte speelveld, met klikbare uitleg op zijn eigen pagina: `components/game/echt`, recept in `LEESMIJ.md`
- [ ] Spelen op een echte telefoon proberen (alleen nagebootst)
## 4. Virtuele flipperkast voor Visual Pinball X, zijproject
- [x] Formaat, standaardmaten, regels van bekende kasten
- [x] Tafel met ramps en gaten, artwork, script, geluid
- [x] Pakket als download, getest in Visual Pinball op deze Mac
- [ ] Naar het geluid luisteren en spelen op Windows of in een echte virtuele kast (dat kan alleen een mens)
