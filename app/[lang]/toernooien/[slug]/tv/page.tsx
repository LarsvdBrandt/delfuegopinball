import type { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { Awake } from "@/components/Awake";
import { Bracket } from "@/components/Bracket";
import { Dmd } from "@/components/Dmd";
import { Fit } from "@/components/Fit";
import { Icon } from "@/components/Icon";
import { Live } from "@/components/Live";
import { MatchCard } from "@/components/MatchCard";
import { Qr } from "@/components/Qr";
import { Queue } from "@/components/Queue";
import { Standings } from "@/components/Standings";
import { Timer } from "@/components/Timer";
import { matchplayStandings, mayPreview, openTournament, showPlay } from "@/lib/data";
import { isSolo, type Standing } from "@/lib/engine";
import { matchplayUrl } from "@/lib/matchplay";
import { siteUrl } from "@/lib/site";
import { vertaal } from "@/lib/i18n";
import { pad } from "@/lib/taal";
import { boards, bracket, inFrenzy, lastRound, matchViews, ranking, roundTitle, secondsLeft, waiting } from "@/lib/view";
import logo from "@/public/brand/logo-klein.webp";

export const dynamic = "force-dynamic";
export const generateMetadata = async (): Promise<Metadata> => ({ title: (await vertaal()).t("Groot scherm"), robots: { index: false } });

export default async function Tv({ params, searchParams }: PageProps<"/[lang]/toernooien/[slug]/tv">) {
  const [{ t: x, stamp }, { hal }, { t, taal, number }] = await Promise.all([params.then(({ slug }) => openTournament({ slug })), searchParams, vertaal()]);
  // Het vaste scherm in de hal laat de eindstand nog 20 minuten staan en gaat dan terug.
  if (typeof hal === "string" && (!x?.visible || x.status === "gepland" || (x.status === "afgelopen" && Date.now() - new Date(x.finished_at ?? 0).getTime() > 20 * 60e3)))
    redirect(pad(taal, `/tv?club=${encodeURIComponent(hal)}`));
  if (!x || (!x.visible && !(await mayPreview(x)))) notFound();
  const [play, mp, site] = await Promise.all([showPlay(x, stamp), matchplayStandings(x), siteUrl()]);
  const external = Boolean(x.matchplay_id && mp && !play.matches.length && !play.scores.length);
  const table: Standing[] = external
    ? mp!.standings.map((s, i) => ({ entryId: String(i), name: s.name, position: s.position, points: s.points ?? 0, wins: 0, played: 1, out: false }))
    : ranking(play);
  const round = lastRound(play.matches);
  const rounds = bracket(play, t);
  const solo = isSolo(x.format) && !rounds.length ? boards(play).filter((b) => b.rows.length) : [];
  const cols = table.length > 40 ? 3 : table.length > 12 ? 2 : 1;
  const size = Math.ceil(table.length / cols);
  const onlyBracket = x.format === "afval" && rounds.length > 0 && x.status !== "afgelopen"; // het schema zegt dan alles
  const first = table.filter((s) => s.position === 1).map((s) => s.name);
  const free = inFrenzy(play), time = free && x.status === "bezig" ? secondsLeft(x) : 0;
  const lines = [x.name, x.status === "afgelopen" && first.length ? `${t(first.length > 1 ? "WINNAARS" : "WINNAAR")}: ${first.slice(0, 4).join(" & ")}` : round ? (free ? "FLIP FRENZY" : roundTitle(play.matches, round, t).toUpperCase()) : t("WELKOM"), ...(table[0] && (round > 1 || (free && table[0].points > 0)) ? [`${t("OP KOP")}: ${table[0].name}`] : [])];
  const link = external ? matchplayUrl(x.matchplay_id!) : `${site}${pad(taal, `/toernooien/${x.slug}`)}`;

  return (
    <div className="flex min-h-dvh flex-col gap-[3vh] p-[2.5vw] lg:h-dvh lg:overflow-hidden">
      {external ? <Live seconds={20} /> : x.status === "afgelopen" ? <Live seconds={60} /> : <Live seconds={6} watch={x.id} stamp={stamp} />}<Awake />
      <header className="grid grid-cols-[auto_1fr_auto] items-center gap-[2vw]">
        <Image src={logo} alt="Del Fuego Pinball" className="h-[14vh] w-auto" loading="eager" />
        <div>
          <h1 className="sr-only">{x.name}</h1>
          <Dmd lines={lines} className="mx-auto w-full max-w-[72vh]" />
        </div>
        <figure className="text-center">
          <Qr url={link} label={t("QR-code naar de stand")} className="w-[14vh]" />
          <figcaption className="mt-1 text-sm"><Icon name="telefoon" /> {t("Volg mee")}</figcaption>
        </figure>
      </header>
      <Fit>
        <div className={`grid items-start gap-[3vw] ${onlyBracket ? "" : rounds.length ? "lg:grid-cols-[1fr_1.4fr]" : solo.length || (x.status === "bezig" && round) ? "lg:grid-cols-[1.2fr_1fr]" : ""}`}>
          {!onlyBracket && (
            <section className={`grid items-start gap-x-[3vw] ${["", "", "lg:grid-cols-2", "lg:grid-cols-3"][cols]}`}>
              {Array.from({ length: Math.max(1, cols) }, (_, c) => <Standings key={c} rows={table.slice(c * size, (c + 1) * size)} format={external ? "matchplay" : x.format} strikes={x.strikes} big />)}
            </section>
          )}
          {rounds.length > 0 && <section className="min-w-0"><h2 className="sr-only">{t("Schema")}</h2><Bracket rounds={rounds} big /></section>}
          {solo.length > 0 && (
            <section className="grid grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] items-start gap-4">
              {solo.map((b) => (
                <div key={b.id} className="plaat p-4">
                  <h2 className="mb-2 flex items-center gap-2 text-xl"><Icon name="kast" className="size-6 shrink-0 text-vlam" /><span className="min-w-0 truncate">{b.name}</span></h2>
                  <ol>{b.rows.slice(0, 3).map((r, i) => <li key={r.id} className={`flex items-center gap-3 py-1 text-lg font-bold ${i ? "" : "text-goud"}`}><span className="cijfers w-5">{i + 1}</span><span className="min-w-0 flex-1 truncate">{r.name}</span><span className="cijfers">{number(r.score)}</span></li>)}</ol>
                </div>
              ))}
            </section>
          )}
          {x.status === "bezig" && round > 0 && !rounds.length && (
            <div className="space-y-6">
              <h2 className="sr-only">{t("Potjes")}</h2>
              {free && <Timer left={time} className="text-7xl" />}
              <section className="grid grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] items-start gap-4">
                {matchViews(play, round, t).sort((a, b) => Number(a.done) - Number(b.done)).map((m) => <MatchCard key={m.id} match={m} locked />)}
              </section>
              {time > 0 && <Queue rows={waiting(play)} big />}
            </div>
          )}
        </div>
      </Fit>
    </div>
  );
}
