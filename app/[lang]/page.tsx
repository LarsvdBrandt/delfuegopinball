import Image from "next/image";
import { Link } from "@/components/Taal";
import { Contact } from "@/components/Contact";
import { Dmd } from "@/components/Dmd";
import { PinballGame } from "@/components/game/PinballGame";
import { HighScores } from "@/components/HighScores";
import { Fact, Icon } from "@/components/Icon";
import { KnownMachines, MachineCards, OpdbCredit } from "@/components/MachineCards";
import { FORMAT_ICON } from "@/lib/formaticon";
import { RuleCards } from "@/components/Rules";
import { Section } from "@/components/Section";
import { TournamentList } from "@/components/TournamentList";
import { bestScores, clubRanking, homeClub, listMachines, listPhotos, listTournaments, popularCatalog, topScores, worldPage } from "@/lib/data";
import { FORMATS } from "@/lib/format";
import { vertaal } from "@/lib/i18n";
import logo from "@/public/brand/logo.webp";

export const revalidate = 300;

export default async function Home() {
  const [club, { t, clock, longDate, number }] = await Promise.all([homeClub(), vertaal()]);
  const [tournaments, scores, machines, photos, ranking, world] = await Promise.all([
    listTournaments(), topScores(5, "blus"), listMachines(club.id), listPhotos(), clubRanking(new Date().getFullYear(), club.id), worldPage(1, 5),
  ]);
  const best = await bestScores({ machines: machines.map((m) => m.id) });
  const live = tournaments.filter((t) => t.status === "bezig");
  const coming = tournaments.filter((t) => t.status === "gepland").reverse();
  const [next, ...more] = [...live, ...coming];
  const active = machines.filter((m) => m.active);
  const known = active.length ? [] : await popularCatalog(8); // tot onze eigen kasten erop staan

  return (
    <>
      <section className="relative isolate -mt-[4.25rem] overflow-hidden pt-[4.25rem] sm:-mt-[4.75rem] sm:pt-[4.75rem] max-lg:has-[.touch-none]:z-50">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:min-h-[calc(100dvh-4.75rem)] lg:grid-cols-[1.15fr_1fr] lg:py-8">
          <div className="start text-center lg:text-left">
            <Image src={logo} alt="Del Fuego Pinball" priority quality={88} sizes="(min-width: 1024px) 34rem, 80vw"
              className="mx-auto h-auto w-[min(72vw,20rem)] lg:mx-0 lg:w-[min(80%,52dvh)]" />
            <h1 className="mt-6 text-4xl tracking-[-0.04em] sm:text-6xl">{t("Flipperen in Weert")}</h1>
            <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link href={next ? `/toernooien/${next.slug}` : "/toernooien"} className="knop knop-vuur">
                <Icon name="beker" />{t(!next ? "Toernooien" : next.status === "bezig" ? "Live stand" : "Doe mee")}
              </Link>
              <Link href="#locatie" className="knop"><Icon name="pin" />{t("Kom langs")}</Link>
            </div>
          </div>
          <PinballGame champion={scores[0]} className="w-full" />
        </div>
      </section>

      <Section title={t(live.length ? "Nu live" : "Volgend toernooi")} icon="kalender">
        {next ? (
          <div className="space-y-3">
            <Link href={`/toernooien/${next.slug}`} className="plaat group flex flex-col gap-6 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <div className="min-w-0">
                <h3 className="text-2xl sm:text-3xl [overflow-wrap:anywhere]">{next.name}</h3>
                <p className="mt-4 flex flex-wrap gap-2">
                  <Fact icon="kalender">{longDate(next.starts_at)}</Fact>
                  <Fact icon="klok">{clock(next.starts_at)}</Fact>
                  <Fact icon={FORMAT_ICON[next.format]}>{t(FORMATS[next.format].name)}</Fact>
                  <Fact icon="spelers" label={t("Spelers")}>{next.players}{next.max_players && ` / ${next.max_players}`}</Fact>
                </p>
              </div>
              <span className="knop knop-vuur shrink-0">{t(next.status === "bezig" ? "Live stand" : "Doe mee")}<Icon name="pijl" /></span>
            </Link>
            {more.length > 0 && <TournamentList items={more.slice(0, 3)} />}
          </div>
        ) : <Dmd wide lines={[t("BINNENKORT"), t("HOU DE SITE IN DE GATEN")]} className="op" />}
      </Section>

      <Section title={t("Zo speel je mee")} icon="flipper"><RuleCards /></Section>

      {active.length > 0 && (
        <Section title={t("Onze kasten")} icon="kast">
          <MachineCards machines={active.slice(0, 8)} best={best} more={active.length < 8} />
          {active.length >= 8 && <Link href="/kasten" className="knop mt-6"><Icon name="pijl" />{t("Alle {n} kasten", { n: active.length })}</Link>}
        </Section>
      )}

      {known.length > 0 && (
        <Section title={t("Bekende kasten")} icon="kast">
          <KnownMachines rows={known} />
          <Link href="/kasten" className="knop mt-6"><Icon name="zoek" />{t("Zoek elke kast")}</Link>
          <OpdbCredit />
        </Section>
      )}

      {photos.length > 0 && (
        <Section title={t("Binnenkijken")} icon="camera">
          <ul className="columns-2 gap-3 lg:columns-3">
            {photos.map((p) => (
              <li key={p.id} className="op mb-3 break-inside-avoid overflow-hidden rounded-2xl">
                <Image src={p.url} alt={p.alt} width={p.width} height={p.height} sizes="(min-width: 1024px) 26rem, 50vw" className="h-auto w-full" />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <div className={`mx-auto grid max-w-7xl ${ranking.length ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
        <Section title={t("Online topscores")} icon="kroon">
          <HighScores rows={scores} />
          <Link href="/spelen" className="knop mt-6"><Icon name="speel" />{t("Speel")}</Link>
        </Section>
        {ranking.length > 0 && (
          <Section title={t("Clubranglijst")} icon="beker">
            <ol>
              {ranking.slice(0, 5).map((r) => (
                <Row key={r.id} place={1 + ranking.filter((o) => o.points > r.points).length} value={number(r.points)}>
                  {r.slug ? <Link className="hover:text-goud" href={`/spelers/${r.slug}`} prefetch={false}>{r.name}</Link> : r.name}
                </Row>
              ))}
            </ol>
            <Link href="/ranglijst?lijst=club" className="knop mt-6"><Icon name="pijl" />{t("Hele ranglijst")}</Link>
          </Section>
        )}
        <Section title={t("Wereldtop")} icon="wereld">
          <ol>{world.rows.map((r) => <Row key={r.key} place={r.rank} value={String(Math.round(r.low))}>{r.name}</Row>)}</ol>
          <Link href="/ranglijst?lijst=wereld" className="knop mt-6"><Icon name="zoek" />{world.total > 0 ? t("Zoek jezelf, {n} spelers", { n: number(world.total) }) : t("Zoek jezelf")}</Link>
        </Section>
      </div>

      <Section title={t("Kom langs")} icon="pin" id="locatie">
        <Contact club={club} />
      </Section>
    </>
  );
}

const Row = ({ place, value, children }: { place: number; value: string; children: React.ReactNode }) => (
  <li className="flex items-baseline gap-4 border-b border-rand py-2.5">
    <span className="cijfers w-8 shrink-0 font-extrabold text-goud">{place}</span>
    <span className="min-w-0 flex-1 truncate font-bold">{children}</span>
    <span className="cijfers font-extrabold">{value}</span>
  </li>
);
