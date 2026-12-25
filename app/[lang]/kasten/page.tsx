import type { Metadata } from "next";
import { Form } from "@/components/Taal";
import { Link } from "@/components/Taal";
import { Fact, Icon } from "@/components/Icon";
import { KnownMachines, MachineCards, OpdbCredit } from "@/components/MachineCards";
import { Kop, PageTitle } from "@/components/Section";
import { bestScores, catalogDecade, homeClub, listMachines, popularCatalog, searchCatalog } from "@/lib/data";
import { vertaal } from "@/lib/i18n";
import { limit } from "@/lib/secrets";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await vertaal();
  return { title: t("Kasten"), description: t("Alle flipperkasten van Del Fuego Pinball in Weert, met de hoogste scores per kast.") };
}

const DECADES = [1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020];
const SIZE = 60;

export default async function Machines({ searchParams }: PageProps<"/[lang]/kasten">) {
  const query = await searchParams;
  const one = (k: string) => (typeof query[k] === "string" ? query[k] : "");
  const q = one("q").trim().slice(0, 60);
  const decade = q ? undefined : DECADES.find((d) => String(d) === one("jaren"));
  const page = Math.min(50, Math.max(1, Math.trunc(Number(one("p"))) || 1));
  const [club, { t, number }] = await Promise.all([homeClub(), vertaal()]);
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
      <PageTitle icon="kast">{t("Kasten")}</PageTitle>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <Form action="/kasten" className="flex max-w-xl gap-2" scroll={false}>
          <input type="search" name="q" defaultValue={q} key={q} className="veld" aria-label={t("Zoek elke kast ooit gemaakt")} placeholder={t("Zoek elke kast ooit gemaakt")} maxLength={60} />
          <button className="knop"><Icon name="zoek" /><span className="sr-only">{t("Zoek")}</span></button>
        </Form>
        {q && (
          <section className="mt-6">
            {found.length ? (
              <KnownMachines rows={found} here={here} full />
            ) : <Fact icon="zoek">{t("Geen kast gevonden")}</Fact>}
            <p className="mt-6"><Link href="/kasten" className="knop knop-klein"><Icon name="kruis" />{t("Wis de zoekopdracht")}</Link></p>
          </section>
        )}
        <nav aria-label={t("Tijdperk")} className="mt-4 flex flex-wrap gap-2">
          {DECADES.map((d) => <Link key={d} href={d === decade ? "/kasten" : `/kasten?jaren=${d}`} scroll={false} aria-current={d === decade ? "page" : undefined} className={`knop knop-klein ${d === decade ? "knop-aan" : ""}`}>{d < 2000 ? t("Jaren {n}", { n: d - 1900 }) : d}</Link>)}
        </nav>
        {era && decade && (
          <section className="mt-8">
            <Kop icon="wereld">{t("{n} kasten", { n: number(era.total) })}</Kop>
            <KnownMachines rows={era.rows} here={here} full />
            {era.total > SIZE && (
              <nav aria-label={t("Pagina's")} className="mt-6 flex items-center gap-4">
                {page > 1 && <Link className="knop knop-klein" href={`/kasten?jaren=${decade}&p=${page - 1}`}><Icon name="pijl" className="size-5 rotate-180" />{t("Vorige")}</Link>}
                <span className="pil cijfers">{page} / {Math.ceil(era.total / SIZE)}</span>
                {page * SIZE < era.total && <Link className="knop knop-klein" href={`/kasten?jaren=${decade}&p=${page + 1}`}>{t("Volgende")}<Icon name="pijl" /></Link>}
              </nav>
            )}
          </section>
        )}
        {!q && !decade && (
          <div className="mt-10">
            {machines.length ? <MachineCards machines={machines} best={best} />
              : <Fact icon="kast" className="pil-groot">{t("De lijst van onze kasten volgt")}</Fact>}
          </div>
        )}
        {known.length > 0 && (
          <section className="mt-14">
            <Kop icon="wereld">{t("Bekende kasten")}</Kop>
            <KnownMachines rows={known} here={here} />
          </section>
        )}
        <OpdbCredit tips={known.length > 0} />
      </div>
    </>
  );
}
