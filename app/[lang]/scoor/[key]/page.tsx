import type { Metadata } from "next";
import { Link } from "@/components/Taal";
import { notFound } from "next/navigation";
import { Claim, MyMatch, MyScore } from "@/components/Mine";
import { addScoreByKey, saveMatchByKey } from "@/app/actions/public";
import { Fact, Icon } from "@/components/Icon";
import { Live } from "@/components/Live";
import { MatchPicker } from "@/components/MatchPicker";
import { Kop } from "@/components/Section";
import { ScoreForm } from "@/components/ScoreForm";
import { Timer } from "@/components/Timer";
import { openTournament, showPlay } from "@/lib/data";
import { isSolo } from "@/lib/engine";
import { vertaal } from "@/lib/i18n";
import { readMe } from "@/lib/me";
import { inFrenzy, lastRound, matchViews, roundTitle, secondsLeft, waiting } from "@/lib/view";

export const dynamic = "force-dynamic";
// same-origin: de sleutel gaat niet mee naar andere sites, en onze eigen server ziet nog wel in welke taal je bezig bent.
export const generateMetadata = async (): Promise<Metadata> => ({ title: (await vertaal()).t("Uitslag invullen"), robots: { index: false }, referrer: "same-origin" });

export default async function Scoring({ params }: PageProps<"/[lang]/scoor/[key]">) {
  const { key } = await params;
  const [{ t: x, stamp }, { t }] = await Promise.all([openTournament({ score_key: key }), vertaal()]);
  if (!x) notFound();
  const [play, me] = await Promise.all([showPlay(x, stamp), readMe()]);
  const round = lastRound(play.matches);
  const views = matchViews(play, round, t);
  const mine = play.entries.filter((e) => me.entries.includes(e.id) && e.status === "aangemeld");
  const players = play.entries.filter((e) => e.status === "aangemeld").map((e) => ({ id: e.id, name: e.name })).sort((a, b) => a.name.localeCompare(b.name));
  const machines = play.machines.filter((m) => play.config.machineIds.includes(m.id)).map((m) => ({ id: m.id, name: m.name }));
  const free = inFrenzy(play), time = free ? secondsLeft(x) : 0;
  const queue = time ? waiting(play) : [];
  const golf = x.format === "pingolf";
  return (
    <div className="mx-auto max-w-xl px-4 pt-14">
      <Live seconds={8} watch={x.id} stamp={stamp} />
      <h1 className="titel">{x.name}</h1>
      <p className="mb-8 mt-3"><Link className="knop knop-klein" href={`/toernooien/${x.slug}`}><Icon name="beker" />{t("Stand")}</Link></p>
      {x.status !== "bezig" ? (
        <Fact icon="klok" className="pil-groot">{t(x.status === "gepland" ? "Nog niet begonnen" : "Afgelopen")}</Fact>
      ) : isSolo(x.format) && !round ? (
        <div className="space-y-8">
          {mine.map((e) => <section key={e.id}><Kop icon="speler">{e.name}</Kop><MyScore entry={{ id: e.id, name: e.name }} machines={machines} strokes={golf} /></section>)}
          {!mine.length && <Claim scoreKey={key} players={players} />}
          <details open={!mine.length}>
            <summary className="knop knop-klein marker:content-none [&::-webkit-details-marker]:hidden"><Icon name="spelers" />{t("Voor iemand anders invullen")}</summary>
            <div className="mt-4"><ScoreForm save={addScoreByKey.bind(null, key)} players={players} machines={machines} strokes={golf} /></div>
          </details>
        </div>
      ) : (
        <div className="space-y-8">
          {!mine.length && <Claim scoreKey={key} players={players} />}
          <section>
            <h2 className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-1 kop">{free ? t("Nu bezig") : roundTitle(play.matches, round, t)}{free && <Timer left={time} className="text-2xl" />}</h2>
            <div className="space-y-4">
              {mine.map((e) => { const m = views.find((v) => v.players.length > 1 && v.players.some((p) => p.id === e.id)); const line = queue.findIndex((q) => q.id === e.id);
                return m ? <MyMatch key={e.id} entry={e.id} match={m} /> : line >= 0 && <p key={e.id}><Fact icon="klok" className="pil-groot pil-goud">{t("{naam}, plek {n} in de rij", { naam: e.name, n: line + 1 })}</Fact></p>; })}
              <MatchPicker matches={views.filter((v) => !v.players.some((p) => mine.some((e) => e.id === p.id)))} save={saveMatchByKey.bind(null, key)} />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
