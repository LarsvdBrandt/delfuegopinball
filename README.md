# Del Fuego Pinball

Website en toernooibeheer van Del Fuego Pinball in Weert. Next.js, Supabase en Vercel, alles op de gratis plannen.

## Lokaal draaien

```bash
npm install
cp .env.example .env.local   # vul de sleutels in
npm run dev
npm test
```

## Hoe het in elkaar zit

| Map | Wat |
| --- | --- |
| `lib/engine.ts` | Toernooi-engine: loten, punten, strikes, eindstand. Puur rekenwerk, getest |
| `components/game/` | De online flipperkast: physics en regels (`engine.ts`), beeld, geluid |
| `app/actions/` | Alle wijzigingen aan de database. `admin.ts` vraagt altijd om een login |
| `app/[lang]/`, `lib/en/` | De pagina's, in twee talen. Schrijf de tekst in het Nederlands in `t("...")` en zet de vertaling in `lib/en` |
| `lib/vraag.ts`, `lib/zoek.ts` | De zoekbalk: begrijpt gewone vragen en antwoordt met wat er in de database staat |
| `lib/verhalen.ts` | Hoe bekende kasten zijn ontstaan. Alleen feiten uit bronnen |
| `lib/feeds.ts` | Alles wat we elke dag van buiten halen: kastenregister, tips, wereldranglijst, Match Play, IFPA, Pinball Map |
| `lib/matchplay.ts`, `lib/ifpa.ts`, `lib/pinballmap.ts` | Koppelingen, allemaal alleen-lezen |
| `lib/me.ts` | Onthoudt met een ondertekende cookie welke aanmeldingen bij deze telefoon horen |
| `supabase/migrations/` | Databaseschema. Toepassen: `npx supabase db push --remote` |
| `scripts/logo.mjs` | Maakt alle logovarianten uit `scripts/logo-bron.png` |

De browser praat nooit rechtstreeks met Supabase. Row level security staat overal aan zonder policies, dus de publieke sleutel geeft nergens toegang toe.

## Match Play en IFPA

De [Match Play API](https://docs.matchplay.events/api) en de [IFPA API](https://api.ifpapinball.com/docs) kun je alleen uitlezen. Een toernooi aanmaken of uitslagen insturen gaat via hun eigen sites. Sleutels vul je in bij Beheer, Instellingen. Ze worden versleuteld opgeslagen.

Zonder sleutels werken al: het register van [OPDB](https://opdb.org), de tips van [PinTips](https://pintips.net) en de wereldranglijst uit de openbare [Match Play Ratings](https://app.matchplay.events). Valt een bron weg, dan blijft de vorige stand staan.

`/api/cron` haalt elke ochtend alles op. In Beheer, Instellingen zie je wat er wanneer binnenkwam. Dat houdt ook de gratis database wakker.

## Online kasten

De kasten uit de zaal staan in `components/game/echt`, elk met eigen tekeningen en een klikbare uitleg op de pagina van de kast. Hoe je er een toevoegt staat in `components/game/echt/LEESMIJ.md`.

Vier verzonnen kasten op `/spelen`, in 3D met [three](https://threejs.org) (MIT). Per kast staan indeling, regels, uitleg en 3D-beeld in `components/game/tables/<kast>`. De beelden in `public/spel` en het plaatje in rust maak je opnieuw met:

```bash
node vpx/web/bak.mjs [kast]   # platen en licht bakken
node vpx/web/stil.mjs         # plaatje in rust
```

## Reservekopie

De gratis database maakt er zelf geen. `/api/cron` bewaart daarom elke dag een kopie, veertien dagen lang. Downloaden kan bij Beheer, Instellingen. Is er iets verdwenen, dan zet dit alleen terug wat ontbreekt:

```bash
node --env-file=.env.local scripts/terugzetten.mjs <bestand>          # kijken wat er ontbreekt
node --env-file=.env.local scripts/terugzetten.mjs <bestand> --echt   # alles terugzetten wat ontbreekt
node --env-file=.env.local scripts/terugzetten.mjs <bestand> --toernooi=vrijdagavond --echt   # alleen dit toernooi
```

Zonder `--toernooi` komt ook terug wat je zelf had weggegooid, zoals een foute score. Wachtwoorden, sleutels en foto's zitten niet in de kopie.

## Eerste beheerder

```bash
node --env-file=.env.local scripts/maak-eigenaar.mjs <gebruikersnaam> "<naam>"
```
