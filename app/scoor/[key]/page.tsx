import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { addScoreByKey, saveMatchByKey } from "@/app/actions/public";
import { Icon } from "@/components/Icon";
import { Live } from "@/components/Live";
import { MatchPicker } from "@/components/MatchPicker";
import { ScoreForm } from "@/components/ScoreForm";
import { getPlay, getTournament } from "@/lib/data";
import { lastRound, matchViews } from "@/lib/view";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Uitslag invullen", robots: { index: false }, referrer: "no-referrer" };

export default async function Scoring({ params }: PageProps<"/scoor/[key]">) {
  const { key } = await params;
  const t = await getTournament({ score_key: key });
  if (!t) notFound();
  const play = await getPlay(t);
  const round = lastRound(play.matches);
  return (
    <div className="mx-auto max-w-xl px-4 pt-14">
      <Live seconds={12} />
      <h1 className="chroom w-fit text-5xl">{t.name}</h1>
      <p className="mb-8 mt-3"><Link className="knop knop-klein" href={`/toernooien/${t.slug}`}><Icon name="beker" />Stand</Link></p>
      {t.status !== "bezig" ? (
        <p className="plaat p-6 text-lg">{t.status === "gepland" ? "Nog niet begonnen" : "Afgelopen"}</p>
      ) : t.format === "highscore" ? (
        <ScoreForm save={addScoreByKey.bind(null, key)}
          players={play.entries.filter((e) => e.status === "aangemeld").map((e) => ({ id: e.id, name: e.name })).sort((a, b) => a.name.localeCompare(b.name))}
          machines={play.machines.filter((m) => play.config.machineIds.includes(m.id)).map((m) => ({ id: m.id, name: m.name }))} />
      ) : (
        <>
          <h2 className="mb-4 text-3xl">Ronde {round}</h2>
          <MatchPicker matches={matchViews(play, round)} save={saveMatchByKey.bind(null, key)} />
        </>
      )}
    </div>
  );
}
