import type { Metadata } from "next";
import { PageTitle } from "@/components/Section";
import { homeClub } from "@/lib/data";

export const metadata: Metadata = { title: "Privacy" };

export default async function Privacy() {
  const club = await homeClub();
  return (
    <>
      <PageTitle icon="slot">Privacy</PageTitle>
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <div className="max-w-2xl space-y-5 text-lg">
          <p>We bewaren zo min mogelijk. Er zijn geen advertenties en geen volgcookies. Een cookie onthoudt op je eigen telefoon voor welke toernooien je je hebt aangemeld.</p>
          <p><strong>Meld je je aan voor een toernooi?</strong> Dan bewaren we je naam en, als je jezelf aantikt in de wereldranglijst, je Match Play- en IFPA-nummer. Je naam, uitslagen en plek op de ranglijst zijn voor iedereen te zien.</p>
          <p><strong>Zet je een score op de online ranglijst?</strong> Dan tonen we de naam die je zelf kiest.</p>
          <p><strong>Stuur je een score in van een echte kast?</strong> Dan tonen we je naam en score. De foto ziet alleen de organisatie, en die gaat na de controle weg.</p>
          <p><strong>Zet je een seintje aan?</strong> Dan bewaren we het meldingsadres van je browser tot het toernooi klaar is.</p>
          <p><strong>De wereldranglijst</strong> en het kastenregister komen van openbare lijsten van <a className="link" href="https://app.matchplay.events">Match Play</a> en <a className="link" href="https://opdb.org">OPDB</a>. Plaatjes van kasten laadt je browser rechtstreeks bij OPDB.</p>
          <p><strong>Tegen misbruik</strong> bewaren we maximaal een dag een versleutelde afdruk van je IP-adres.</p>
          <p>Wil je dat we je naam weghalen? Laat het de organisatie weten{club.email ? <> via <a className="link" href={`mailto:${club.email}`}>{club.email}</a></> : " als je bij ons bent"}. In de reservekopie blijft hij dan nog hooguit twee weken staan. De gegevens staan bij Supabase in Duitsland en de site draait bij Vercel.</p>
        </div>
      </div>
    </>
  );
}
