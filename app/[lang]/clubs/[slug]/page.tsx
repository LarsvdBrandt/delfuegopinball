import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Contact } from "@/components/Contact";
import { MachineCards, OpdbCredit } from "@/components/MachineCards";
import { PageTitle, Section } from "@/components/Section";
import { TournamentList } from "@/components/TournamentList";
import { bestScores, getClub, HOME, listMachines, listTournaments } from "@/lib/data";
import { vertaal } from "@/lib/i18n";
import { pad } from "@/lib/taal";

export const revalidate = 60;
export async function generateMetadata({ params }: PageProps<"/[lang]/clubs/[slug]">): Promise<Metadata> {
  const c = await getClub((await params).slug), { t } = await vertaal();
  return c ? { title: c.name, description: t("Flippertoernooien en kasten van {club} in {plaats}.", { club: c.name, plaats: c.city }) } : {};
}

export default async function ClubPage({ params }: PageProps<"/[lang]/clubs/[slug]">) {
  const { slug } = await params, { t, taal } = await vertaal();
  if (slug === HOME) redirect(pad(taal, "/"));
  const club = await getClub(slug);
  if (!club) notFound();
  const [tournaments, all] = await Promise.all([listTournaments({ club: club.id }), listMachines(club.id)]);
  const machines = all.filter((m) => m.active);
  const best = await bestScores({ machines: machines.map((m) => m.id) });
  const open = tournaments.filter((x) => x.status !== "afgelopen").reverse(), done = tournaments.filter((x) => x.status === "afgelopen");
  return (
    <>
      <PageTitle icon="huis">{club.name}</PageTitle>
      {open.length > 0 && <Section title={t("Toernooien")} icon="kalender"><TournamentList items={open} /></Section>}
      {machines.length > 0 && <Section title={t("Kasten")} icon="kast"><MachineCards machines={machines} best={best} /><OpdbCredit /></Section>}
      {done.length > 0 && <Section title={t("Uitslagen")} icon="beker"><TournamentList items={done.slice(0, 20)} /></Section>}
      <Section title={t("Kom langs")} icon="pin"><Contact club={club} /></Section>
    </>
  );
}
