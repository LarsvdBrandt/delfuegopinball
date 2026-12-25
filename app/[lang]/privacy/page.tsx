import type { Metadata } from "next";
import { Fact } from "@/components/Icon";
import { PageTitle } from "@/components/Section";
import { homeClub } from "@/lib/data";
import { vertaal } from "@/lib/i18n";

export const metadata: Metadata = { title: "Privacy" };

export default async function Privacy() {
  const [club, { t, taal }] = await Promise.all([homeClub(), vertaal()]);
  const mail = club.email && <a className="link" href={`mailto:${club.email}`}>{club.email}</a>;
  const mp = <a className="link" href="https://app.matchplay.events">Match Play</a>, opdb = <a className="link" href="https://opdb.org">OPDB</a>;
  return (
    <>
      <PageTitle icon="slot">Privacy</PageTitle>
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <p className="mb-8 flex flex-wrap gap-2"><Fact icon="ok">{t("Geen advertenties")}</Fact><Fact icon="ok">{t("Geen volgcookies")}</Fact><Fact icon="ok">{t("Geen account nodig")}</Fact></p>
        {taal === "en" ? (
          <div className="max-w-2xl space-y-5 text-lg">
            <p>We keep as little as possible. There are no ads and no tracking cookies. One cookie on your own phone remembers which tournaments you signed up for.</p>
            <p><strong>Signing up for a tournament?</strong> We keep your name and, if you pick yourself from the world ranking, your Match Play and IFPA numbers. Your name, results and place in the rankings are visible to everyone.</p>
            <p><strong>Putting a score on the online high score list?</strong> We show the name you choose.</p>
            <p><strong>Sending in a score from a real machine?</strong> We show your name and score. Only the organisers see the photo, and it is deleted after they have checked it.</p>
            <p><strong>Turning on notifications?</strong> We keep your browser&apos;s notification address until the tournament is over.</p>
            <p><strong>Searching?</strong> What you type is only used to find an answer. We do not store it.</p>
            <p><strong>The world ranking</strong> and the machine register come from public lists by {mp} and {opdb}. Your browser loads pictures of machines directly from OPDB.</p>
            <p><strong>To prevent abuse</strong> we keep an encrypted fingerprint of your IP address for up to one day.</p>
            <p>Want us to remove your name? Let the organisers know{mail ? <> at {mail}</> : " when you visit us"}. It stays in the backup for up to two more weeks. The data is stored by Supabase in Germany and the site runs on Vercel.</p>
          </div>
        ) : (
          <div className="max-w-2xl space-y-5 text-lg">
            <p>We bewaren zo min mogelijk. Er zijn geen advertenties en geen volgcookies. Een cookie onthoudt op je eigen telefoon voor welke toernooien je je hebt aangemeld.</p>
            <p><strong>Meld je je aan voor een toernooi?</strong> Dan bewaren we je naam en, als je jezelf aantikt in de wereldranglijst, je Match Play- en IFPA-nummer. Je naam, uitslagen en plek op de ranglijst zijn voor iedereen te zien.</p>
            <p><strong>Zet je een score op de online ranglijst?</strong> Dan tonen we de naam die je zelf kiest.</p>
            <p><strong>Stuur je een score in van een echte kast?</strong> Dan tonen we je naam en score. De foto ziet alleen de organisatie, en die gaat na de controle weg.</p>
            <p><strong>Zet je een seintje aan?</strong> Dan bewaren we het meldingsadres van je browser tot het toernooi klaar is.</p>
            <p><strong>Zoek je iets?</strong> Wat je typt gebruiken we alleen om een antwoord te vinden. We bewaren het niet.</p>
            <p><strong>De wereldranglijst</strong> en het kastenregister komen van openbare lijsten van {mp} en {opdb}. Plaatjes van kasten laadt je browser rechtstreeks bij OPDB.</p>
            <p><strong>Tegen misbruik</strong> bewaren we maximaal een dag een versleutelde afdruk van je IP-adres.</p>
            <p>Wil je dat we je naam weghalen? Laat het de organisatie weten{mail ? <> via {mail}</> : " als je bij ons bent"}. In de reservekopie blijft hij dan nog hooguit twee weken staan. De gegevens staan bij Supabase in Duitsland en de site draait bij Vercel.</p>
          </div>
        )}
      </div>
    </>
  );
}
