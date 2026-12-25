import { Link } from "@/components/Taal";
import { notFound } from "next/navigation";
import {
  addScore, createPractice, deleteTournament, dropFromTournament, finishTournament, moveEnd, redrawRound, reopenTournament, repeatTournament, setFlag, startNextRound, undoRound,
} from "@/app/actions/admin";
import { FinaleStart } from "@/components/admin/FinaleStart";
import { LinkField } from "@/components/admin/Links";
import { AdminMatch, MatchLog, ScoreLog } from "@/components/admin/Matches";
import { AddPlayer, PlayerList } from "@/components/admin/Players";
import { TournamentForm } from "@/components/admin/TournamentForm";
import { Bracket } from "@/components/Bracket";
import { Fact, Icon, type IconName } from "@/components/Icon";
import { Live } from "@/components/Live";
import { Qr } from "@/components/Qr";
import { Queue } from "@/components/Queue";
import { FORMAT_ICON } from "@/lib/formaticon";
import { ScoreForm } from "@/components/ScoreForm";
import { Kop } from "@/components/Section";
import { Standings } from "@/components/Standings";
import { Timer } from "@/components/Timer";
import { ActionButton, Copy, Toggle } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { knownPlayers, openTournament, showPlay } from "@/lib/data";
import { db, must } from "@/lib/db";
import { activeEntries, finaleCut, finaleDone, isSolo } from "@/lib/engine";
import { FORMATS, STATUS, toLocalInput } from "@/lib/format";
import { vertaal } from "@/lib/i18n";
import { matchplayUrl } from "@/lib/matchplay";
import { toPick } from "@/lib/pick";
import { siteUrl } from "@/lib/site";
import { pad } from "@/lib/taal";
import { bracket, inFrenzy, lastRound, matchViews, ranking, roundTitle, secondsLeft, waiting } from "@/lib/view";

export const maxDuration = 30;

export default async function ManageTournament({ params }: PageProps<"/[lang]/beheer/toernooi/[id]">) {
  const me = await requireStaff();
  const { t, taal, clock, longDate, number, shortDate } = await vertaal();
  const { t: event, stamp } = await openTournament({ id: (await params).id });
  if (!event || (me.role !== "eigenaar" && event.club_id !== me.club_id)) notFound();
  const [play, site, { rows: known }] = await Promise.all([showPlay(event, stamp), siteUrl(), knownPlayers(event.club_id)]);
  const inIt = new Set(play.entries.map((e) => e.playerId)), knownBy = new Map(known.map((p) => [p.id, p]));
  const others = known.filter((p) => !inIt.has(p.id)); // wie nog niet meedoet
  const table = ranking(play);
  const round = lastRound(play.matches);
  const views = matchViews(play, round, t);
  const open = views.filter((m) => !m.done).length;
  const joined = play.entries.filter((e) => e.status === "aangemeld");
  const present = play.entries.filter((e) => e.here).length;
  const split = present >= 2 && present < play.entries.length; // een deel is afgevinkt
  const left = activeEntries(play.config, play.entries, play.matches);
  const used = play.machines.filter((m) => play.config.machineIds.includes(m.id)).map((m) => ({ id: m.id, name: m.name }));
  const names = new Map(play.entries.map((e) => [e.id, e.name]));
  const machineNames = new Map(play.machines.map((m) => [m.id, m.name]));
  const log = event.status === "bezig" ? play.scores.map((s) => ({ id: s.id, player: names.get(s.entryId) ?? "?", machine: machineNames.get(s.machineId) ?? "?", score: s.score })) : [];
  const playedIds = new Set([...play.matches.flatMap((m) => m.players.map((p) => p.entryId)), ...play.scores.map((s) => s.entryId)]);

  const inFinale = play.matches.some((m) => m.phase === "finale");
  const solo = isSolo(event.format) && !inFinale; // losse scores, er zijn nog geen potjes
  const free = inFrenzy(play); // doorspelen op tijd, zonder rondes
  const time = free && event.status === "bezig" ? secondsLeft(event) : 0;
  const busyOn = new Set(play.matches.filter((m) => !m.done).map((m) => m.machineId));
  const played = solo ? play.scores.length > 0 : round > 0 && !open && !time;
  const finaleNext = event.options.finalists > 0 && !inFinale && event.format !== "afval" && event.format !== "strikes";
  const over = inFinale && finaleDone(play.matches);
  const enough = solo || free || (inFinale ? over : event.format === "strikes" ? left.length <= 1 : round >= event.rounds_planned);
  const canNext = !solo && !free && !open && !over && (inFinale || left.length > 1);
  const cut = finaleNext && played ? finaleCut(play.config, play.entries, play.matches, play.scores) : null;
  const canRedraw = event.format === "afval" ? round === 1 : !inFinale;
  const untouched = views.every((m) => !m.done || m.players.length === 1); // nog geen uitslag in deze ronde
  const canUndo = untouched && (round > 1 || (round === 1 && isSolo(event.format)));
  // Bij losse scores telt een kast die uitviel nog mee, tot de host zegt van niet.
  const broken = event.status === "bezig" && solo ? play.machines.filter((m) => !m.active && event.machine_ids.includes(m.id)) : [];
  const claims = play.entries.flatMap((e) => (e.claim ? [e.claim] : []));
  const claimed = claims.length ? must(await db().from("world").select("mp_id, ifpa_id, name, rank")
    .or([`mp_id.in.(${claims.map((c) => c.mp ?? 0)})`, `ifpa_id.in.(${claims.map((c) => c.ifpa ?? 0)})`].join())) : [];
  const claimOf = (c: { ifpa: number | null; mp: number | null } | null) => {
    if (!c) return null;
    const w = claimed.find((x) => (c.mp && x.mp_id === c.mp) || (c.ifpa && x.ifpa_id === c.ifpa));
    return w ? t("{naam}, nummer {n} van de wereld", { naam: w.name!, n: number(w.rank!) }) : c.ifpa ? `IFPA ${c.ifpa}` : `Match Play ${c.mp}`;
  };
  const main = enough && !solo; // bij losse scores is de knop onder het scoreveld al oranje
  const actions = (
    <>
      {canNext && <ActionButton className={enough ? "knop" : "knop knop-vuur"} action={startNextRound.bind(null, event.id)}><Icon name="pijl" />{inFinale ? t("Volgende ronde") : t("Start ronde {n}", { n: round + 1 })}</ActionButton>}
      {cut && <FinaleStart key={cut.tied.map((x) => x.entryId).join()} tournament={event.id} main={main} places={cut.places} tied={cut.tied.map((x) => ({ id: x.entryId, name: x.name }))} />}
      {played && (!inFinale || over) && <ActionButton className={main && !finaleNext ? "knop knop-vuur" : "knop"} action={finishTournament.bind(null, event.id)} confirm={t("Ja, dit is de eindstand")}><Icon name="finish" />{t("Rond af")}</ActionButton>}
    </>
  );
  const url = site + pad(taal, `/toernooien/${event.slug}`);
  const scoreUrl = site + pad(taal, `/scoor/${event.score_key}`);
  const deadline = new Date(new Date(event.starts_at).getTime() - 30 * 864e5);
  const late = deadline.getTime() < Date.now();
  const mpText = [
    t("Naam: {naam}", { naam: event.name }), t("Datum: {datum}, {tijd} uur", { datum: longDate(event.starts_at), tijd: clock(event.starts_at) }), t("Spelvorm: {vorm}", { vorm: t(FORMATS[event.format].name) }),
    ...(event.description ? ["", event.description] : []), "", t("Spelers ({n}):", { n: joined.length }),
    ...joined.map((e) => (e.ifpaId ? `${e.name} (IFPA ${e.ifpaId})` : e.name)),
  ].join("\n");

  return (
    <div className="space-y-14">
      {event.status !== "afgelopen" && <Live seconds={6} watch={event.id} stamp={stamp} />}
      <header>
        <h1 className="titel">{event.name}</h1>
        <p className="mt-4 flex flex-wrap gap-2">
          <Fact icon={event.status === "bezig" ? "vuur" : event.status === "afgelopen" ? "finish" : "klok"} className={event.status === "bezig" ? "pil-vuur" : "pil-goud"}>{t(STATUS[event.status])}</Fact>
          <Fact icon="kalender">{longDate(event.starts_at)}, {clock(event.starts_at)}</Fact>
          <Fact icon={FORMAT_ICON[event.format]}>{t(FORMATS[event.format].name)}</Fact>
          <Fact icon="spelers" label={t("Spelers")}>{joined.length}</Fact>
          {event.fee && <Fact icon="munt" label={t("Inschrijfgeld")}>{event.fee}</Fact>}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link className="knop knop-klein" href={`/toernooien/${event.slug}`}><Icon name="oog" />{t("Bekijk")}</Link>
          <Link className="knop knop-klein" href={`/toernooien/${event.slug}/tv`}><Icon name="tv" />{t("Groot scherm")}</Link>
          {event.status !== "afgelopen" && <Link className="knop knop-klein" href={`/beheer/toernooi/${event.id}/poster`}><Icon name="print" />{t("Posters")}</Link>}
        </div>
      </header>

      {!event.visible && (
        <section className="plaat flex flex-wrap items-center gap-x-6 gap-y-4 p-5" style={{ "--lijn": "#ffb81c66" } as React.CSSProperties}>
          <div className="min-w-0 flex-1 basis-64">
            <h2 className="flex items-center gap-2.5 text-lg"><Icon name="oog" className="size-5 text-goud" />{t("Nog niet op de site")}</h2>
            <p className="mt-1 text-as">{t("De link en de QR-code werken al.")}</p>
          </div>
          <ActionButton action={setFlag.bind(null, event.id, "visible", true)}><Icon name="wereld" />{t("Zet op de site")}</ActionButton>
        </section>
      )}

      {/* De ene volgende stap */}
      {event.status === "gepland" && (
        <section className="plaat space-y-5 p-6" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>
          <Kop icon="spelers" className="">{joined.length < 2 ? t("Voeg spelers toe") : t("{n} spelers", { n: joined.length })}</Kop>
          <AddPlayer tournament={event.id} known={others} />
          <div className="flex flex-wrap gap-3 empty:hidden">
            {split && <ActionButton className="knop knop-vuur" action={startNextRound.bind(null, event.id, true)} confirm={t("Ja, begin nu")}><Icon name="speel" />{t("Start met de {n} die er zijn", { n: present })}</ActionButton>}
            {joined.length >= 2 && <ActionButton className={split ? "knop" : "knop knop-vuur"} action={startNextRound.bind(null, event.id, false)} confirm={t("Ja, begin nu")}><Icon name="speel" />{t(split ? "Start met iedereen" : "Start het toernooi")}</ActionButton>}
          </div>
        </section>
      )}
      {event.status === "bezig" && free && (
        <section>
          <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Kop icon="flipper" className="">{t("Potjes")}</Kop>
            <Timer left={time} className="text-3xl" />
            <div className="flex flex-wrap gap-3">
              <ActionButton className="knop knop-klein" action={moveEnd.bind(null, event.id, 15)}><Icon name="plus" />{t("15 minuten")}</ActionButton>
              {time > 0 && <ActionButton className="knop knop-klein" action={moveEnd.bind(null, event.id, 0)} confirm={t("Ja, geen nieuwe potjes")}><Icon name="finish" />{t("Stop de tijd")}</ActionButton>}
            </div>
          </div>
          {!open && !time && <div className="plaat mb-6 flex flex-wrap items-start gap-3 p-5" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>{actions}</div>}
          {!open && time > 0 && left.length > 1 && <ActionButton className="knop knop-vuur" action={startNextRound.bind(null, event.id)}><Icon name="schud" />{t("Loot potjes")}</ActionButton>}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {views.map((m) => {
              const on = play.matches.find((x) => x.id === m.id)?.machineId ?? null;
              return <AdminMatch key={m.id} match={m} machineId={on} machines={used.filter((x) => x.id === on || !busyOn.has(x.id))} canDrop />;
            })}
          </div>
          {time > 0 && <div className="mt-6"><Queue rows={waiting(play)} /></div>}
          {play.matches.some((m) => m.done) && (
            <details className="mt-6"><summary className="knop knop-klein"><Icon name="potlood" />{t("Uitslagen verbeteren")}</summary><div className="mt-4"><MatchLog matches={matchViews(play, round, t, true)} /></div></details>
          )}
        </section>
      )}
      {event.status === "bezig" && !solo && !free && (
        <section>
          <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Kop icon="flipper" className="">{event.format === "matchplay" && !inFinale ? t("Ronde {n} van {totaal}", { n: round, totaal: Math.max(round, event.rounds_planned) }) : roundTitle(play.matches, round, t)}</Kop>
            {open ? <Fact icon="klok" className="pil-vuur">{t("Nog {n}", { n: open })}</Fact> : <Fact icon="ok" className="pil-goud">{t("Klaar")}</Fact>}
          </div>
          {!open && <div className="plaat mb-6 flex flex-wrap items-start gap-3 p-5" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>{actions}</div>}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {views.map((m) => <AdminMatch key={m.id} match={m} machines={used} machineId={play.matches.find((x) => x.id === m.id)?.machineId ?? null} />)}
          </div>
          {((canRedraw && untouched) || canUndo) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {canRedraw && untouched && <ActionButton className="knop knop-klein" action={redrawRound.bind(null, event.id)} confirm={t("Zeker weten?")}><Icon name="schud" />{t("Opnieuw loten")}</ActionButton>}
              {canUndo && <ActionButton className="knop knop-klein" action={undoRound.bind(null, event.id)} confirm={t("Zeker weten?")}><Icon name="opnieuw" />{t("Ronde terugdraaien")}</ActionButton>}
            </div>
          )}
        </section>
      )}
      {event.status === "bezig" && !inFinale && round > 1 && (
        <details>
          <summary className="knop knop-klein"><Icon name="potlood" />{t("Vorige rondes verbeteren")}</summary>
          {Array.from({ length: round - 1 }, (_, i) => round - 1 - i).map((r) => (
            <section key={r} className="mt-6">
              <h3 className="mb-3 text-lg">{t("Ronde {n}", { n: r })}</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{matchViews(play, r, t).filter((m) => m.players.length > 1).map((m) => <AdminMatch key={m.id} match={m} machines={[]} machineId={null} old />)}</div>
            </section>
          ))}
        </details>
      )}
      {broken.map((m) => (
        <section key={m.id} className="plaat flex flex-wrap items-center gap-4 p-5" style={{ "--lijn": "#ffb81c" } as React.CSSProperties}>
          <p className="flex-1 basis-56"><Fact icon="steek" className="pil-groot">{t("{kast} staat uit", { kast: m.name })}</Fact></p>
          <ActionButton className="knop" noteClass="mt-2" action={dropFromTournament.bind(null, event.id, m.id)} confirm={t("Ja, voor niemand")}><Icon name="kruis" />{t("Telt niet mee")}</ActionButton>
        </section>
      ))}
      {event.status === "bezig" && solo && (
        <section className="grid gap-8 lg:grid-cols-2">
          <div>
            <Kop icon="potlood">{t("Score invullen")}</Kop>
            <ScoreForm save={addScore.bind(null, event.id)} players={joined.map((e) => ({ id: e.id, name: e.name }))} machines={used} strokes={event.format === "pingolf"} />
            {played && <div className="mt-5 flex flex-wrap items-start gap-3">{actions}</div>}
          </div>
          <div>
            <Kop icon="klok">{t("Laatste scores")}</Kop>
            {log.length ? <ScoreLog rows={log} /> : <p className="text-as">{t("Nog geen scores.")}</p>}
          </div>
        </section>
      )}

      {event.status === "bezig" && inFinale && log.length > 0 && (
        <details><summary className="knop knop-klein"><Icon name="doel" />{t("Scores van de voorronde")}</summary><div className="mt-4 max-w-2xl"><ScoreLog rows={log} /></div></details>
      )}

      {inFinale && <section><Kop icon="schema">{t("Schema")}</Kop><Bracket rounds={bracket(play, t)} /></section>}

      {event.status !== "gepland" && (
        <section>
          <Kop icon="beker">{t(event.status === "afgelopen" ? "Eindstand" : "Stand")}</Kop>
          <Standings rows={table} format={event.format} strikes={event.strikes} />
          {event.status === "afgelopen" && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <ActionButton className="knop knop-vuur" action={repeatTournament.bind(null, event.id)}><Icon name="opnieuw" />{t("Herhaal dit toernooi")}</ActionButton>
              <ActionButton className="knop" action={reopenTournament.bind(null, event.id)} confirm={t("Zeker weten?")}><Icon name="potlood" />{t("Aanpassen")}</ActionButton>
            </div>
          )}
        </section>
      )}

      <section>
        <Kop icon="spelers">{t("Spelers")}</Kop>
        {event.status === "bezig" && <details className="mb-5"><summary className="knop knop-klein"><Icon name="plus" />{t("Speler erbij")}</summary><div className="plaat mt-4 max-w-2xl p-5"><AddPlayer tournament={event.id} known={others} /></div></details>}
        <PlayerList status={event.status} fee={event.fee !== ""} rows={play.entries.map((e) => ({ id: e.id, name: e.name, status: e.status, ifpaId: e.ifpaId, played: playedIds.has(e.id), here: e.here, paid: e.paid, claim: claimOf(e.claim), known: knownBy.get(e.playerId) ?? null }))} />
      </section>

      {event.status !== "afgelopen" && (
        <section className="grid gap-6 sm:grid-cols-2">
          <ShareCard title={t("Uitnodigen")} icon="spelers" text={t("Scan en meld je aan")} url={url} />
          <ShareCard title={t("Zelf invullen")} icon="telefoon" text={t("Hang op bij de kasten")} url={scoreUrl} />
        </section>
      )}

      <section className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className="plaat space-y-5 p-6">
          <Kop icon="link" className="">Match Play</Kop>
          <ol className="grid gap-1 text-as">
            <li>1. {t("Kopieer de gegevens")}</li><li>2. {t("Maak het toernooi aan op Match Play")}</li><li>3. {t("Plak hier de link")}</li>
          </ol>
          <div className="flex flex-wrap gap-2">
            <Copy text={mpText}>{t("Kopieer")}</Copy>
            <a className="knop knop-klein" href="https://app.matchplay.events" target="_blank" rel="noreferrer"><Icon name="link" />Match Play</a>
          </div>
          <LinkField id={event.id} kind="matchplay" value={event.matchplay_id ? matchplayUrl(event.matchplay_id) : ""} />
        </div>
        <div className="plaat space-y-5 p-6">
          <Kop icon="wereld" className="">{t("IFPA-wereldranglijst")}</Kop>
          {event.status !== "afgelopen" ? (
            <p>
              <Fact icon={event.ifpa_submitted ? "ok" : late ? "kruis" : "klok"} className={event.ifpa_submitted ? "pil-goud" : ""}>
                {event.ifpa_submitted ? t("Aangemeld") : t(late ? "Te laat, dit moest voor {datum}" : "Meld aan voor {datum}", { datum: shortDate(deadline) })}
              </Fact>
            </p>
          ) : <p className="text-as">{t("Stuur de uitslag in bij de IFPA")}</p>}
          <div className="flex flex-wrap gap-2">
            <a className="knop knop-klein" href="https://www.ifpapinball.com/how-to-submit-tournaments/" target="_blank" rel="noreferrer"><Icon name="wereld" />IFPA</a>
            {event.status === "afgelopen" && <a className="knop knop-klein" href={pad(taal, `/beheer/toernooi/${event.id}/csv`)}><Icon name="download" />{t("Uitslag")}</a>}
          </div>
          <Toggle on={event.ifpa_submitted} action={setFlag.bind(null, event.id, "ifpa_submitted")}>{t("Aangemeld bij de IFPA")}</Toggle>
          <LinkField id={event.id} kind="ifpa" value={String(event.ifpa_tournament_id ?? "")} />
        </div>
      </section>

      <section>
        <Kop icon="regel">{t("Instellingen")}</Kop>
        <div className="mb-6 flex flex-wrap gap-x-10 gap-y-3">
          <Toggle on={event.visible} action={setFlag.bind(null, event.id, "visible")}><Icon name="oog" />{t("Op de site")}</Toggle>
          {event.status === "gepland" && <Toggle on={event.signup_open} action={setFlag.bind(null, event.id, "signup_open")}><Icon name="speler" />{t("Inschrijving open")}</Toggle>}
        </div>
        <details>
          <summary className="knop knop-klein"><Icon name="potlood" />{t("Gegevens aanpassen")}</summary>
          <div className="mt-6">
            <TournamentForm key={event.status} locked={event.status !== "gepland"} machines={play.machines.filter((m) => m.active || event.machine_ids.includes(m.id)).map(toPick)}
              values={{ id: event.id, name: event.name, description: event.description, starts: toLocalInput(event.starts_at), format: event.format, group_size: event.group_size,
                rounds_planned: event.rounds_planned, strikes: event.strikes, max_players: event.max_players, machine_ids: event.machine_ids, fee: event.fee, options: event.options, club: event.club_id }} />
          </div>
        </details>
        <div className="mt-8 flex flex-wrap gap-2">
          <ActionButton className="knop knop-klein" action={deleteTournament.bind(null, event.id)} confirm={t("Ja, verwijder alles van dit toernooi")}><Icon name="weg" />{t("Verwijder toernooi")}</ActionButton>
          {!event.visible && event.status === "afgelopen" && <ActionButton className="knop knop-klein" action={createPractice}><Icon name="speel" />{t("Nog een oefentoernooi")}</ActionButton>}
        </div>
      </section>
    </div>
  );
}

async function ShareCard({ title, text, url, icon }: { title: string; text: string; url: string; icon: IconName }) {
  const { t } = await vertaal();
  return (
    <div className="plaat flex flex-wrap items-center gap-5 p-5">
      <Qr url={url} label={t("QR-code: {titel}", { titel: title })} className="w-32 shrink-0" />
      <div className="min-w-0 flex-1 basis-44">
        <h3 className="flex items-center gap-2 text-lg"><Icon name={icon} className="size-5 text-vlam" />{title}</h3>
        <p className="mb-3 mt-1 text-as">{text}</p>
        <Copy text={url}>{t("Kopieer link")}</Copy>
      </div>
    </div>
  );
}
