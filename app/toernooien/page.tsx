import type { Metadata } from "next";
import { PageTitle, Section } from "@/components/Section";
import { TournamentList } from "@/components/TournamentList";
import { listTournaments } from "@/lib/data";
import { db } from "@/lib/db";
import { shortDate } from "@/lib/format";
import type { NearbyEvent } from "@/lib/ifpa";

export const metadata: Metadata = { title: "Toernooien", description: "Alle flippertoernooien van Del Fuego Pinball in Weert. Meld je aan of bekijk de uitslagen." };
export const revalidate = 60;

export default async function Tournaments() {
  const [all, near] = await Promise.all([
    listTournaments(), db().from("settings").select("value").eq("key", "ifpa_nearby").maybeSingle(),
  ]);
  const open = all.filter((t) => t.status !== "afgelopen").reverse();
  const done = all.filter((t) => t.status === "afgelopen");
  const nearby = ((near.data?.value ?? []) as unknown as NearbyEvent[]).filter((e) => new Date(e.date).getTime() > Date.now() - 864e5);
  return (
    <>
      <PageTitle intro="Aanmelden doe je met alleen je naam. Tijdens het toernooi volg je hier de stand.">Toernooien</PageTitle>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        {open.length ? <TournamentList items={open} /> : <p className="plaat p-8 text-lg">Er staat nu geen toernooi gepland. Kijk binnenkort nog eens.</p>}
      </div>
      {done.length > 0 && <Section title="Uitslagen"><TournamentList items={done} /></Section>}
      {nearby.length > 0 && (
        <Section title="In de buurt" intro="Toernooien op de IFPA-kalender binnen 100 kilometer van Weert.">
          <ul>
            {nearby.map((e) => (
              <li key={e.id} className="flex flex-wrap items-baseline gap-x-6 border-b border-rand/60 py-3">
                <span className="w-32 text-as">{shortDate(e.date)}</span>
                <a className="link font-bold" href={`https://www.ifpapinball.com/tournaments/view.php?t=${e.id}`}>{e.name}</a>
                <span className="text-as">{e.place}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
