import type { Metadata } from "next";
import { Bronnen, Fact } from "@/components/Icon";
import { Dmd } from "@/components/Dmd";
import { RuleCard } from "@/components/Rules";
import { PageTitle, Section } from "@/components/Section";
import { TournamentList } from "@/components/TournamentList";
import { listTournaments } from "@/lib/data";
import { feedValueRaw } from "@/lib/feedstore";
import type { Format } from "@/lib/engine";
import { FORMATS } from "@/lib/format";
import { vertaal } from "@/lib/i18n";
import type { AgendaItem } from "@/lib/ifpa";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await vertaal();
  return { title: t("Toernooien"), description: t("Alle flippertoernooien van Del Fuego Pinball in Weert. Meld je aan of bekijk de uitslagen.") };
}
export const revalidate = 60;

export default async function Tournaments() {
  const [all, agenda, { t }] = await Promise.all([listTournaments(), feedValueRaw<AgendaItem[]>("ifpa_agenda"), vertaal()]);
  const open = all.filter((x) => x.status !== "afgelopen").reverse();
  const done = all.filter((x) => x.status === "afgelopen");
  const today = new Date().toISOString().slice(0, 10);
  const coming = (agenda ?? []).filter((e) => e.date >= today);
  const near = coming.filter((e) => e.near).slice(0, 25), far = coming.filter((e) => !e.near).slice(0, 25);
  return (
    <>
      <PageTitle icon="kalender">{t("Toernooien")}</PageTitle>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        {open.length ? <TournamentList items={open} /> : <Dmd wide lines={[t("NIEUWE DATUM VOLGT"), t("HOU DE SITE IN DE GATEN")]} />}
      </div>
      {done.length > 0 && <Section title={t("Uitslagen")} icon="beker"><TournamentList items={done} /></Section>}
      <Section title={t("Spelvormen")} icon="regel"><div className="grid gap-3 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">{(Object.keys(FORMATS) as Format[]).map((f) => <RuleCard key={f} format={f} />)}</div></Section>
      {near.length > 0 && <Section title={t("In de buurt")} icon="route"><Agenda items={near} /></Section>}
      {far.length > 0 && <Section title={t("Verder weg")} icon="wereld"><Agenda items={far} /></Section>}
      {coming.length > 0 && <div className="mx-auto max-w-7xl px-4 sm:px-6"><Bronnen label={t("Bronnen")} items={[["IFPA", "https://www.ifpapinball.com"]]} /></div>}
    </>
  );
}

async function Agenda({ items }: { items: AgendaItem[] }) {
  const { shortDate } = await vertaal();
  return (
    <ul>
      {items.map((e) => (
        <li key={e.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-rand py-3">
          <Fact icon="kalender">{shortDate(e.date)}</Fact>
          <a className="font-bold hover:text-goud" href={e.url} rel="noreferrer">{e.name}</a>
          <Fact icon="pin" className="sm:ml-auto">{e.place}{e.country && e.country !== "NL" && `, ${e.country}`}</Fact>
        </li>
      ))}
    </ul>
  );
}
