import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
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
      <PageTitle icon="kalender">Toernooien</PageTitle>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        {open.length ? <TournamentList items={open} /> : <p className="flex items-center gap-4 border-y-4 border-rand py-8 text-2xl font-extrabold italic"><Icon name="klok" className="size-9 text-vlam" />Nieuwe datum volgt</p>}
      </div>
      {done.length > 0 && <Section title="Uitslagen" icon="beker"><TournamentList items={done} /></Section>}
      {nearby.length > 0 && (
        <Section title="In de buurt" icon="route">
          <ul>
            {nearby.map((e) => (
              <li key={e.id} className="flex flex-wrap items-baseline gap-x-6 border-b-2 border-rand py-3">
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
