import Image from "next/image";
import Link from "next/link";
import { Dmd } from "@/components/Dmd";
import { Embers } from "@/components/Embers";
import { Flames } from "@/components/Flames";
import { PinballGame } from "@/components/game/PinballGame";
import { HighScores } from "@/components/HighScores";
import { Fact, Icon } from "@/components/Icon";
import { FORMAT_ICON, RuleCards } from "@/components/Rules";
import { Section } from "@/components/Section";
import { TournamentList } from "@/components/TournamentList";
import { clubRanking, getClub, listMachines, listPhotos, listTournaments, topScores } from "@/lib/data";
import { clock, FORMATS, longDate } from "@/lib/format";
import logo from "@/public/brand/logo.webp";

export const revalidate = 300;

export default async function Home() {
  const [tournaments, scores, machines, photos, club, ranking] = await Promise.all([
    listTournaments(), topScores(5, "blus"), listMachines(), listPhotos(), getClub(), clubRanking(new Date().getFullYear()),
  ]);
  const live = tournaments.filter((t) => t.status === "bezig");
  const coming = tournaments.filter((t) => t.status === "gepland").reverse();
  const [next, ...more] = [...live, ...coming];
  const active = machines.filter((m) => m.active);

  return (
    <>
      <section className="relative isolate overflow-hidden max-lg:has-[.touch-none]:z-50">
        <Flames className="-z-20 h-52 sm:h-72" />
        <Embers className="-z-10" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:min-h-[calc(100dvh-4.25rem)] lg:grid-cols-[1.15fr_1fr] lg:py-8">
          <div className="text-center lg:text-left">
            <Image src={logo} alt="Del Fuego Pinball" priority quality={88} sizes="(min-width: 1024px) 34rem, 80vw"
              className="mx-auto h-auto w-[min(80vw,24rem)] lg:mx-0 lg:w-[min(100%,60dvh)]" />
            <h1 className="mt-5 text-4xl sm:text-6xl">Flipperen in Weert</h1>
            <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link href={next ? `/toernooien/${next.slug}` : "/toernooien"} className="knop knop-vuur">
                <Icon name="beker" />{!next ? "Toernooien" : next.status === "bezig" ? "Live stand" : "Doe mee"}
              </Link>
              <Link href="#locatie" className="knop"><Icon name="pin" />Kom langs</Link>
            </div>
          </div>
          <PinballGame champion={scores[0]} className="w-full" />
        </div>
      </section>
      <div className="vuurlijn" />

      <Section title={live.length ? "Nu live" : "Volgend toernooi"} icon="kalender" letter="F">
        {next ? (
          <div className="space-y-3">
            <Link href={`/toernooien/${next.slug}`} className="group block bg-vlam p-5 text-roet sm:p-8">
              <h3 className="text-4xl sm:text-7xl [overflow-wrap:anywhere]">{next.name}</h3>
              <p className="mt-4 flex flex-wrap gap-x-7 gap-y-2 text-lg font-bold sm:text-xl">
                <Fact icon="kalender">{longDate(next.starts_at)}</Fact>
                <Fact icon="klok">{clock(next.starts_at)}</Fact>
                <Fact icon={FORMAT_ICON[next.format]}>{FORMATS[next.format].name}</Fact>
                <Fact icon="spelers" label="Spelers">{next.players}{next.max_players && ` / ${next.max_players}`}</Fact>
                <Icon name="pijl" className="ml-auto size-8 transition-transform group-hover:translate-x-2" />
              </p>
            </Link>
            {more.length > 0 && <TournamentList items={more.slice(0, 3)} />}
          </div>
        ) : <Dmd lines={["BINNENKORT", "HOU DE SITE IN DE GATEN"]} />}
      </Section>

      <Section title="Zo speel je mee" icon="flipper" letter="U"><RuleCards /></Section>

      {active.length > 0 && (
        <Section title="Onze kasten" icon="kast">
          <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {active.map((m) => (
              <li key={m.id} className="flex items-baseline justify-between gap-3 border-b-2 border-rand py-3">
                <strong className="text-xl [font-stretch:80%]">{m.name}</strong>
                <span className="cijfers shrink-0 text-as">{m.year}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {photos.length > 0 && (
        <Section title="Binnenkijken" icon="camera">
          <ul className="columns-2 gap-3 lg:columns-3">
            {photos.map((p) => (
              <li key={p.id} className="mb-3 break-inside-avoid overflow-hidden">
                <Image src={p.url} alt={p.alt} width={p.width} height={p.height} sizes="(min-width: 1024px) 26rem, 50vw" className="h-auto w-full" />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <div className="mx-auto grid max-w-7xl lg:grid-cols-2">
        <Section title="Online topscores" icon="kroon" letter="E">
          <HighScores rows={scores} />
          <Link href="/spelen" className="knop knop-vuur mt-6"><Icon name="speel" />Speel</Link>
        </Section>
        <Section title="Clubranglijst" icon="beker" letter="G">
          {ranking.length ? (
            <ol className="text-xl">
              {ranking.slice(0, 5).map((r) => (
                <li key={r.id} className="flex items-baseline gap-4 border-b-2 border-rand py-2.5">
                  <span className="cijfers w-8 shrink-0 font-extrabold text-goud">{1 + ranking.filter((o) => o.points > r.points).length}</span>
                  <span className="min-w-0 flex-1 truncate font-bold">{r.name}</span>
                  <span className="cijfers font-extrabold">{r.points}</span>
                </li>
              ))}
            </ol>
          ) : <p className="text-lg text-as">Start na het eerste toernooi.</p>}
          <Link href="/ranglijst" className="knop mt-6"><Icon name="pijl" />Hele ranglijst</Link>
        </Section>
      </div>

      <Section title="Kom langs" icon="pin" letter="O" id="locatie">
        <div className="flex flex-wrap items-end justify-between gap-8 border-y-4 border-rand py-8">
          <address className="grid gap-3 text-xl not-italic sm:text-2xl">
            <span className="flex gap-3"><Icon name="pin" className="mt-1 size-7 text-vlam" /><span className="font-bold">{club.adres}{club.wijk && <><br />{club.wijk}</>}</span></span>
            {club.openingstijden && <span className="flex gap-3"><Icon name="klok" className="mt-1 size-7 text-vlam" /><span className="whitespace-pre-line">{club.openingstijden}</span></span>}
            {club.telefoon && <span className="flex gap-3"><Icon name="bel" className="mt-1 size-7 text-vlam" /><a className="link" href={`tel:${club.telefoon.replace(/[^\d+]/g, "")}`}>{club.telefoon}</a></span>}
            {club.email && <span className="flex gap-3"><Icon name="mail" className="mt-1 size-7 text-vlam" /><a className="link" href={`mailto:${club.email}`}>{club.email}</a></span>}
          </address>
          <a className="knop knop-vuur" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Del Fuego Pinball, ${club.adres}`)}`}><Icon name="route" />Route</a>
        </div>
      </Section>
    </>
  );
}
