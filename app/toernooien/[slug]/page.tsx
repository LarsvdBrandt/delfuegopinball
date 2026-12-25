import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fact, Icon } from "@/components/Icon";
import { Live } from "@/components/Live";
import { MatchCard } from "@/components/MatchCard";
import { FORMAT_ICON } from "@/components/Rules";
import { SignupForm } from "@/components/SignupForm";
import { Standings } from "@/components/Standings";
import { getStaff } from "@/lib/auth";
import { getPlay, getTournament, matchplayStandings } from "@/lib/data";
import { standings } from "@/lib/engine";
import { clock, FORMATS, longDate, number } from "@/lib/format";
import { matchplayUrl } from "@/lib/matchplay";
import { lastRound, matchViews } from "@/lib/view";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/toernooien/[slug]">): Promise<Metadata> {
  const t = await getTournament({ slug: (await params).slug });
  if (!t) return {};
  return {
    title: t.name, robots: t.visible ? undefined : { index: false },
    description: `Flippertoernooi in Weert op ${longDate(t.starts_at)} om ${clock(t.starts_at)} uur.`,
  };
}

export default async function TournamentPage({ params }: PageProps<"/toernooien/[slug]">) {
  const t = await getTournament({ slug: (await params).slug });
  if (!t || (!t.visible && !(await getStaff()))) notFound();
  const [play, mp] = await Promise.all([getPlay(t), matchplayStandings(t)]);
  const joined = play.entries.filter((e) => e.status !== "wachtlijst");
  const waiting = play.entries.filter((e) => e.status === "wachtlijst");
  const table = standings(play.config, play.entries, play.matches, play.scores);
  const round = lastRound(play.matches);
  const full = t.max_players !== null && joined.length >= t.max_players;
  const started = t.status !== "gepland";
  const external = Boolean(t.matchplay_id && mp && !play.matches.length && !play.scores.length);
  const machines = play.machines.filter((m) => play.config.machineIds.includes(m.id));

  return (
    <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
      {(t.status === "bezig" || (external && mp?.status !== "completed")) && <Live seconds={external ? 25 : 10} />}
      <h1 className="chroom w-fit text-5xl sm:text-7xl [overflow-wrap:anywhere]">{t.name}</h1>
      <p className="mt-6 flex flex-wrap gap-x-7 gap-y-2 text-lg font-bold">
        <Fact icon="kalender">{longDate(t.starts_at)}</Fact>
        <Fact icon="klok">{clock(t.starts_at)}</Fact>
        {!external && <Fact icon={FORMAT_ICON[t.format]}>{FORMATS[t.format].name}</Fact>}
        {!external && t.format === "strikes" && <Fact icon="kruis">{t.strikes} = eruit</Fact>}
        {!external && t.format === "matchplay" && <Fact icon="opnieuw">{t.rounds_planned} rondes</Fact>}
        {!external && <Fact icon="spelers" label="Spelers">{joined.length}{t.max_players && ` / ${t.max_players}`}</Fact>}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        {t.matchplay_id && <a className="knop knop-klein" href={matchplayUrl(t.matchplay_id)}><Icon name="link" />Match Play</a>}
        {t.ifpa_tournament_id && <a className="knop knop-klein" href={`https://www.ifpapinball.com/tournaments/view.php?t=${t.ifpa_tournament_id}`}><Icon name="wereld" />IFPA</a>}
        {started && <Link className="knop knop-klein" href={`/toernooien/${t.slug}/tv`}><Icon name="tv" />Groot scherm</Link>}
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_24rem] lg:items-start">
        <div className="space-y-12">
          {external && mp && mp.standings.length > 0 && (
            <section>
              <h2 className="mb-4 text-4xl">Stand</h2>
              <ol>
                {mp.standings.map((s, i) => (
                  <li key={i} className="flex items-baseline gap-4 border-b border-rand/60 py-2.5">
                    <span className="cijfers w-8 text-xl font-extrabold text-goud">{s.position}</span>
                    <span className="flex-1 font-bold">{s.name}</span>
                    {s.points !== null && <span className="cijfers text-xl font-extrabold">{number(s.points)}</span>}
                  </li>
                ))}
              </ol>
            </section>
          )}
          {started && !external && (
            <section>
              <h2 className="mb-4 text-4xl">{t.status === "afgelopen" ? "Eindstand" : "Stand"}</h2>
              <Standings rows={table} format={t.format} strikes={t.strikes} />
            </section>
          )}
          {t.description && <p className="max-w-2xl whitespace-pre-line text-lg">{t.description}</p>}
          {!started && !external && (
            <section>
              <h2 className="text-4xl">{joined.length ? "Wie doen er mee" : "Wees de eerste"}</h2>
              <ul className="mt-5 flex flex-wrap gap-2">
                {joined.map((e) => <li key={e.id} className="rounded-lg bg-sintel px-3 py-1.5 font-bold">{e.name}</li>)}
              </ul>
              {waiting.length > 0 && <p className="mt-5 text-as"><Fact icon="klok" label="Wachtlijst">{waiting.map((e) => e.name).join(", ")}</Fact></p>}
            </section>
          )}
          {machines.length > 0 && !external && (
            <section>
              <h2 className="text-3xl">Kasten</h2>
              <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">{machines.map((m) => <li key={m.id}><Fact icon="kast">{m.name}</Fact></li>)}</ul>
            </section>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28">
          {!started && t.signup_open && <SignupForm tournament={t.id} full={full} />}
          {!started && !t.signup_open && !external && <p className="flex items-center gap-3 text-xl font-bold"><Icon name="slot" />Inschrijving gesloten</p>}
          {t.status === "bezig" && round > 0 && (
            <>
              <h2 className="text-3xl">Ronde {round}</h2>
              {matchViews(play, round).map((m) => <MatchCard key={m.id} match={m} locked />)}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
