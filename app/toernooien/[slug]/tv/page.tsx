import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Bracket } from "@/components/Bracket";
import { Dmd } from "@/components/Dmd";
import { Icon } from "@/components/Icon";
import { Live } from "@/components/Live";
import { MatchCard } from "@/components/MatchCard";
import { Qr } from "@/components/Qr";
import { Standings } from "@/components/Standings";
import { getStaff } from "@/lib/auth";
import { getPlay, getTournament, matchplayStandings } from "@/lib/data";
import { type Standing, standings } from "@/lib/engine";
import { matchplayUrl } from "@/lib/matchplay";
import { siteUrl } from "@/lib/site";
import { bracket, lastRound, matchViews, roundTitle } from "@/lib/view";
import logo from "@/public/brand/logo-klein.webp";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Groot scherm", robots: { index: false } };

export default async function Tv({ params }: PageProps<"/toernooien/[slug]/tv">) {
  const t = await getTournament({ slug: (await params).slug });
  if (!t || (!t.visible && !(await getStaff()))) notFound();
  const [play, mp, site] = await Promise.all([getPlay(t), matchplayStandings(t), siteUrl()]);
  const external = Boolean(t.matchplay_id && mp && !play.matches.length && !play.scores.length);
  const table: Standing[] = external
    ? mp!.standings.map((s, i) => ({ entryId: String(i), name: s.name, position: s.position, points: s.points ?? 0, wins: 0, played: 1, out: false }))
    : standings(play.config, play.entries, play.matches, play.scores);
  const round = lastRound(play.matches);
  const rounds = bracket(play);
  const half = table.length > 12 ? Math.ceil(table.length / 2) : table.length;
  const lines = [t.name, t.status === "afgelopen" ? `WINNAAR: ${table[0]?.name ?? "?"}` : round ? roundTitle(play.matches, round).toUpperCase() : "WELKOM", ...(table[0] && round > 1 ? [`OP KOP: ${table[0].name}`] : [])];
  const link = external ? matchplayUrl(t.matchplay_id!) : `${site}/toernooien/${t.slug}`;

  return (
    <div className="flex min-h-dvh flex-col gap-8 p-[2.5vw]">
      <Live seconds={8} />
      <header className="grid grid-cols-[auto_1fr_auto] items-center gap-[2vw]">
        <Image src={logo} alt="Del Fuego Pinball" className="h-[14vh] w-auto" />
        <div>
          <h1 className="sr-only">{t.name}</h1>
          <Dmd lines={lines} className="mx-auto w-full max-w-[72vh]" />
        </div>
        <figure className="text-center">
          <Qr url={link} label="QR-code naar de stand" className="w-[14vh]" />
          <figcaption className="mt-1 text-sm"><Icon name="telefoon" /> Volg mee</figcaption>
        </figure>
      </header>
      <div className={`grid flex-1 items-start gap-[3vw] ${rounds.length ? "grid-cols-[1fr_1.4fr]" : t.status === "bezig" && round ? "grid-cols-[1.2fr_1fr]" : ""}`}>
        <section className={`grid gap-x-[3vw] ${half < table.length ? "grid-cols-2" : ""}`}>
          <Standings rows={table.slice(0, half)} format={external ? "matchplay" : t.format} strikes={t.strikes} big />
          {half < table.length && <Standings rows={table.slice(half)} format={external ? "matchplay" : t.format} strikes={t.strikes} big />}
        </section>
        {rounds.length > 0 && <section className="min-w-0"><Bracket rounds={rounds} /></section>}
        {t.status === "bezig" && round > 0 && !rounds.length && (
          <section className="grid gap-4 xl:grid-cols-2">
            {matchViews(play, round).sort((a, b) => Number(a.done) - Number(b.done)).map((m) => <MatchCard key={m.id} match={m} locked />)}
          </section>
        )}
      </div>
    </div>
  );
}
