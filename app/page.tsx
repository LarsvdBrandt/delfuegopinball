import Image from "next/image";
import Link from "next/link";
import { Dmd } from "@/components/Dmd";
import { Embers } from "@/components/Embers";
import { PinballGame } from "@/components/game/PinballGame";
import { HighScores } from "@/components/HighScores";
import { Section } from "@/components/Section";
import { TournamentList } from "@/components/TournamentList";
import { clubRanking, getClub, listMachines, listPhotos, listTournaments, topScores } from "@/lib/data";
import { clock, FORMATS, longDate } from "@/lib/format";
import logo from "@/public/brand/logo.webp";

export const revalidate = 300;

const RULES = {
  matchplay: ["1e", "7", "2e", "5", "3e", "3", "4e", "1"],
  strikes: ["1e", "veilig", "2e", "veilig", "3e", "strike", "4e", "strike"],
  highscore: ["1e", "100", "2e", "90", "3e", "85", "4e", "84"],
} as const;

export default async function Home() {
  const [tournaments, scores, machines, photos, club, ranking] = await Promise.all([
    listTournaments(), topScores(10), listMachines(), listPhotos(), getClub(), clubRanking(new Date().getFullYear()),
  ]);
  const live = tournaments.filter((t) => t.status === "bezig");
  const coming = tournaments.filter((t) => t.status === "gepland").reverse();
  const next = live[0] ?? coming[0];
  const active = machines.filter((m) => m.active);
  const place = encodeURIComponent(`Del Fuego Pinball, ${club.adres}`);

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-20 bg-[radial-gradient(90%_70%_at_50%_110%,#7a1506_0,#2a0a05_45%,transparent_75%)]" />
        <Embers className="-z-10" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-14 pt-12 sm:px-6 lg:min-h-[calc(100dvh-4.2rem)] lg:grid-cols-[1.15fr_1fr] lg:py-8">
          <div className="text-center lg:text-left">
            <Image src={logo} alt="Del Fuego Pinball" priority quality={88} sizes="(min-width: 1024px) 34rem, 80vw"
              className="gloei mx-auto h-auto w-[min(80vw,24rem)] lg:mx-0 lg:w-[min(100%,58dvh)]" />
            <h1 className="mt-6 text-4xl sm:text-5xl">Flipperen en toernooien in Weert</h1>
            <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
              {next && <Link href={`/toernooien/${next.slug}`} className="knop knop-vuur">{next.status === "bezig" ? "Volg de stand live" : "Doe mee"}</Link>}
              <Link href="/toernooien" className={next ? "knop" : "knop knop-vuur"}>Alle toernooien</Link>
              <Link href="/spelen" className="knop lg:hidden">Speel online</Link>
            </div>
          </div>
          <PinballGame champion={scores[0]} className="w-full" />
        </div>
      </section>

      <Section title={live.length ? "Nu bezig" : "Volgend toernooi"} letter="F">
        {next ? (
          <div className="space-y-6">
            <Dmd lines={next.status === "bezig" ? [next.name, "NU LIVE"] : [next.name, longDate(next.starts_at), `${clock(next.starts_at)} uur`]} />
            <TournamentList items={[...live, ...coming].slice(0, 4)} />
          </div>
        ) : (
          <>
            <Dmd lines={["BINNENKORT", "HET VOLGENDE TOERNOOI"]} />
            <p className="mt-5 text-lg text-as">Er staat nog geen datum vast. Zodra die er is, meld je je hier aan met alleen je naam.</p>
          </>
        )}
      </Section>

      <Section title="Zo speel je mee" letter="U" intro="Je hoeft geen lid te zijn en je hoeft niet goed te zijn. Wij delen je elke ronde in.">
        <div className="grid gap-4 md:grid-cols-3">
          {(Object.keys(FORMATS) as (keyof typeof FORMATS)[]).map((key) => (
            <article key={key} className="plaat flex flex-col p-6">
              <h3 className="text-3xl">{FORMATS[key].name}</h3>
              <p className="mt-3 flex-1 text-as">{FORMATS[key].text}</p>
              <dl className="mt-5 grid grid-cols-4 gap-1.5 text-center">
                {[0, 2, 4, 6].map((i) => (
                  <div key={i} className={`py-2 ${i === 0 ? "bg-goud text-roet" : RULES[key][i + 1] === "strike" ? "bg-bloed" : "bg-sintel"}`}>
                    <dt className="text-sm">{RULES[key][i]}</dt>
                    <dd className="cijfers font-extrabold italic [font-stretch:80%]">{RULES[key][i + 1]}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </Section>

      {active.length > 0 && (
        <Section title="Onze kasten">
          <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {active.map((m) => (
              <li key={m.id} className="flex items-baseline justify-between gap-3 border-b border-rand/60 py-3">
                <strong className="text-xl italic [font-stretch:80%]">{m.name}</strong>
                <span className="shrink-0 text-right text-sm text-as">{[m.manufacturer, m.year].filter(Boolean).join(" ")}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {photos.length > 0 && (
        <Section title="Bij ons binnen">
          <ul className="columns-2 gap-3 lg:columns-3">
            {photos.map((p) => (
              <li key={p.id} className="mb-3 break-inside-avoid overflow-hidden">
                <Image src={p.url} alt={p.alt} width={p.width} height={p.height} sizes="(min-width: 1024px) 26rem, 50vw"
                  className="h-auto w-full transition-transform duration-500 hover:scale-105" />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <div className="mx-auto grid max-w-7xl lg:grid-cols-2">
        <Section title="Online topscores" letter="E" intro="Gehaald op de flipperkast bovenaan deze pagina.">
          <HighScores rows={scores.slice(0, 5)} />
          <Link href="/spelen" className="knop knop-vuur mt-6">{scores.length ? "Verbeter de topscore" : "Zet de eerste score"}</Link>
        </Section>
        <Section title="Beste van de club" letter="G" intro="Een punt voor elk toernooi waaraan je meedoet, en een punt voor elke speler die onder je eindigt.">
          {ranking.length ? (
            <ol className="text-xl">
              {ranking.slice(0, 5).map((r) => (
                <li key={r.id} className="flex items-baseline gap-4 border-b border-rand/60 py-2.5">
                  <span className="cijfers w-8 shrink-0 font-extrabold italic text-goud">{1 + ranking.filter((o) => o.points > r.points).length}</span>
                  <span className="min-w-0 flex-1 truncate font-bold">{r.name}</span>
                  <span className="cijfers font-extrabold">{r.points}</span>
                </li>
              ))}
            </ol>
          ) : <p className="text-lg text-as">Na het eerste toernooi staat hier wie er bovenaan staat.</p>}
          <Link href="/ranglijst" className="knop mt-6">Bekijk de ranglijst</Link>
        </Section>
      </div>

      <Section title="Kom langs" letter="O" id="locatie">
        <div className="plaat grid gap-8 p-6 sm:p-10 md:grid-cols-2">
          <address className="text-xl not-italic">
            <strong className="text-2xl italic">Del Fuego Pinball</strong><br />{club.adres}{club.wijk && <><br />{club.wijk}</>}
            <div className="mt-6 flex flex-wrap gap-3">
              <a className="knop knop-vuur" href={`https://www.google.com/maps/search/?api=1&query=${place}`}>Plan je route</a>
              {club.email && <a className="knop" href={`mailto:${club.email}`}>Mail ons</a>}
            </div>
          </address>
          {club.openingstijden && (
            <div>
              <h3 className="text-2xl">Openingstijden</h3>
              <p className="mt-3 whitespace-pre-line text-as">{club.openingstijden}</p>
            </div>
          )}
        </div>
      </Section>
    </>
  );
}
