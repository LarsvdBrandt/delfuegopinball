import type { Metadata } from "next";
import { PageTitle } from "@/components/Section";
import { getClub } from "@/lib/data";

export const metadata: Metadata = { title: "Privacy" };

export default async function Privacy() {
  const club = await getClub();
  return (
    <>
      <PageTitle icon="slot">Privacy</PageTitle>
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <div className="max-w-2xl space-y-5 text-lg">
          <p>We bewaren zo min mogelijk. Er zijn geen advertenties en geen volgcookies.</p>
          <p><strong>Meld je je aan voor een toernooi?</strong> Dan bewaren we je naam en, als je dat invult, je IFPA-nummer. Je naam, uitslagen en plek op de ranglijst zijn voor iedereen te zien.</p>
          <p><strong>Zet je een score op de online ranglijst?</strong> Dan tonen we de naam die je zelf kiest.</p>
          <p><strong>Tegen misbruik</strong> bewaren we maximaal een dag een versleutelde afdruk van je IP-adres.</p>
          <p>Wil je dat we je naam weghalen? Laat het de organisatie weten{club.email ? <> via <a className="link" href={`mailto:${club.email}`}>{club.email}</a></> : " als je bij ons bent"}. De gegevens staan bij Supabase in Duitsland en de site draait bij Vercel.</p>
        </div>
      </div>
    </>
  );
}
