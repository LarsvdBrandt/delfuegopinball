import Link from "next/link";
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
import { FORMAT_ICON } from "@/components/Rules";
import { ScoreForm } from "@/components/ScoreForm";
import { Standings } from "@/components/Standings";
import { Timer } from "@/components/Timer";
import { ActionButton, Copy, Toggle } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { openTournament, showPlay } from "@/lib/data";
import { db, must } from "@/lib/db";
import { activeEntries, finaleCut, finaleDone, isSolo } from "@/lib/engine";
import { clock, FORMATS, longDate, shortDate, STATUS, toLocalInput } from "@/lib/format";
import { matchplayUrl } from "@/lib/matchplay";
import { toPick } from "@/lib/pick";
import { siteUrl } from "@/lib/site";
import { bracket, inFrenzy, lastRound, matchViews, ranking, roundTitle, secondsLeft, waiting } from "@/lib/view";

export const maxDuration = 30;

export default async function ManageTournament({ params }: PageProps<"/beheer/toernooi/[id]">) {
  const me = await requireStaff();
  const { t, stamp } = await openTournament({ id: (await params).id });
  if (!t || (me.role !== "eigenaar" && t.club_id !== me.club_id)) notFound();
  const [play, site] = await Promise.all([showPlay(t, stamp), siteUrl()]);
  const table = ranking(play);
  const round = lastRound(play.matches);
  const views = matchViews(play, round);
  const open = views.filter((m) => !m.done).length;
  const joined = play.entries.filter((e) => e.status === "aangemeld");
  const present = play.entries.filter((e) => e.here).length;
  const split = present >= 2 && present < play.entries.length; // een deel is afgevinkt
  const left = activeEntries(play.config, play.entries, play.matches);
  const used = play.machines.filter((m) => play.config.machineIds.includes(m.id)).map((m) => ({ id: m.id, name: m.name }));
  const names = new Map(play.entries.map((e) => [e.id, e.name]));
  const machineNames = new Map(play.machines.map((m) => [m.id, m.name]));
  const log = t.status === "bezig" ? play.scores.map((s) => ({ id: s.id, player: names.get(s.entryId) ?? "?", machine: machineNames.get(s.machineId) ?? "?", score: s.score })) : [];
  const playedIds = new Set([...play.matches.flatMap((m) => m.players.map((p) => p.entryId)), ...play.scores.map((s) => s.entryId)]);

  const inFinale = play.matches.some((m) => m.phase === "finale");
  const solo = isSolo(t.format) && !inFinale; // losse scores, er zijn nog geen potjes
  const free = inFrenzy(play); // doorspelen op tijd, zonder rondes
  const time = free && t.status === "bezig" ? secondsLeft(t) : 0;
  const busyOn = new Set(play.matches.filter((m) => !m.done).map((m) => m.machineId));
  const played = solo ? play.scores.length > 0 : round > 0 && !open && !time;
  const finaleNext = t.options.finalists > 0 && !inFinale && t.format !== "afval" && t.format !== "strikes";
  const over = inFinale && finaleDone(play.matches);
  const enough = solo || free || (inFinale ? over : t.format === "strikes" ? left.length <= 1 : round >= t.rounds_planned);
  const canNext = !solo && !free && !open && !over && (inFinale || left.length > 1);
  const cut = finaleNext && played ? finaleCut(play.config, play.entries, play.matches, play.scores) : null;
  const canRedraw = t.format === "afval" ? round === 1 : !inFinale;
  const untouched = views.every((m) => !m.done || m.players.length === 1); // nog geen uitslag in deze ronde
  const canUndo = untouched && (round > 1 || (round === 1 && isSolo(t.format)));
  // Bij losse scores telt een kast die uitviel nog mee, tot de host zegt van niet.
  const broken = t.status === "bezig" && solo ? play.machines.filter((m) => !m.active && t.machine_ids.includes(m.id)) : [];
  const claims = play.entries.flatMap((e) => (e.claim ? [e.claim] : []));
  const claimed = claims.length ? must(await db().from("world").select("mp_id, ifpa_id, name, rank")
    .or([`mp_id.in.(${claims.map((c) => c.mp ?? 0)})`, `ifpa_id.in.(${claims.map((c) => c.ifpa ?? 0)})`].join())) : [];
  const claimOf = (c: { ifpa: number | null; mp: number | null } | null) => {
    if (!c) return null;
    const w = claimed.find((x) => (c.mp && x.mp_id === c.mp) || (c.ifpa && x.ifpa_id === c.ifpa));
    return w ? `${w.name}, nummer ${w.rank} van de wereld` : c.ifpa ? `IFPA ${c.ifpa}` : `Match Play ${c.mp}`;
  };
  const actions = (
    <>
      {canNext && <ActionButton className={enough ? "knop" : "knop knop-vuur"} action={startNextRound.bind(null, t.id)}><Icon name="pijl" />{inFinale ? "Volgende ronde" : `Start ronde ${round + 1}`}</ActionButton>}
      {cut && <FinaleStart key={cut.tied.map((x) => x.entryId).join()} tournament={t.id} main={enough} places={cut.places} tied={cut.tied.map((x) => ({ id: x.entryId, name: x.name }))} />}
      {played && (!inFinale || over) && <ActionButton className={enough && !finaleNext ? "knop knop-vuur" : "knop"} action={finishTournament.bind(null, t.id)} confirm="Ja, dit is de eindstand"><Icon name="finish" />Rond af</ActionButton>}
    </>
  );
  const url = `${site}/toernooien/${t.slug}`;
  const scoreUrl = `${site}/scoor/${t.score_key}`;
  const deadline = new Date(new Date(t.starts_at).getTime() - 30 * 864e5);
  const late = deadline.getTime() < Date.now();
  const mpText = [
    `Naam: ${t.name}`, `Datum: ${longDate(t.starts_at)}, ${clock(t.starts_at)} uur`, `Spelvorm: ${FORMATS[t.format].name}`,
    ...(t.description ? ["", t.description] : []), "", `Spelers (${joined.length}):`,
    ...joined.map((e) => (e.ifpaId ? `${e.name} (IFPA ${e.ifpaId})` : e.name)),
  ].join("\n");

  return (
    <div className="space-y-14">
      {t.status !== "afgelopen" && <Live seconds={6} watch={t.id} stamp={stamp} />}
      <header>
        <h1 className="chroom w-fit text-5xl [overflow-wrap:anywhere]">{t.name}</h1>
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-bold">
          <span className="text-goud"><Fact icon={t.status === "bezig" ? "vuur" : t.status === "afgelopen" ? "finish" : "klok"}>{STATUS[t.status]}</Fact></span>
          <Fact icon="kalender">{longDate(t.starts_at)}, {clock(t.starts_at)}</Fact>
          <Fact icon={FORMAT_ICON[t.format]}>{FORMATS[t.format].name}</Fact>
          <Fact icon="spelers" label="Spelers">{joined.length}</Fact>
          {t.fee && <Fact icon="munt" label="Inschrijfgeld">{t.fee}</Fact>}
          {!t.visible && <Fact icon="slot">Verborgen</Fact>}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link className="knop knop-klein" href={`/toernooien/${t.slug}`}><Icon name="oog" />Bekijk</Link>
          <Link className="knop knop-klein" href={`/toernooien/${t.slug}/tv`}><Icon name="tv" />Groot scherm</Link>
          {t.status !== "afgelopen" && <Link className="knop knop-klein" href={`/beheer/toernooi/${t.id}/poster`}><Icon name="print" />Posters</Link>}
        </div>
      </header>

      {/* De ene volgende stap */}
      {t.status === "gepland" && (
        <section className="plaat space-y-5 p-6" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>
          <h2 className="text-3xl">{joined.length < 2 ? "Voeg spelers toe" : `${joined.length} spelers`}</h2>
          <AddPlayer tournament={t.id} />
          <div className="flex flex-wrap gap-3">
            {split && <ActionButton className="knop knop-vuur" action={startNextRound.bind(null, t.id, true)} confirm="Ja, begin nu"><Icon name="speel" />Start met de {present} die er zijn</ActionButton>}
            {joined.length >= 2 && <ActionButton className={split ? "knop" : "knop knop-vuur text-xl"} action={startNextRound.bind(null, t.id, false)} confirm="Ja, begin nu"><Icon name="speel" />{split ? "Start met iedereen" : "Start het toernooi"}</ActionButton>}
          </div>
        </section>
      )}
      {t.status === "bezig" && free && (
        <section>
          <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <h2 className="text-4xl">Potjes</h2>
            <Timer left={time} className="text-3xl" />
            <div className="flex flex-wrap gap-3">
              <ActionButton className="knop knop-klein" action={moveEnd.bind(null, t.id, 15)}><Icon name="plus" />15 minuten</ActionButton>
              {time > 0 && <ActionButton className="knop knop-klein" action={moveEnd.bind(null, t.id, 0)} confirm="Ja, geen nieuwe potjes"><Icon name="finish" />Stop de tijd</ActionButton>}
            </div>
          </div>
          {!open && !time && <div className="plaat mb-6 flex flex-wrap items-start gap-3 p-5" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>{actions}</div>}
          {!open && time > 0 && left.length > 1 && <ActionButton className="knop knop-vuur" action={startNextRound.bind(null, t.id)}><Icon name="schud" />Loot potjes</ActionButton>}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {views.map((m) => {
              const on = play.matches.find((x) => x.id === m.id)?.machineId ?? null;
              return <AdminMatch key={m.id} match={m} machineId={on} machines={used.filter((x) => x.id === on || !busyOn.has(x.id))} canDrop />;
            })}
          </div>
          {time > 0 && <div className="mt-6"><Queue rows={waiting(play)} /></div>}
          {play.matches.some((m) => m.done) && (
            <details className="mt-6"><summary className="link w-fit">Uitslagen verbeteren</summary><div className="mt-4"><MatchLog matches={matchViews(play, round, true)} /></div></details>
          )}
        </section>
      )}
      {t.status === "bezig" && !solo && !free && (
        <section>
          <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <h2 className="text-4xl">{roundTitle(play.matches, round)}{t.format === "matchplay" && !inFinale && ` van ${Math.max(round, t.rounds_planned)}`}</h2>
            <p className="text-lg font-bold text-as">{open ? <Fact icon="klok">Nog {open}</Fact> : <Fact icon="ok">Klaar</Fact>}</p>
          </div>
          {!open && <div className="plaat mb-6 flex flex-wrap items-start gap-3 p-5" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>{actions}</div>}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {views.map((m) => <AdminMatch key={m.id} match={m} machines={used} machineId={play.matches.find((x) => x.id === m.id)?.machineId ?? null} />)}
          </div>
          {((canRedraw && untouched) || canUndo) && (
            <div className="mt-4 flex flex-wrap gap-6">
              {canRedraw && untouched && <ActionButton className="link" action={redrawRound.bind(null, t.id)} confirm="Zeker weten?"><Icon name="schud" /> Opnieuw loten</ActionButton>}
              {canUndo && <ActionButton className="link" action={undoRound.bind(null, t.id)} confirm="Zeker weten?"><Icon name="opnieuw" /> Ronde terugdraaien</ActionButton>}
            </div>
          )}
        </section>
      )}
      {t.status === "bezig" && !inFinale && round > 1 && (
        <details>
          <summary className="link w-fit">Vorige rondes verbeteren</summary>
          {Array.from({ length: round - 1 }, (_, i) => round - 1 - i).map((r) => (
            <section key={r} className="mt-6">
              <h3 className="mb-3 text-2xl">Ronde {r}</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{matchViews(play, r).filter((m) => m.players.length > 1).map((m) => <AdminMatch key={m.id} match={m} machines={[]} machineId={null} old />)}</div>
            </section>
          ))}
        </details>
      )}
      {broken.map((m) => (
        <section key={m.id} className="plaat flex flex-wrap items-center gap-4 p-5" style={{ "--lijn": "#ffb81c" } as React.CSSProperties}>
          <p className="flex-1 basis-56 text-xl font-bold"><Fact icon="steek">{m.name} staat uit</Fact></p>
          <ActionButton className="knop" noteClass="mt-2" action={dropFromTournament.bind(null, t.id, m.id)} confirm="Ja, voor niemand"><Icon name="kruis" />Telt niet mee</ActionButton>
        </section>
      ))}
      {t.status === "bezig" && solo && (
        <section className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="mb-4 text-4xl">Score invullen</h2>
            <ScoreForm save={addScore.bind(null, t.id)} players={joined.map((e) => ({ id: e.id, name: e.name }))} machines={used} strokes={t.format === "pingolf"} />
            {played && <div className="mt-5 flex flex-wrap items-start gap-3">{actions}</div>}
          </div>
          <div>
            <h2 className="mb-4 text-3xl">Laatste scores</h2>
            {log.length ? <ScoreLog rows={log} /> : <p className="text-as">Nog geen scores.</p>}
          </div>
        </section>
      )}

      {t.status === "bezig" && inFinale && log.length > 0 && (
        <details><summary className="link w-fit">Scores van de voorronde</summary><div className="mt-4 max-w-2xl"><ScoreLog rows={log} /></div></details>
      )}

      {inFinale && <section><h2 className="mb-4 text-4xl">Schema</h2><Bracket rounds={bracket(play)} /></section>}

      {t.status !== "gepland" && (
        <section>
          <h2 className="mb-4 text-4xl">{t.status === "afgelopen" ? "Eindstand" : "Stand"}</h2>
          <Standings rows={table} format={t.format} strikes={t.strikes} />
          {t.status === "afgelopen" && (
            <div className="mt-6 flex flex-wrap items-center gap-5">
              <ActionButton className="knop knop-vuur" action={repeatTournament.bind(null, t.id)}><Icon name="opnieuw" />Herhaal dit toernooi</ActionButton>
              <ActionButton className="link" action={reopenTournament.bind(null, t.id)} confirm="Zeker weten?"><Icon name="potlood" /> Aanpassen</ActionButton>
            </div>
          )}
        </section>
      )}

      <section>
        <h2 className="mb-4 text-3xl">Spelers</h2>
        {t.status === "bezig" && <div className="mb-5 max-w-2xl"><AddPlayer tournament={t.id} /></div>}
        <PlayerList status={t.status} fee={t.fee !== ""} rows={play.entries.map((e) => ({ id: e.id, name: e.name, status: e.status, ifpaId: e.ifpaId, played: playedIds.has(e.id), here: e.here, paid: e.paid, claim: claimOf(e.claim) }))} />
      </section>

      {t.status !== "afgelopen" && (
        <section className="grid gap-6 sm:grid-cols-2">
          <ShareCard title="Uitnodigen" icon="spelers" text="Scan en meld je aan" url={url} />
          <ShareCard title="Zelf invullen" icon="telefoon" text="Hang op bij de kasten" url={scoreUrl} />
        </section>
      )}

      <section className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className="plaat space-y-5 p-6">
          <h2 className="text-3xl">Match Play</h2>
          <ol className="grid gap-1 text-as">
            <li>1. Kopieer de gegevens</li><li>2. Maak het toernooi aan op Match Play</li><li>3. Plak hier de link</li>
          </ol>
          <div className="flex flex-wrap gap-2">
            <Copy text={mpText}>Kopieer</Copy>
            <a className="knop knop-klein" href="https://app.matchplay.events" target="_blank" rel="noreferrer"><Icon name="link" />Match Play</a>
          </div>
          <LinkField id={t.id} kind="matchplay" value={t.matchplay_id ? matchplayUrl(t.matchplay_id) : ""} />
        </div>
        <div className="plaat space-y-5 p-6">
          <h2 className="text-3xl">IFPA-wereldranglijst</h2>
          {t.status !== "afgelopen" ? (
            <p className="text-as">
              <Fact icon={t.ifpa_submitted ? "ok" : late ? "kruis" : "klok"}>
                {t.ifpa_submitted ? "Aangemeld" : late ? `Te laat, dit moest voor ${shortDate(deadline)}` : `Meld aan voor ${shortDate(deadline)}`}
              </Fact>
            </p>
          ) : <p className="text-as">Stuur de uitslag in bij de IFPA</p>}
          <div className="flex flex-wrap gap-2">
            <a className="knop knop-klein" href="https://www.ifpapinball.com/how-to-submit-tournaments/" target="_blank" rel="noreferrer"><Icon name="wereld" />IFPA</a>
            {t.status === "afgelopen" && <a className="knop knop-klein knop-vuur" href={`/beheer/toernooi/${t.id}/csv`}><Icon name="download" />Uitslag</a>}
          </div>
          <Toggle on={t.ifpa_submitted} action={setFlag.bind(null, t.id, "ifpa_submitted")}>Aangemeld bij de IFPA</Toggle>
          <LinkField id={t.id} kind="ifpa" value={String(t.ifpa_tournament_id ?? "")} />
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-3xl">Instellingen</h2>
        <div className="mb-6 flex flex-wrap gap-x-10 gap-y-3">
          <Toggle on={t.visible} action={setFlag.bind(null, t.id, "visible")}><Icon name="oog" />Zichtbaar</Toggle>
          {t.status === "gepland" && <Toggle on={t.signup_open} action={setFlag.bind(null, t.id, "signup_open")}><Icon name="speler" />Inschrijving open</Toggle>}
        </div>
        <details>
          <summary className="link w-fit">Gegevens aanpassen</summary>
          <div className="mt-6">
            <TournamentForm key={t.status} locked={t.status !== "gepland"} machines={play.machines.filter((m) => m.active || t.machine_ids.includes(m.id)).map(toPick)}
              values={{ id: t.id, name: t.name, description: t.description, starts: toLocalInput(t.starts_at), format: t.format, group_size: t.group_size,
                rounds_planned: t.rounds_planned, strikes: t.strikes, max_players: t.max_players, machine_ids: t.machine_ids, fee: t.fee, options: t.options, club: t.club_id }} />
          </div>
        </details>
        <div className="mt-8 flex flex-wrap gap-4">
          <ActionButton className="link" action={deleteTournament.bind(null, t.id)} confirm="Ja, verwijder alles van dit toernooi"><Icon name="weg" /> Verwijder toernooi</ActionButton>
          {!t.visible && t.status === "afgelopen" && <ActionButton className="link" action={createPractice}><Icon name="speel" /> Nog een oefentoernooi</ActionButton>}
        </div>
      </section>
    </div>
  );
}

function ShareCard({ title, text, url, icon }: { title: string; text: string; url: string; icon: IconName }) {
  return (
    <div className="plaat flex flex-wrap items-center gap-5 p-5">
      <Qr url={url} label={`QR-code: ${title}`} className="w-32 shrink-0" />
      <div className="min-w-0 flex-1 basis-44">
        <h3 className="flex items-center gap-2 text-2xl"><Icon name={icon} className="size-6 text-vlam" />{title}</h3>
        <p className="mb-3 mt-1 text-as">{text}</p>
        <Copy text={url}>Kopieer link</Copy>
      </div>
    </div>
  );
}
