import Link from "next/link";
import { notFound } from "next/navigation";
import {
  addScore, createPractice, deleteTournament, finishTournament, redrawRound, reopenTournament, setFlag, startNextRound,
} from "@/app/actions/admin";
import { LinkField } from "@/components/admin/Links";
import { AdminMatch, ScoreLog } from "@/components/admin/Matches";
import { AddPlayer, PlayerList } from "@/components/admin/Players";
import { TournamentForm } from "@/components/admin/TournamentForm";
import { ActionButton, Copy, Toggle } from "@/components/admin/ui";
import { Live } from "@/components/Live";
import { Qr } from "@/components/Qr";
import { ScoreForm } from "@/components/ScoreForm";
import { Standings } from "@/components/Standings";
import { requireStaff } from "@/lib/auth";
import { getPlay, getTournament } from "@/lib/data";
import { activeEntries, standings } from "@/lib/engine";
import { clock, FORMATS, longDate, shortDate, STATUS, toLocalInput } from "@/lib/format";
import { matchplayUrl } from "@/lib/matchplay";
import { readSecret } from "@/lib/secrets";
import { siteUrl } from "@/lib/site";
import { lastRound, matchViews } from "@/lib/view";

export const maxDuration = 30;

export default async function ManageTournament({ params }: PageProps<"/beheer/toernooi/[id]">) {
  await requireStaff();
  const t = await getTournament({ id: (await params).id });
  if (!t) notFound();
  const [play, site, ifpaKey] = await Promise.all([getPlay(t), siteUrl(), readSecret("ifpa")]);
  const table = standings(play.config, play.entries, play.matches, play.scores);
  const round = lastRound(play.matches);
  const views = matchViews(play, round);
  const open = views.filter((m) => !m.done).length;
  const joined = play.entries.filter((e) => e.status === "aangemeld");
  const left = activeEntries(play.config, play.entries, play.matches);
  const used = play.machines.filter((m) => play.config.machineIds.includes(m.id)).map((m) => ({ id: m.id, name: m.name }));
  const names = new Map(play.entries.map((e) => [e.id, e.name]));
  const machineNames = new Map(play.machines.map((m) => [m.id, m.name]));
  const playedIds = new Set([...play.matches.flatMap((m) => m.players.map((p) => p.entryId)), ...play.scores.map((s) => s.entryId)]);

  const ready = t.format === "highscore" ? play.scores.length > 0 : t.format === "strikes" ? left.length <= 1 : round >= t.rounds_planned;
  const canFinish = t.format === "highscore" ? play.scores.length > 0 : round > 0 && !open;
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
      {t.status === "bezig" && <Live seconds={10} />}
      <header>
        <p className="font-bold text-goud">{STATUS[t.status]}{!t.visible && ", verborgen voor bezoekers"}</p>
        <h1 className="chroom mt-1 w-fit text-5xl [overflow-wrap:anywhere]">{t.name}</h1>
        <p className="mt-3 text-as">{longDate(t.starts_at)}, {clock(t.starts_at)} uur. {FORMATS[t.format].name}, {joined.length} spelers.</p>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          <Link className="link" href={`/toernooien/${t.slug}`}>Bekijk zoals bezoekers</Link>
          <Link className="link" href={`/toernooien/${t.slug}/tv`}>Open op groot scherm</Link>
        </div>
      </header>

      {/* De ene volgende stap */}
      {t.status === "gepland" && (
        <section className="plaat space-y-5 p-6" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>
          <h2 className="text-3xl">{joined.length < 2 ? "Voeg spelers toe" : `Klaar met ${joined.length} spelers?`}</h2>
          <AddPlayer tournament={t.id} hasIfpa={Boolean(ifpaKey)} />
          {joined.length >= 2 && <ActionButton className="knop knop-vuur text-xl" action={startNextRound.bind(null, t.id)} confirm="Ja, begin nu">Start het toernooi</ActionButton>}
        </section>
      )}
      {t.status === "bezig" && t.format !== "highscore" && (
        <section>
          <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <h2 className="text-4xl">Ronde {round}{t.format === "matchplay" && ` van ${Math.max(round, t.rounds_planned)}`}</h2>
            <p className="text-as">{open ? `Nog ${open} ${open === 1 ? "potje" : "potjes"} bezig` : "Alles is ingevuld"}</p>
          </div>
          {!open && (
            <div className="plaat mb-6 flex flex-wrap items-start gap-3 p-5" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>
              {left.length > 1 && <ActionButton className={ready ? "knop" : "knop knop-vuur"} action={startNextRound.bind(null, t.id)}>Start ronde {round + 1}</ActionButton>}
              <ActionButton className={ready ? "knop knop-vuur" : "knop"} action={finishTournament.bind(null, t.id)} confirm="Ja, dit is de eindstand">Rond het toernooi af</ActionButton>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {views.map((m) => <AdminMatch key={m.id} match={m} machines={used} machineId={play.matches.find((x) => x.id === m.id)?.machineId ?? null} />)}
          </div>
          {views.every((m) => !m.done || m.players.length === 1) && (
            <div className="mt-4"><ActionButton className="link" action={redrawRound.bind(null, t.id)} confirm="Zeker weten?">Loot deze ronde opnieuw</ActionButton></div>
          )}
        </section>
      )}
      {t.status === "bezig" && t.format === "highscore" && (
        <section className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="mb-4 text-4xl">Score invullen</h2>
            <ScoreForm save={addScore.bind(null, t.id)} players={joined.map((e) => ({ id: e.id, name: e.name }))} machines={used} />
            {canFinish && <div className="mt-5"><ActionButton action={finishTournament.bind(null, t.id)} confirm="Ja, dit is de eindstand">Rond het toernooi af</ActionButton></div>}
          </div>
          <div>
            <h2 className="mb-4 text-3xl">Laatste scores</h2>
            {play.scores.length ? <ScoreLog rows={play.scores.slice(0, 30).map((s) => ({ id: s.id, player: names.get(s.entryId) ?? "?", machine: machineNames.get(s.machineId) ?? "?", score: s.score }))} />
              : <p className="text-as">Nog geen scores.</p>}
          </div>
        </section>
      )}

      {t.status !== "gepland" && (
        <section>
          <h2 className="mb-4 text-4xl">{t.status === "afgelopen" ? "Eindstand" : "Stand"}</h2>
          <Standings rows={table} format={t.format} strikes={t.strikes} />
          {t.status === "afgelopen" && <div className="mt-5"><ActionButton className="link" action={reopenTournament.bind(null, t.id)} confirm="Zeker weten?">Toch nog iets aanpassen</ActionButton></div>}
        </section>
      )}

      {t.status !== "afgelopen" && (
        <section className="grid gap-6 sm:grid-cols-2">
          <ShareCard title="Uitnodigen" text="Deel deze link of laat de code scannen. Aanmelden kan met alleen een naam." url={url} />
          <ShareCard title="Spelers vullen zelf in" text="Hang deze code op bij de kasten. Wie hem scant, vult de uitslag in op de telefoon." url={scoreUrl} />
        </section>
      )}

      <section>
        <h2 className="mb-4 text-3xl">Spelers</h2>
        {t.status === "bezig" && <div className="mb-5 max-w-2xl"><AddPlayer tournament={t.id} hasIfpa={Boolean(ifpaKey)} /></div>}
        <PlayerList status={t.status} rows={play.entries.map((e) => ({ id: e.id, playerId: e.playerId, name: e.name, status: e.status, ifpaId: e.ifpaId, played: playedIds.has(e.id) }))} />
      </section>

      <section className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className="plaat space-y-5 p-6">
          <h2 className="text-3xl">Match Play</h2>
          <p className="text-as">Match Play laat andere sites geen toernooien aanmaken. Maak het daar zelf aan met de gegevens hieronder en plak dan de link.</p>
          <div className="flex flex-wrap gap-2">
            <Copy text={mpText}>Kopieer gegevens en spelers</Copy>
            <a className="knop knop-klein" href="https://app.matchplay.events" target="_blank" rel="noreferrer">Open Match Play</a>
          </div>
          <LinkField id={t.id} kind="matchplay" value={t.matchplay_id ? matchplayUrl(t.matchplay_id) : ""} />
        </div>
        <div className="plaat space-y-5 p-6">
          <h2 className="text-3xl">IFPA-wereldranglijst</h2>
          {t.status !== "afgelopen" ? (
            <p className="text-as">
              {t.ifpa_submitted ? "Aangemeld bij de IFPA. Na afloop stuur je daar de uitslag in."
                : late ? `Aanmelden moest uiterlijk ${shortDate(deadline)}, dus dit toernooi telt waarschijnlijk niet mee.`
                : `Meld het uiterlijk ${shortDate(deadline)} aan op de IFPA-site. Dat is 30 dagen voor de start.`}
            </p>
          ) : <p className="text-as">Download de uitslag en stuur hem in via de IFPA-site. Spelers zonder IFPA-nummer krijgen daar een nieuw nummer.</p>}
          <div className="flex flex-wrap gap-2">
            <a className="knop knop-klein" href="https://www.ifpapinball.com/how-to-submit-tournaments/" target="_blank" rel="noreferrer">Open de IFPA-site</a>
            {t.status === "afgelopen" && <a className="knop knop-klein knop-vuur" href={`/beheer/toernooi/${t.id}/csv`}>Download uitslag</a>}
          </div>
          <Toggle on={t.ifpa_submitted} action={setFlag.bind(null, t.id, "ifpa_submitted")}>Aangemeld bij de IFPA</Toggle>
          <LinkField id={t.id} kind="ifpa" value={String(t.ifpa_tournament_id ?? "")} />
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-3xl">Instellingen</h2>
        <div className="mb-6 flex flex-wrap gap-x-10 gap-y-3">
          <Toggle on={t.visible} action={setFlag.bind(null, t.id, "visible")}>Zichtbaar op de site</Toggle>
          {t.status === "gepland" && <Toggle on={t.signup_open} action={setFlag.bind(null, t.id, "signup_open")}>Inschrijving open</Toggle>}
        </div>
        <details>
          <summary className="link w-fit">Gegevens aanpassen</summary>
          <div className="mt-6">
            <TournamentForm key={t.status} locked={t.status !== "gepland"} machines={play.machines.filter((m) => m.active || t.machine_ids.includes(m.id)).map((m) => ({ id: m.id, name: m.name }))}
              values={{ id: t.id, name: t.name, description: t.description, starts: toLocalInput(t.starts_at), format: t.format, group_size: t.group_size,
                rounds_planned: t.rounds_planned, strikes: t.strikes, max_players: t.max_players, machine_ids: t.machine_ids }} />
          </div>
        </details>
        <div className="mt-8 flex flex-wrap gap-4">
          <ActionButton className="link" action={deleteTournament.bind(null, t.id)} confirm="Ja, verwijder alles van dit toernooi">Verwijder dit toernooi</ActionButton>
          {!t.visible && t.status === "afgelopen" && <ActionButton className="link" action={createPractice}>Nog een oefentoernooi</ActionButton>}
        </div>
      </section>
    </div>
  );
}

function ShareCard({ title, text, url }: { title: string; text: string; url: string }) {
  return (
    <div className="plaat flex flex-wrap items-center gap-5 p-5">
      <Qr url={url} label={`QR-code: ${title}`} className="w-32 shrink-0" />
      <div className="min-w-0 flex-1 basis-44">
        <h3 className="text-2xl">{title}</h3>
        <p className="mb-3 mt-1 text-as">{text}</p>
        <Copy text={url}>Kopieer link</Copy>
      </div>
    </div>
  );
}
