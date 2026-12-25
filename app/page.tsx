import Image from "next/image";
import Link from "next/link";
import { Contact } from "@/components/Contact";
import { Dmd } from "@/components/Dmd";
import { Embers } from "@/components/Embers";
import { PinballGame } from "@/components/game/PinballGame";
import { HighScores } from "@/components/HighScores";
import { Fact, Icon } from "@/components/Icon";
import { KnownMachines, MachineCards, OpdbCredit } from "@/components/MachineCards";
import { FORMAT_ICON, RuleCards } from "@/components/Rules";
import { Section } from "@/components/Section";
import { TournamentList } from "@/components/TournamentList";
import { bestScores, clubRanking, homeClub, listMachines, listPhotos, listTournaments, popularCatalog, topScores, worldPage } from "@/lib/data";
import { clock, FORMATS, longDate, number } from "@/lib/format";
import logo from "@/public/brand/logo.webp";

export const revalidate = 300;

export default async function Home() {
  const club = await homeClub();
  const [tournaments, scores, machines, photos, ranking, world] = await Promise.all([
    listTournaments(), topScores(5, "blus"), listMachines(club.id), listPhotos(), clubRanking(new Date().getFullYear(), club.id), worldPage(1, 5),
  ]);
  const best = await bestScores({ machines: machines.map((m) => m.id) });
  const live = tournaments.filter((t) => t.status === "bezig");
  const coming = tournaments.filter((t) => t.status === "gepland").reverse();
  const [next, ...more] = [...live, ...coming];
  const active = machines.filter((m) => m.active);
  const known = active.length ? [] : await popularCatalog(6); // tot onze eigen kasten erop staan

  return (
    <>
      <section className="relative isolate -mt-[4.25rem] overflow-hidden pt-[4.25rem] sm:-mt-[4.75rem] sm:pt-[4.75rem] max-lg:has-[.touch-none]:z-50">
        <Embers className="-z-10" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:min-h-[calc(100dvh-4.75rem)] lg:grid-cols-[1.15fr_1fr] lg:py-8">
          <div className="text-center lg:text-left">
            <Image src={logo} alt="Del Fuego Pinball" priority quality={88} sizes="(min-width: 1024px) 34rem, 80vw"
              className="mx-auto h-auto w-[min(72vw,20rem)] lg:mx-0 lg:w-[min(80%,52dvh)]" />
            <h1 className="mt-6 text-3xl sm:text-5xl">Flipperen in Weert</h1>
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

      <Section title={live.length ? "Nu live" : "Volgend toernooi"} icon="kalender" letter="F">
        {next ? (
          <div className="space-y-3">
            <Link href={`/toernooien/${next.slug}`} className="plaat group flex flex-col gap-6 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <div className="min-w-0">
                <h3 className="text-2xl sm:text-3xl [overflow-wrap:anywhere]">{next.name}</h3>
                <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-as">
                  <Fact icon="kalender">{longDate(next.starts_at)}</Fact>
                  <Fact icon="klok">{clock(next.starts_at)}</Fact>
                  <Fact icon={FORMAT_ICON[next.format]}>{FORMATS[next.format].name}</Fact>
                  <Fact icon="spelers" label="Spelers">{next.players}{next.max_players && ` / ${next.max_players}`}</Fact>
                </p>
              </div>
              <span className="knop knop-vuur shrink-0">{next.status === "bezig" ? "Live stand" : "Doe mee"}<Icon name="pijl" /></span>
            </Link>
            {more.length > 0 && <TournamentList items={more.slice(0, 3)} />}
          </div>
        ) : <Dmd lines={["BINNENKORT", "HOU DE SITE IN DE GATEN"]} className="max-w-3xl" />}
      </Section>

      <Section title="Zo speel je mee" icon="flipper" letter="U"><RuleCards /></Section>

      {active.length > 0 && (
        <Section title="Onze kasten" icon="kast">
          <MachineCards machines={active.slice(0, 8)} best={best} />
          <Link href="/kasten" className="knop mt-6"><Icon name="pijl" />{active.length > 8 ? `Alle ${active.length} kasten` : "Records en tips"}</Link>
        </Section>
      )}

      {known.length > 0 && (
        <Section title="Bekende kasten" icon="kast">
          <KnownMachines rows={known} here={new Map()} />
          <Link href="/kasten" className="knop mt-6"><Icon name="zoek" />Zoek elke kast</Link>
          <OpdbCredit />
        </Section>
      )}

      {photos.length > 0 && (
        <Section title="Binnenkijken" icon="camera">
          <ul className="columns-2 gap-3 lg:columns-3">
            {photos.map((p) => (
              <li key={p.id} className="mb-3 break-inside-avoid overflow-hidden rounded-xl">
                <Image src={p.url} alt={p.alt} width={p.width} height={p.height} sizes="(min-width: 1024px) 26rem, 50vw" className="h-auto w-full" />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <div className={`mx-auto grid max-w-7xl ${ranking.length ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
        <Section title="Online topscores" icon="kroon" letter="E">
          <HighScores rows={scores} />
          <Link href="/spelen" className="knop knop-vuur mt-6"><Icon name="speel" />Speel</Link>
        </Section>
        {ranking.length > 0 && (
          <Section title="Clubranglijst" icon="beker" letter="G">
            <ol>
              {ranking.slice(0, 5).map((r) => (
                <Row key={r.id} place={1 + ranking.filter((o) => o.points > r.points).length} value={r.points}>
                  {r.slug ? <Link className="hover:text-goud" href={`/spelers/${r.slug}`} prefetch={false}>{r.name}</Link> : r.name}
                </Row>
              ))}
            </ol>
            <Link href="/ranglijst?lijst=club" className="knop mt-6"><Icon name="pijl" />Hele ranglijst</Link>
          </Section>
        )}
        <Section title="Wereldtop" icon="wereld" letter={ranking.length ? undefined : "G"}>
          <ol>{world.rows.map((r) => <Row key={r.key} place={r.rank} value={String(Math.round(r.low))}>{r.name}</Row>)}</ol>
          <Link href="/ranglijst?lijst=wereld" className="knop mt-6"><Icon name="zoek" />Zoek jezelf{world.total > 0 && `, ${number(world.total)} spelers`}</Link>
        </Section>
      </div>

      <Section title="Kom langs" icon="pin" letter="O" id="locatie">
        <Contact club={club} />
      </Section>
    </>
  );
}

const Row = ({ place, value, children }: { place: number; value: number | string; children: React.ReactNode }) => (
  <li className="flex items-baseline gap-4 border-b border-rand py-2.5">
    <span className="cijfers w-8 shrink-0 font-extrabold text-goud">{place}</span>
    <span className="min-w-0 flex-1 truncate font-bold">{children}</span>
    <span className="cijfers font-extrabold">{typeof value === "number" ? number(value) : value}</span>
  </li>
);
