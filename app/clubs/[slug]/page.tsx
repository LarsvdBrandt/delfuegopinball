import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Contact } from "@/components/Contact";
import { MachineCards, OpdbCredit } from "@/components/MachineCards";
import { PageTitle, Section } from "@/components/Section";
import { TournamentList } from "@/components/TournamentList";
import { bestScores, getClub, HOME, listMachines, listTournaments } from "@/lib/data";

export const revalidate = 60;
export async function generateMetadata({ params }: PageProps<"/clubs/[slug]">): Promise<Metadata> {
  const c = await getClub((await params).slug);
  return c ? { title: c.name, description: `Flippertoernooien en kasten van ${c.name} in ${c.city}.` } : {};
}

export default async function ClubPage({ params }: PageProps<"/clubs/[slug]">) {
  const { slug } = await params;
  if (slug === HOME) redirect("/");
  const club = await getClub(slug);
  if (!club) notFound();
  const [tournaments, all] = await Promise.all([listTournaments({ club: club.id }), listMachines(club.id)]);
  const machines = all.filter((m) => m.active);
  const best = await bestScores({ machines: machines.map((m) => m.id) });
  const open = tournaments.filter((t) => t.status !== "afgelopen").reverse(), done = tournaments.filter((t) => t.status === "afgelopen");
  return (
    <>
      <PageTitle icon="huis">{club.name}</PageTitle>
      {open.length > 0 && <Section title="Toernooien" icon="kalender"><TournamentList items={open} /></Section>}
      {machines.length > 0 && <Section title="Kasten" icon="kast"><MachineCards machines={machines} best={best} /><OpdbCredit /></Section>}
      {done.length > 0 && <Section title="Uitslagen" icon="beker"><TournamentList items={done.slice(0, 20)} /></Section>}
      <Section title="Kom langs" icon="pin"><Contact club={club} /></Section>
    </>
  );
}
