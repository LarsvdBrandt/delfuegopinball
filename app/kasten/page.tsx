import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Backglass } from "@/components/Backglass";
import { Icon } from "@/components/Icon";
import { MachineCards, OpdbCredit } from "@/components/MachineCards";
import { PageTitle } from "@/components/Section";
import { bestScores, type Catalog, catalogDecade, homeClub, listMachines, popularCatalog, searchCatalog } from "@/lib/data";
import { number } from "@/lib/format";
import { limit } from "@/lib/secrets";

export const metadata: Metadata = { title: "Kasten", description: "Alle flipperkasten van Del Fuego Pinball in Weert, met de hoogste scores per kast." };

const DECADES = [1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020];
const SIZE = 60;

export default async function Machines({ searchParams }: PageProps<"/kasten">) {
  const query = await searchParams;
  const one = (k: string) => (typeof query[k] === "string" ? query[k] : "");
  const q = one("q").trim().slice(0, 60);
  const decade = q ? undefined : DECADES.find((d) => String(d) === one("jaren"));
  const page = Math.min(50, Math.max(1, Math.trunc(Number(one("p"))) || 1));
  const club = await homeClub();
  const machines = (await listMachines(club.id)).filter((m) => m.active);
  const [best, found, era, known] = await Promise.all([
    bestScores({ machines: machines.map((m) => m.id) }),
    q.length > 1 ? limit("register", 120, 600).then(() => searchCatalog(q, 40)).catch(() => []) : [],
    decade ? catalogDecade(decade, page, SIZE) : null,
    q || decade ? [] : popularCatalog(24),
  ]);
  const here = new Map(machines.map((m) => [m.opdb_id, m.slug]));
  return (
    <>
      <PageTitle icon="kast">Kasten</PageTitle>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <Form action="/kasten" className="flex max-w-xl gap-2" scroll={false}>
          <input type="search" name="q" defaultValue={q} key={q} className="veld" aria-label="Zoek elke flipperkast ooit gemaakt" placeholder="Zoek elke kast ooit gemaakt" maxLength={60} />
          <button className="knop"><Icon name="zoek" className="size-6" /><span className="sr-only">Zoek</span></button>
        </Form>
        {q && (
          <section className="mt-6">
            {found.length ? (
              <Register rows={found} here={here} />
            ) : <p className="text-lg text-as">Geen kast gevonden.</p>}
            <Link href="/kasten" className="link mt-4 inline-block">Wis de zoekopdracht</Link>
          </section>
        )}
        <nav aria-label="Tijdperk" className="mt-4 flex flex-wrap gap-2">
          {DECADES.map((d) => <Link key={d} href={d === decade ? "/kasten" : `/kasten?jaren=${d}`} scroll={false} aria-current={d === decade ? "page" : undefined} className={`knop knop-klein ${d === decade ? "knop-vuur" : ""}`}>{d < 2000 ? `Jaren ${d - 1900}` : d}</Link>)}
        </nav>
        {era && decade && (
          <section className="mt-8">
            <h2 className="mb-3 text-3xl">{number(era.total)} kasten</h2>
            <Register rows={era.rows} here={here} year />
            {era.total > SIZE && (
              <nav aria-label="Pagina's" className="mt-6 flex items-center gap-4">
                {page > 1 && <Link className="knop knop-klein" href={`/kasten?jaren=${decade}&p=${page - 1}`}>Vorige</Link>}
                <span className="cijfers text-as">{page} / {Math.ceil(era.total / SIZE)}</span>
                {page * SIZE < era.total && <Link className="knop knop-klein" href={`/kasten?jaren=${decade}&p=${page + 1}`}>Volgende<Icon name="pijl" /></Link>}
              </nav>
            )}
          </section>
        )}
        {!q && !decade && (
          <div className="mt-10">
            {machines.length ? <MachineCards machines={machines} best={best} />
              : <p className="flex items-center gap-4 border-y-4 border-rand py-8 text-2xl font-extrabold"><Icon name="kast" className="size-9 text-vlam" />De lijst van onze kasten volgt</p>}
          </div>
        )}
        {known.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-5 flex items-center gap-3 text-4xl"><Icon name="wereld" className="size-8 text-vlam" />Bekende kasten</h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
              {known.map((c) => (
                <li key={c.opdb_id}>
                  <Link href={here.has(c.opdb_id) ? `/kasten/${here.get(c.opdb_id)}` : `/register/${c.opdb_id}`} prefetch={false} className="group block">
                    <Backglass image={c.image} size="medium" className="aspect-[5/4] w-full rounded-lg" />
                    <strong className="mt-2 block leading-tight group-hover:text-goud">{c.name.replace(/ \([^)]*\)$/, "")}</strong><span className="text-sm text-as">{[c.maker, c.year].filter(Boolean).join(" ")}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-as">Meeste tips van spelers op <a className="link" href="https://pintips.net">PinTips</a></p>
          </section>
        )}
        <OpdbCredit />
      </div>
    </>
  );
}

function Register({ rows, here, year = false }: { rows: Catalog[]; here: Map<string | null, string>; year?: boolean }) {
  return (
    <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map((c) => (
        <li key={c.opdb_id} className="border-b-2 border-rand">
          <Link href={here.has(c.opdb_id) ? `/kasten/${here.get(c.opdb_id)}` : `/register/${c.opdb_id}`} prefetch={false} className="group flex items-center gap-3 py-2">
            <Backglass image={c.image} className="h-12 w-14 rounded" />
            <span className="min-w-0 flex-1 leading-tight"><strong className="block group-hover:text-goud">{c.name}</strong><span className="text-sm text-as">{(year ? [c.year, c.maker] : [c.maker, c.year]).filter(Boolean).join(" ")}</span></span>
            {here.has(c.opdb_id) && <span className="text-goud"><Icon name="huis" className="size-6" /><span className="sr-only">Staat bij ons</span></span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
