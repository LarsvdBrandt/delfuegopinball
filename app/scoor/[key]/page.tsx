import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Claim, MyMatch, MyScore } from "@/components/Mine";
import { addScoreByKey, saveMatchByKey } from "@/app/actions/public";
import { Fact, Icon } from "@/components/Icon";
import { Live } from "@/components/Live";
import { MatchPicker } from "@/components/MatchPicker";
import { ScoreForm } from "@/components/ScoreForm";
import { Timer } from "@/components/Timer";
import { openTournament, showPlay } from "@/lib/data";
import { isSolo } from "@/lib/engine";
import { readMe } from "@/lib/me";
import { inFrenzy, lastRound, matchViews, roundTitle, secondsLeft, waiting } from "@/lib/view";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Uitslag invullen", robots: { index: false }, referrer: "no-referrer" };

export default async function Scoring({ params }: PageProps<"/scoor/[key]">) {
  const { key } = await params;
  const { t, stamp } = await openTournament({ score_key: key });
  if (!t) notFound();
  const [play, me] = await Promise.all([showPlay(t, stamp), readMe()]);
  const round = lastRound(play.matches);
  const views = matchViews(play, round);
  const mine = play.entries.filter((e) => me.entries.includes(e.id) && e.status === "aangemeld");
  const players = play.entries.filter((e) => e.status === "aangemeld").map((e) => ({ id: e.id, name: e.name })).sort((a, b) => a.name.localeCompare(b.name));
  const machines = play.machines.filter((m) => play.config.machineIds.includes(m.id)).map((m) => ({ id: m.id, name: m.name }));
  const free = inFrenzy(play), time = free ? secondsLeft(t) : 0;
  const queue = time ? waiting(play) : [];
  const golf = t.format === "pingolf";
  return (
    <div className="mx-auto max-w-xl px-4 pt-14">
      <Live seconds={8} watch={t.id} stamp={stamp} />
      <h1 className="chroom w-fit text-5xl">{t.name}</h1>
      <p className="mb-8 mt-3"><Link className="knop knop-klein" href={`/toernooien/${t.slug}`}><Icon name="beker" />Stand</Link></p>
      {t.status !== "bezig" ? (
        <p className="plaat p-6 text-lg">{t.status === "gepland" ? "Nog niet begonnen" : "Afgelopen"}</p>
      ) : isSolo(t.format) && !round ? (
        <div className="space-y-8">
          {mine.map((e) => <section key={e.id}><h2 className="mb-3 text-3xl">{e.name}</h2><MyScore entry={{ id: e.id, name: e.name }} machines={machines} strokes={golf} /></section>)}
          {!mine.length && <Claim scoreKey={key} players={players} />}
          <details open={!mine.length}>
            <summary className="link w-fit">Voor iemand anders invullen</summary>
            <div className="mt-4"><ScoreForm save={addScoreByKey.bind(null, key)} players={players} machines={machines} strokes={golf} /></div>
          </details>
        </div>
      ) : (
        <div className="space-y-8">
          {!mine.length && <Claim scoreKey={key} players={players} />}
          <section>
            <h2 className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-3xl">{free ? "Nu bezig" : roundTitle(play.matches, round)}{free && <Timer left={time} className="text-2xl" />}</h2>
            <div className="space-y-4">
              {mine.map((e) => { const m = views.find((v) => v.players.length > 1 && v.players.some((p) => p.id === e.id)); const line = queue.findIndex((q) => q.id === e.id);
                return m ? <MyMatch key={e.id} entry={e.id} match={m} /> : line >= 0 && <p key={e.id} className="plaat p-5 text-xl font-bold text-goud"><Fact icon="klok">{e.name}, plek {line + 1} in de rij</Fact></p>; })}
              <MatchPicker matches={views.filter((v) => !v.players.some((p) => mine.some((e) => e.id === p.id)))} save={saveMatchByKey.bind(null, key)} />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
