import type { Metadata } from "next";
import { Link } from "@/components/Taal";
import { notFound } from "next/navigation";
import { Bracket } from "@/components/Bracket";
import { Fact, Icon } from "@/components/Icon";
import { Live } from "@/components/Live";
import { MachineCards } from "@/components/MachineCards";
import { MatchCard } from "@/components/MatchCard";
import { MyMatch, MyScore, Share, Withdraw } from "@/components/Mine";
import { Notify } from "@/components/Notify";
import { Queue, Results } from "@/components/Queue";
import { FORMAT_ICON } from "@/lib/formaticon";
import { RuleCard } from "@/components/Rules";
import { Kop } from "@/components/Section";
import { SignupForm } from "@/components/SignupForm";
import { Standings } from "@/components/Standings";
import { Timer } from "@/components/Timer";
import { getTournament, matchplayStandings, openTournament, showPlay } from "@/lib/data";
import { isSolo } from "@/lib/engine";
import { FORMATS } from "@/lib/format";
import { vertaal } from "@/lib/i18n";
import { matchplayUrl } from "@/lib/matchplay";
import { readMe } from "@/lib/me";
import { pad } from "@/lib/taal";
import { pushKey } from "@/lib/push";
import { boards, bracket, inFrenzy, lastRound, matchViews, ranking, roundTitle, secondsLeft, waiting as inLine } from "@/lib/view";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[lang]/toernooien/[slug]">): Promise<Metadata> {
  const x = await getTournament({ slug: (await params).slug }), { t, clock, longDate } = await vertaal();
  if (!x) return { robots: { index: false } };
  return {
    ...(x.visible ? {} : { robots: { index: false } }), // staat het nog niet op de site, dan ook niet in Google
    title: x.name,
    description: t("Flippertoernooi op {dag} om {tijd}.", { dag: longDate(x.starts_at), tijd: clock(x.starts_at) }),
  };
}

export default async function TournamentPage({ params }: PageProps<"/[lang]/toernooien/[slug]">) {
  const [{ t: x, stamp }, words] = await Promise.all([params.then(({ slug }) => openTournament({ slug })), vertaal()]);
  const { t, clock, duration, longDate, number } = words;
  if (!x) notFound(); // staat hij niet in de lijst, dan werkt de link of QR-code nog wel
  const [play, mp, me] = await Promise.all([showPlay(x, stamp), matchplayStandings(x), readMe()]);
  const joined = play.entries.filter((e) => e.status !== "wachtlijst");
  const waiting = play.entries.filter((e) => e.status === "wachtlijst");
  const table = ranking(play);
  const round = lastRound(play.matches);
  const views = round ? matchViews(play, round, t) : [];
  const full = x.max_players !== null && joined.length >= x.max_players;
  const started = x.status !== "gepland";
  const external = Boolean(x.matchplay_id && mp && !play.matches.length && !play.scores.length);
  const machines = play.machines.filter((m) => play.config.machineIds.includes(m.id));
  const mine = play.entries.filter((e) => me.entries.includes(e.id));
  const key = mine.length && x.status !== "afgelopen" ? await pushKey() : "";
  const links = Object.fromEntries(play.entries.flatMap((e) => (e.slug ? [[e.id, e.slug]] : [])));
  const rounds = bracket(play, t);
  const solo = isSolo(x.format);
  const scoring = x.status === "bezig" && solo && !round;
  const free = inFrenzy(play);
  const time = free && x.status === "bezig" ? secondsLeft(x) : 0;
  const queue = time ? inLine(play) : [];
  const now = x.status === "bezig" && round > 0 && (!free || time > 0 || views.length > 0);
  const side = mine.length > 0 || !started || now; // anders krijgt de stand de volle breedte
  const lists = solo && play.scores.length ? boards(play).filter((b) => b.rows.length) : [];

  return (
    <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
      {external ? mp?.status !== "completed" && <Live seconds={25} /> : x.status !== "afgelopen" && <Live seconds={8} watch={x.id} stamp={stamp} />}
      <h1 className="titel start">{x.name}</h1>
      <p className="start mt-5 flex flex-wrap gap-2">
        {x.status === "bezig" && <Fact icon="vuur" className="pil-vuur pil-groot">Live</Fact>}
        <Fact icon="kalender" className="pil-groot">{longDate(x.starts_at)}</Fact>
        <Fact icon="klok" className="pil-groot">{clock(x.starts_at)}</Fact>
        {!external && <Fact icon={FORMAT_ICON[x.format]} className="pil-groot">{t(FORMATS[x.format].name)}</Fact>}
        {!external && x.format === "strikes" && <Fact icon="kruis" className="pil-groot">{t("{n} = eruit", { n: x.strikes })}</Fact>}
        {!external && x.format === "frenzy" && <Fact icon="stopwatch" label={t("Speeltijd")} className="pil-groot">{duration(x.options.minutes)}</Fact>}
        {!external && x.format === "matchplay" && <Fact icon="opnieuw" className="pil-groot">{x.rounds_planned} {t(x.rounds_planned === 1 ? "ronde" : "rondes")}</Fact>}
        {!external && x.options.finalists > 0 && x.format !== "afval" && x.format !== "strikes" && <Fact icon="kroon" className="pil-groot">{t("Finale met {n}", { n: x.options.finalists })}</Fact>}
        {!external && <Fact icon="spelers" label={t("Spelers")} className="pil-groot">{joined.length}{x.max_players && ` / ${x.max_players}`}</Fact>}
        {x.fee && <Fact icon="munt" label={t("Inschrijfgeld")} className="pil-groot">{x.fee}</Fact>}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        {!started && <a className="knop knop-klein" href={pad(words.taal, `/toernooien/${x.slug}/agenda`)} download><Icon name="agenda" />{t("In mijn agenda")}</a>}
        <Share title={x.name} />
        {started && <Link className="knop knop-klein" href={`/toernooien/${x.slug}/tv`}><Icon name="tv" />{t("Groot scherm")}</Link>}
        {x.matchplay_id && <a className="knop knop-klein" href={matchplayUrl(x.matchplay_id)}><Icon name="link" />Match Play</a>}
        {x.ifpa_tournament_id && <a className="knop knop-klein" href={`https://www.ifpapinball.com/tournaments/view.php?t=${x.ifpa_tournament_id}`}><Icon name="wereld" />IFPA</a>}
      </div>

      <div className={`mt-12 grid gap-12 ${side ? "lg:grid-cols-[1fr_24rem] lg:items-start" : ""}`}>
        <aside hidden={!side} className="space-y-5 lg:sticky lg:top-28 lg:order-last">
          {mine.map((e) => {
            const place = table.find((s) => s.entryId === e.id);
            const match = views.find((m) => m.players.length > 1 && m.players.some((p) => p.id === e.id));
            const line = queue.findIndex((q) => q.id === e.id);
            const pause = views.some((m) => m.players.length === 1 && m.players[0].id === e.id); // vrije ronde
            return (
              <section key={e.id} className="space-y-3">
                <Kop icon="speler">{e.name}</Kop>
                {!started && (
                  <div className="plaat p-5" style={{ "--lijn": "#ffb81c" } as React.CSSProperties}>
                    <p className="flex items-center gap-3 text-lg font-bold"><Icon name={e.status === "wachtlijst" ? "klok" : "ok"} className="size-6 text-goud" />{e.status === "wachtlijst" ? t("Wachtlijst, plek {n}", { n: 1 + waiting.findIndex((w) => w.id === e.id) }) : t("Je doet mee!")}</p>
                    <div className="mt-3"><Withdraw entry={e.id} /></div>
                  </div>
                )}
                {key && <Notify entry={e.id} pushKey={key} />}
                {x.status === "bezig" && match && <MyMatch entry={e.id} match={match} />}
                {scoring && e.status === "aangemeld" && <MyScore entry={{ id: e.id, name: e.name }} strokes={x.format === "pingolf"} machines={machines.map((m) => ({ id: m.id, name: m.name }))} />}
                {started && place && (place.played > 0 || !scoring) && (
                  <p className="flex flex-wrap items-center gap-2">
                    {(place.played > 0 || x.status === "afgelopen") && <Fact icon={place.position === 1 ? "kroon" : "beker"} className="pil-groot pil-goud">{t("Plek {n}", { n: place.position })}</Fact>}
                    {x.status === "bezig" && !match && !scoring && (line >= 0 ? <Fact icon="klok" className="pil-groot">{t("In de rij, plek {n}", { n: line + 1 })}</Fact> : pause
                      ? <Fact icon="ok" className="pil-groot">{t(rounds.length ? "Vrije ronde, je bent door" : "Vrije ronde")}</Fact>
                      : <Fact icon="klok" className="pil-groot">{t(place.out || rounds.length || (free && !x.options.finalists) ? "Je bent uitgespeeld" : free ? "Wacht op de finale" : "Wacht op de volgende ronde")}</Fact>)}
                  </p>
                )}
              </section>
            );
          })}
          {!started && !mine.length && (x.signup_open ? <SignupForm tournament={x.id} full={full} me={{ name: me.name, ifpa: me.ifpa, mp: me.mp }} />
            : !external && <Fact icon="slot" className="pil-groot">{t("Inschrijving gesloten")}</Fact>)}
          {now && (
            <>
              <h2 className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-2 kop">{free ? t("Nu bezig") : roundTitle(play.matches, round, t)}{free && <Timer left={time} className="text-2xl" />}</h2>
              {views.filter((m) => !mine.some((e) => m.players.some((p) => p.id === e.id))).map((m) => <MatchCard key={m.id} match={m} locked />)}
              <Queue rows={queue} mine={mine.map((e) => e.id)} />
            </>
          )}
        </aside>

        <div className="min-w-0 space-y-12">
          {external && mp && mp.standings.length > 0 && (
            <section>
              <Kop icon="beker">{t("Stand")}</Kop>
              <ol>
                {mp.standings.map((s, i) => (
                  <li key={i} className="flex items-baseline gap-4 border-b border-rand py-2.5">
                    <span className="cijfers w-8 font-bold text-goud">{s.position}</span>
                    <span className="flex-1 font-bold">{s.name}</span>
                    {s.points !== null && <span className="cijfers font-bold">{number(s.points)}</span>}
                  </li>
                ))}
              </ol>
            </section>
          )}
          {rounds.length > 0 && <section><Kop icon="schema">{t(x.format === "afval" ? "Schema" : "Finale")}</Kop><Bracket rounds={rounds} /></section>}
          {started && !external && (
            <section>
              <Kop icon="beker">{t(x.status === "afgelopen" ? "Eindstand" : "Stand")}</Kop>
              <Standings rows={table} format={x.format} strikes={x.strikes} links={links} mine={mine.map((e) => e.id)} />
              {free && <div className="mt-6"><Results matches={matchViews(play, round, t, true)} /></div>}
            </section>
          )}
          {lists.length > 0 && (
            <section>
              <Kop icon="doel">{t("Per kast")}</Kop>
              <div className="grid gap-4 sm:grid-cols-2">
                {lists.map((b) => (
                  <div key={b.id} className="plaat p-4">
                    <h3 className="text-lg">{b.name}</h3>
                    {b.target && <p className="mt-2"><Fact icon="golf">{number(b.target)}</Fact></p>}
                    <ol className="mt-2">
                      {b.rows.slice(0, 5).map((r, i) => (
                        <li key={r.id} className="flex items-baseline gap-3 border-t border-rand py-1.5">
                          <span className={`cijfers w-5 font-extrabold ${i ? "text-as" : "text-goud"}`}>{i + 1}</span><span className="min-w-0 flex-1 truncate font-bold">{r.name}</span><span className="cijfers">{number(r.score)}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </section>
          )}
          {x.description && <p className="max-w-2xl whitespace-pre-line text-lg">{x.description}</p>}
          {!started && !external && (
            <section>
              <Kop icon="spelers">{t(joined.length ? "Wie doen er mee" : "Wees de eerste")}</Kop>
              <ul className="flex flex-wrap gap-2">
                {joined.map((e) => (
                  <li key={e.id}>
                    {e.slug ? <Link className="pil pil-groot" href={`/spelers/${e.slug}`} prefetch={false}><Icon name="speler" />{e.name}</Link> : <Fact icon="speler" className="pil-groot">{e.name}</Fact>}
                  </li>
                ))}
              </ul>
              {waiting.length > 0 && <><h3 className="mt-6 mb-3 text-lg">{t("Wachtlijst")}</h3><ul className="flex flex-wrap gap-2">{waiting.map((e) => <li key={e.id}><Fact icon="klok" className="pil-groot">{e.name}</Fact></li>)}</ul></>}
            </section>
          )}
          {!started && !external && <div className="max-w-xl"><RuleCard format={x.format} level={2} /></div>}
        </div>
      </div>
      {machines.length > 0 && !external && (
        <section className="mt-16">
          <Kop icon="kast">{t("Kasten")}</Kop>
          <MachineCards machines={machines} targets={x.format === "pingolf" ? x.options.targets : {}} />
        </section>
      )}
    </div>
  );
}
