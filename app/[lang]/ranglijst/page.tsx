import type { Metadata } from "next";
import { Form, Link } from "@/components/Taal";
import { Bronnen, Fact, Icon, type IconName } from "@/components/Icon";
import { PageTitle } from "@/components/Section";
import { clubRanking, homeClub, searchWorld, worldPage, type WorldRow } from "@/lib/data";
import { feedValue } from "@/lib/feedstore";
import { vertaal } from "@/lib/i18n";
import type { RankRow } from "@/lib/ifpa";
import { limit } from "@/lib/secrets";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await vertaal();
  return { title: t("Ranglijst"), description: t("De clubranglijst van Del Fuego Pinball in Weert, en de wereldranglijst van het flipperen.") };
}

type Tab = "club" | "wereld" | "wppr" | "nederland";
const TABS: [Tab, string, IconName][] = [["club", "Club", "vuur"], ["wereld", "Wereld", "wereld"], ["wppr", "IFPA wereld", "kroon"], ["nederland", "IFPA Nederland", "pin"]];
const SIZE = 50;

export default async function Ranking({ searchParams }: PageProps<"/[lang]/ranglijst">) {
  const query = await searchParams;
  const one = (k: string) => (typeof query[k] === "string" ? query[k] : "");
  const [{ t }, wppr, nl] = await Promise.all([vertaal(), feedValue<RankRow[]>("ifpa_wereld"), feedValue<RankRow[]>("ifpa_nl")]);
  const tabs = TABS.filter(([k]) => (k !== "wppr" || wppr) && (k !== "nederland" || nl));
  const asked = tabs.find(([k]) => k === one("lijst"))?.[0] ?? (one("jaar") ? "club" : null);
  // Zolang de club nog geen uitslagen heeft, begin je bij de wereld.
  const tab = asked ?? ((await clubRanking(new Date().getFullYear(), (await homeClub()).id)).length ? "club" : "wereld");
  const page = Math.min(2000, Math.max(1, Math.trunc(Number(one("p"))) || 1));
  const list = tab === "wppr" ? wppr : tab === "nederland" ? nl : null;
  return (
    <>
      <PageTitle icon="beker">{t("Ranglijst")}</PageTitle>
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <nav aria-label={t("Ranglijsten")} className="mb-8 flex flex-wrap gap-2">
          {tabs.map(([k, label, icon]) => (
            <Link key={k} href={`/ranglijst?lijst=${k}`} aria-current={k === tab ? "page" : undefined} className={`knop knop-klein ${k === tab ? "knop-aan" : ""}`}><Icon name={icon} />{t(label)}</Link>
          ))}
        </nav>
        {tab === "club" && <Club asked={Number(one("jaar"))} />}
        {tab === "wereld" && <World page={page} q={one("q").trim().slice(0, 60)} />}
        {list && <Wppr rows={list.value} page={page} at={list.at} tab={tab} />}
      </div>
    </>
  );
}

const Head = ({ children, className = "" }: { children?: React.ReactNode; className?: string }) => <th className={`py-2 font-semibold ${className}`}>{children}</th>;
const table = "w-full border-collapse";
const place = (n: number) => `cijfers w-20 py-2.5 pr-3 font-bold ${n <= 3 ? "text-goud" : ""}`;

async function Club({ asked }: { asked: number }) {
  const now = new Date().getFullYear(), { t, number } = await vertaal();
  const year = asked >= 2020 && asked <= now ? asked : now;
  const rows = await clubRanking(year, (await homeClub()).id);
  const world = rows.some((r) => r.ifpaRank);
  if (!rows.length) return (
    <div className="plaat p-5 sm:p-6">
      <p className="text-lg font-bold">{t("Nog geen uitslagen in {jaar}", { jaar: year })}</p>
      <Link href="/toernooien" className="knop mt-5"><Icon name="kalender" />{t("Toernooien")}</Link>
    </div>
  );
  return (
    <>
      <p className="mb-6 flex flex-wrap gap-2"><Fact icon="speler">{t("Meedoen = 1 punt")}</Fact><Fact icon="kroon">{t("Speler onder je = 1 punt")}</Fact></p>
      <table className={table}>
        <thead><tr className="border-b border-rand text-left text-sm text-as"><Head>#</Head><Head>{t("Speler")}</Head><Head className="text-right max-xs:hidden">{t("Toernooien")}</Head><Head className="pl-4 text-right max-xs:hidden">{t("Gewonnen")}</Head>{world && <Head className="pl-4 text-right">IFPA</Head>}<Head className="pl-4 text-right">{t("Punten")}</Head></tr></thead>
        <tbody>
          {rows.map((r) => {
            const n = 1 + rows.filter((o) => o.points > r.points).length;
            return (
              <tr key={r.id} className="border-b border-rand">
                <td className={place(n)}>{n}</td>
                <td className="py-2.5 font-bold [overflow-wrap:anywhere]">{r.slug ? <Link className="hover:text-goud" href={`/spelers/${r.slug}`} prefetch={false}>{r.name}</Link> : r.name}</td>
                <td className="cijfers py-2.5 text-right max-xs:hidden">{r.events}</td><td className="cijfers py-2.5 text-right max-xs:hidden">{r.wins}</td>
                {world && <td className="cijfers py-2.5 text-right text-as">{r.ifpaRank && number(r.ifpaRank)}</td>}
                <td className="cijfers py-2.5 text-right font-bold">{number(r.points)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {year > 2026 && <Link className="knop knop-klein mt-8" href={`/ranglijst?jaar=${year - 1}`}><Icon name="kalender" />{year - 1}</Link>}
    </>
  );
}

async function World({ page, q }: { page: number; q: string }) {
  const { t, number, shortDate, ago } = await vertaal();
  let rows: WorldRow[], total = 0, at: string | null = null;
  if (q.length > 2) rows = await limit("wereld", 120, 600).then(() => searchWorld(q, 50)).catch(() => []);
  else ({ rows, total, at } = await worldPage(page, SIZE));
  return (
    <>
      <Form action="/ranglijst" className="mb-6 flex max-w-xl gap-2" scroll={false}>
        <input type="hidden" name="lijst" value="wereld" />
        <input type="search" name="q" defaultValue={q} key={q} className="veld" aria-label={t("Zoek een speler")} placeholder={t("Zoek een speler")} minLength={3} maxLength={60} />
        <button className="knop"><Icon name="zoek" /><span className="sr-only">{t("Zoek")}</span></button>
      </Form>
      {rows.length ? (
        <table className={table}>
          <thead><tr className="border-b border-rand text-left text-sm text-as"><Head>#</Head><Head>{t("Speler")}</Head><Head className="text-right max-xs:hidden">{t("Laatst gespeeld")}</Head><Head className="pl-4 text-right">Rating</Head></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-b border-rand">
                <td className={place(r.rank)}>{number(r.rank)}</td>
                <td className="py-2.5 font-bold [overflow-wrap:anywhere]">
                  {r.mp_id || r.ifpa_id ? <a className="hover:text-goud" rel="noreferrer" href={r.mp_id ? `https://app.matchplay.events/users/${r.mp_id}` : `https://www.ifpapinball.com/player.php?p=${r.ifpa_id}`}>{r.name}</a> : r.name}
                </td>
                <td className="py-2.5 text-right text-as max-xs:hidden">{r.last_on && shortDate(r.last_on)}</td>
                <td className="cijfers py-2.5 pl-4 text-right font-bold">{Math.round(r.low)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <Fact icon="zoek">{t("Niemand gevonden")}</Fact>}
      {q ? <p className="mt-6"><Link href="/ranglijst?lijst=wereld" className="knop knop-klein"><Icon name="kruis" />{t("Wis de zoekopdracht")}</Link></p> : <Pager base="/ranglijst?lijst=wereld" page={page} more={rows.length === SIZE} />}
      <Bronnen label={t("Bronnen")} items={[["Match Play Ratings", "https://app.matchplay.events"]]}>
        {total > 0 && <li><Fact icon="spelers">{t("{n} spelers", { n: number(total) })}</Fact></li>}
        {at && <li><Fact icon="opnieuw">{t("Bijgewerkt {tijd}", { tijd: ago(at) })}</Fact></li>}
      </Bronnen>
    </>
  );
}

async function Wppr({ rows, page, at, tab }: { rows: RankRow[]; page: number; at: string; tab: Tab }) {
  const { t, number, countryName, ago } = await vertaal();
  const shown = rows.slice((page - 1) * SIZE, page * SIZE);
  return (
    <>
      <table className={table}>
        <thead><tr className="border-b border-rand text-left text-sm text-as"><Head>#</Head><Head>{t("Speler")}</Head><Head className="text-right max-xs:hidden">{t(tab === "wppr" ? "Land" : "Plaats")}</Head><Head className="pl-4 text-right">{t("Punten")}</Head></tr></thead>
        <tbody>
          {shown.map((r, i) => {
            const n = tab === "nederland" ? (page - 1) * SIZE + i + 1 : r.rank;
            return (
              <tr key={r.id} className="border-b border-rand">
                <td className={place(n)}>{number(n)}</td>
                <td className="py-2.5 font-bold"><a className="hover:text-goud" rel="noreferrer" href={`https://www.ifpapinball.com/player.php?p=${r.id}`}>{r.name}</a></td>
                <td className="py-2.5 text-right text-as max-xs:hidden">{tab === "wppr" ? r.country && countryName(r.country) : r.city}</td>
                <td className="cijfers py-2.5 pl-4 text-right font-bold">{number(r.points, 1)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <Pager base={`/ranglijst?lijst=${tab}`} page={page} more={rows.length > page * SIZE} />
      <Bronnen label={t("Bronnen")} items={[["IFPA", "https://www.ifpapinball.com"]]}><li><Fact icon="opnieuw">{t("Bijgewerkt {tijd}", { tijd: ago(at) })}</Fact></li></Bronnen>
    </>
  );
}

async function Pager({ base, page, more }: { base: string; page: number; more: boolean }) {
  const { t } = await vertaal();
  return (
    <p className="mt-6 flex gap-3">
      {page > 1 && <Link className="knop knop-klein" href={`${base}&p=${page - 1}`}><Icon name="pijl" className="size-5 rotate-180" />{t("Vorige")}</Link>}
      {more && <Link className="knop knop-klein" href={`${base}&p=${page + 1}`}>{t("Volgende")}<Icon name="pijl" className="size-5" /></Link>}
    </p>
  );
}
