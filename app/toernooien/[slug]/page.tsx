import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Live } from "@/components/Live";
import { MatchCard } from "@/components/MatchCard";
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
      <p className="text-lg font-bold text-goud first-letter:uppercase">
        {longDate(t.starts_at)}, {clock(t.starts_at)} uur
      </p>
      <h1 className="chroom mt-2 w-fit text-5xl sm:text-7xl [overflow-wrap:anywhere]">{t.name}</h1>
      <p className="mt-4 text-lg text-as">
        {external ? "Dit toernooi loopt via Match Play." : (
          <><strong className="text-chroom">{FORMATS[t.format].name}.</strong> {FORMATS[t.format].text}
            {t.format === "strikes" && ` Bij ${t.strikes} ${t.strikes === 1 ? "strike" : "strikes"} lig je eruit.`}</>
        )}
      </p>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
        {t.matchplay_id && <a className="link" href={matchplayUrl(t.matchplay_id)}>Bekijk op Match Play</a>}
        {t.ifpa_tournament_id && <a className="link" href={`https://www.ifpapinball.com/tournaments/view.php?t=${t.ifpa_tournament_id}`}>Bekijk bij de IFPA</a>}
        {started && <Link className="link" href={`/toernooien/${t.slug}/tv`}>Groot scherm</Link>}
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_24rem] lg:items-start">
        <div className="space-y-12">
          {external && mp && mp.standings.length > 0 && (
            <section>
              <h2 className="mb-4 text-4xl">Stand</h2>
              <ol>
                {mp.standings.map((s, i) => (
                  <li key={i} className="flex items-baseline gap-4 border-b border-rand/60 py-2.5">
                    <span className="cijfers w-8 text-xl font-extrabold italic text-goud">{s.position}</span>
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
              <h2 className="text-4xl">Wie doen er mee</h2>
              <p className="mt-2 text-as">
                {joined.length === 0 ? "Nog niemand. Jij kunt de eerste zijn." : `${joined.length}${t.max_players ? ` van ${t.max_players}` : ""} ${joined.length === 1 ? "speler" : "spelers"}`}
              </p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {joined.map((e) => <li key={e.id} className="bg-sintel px-3 py-1.5 font-bold">{e.name}</li>)}
              </ul>
              {waiting.length > 0 && <p className="mt-5 text-as">Op de wachtlijst: {waiting.map((e) => e.name).join(", ")}</p>}
            </section>
          )}
          {machines.length > 0 && !external && (
            <section>
              <h2 className="text-3xl">Kasten in dit toernooi</h2>
              <p className="mt-3 text-as">{machines.map((m) => m.name).join(", ")}</p>
            </section>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28">
          {!started && t.signup_open && <SignupForm tournament={t.id} full={full} />}
          {!started && !t.signup_open && !external && <p className="plaat p-6">De inschrijving is gesloten.</p>}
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
