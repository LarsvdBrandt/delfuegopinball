import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Backglass } from "@/components/Backglass";
import { Bracket } from "@/components/Bracket";
import { Fact, Icon } from "@/components/Icon";
import { Live } from "@/components/Live";
import { MatchCard } from "@/components/MatchCard";
import { MyMatch, MyScore, Share, Withdraw } from "@/components/Mine";
import { Notify } from "@/components/Notify";
import { Queue, Results } from "@/components/Queue";
import { FORMAT_ICON, RuleCard } from "@/components/Rules";
import { SignupForm } from "@/components/SignupForm";
import { Standings } from "@/components/Standings";
import { Timer } from "@/components/Timer";
import { getTournament, matchplayStandings, mayPreview, openTournament, showPlay } from "@/lib/data";
import { isSolo } from "@/lib/engine";
import { clock, duration, FORMATS, longDate, number } from "@/lib/format";
import { matchplayUrl } from "@/lib/matchplay";
import { readMe } from "@/lib/me";
import { pushKey } from "@/lib/push";
import { boards, bracket, inFrenzy, lastRound, matchViews, ranking, roundTitle, secondsLeft, waiting as inLine } from "@/lib/view";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/toernooien/[slug]">): Promise<Metadata> {
  const t = await getTournament({ slug: (await params).slug });
  if (!t?.visible) return { robots: { index: false } }; // naam en datum van een verborgen toernooi blijven binnen
  return {
    title: t.name,
    description: `Flippertoernooi op ${longDate(t.starts_at)} om ${clock(t.starts_at)} uur.`,
  };
}

export default async function TournamentPage({ params }: PageProps<"/toernooien/[slug]">) {
  const { t, stamp } = await openTournament({ slug: (await params).slug });
  if (!t || (!t.visible && !(await mayPreview(t)))) notFound();
  const [play, mp, me] = await Promise.all([showPlay(t, stamp), matchplayStandings(t), readMe()]);
  const joined = play.entries.filter((e) => e.status !== "wachtlijst");
  const waiting = play.entries.filter((e) => e.status === "wachtlijst");
  const table = ranking(play);
  const round = lastRound(play.matches);
  const views = round ? matchViews(play, round) : [];
  const full = t.max_players !== null && joined.length >= t.max_players;
  const started = t.status !== "gepland";
  const external = Boolean(t.matchplay_id && mp && !play.matches.length && !play.scores.length);
  const machines = play.machines.filter((m) => play.config.machineIds.includes(m.id));
  const mine = play.entries.filter((e) => me.entries.includes(e.id));
  const key = mine.length && t.status !== "afgelopen" ? await pushKey() : "";
  const links = Object.fromEntries(play.entries.flatMap((e) => (e.slug ? [[e.id, e.slug]] : [])));
  const rounds = bracket(play);
  const solo = isSolo(t.format);
  const scoring = t.status === "bezig" && solo && !round;
  const free = inFrenzy(play);
  const time = free && t.status === "bezig" ? secondsLeft(t) : 0;
  const queue = time ? inLine(play) : [];
  const lists = solo && play.scores.length ? boards(play).filter((b) => b.rows.length) : [];

  return (
    <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
      {external ? mp?.status !== "completed" && <Live seconds={25} /> : t.status !== "afgelopen" && <Live seconds={8} watch={t.id} stamp={stamp} />}
      <h1 className="chroom w-fit text-5xl sm:text-7xl [overflow-wrap:anywhere]">{t.name}</h1>
      <p className="mt-6 flex flex-wrap gap-x-7 gap-y-2 text-lg font-bold">
        <Fact icon="kalender">{longDate(t.starts_at)}</Fact>
        <Fact icon="klok">{clock(t.starts_at)}</Fact>
        {!external && <Fact icon={FORMAT_ICON[t.format]}>{FORMATS[t.format].name}</Fact>}
        {!external && t.format === "strikes" && <Fact icon="kruis">{t.strikes} = eruit</Fact>}
        {!external && t.format === "frenzy" && <Fact icon="stopwatch" label="Speeltijd">{duration(t.options.minutes)}</Fact>}
        {!external && t.format === "matchplay" && <Fact icon="opnieuw">{t.rounds_planned} {t.rounds_planned === 1 ? "ronde" : "rondes"}</Fact>}
        {!external && t.options.finalists > 0 && t.format !== "afval" && t.format !== "strikes" && <Fact icon="kroon">Finale met {t.options.finalists}</Fact>}
        {!external && <Fact icon="spelers" label="Spelers">{joined.length}{t.max_players && ` / ${t.max_players}`}</Fact>}
        {t.fee && <Fact icon="munt" label="Inschrijfgeld">{t.fee}</Fact>}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        {!started && <a className="knop knop-klein" href={`/toernooien/${t.slug}/agenda`} download><Icon name="agenda" />In mijn agenda</a>}
        <Share title={t.name} />
        {started && <Link className="knop knop-klein" href={`/toernooien/${t.slug}/tv`}><Icon name="tv" />Groot scherm</Link>}
        {t.matchplay_id && <a className="knop knop-klein" href={matchplayUrl(t.matchplay_id)}><Icon name="link" />Match Play</a>}
        {t.ifpa_tournament_id && <a className="knop knop-klein" href={`https://www.ifpapinball.com/tournaments/view.php?t=${t.ifpa_tournament_id}`}><Icon name="wereld" />IFPA</a>}
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_24rem] lg:items-start">
        <aside className="space-y-5 lg:sticky lg:top-28 lg:order-last">
          {mine.map((e) => {
            const place = table.find((s) => s.entryId === e.id);
            const match = views.find((m) => m.players.length > 1 && m.players.some((p) => p.id === e.id));
            const line = queue.findIndex((q) => q.id === e.id);
            const pause = views.some((m) => m.players.length === 1 && m.players[0].id === e.id); // vrije ronde
            return (
              <section key={e.id} className="space-y-3">
                <h2 className="flex items-center gap-3 text-3xl"><Icon name="speler" className="size-8 text-vlam" /><span className="min-w-0 [overflow-wrap:anywhere]">{e.name}</span></h2>
                {!started && (
                  <div className="plaat p-5" style={{ "--lijn": "#ffb81c" } as React.CSSProperties}>
                    <p className="flex items-center gap-3 text-2xl font-extrabold"><Icon name={e.status === "wachtlijst" ? "klok" : "ok"} className="size-9 text-goud" />{e.status === "wachtlijst" ? `Wachtlijst, plek ${1 + waiting.findIndex((w) => w.id === e.id)}` : "Je doet mee!"}</p>
                    <div className="mt-3"><Withdraw entry={e.id} /></div>
                  </div>
                )}
                {key && <Notify entry={e.id} pushKey={key} />}
                {t.status === "bezig" && match && <MyMatch entry={e.id} match={match} />}
                {scoring && e.status === "aangemeld" && <MyScore entry={{ id: e.id, name: e.name }} strokes={t.format === "pingolf"} machines={machines.map((m) => ({ id: m.id, name: m.name }))} />}
                {started && place && (place.played > 0 || !scoring) && (
                  <p className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xl font-bold">
                    {(place.played > 0 || t.status === "afgelopen") && <Fact icon={place.position === 1 ? "kroon" : "beker"}>Plek {place.position}</Fact>}
                    {t.status === "bezig" && !match && !scoring && (line >= 0 ? <span className="text-goud"><Fact icon="klok">In de rij, plek {line + 1}</Fact></span> : pause
                      ? <span className="text-goud"><Fact icon="ok">{rounds.length ? "Vrije ronde, je bent door" : "Vrije ronde"}</Fact></span>
                      : <span className="text-as">{place.out || rounds.length || (free && !t.options.finalists) ? "Je bent uitgespeeld" : free ? "Wacht op de finale" : "Wacht op de volgende ronde"}</span>)}
                  </p>
                )}
              </section>
            );
          })}
          {!started && !mine.length && (t.signup_open ? <SignupForm tournament={t.id} full={full} me={{ name: me.name, ifpa: me.ifpa, mp: me.mp }} />
            : !external && <p className="flex items-center gap-3 text-xl font-bold"><Icon name="slot" />Inschrijving gesloten</p>)}
          {t.status === "bezig" && round > 0 && (!free || time > 0 || views.length > 0) && (
            <>
              <h2 className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-2 text-3xl">{free ? "Nu bezig" : roundTitle(play.matches, round)}{free && <Timer left={time} className="text-2xl" />}</h2>
              {views.filter((m) => !mine.some((e) => m.players.some((p) => p.id === e.id))).map((m) => <MatchCard key={m.id} match={m} locked />)}
              <Queue rows={queue} mine={mine.map((e) => e.id)} />
            </>
          )}
        </aside>

        <div className="min-w-0 space-y-12">
          {external && mp && mp.standings.length > 0 && (
            <section>
              <h2 className="mb-4 text-4xl">Stand</h2>
              <ol>
                {mp.standings.map((s, i) => (
                  <li key={i} className="flex items-baseline gap-4 border-b-2 border-rand py-2.5">
                    <span className="cijfers w-8 text-xl font-extrabold text-goud">{s.position}</span>
                    <span className="flex-1 font-bold">{s.name}</span>
                    {s.points !== null && <span className="cijfers text-xl font-extrabold">{number(s.points)}</span>}
                  </li>
                ))}
              </ol>
            </section>
          )}
          {rounds.length > 0 && <section><h2 className="mb-4 text-4xl">{t.format === "afval" ? "Schema" : "Finale"}</h2><Bracket rounds={rounds} /></section>}
          {started && !external && (
            <section>
              <h2 className="mb-4 text-4xl">{t.status === "afgelopen" ? "Eindstand" : "Stand"}</h2>
              <Standings rows={table} format={t.format} strikes={t.strikes} links={links} mine={mine.map((e) => e.id)} />
              {free && <div className="mt-6"><Results matches={matchViews(play, round, true)} /></div>}
            </section>
          )}
          {lists.length > 0 && (
            <section>
              <h2 className="mb-4 text-4xl">Per kast</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {lists.map((b) => (
                  <div key={b.id} className="plaat p-4">
                    <h3 className="text-xl">{b.name}</h3>
                    {b.target && <p className="text-as"><Fact icon="golf">{number(b.target)}</Fact></p>}
                    <ol className="mt-2">
                      {b.rows.slice(0, 5).map((r, i) => (
                        <li key={r.id} className="flex items-baseline gap-3 border-t-2 border-rand py-1.5">
                          <span className={`cijfers w-5 font-extrabold ${i ? "text-as" : "text-goud"}`}>{i + 1}</span><span className="min-w-0 flex-1 truncate font-bold">{r.name}</span><span className="cijfers">{number(r.score)}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </section>
          )}
          {t.description && <p className="max-w-2xl whitespace-pre-line text-lg">{t.description}</p>}
          {!started && !external && (
            <section>
              <h2 className="text-4xl">{joined.length ? "Wie doen er mee" : "Wees de eerste"}</h2>
              <ul className="mt-5 flex flex-wrap gap-2">
                {joined.map((e) => (
                  <li key={e.id} className="rounded-lg bg-sintel px-3 py-1.5 font-bold">
                    {e.slug ? <Link className="hover:text-goud" href={`/spelers/${e.slug}`} prefetch={false}>{e.name}</Link> : e.name}
                  </li>
                ))}
              </ul>
              {waiting.length > 0 && <p className="mt-5 text-as"><Fact icon="klok" label="Wachtlijst">{waiting.map((e) => e.name).join(", ")}</Fact></p>}
            </section>
          )}
          {!started && !external && <div className="max-w-xl"><RuleCard format={t.format} level={2} /></div>}
          {machines.length > 0 && !external && (
            <section>
              <h2 className="text-3xl">Kasten</h2>
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {machines.map((m) => (
                  <li key={m.id}>
                    <Link href={`/kasten/${m.slug}`} prefetch={false} className="plaat flex h-full items-center gap-3 overflow-hidden pr-2 hover:border-vlam">
                      <Backglass image={m.info?.image} className="h-16 w-16" />
                      <span className="min-w-0 flex-1 py-1 text-sm font-bold leading-tight [overflow-wrap:anywhere]">{m.name}
                        {t.format === "pingolf" && t.options.targets[m.id] && <span className="cijfers block text-goud">{number(t.options.targets[m.id])}</span>}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
