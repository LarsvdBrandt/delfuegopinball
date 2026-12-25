import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { RuleCard } from "@/components/Rules";
import { PageTitle, Section } from "@/components/Section";
import { TournamentList } from "@/components/TournamentList";
import { listTournaments } from "@/lib/data";
import { feedValueRaw } from "@/lib/feedstore";
import type { Format } from "@/lib/engine";
import { FORMATS, shortDate } from "@/lib/format";
import type { AgendaItem } from "@/lib/ifpa";

export const metadata: Metadata = { title: "Toernooien", description: "Alle flippertoernooien van Del Fuego Pinball in Weert. Meld je aan of bekijk de uitslagen." };
export const revalidate = 60;

export default async function Tournaments() {
  const [all, agenda] = await Promise.all([listTournaments(), feedValueRaw<AgendaItem[]>("ifpa_agenda")]);
  const open = all.filter((t) => t.status !== "afgelopen").reverse();
  const done = all.filter((t) => t.status === "afgelopen");
  const today = new Date().toISOString().slice(0, 10);
  const coming = (agenda ?? []).filter((e) => e.date >= today);
  const near = coming.filter((e) => e.near).slice(0, 25), far = coming.filter((e) => !e.near).slice(0, 25);
  return (
    <>
      <PageTitle icon="kalender">Toernooien</PageTitle>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        {open.length ? <TournamentList items={open} /> : <p className="flex items-center gap-4 border-y-4 border-rand py-8 text-2xl font-extrabold"><Icon name="klok" className="size-9 text-vlam" />Nieuwe datum volgt</p>}
      </div>
      {done.length > 0 && <Section title="Uitslagen" icon="beker"><TournamentList items={done} /></Section>}
      <Section title="Spelvormen" icon="regel"><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{(Object.keys(FORMATS) as Format[]).map((f) => <RuleCard key={f} format={f} />)}</div></Section>
      {near.length > 0 && <Section title="In de buurt" icon="route"><Agenda items={near} /></Section>}
      {far.length > 0 && <Section title="Verder weg" icon="wereld"><Agenda items={far} /></Section>}
      {coming.length > 0 && <p className="mx-auto max-w-7xl px-4 pt-4 text-sm text-as sm:px-6">Bron: <a className="link" href="https://www.ifpapinball.com">IFPA</a></p>}
    </>
  );
}

function Agenda({ items }: { items: AgendaItem[] }) {
  return (
    <ul>
      {items.map((e) => (
        <li key={e.id} className="flex flex-wrap items-baseline gap-x-6 border-b-2 border-rand py-3">
          <span className="w-32 text-as">{shortDate(e.date)}</span>
          <a className="link font-bold" href={e.url} rel="noreferrer">{e.name}</a>
          <span className="text-as">{e.place}{e.country && e.country !== "NL" && `, ${e.country}`}</span>
        </li>
      ))}
    </ul>
  );
}
