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
| `lib/matchplay.ts`, `lib/ifpa.ts` | Koppelingen, beide alleen-lezen |
| `supabase/migrations/` | Databaseschema. Toepassen: `npx supabase db push --remote` |
| `scripts/logo.mjs` | Maakt alle logovarianten uit `scripts/logo-bron.png` |

De browser praat nooit rechtstreeks met Supabase. Row level security staat overal aan zonder policies, dus de publieke sleutel geeft nergens toegang toe.

## Match Play en IFPA

De [Match Play API](https://docs.matchplay.events/api) en de [IFPA API](https://api.ifpapinball.com/docs) kun je alleen uitlezen. Een toernooi aanmaken of uitslagen insturen gaat via hun eigen sites. Sleutels vul je in bij Beheer, Instellingen. Ze worden versleuteld opgeslagen.

Elke ochtend haalt `/api/cron` IFPA-gegevens op. Dat houdt ook de gratis database wakker.

## Eerste beheerder

```bash
node --env-file=.env.local scripts/maak-eigenaar.mjs <gebruikersnaam> "<naam>"
```
