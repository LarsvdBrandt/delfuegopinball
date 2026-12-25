import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Fact, Icon, type IconName } from "@/components/Icon";
import { PageTitle } from "@/components/Section";
import { clubRanking, homeClub, searchWorld, worldPage, type WorldRow } from "@/lib/data";
import { feedValue } from "@/lib/feedstore";
import { ago, countryName, number, shortDate } from "@/lib/format";
import type { RankRow } from "@/lib/ifpa";
import { limit } from "@/lib/secrets";

export const metadata: Metadata = { title: "Ranglijst", description: "De clubranglijst van Del Fuego Pinball in Weert, en de wereldranglijst van het flipperen." };

type Tab = "club" | "wereld" | "wppr" | "nederland";
const TABS: [Tab, string, IconName][] = [["club", "Club", "vuur"], ["wereld", "Wereld", "wereld"], ["wppr", "IFPA wereld", "kroon"], ["nederland", "IFPA Nederland", "pin"]];
const SIZE = 50;

export default async function Ranking({ searchParams }: PageProps<"/ranglijst">) {
  const query = await searchParams;
  const one = (k: string) => (typeof query[k] === "string" ? query[k] : "");
  const [wppr, nl] = await Promise.all([feedValue<RankRow[]>("ifpa_wereld"), feedValue<RankRow[]>("ifpa_nl")]);
  const tabs = TABS.filter(([k]) => (k !== "wppr" || wppr) && (k !== "nederland" || nl));
  const asked = tabs.find(([k]) => k === one("lijst"))?.[0] ?? (one("jaar") ? "club" : null);
  // Zolang de club nog geen uitslagen heeft, begin je bij de wereld.
  const tab = asked ?? ((await clubRanking(new Date().getFullYear(), (await homeClub()).id)).length ? "club" : "wereld");
  const page = Math.min(2000, Math.max(1, Math.trunc(Number(one("p"))) || 1));
  const list = tab === "wppr" ? wppr : tab === "nederland" ? nl : null;
  return (
    <>
      <PageTitle icon="beker">Ranglijst</PageTitle>
      <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-6 xl:max-w-7xl">
        <nav aria-label="Ranglijsten" className="mb-8 flex flex-wrap gap-2">
          {tabs.map(([k, label, icon]) => (
            <Link key={k} href={`/ranglijst?lijst=${k}`} aria-current={k === tab ? "page" : undefined} className={`knop knop-klein ${k === tab ? "knop-vuur" : ""}`}><Icon name={icon} />{label}</Link>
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
const table = "w-full max-w-4xl border-collapse text-lg";
const place = (n: number) => `cijfers w-20 py-2.5 pr-3 text-xl font-extrabold ${n <= 3 ? "text-goud" : ""}`;

async function Club({ asked }: { asked: number }) {
  const now = new Date().getFullYear();
  const year = asked >= 2020 && asked <= now ? asked : now;
  const rows = await clubRanking(year, (await homeClub()).id);
  const world = rows.some((r) => r.ifpaRank);
  if (!rows.length) return (
    <div className="border-y-4 border-rand py-8">
      <p className="text-2xl font-extrabold">Nog geen uitslagen in {year}</p>
      <Link href="/toernooien" className="knop knop-vuur mt-5"><Icon name="kalender" />Toernooien</Link>
    </div>
  );
  return (
    <>
      <p className="mb-6 flex flex-wrap gap-x-8 gap-y-2 font-bold"><Fact icon="speler">Meedoen = 1 punt</Fact><Fact icon="kroon">Speler onder je = 1 punt</Fact></p>
      <table className={table}>
        <thead><tr className="border-b-2 border-rand text-left text-sm text-as"><Head>#</Head><Head>Speler</Head><Head className="text-right max-xs:hidden">Toernooien</Head><Head className="pl-4 text-right max-xs:hidden">Gewonnen</Head>{world && <Head className="pl-4 text-right">IFPA</Head>}<Head className="pl-4 text-right">Punten</Head></tr></thead>
        <tbody>
          {rows.map((r) => {
            const n = 1 + rows.filter((o) => o.points > r.points).length;
            return (
              <tr key={r.id} className="border-b-2 border-rand">
                <td className={place(n)}>{n}</td>
                <td className="py-2.5 font-bold [overflow-wrap:anywhere]">{r.slug ? <Link className="hover:text-goud" href={`/spelers/${r.slug}`} prefetch={false}>{r.name}</Link> : r.name}</td>
                <td className="cijfers py-2.5 text-right max-xs:hidden">{r.events}</td><td className="cijfers py-2.5 text-right max-xs:hidden">{r.wins}</td>
                {world && <td className="cijfers py-2.5 text-right text-as">{r.ifpaRank && number(r.ifpaRank)}</td>}
                <td className="cijfers py-2.5 text-right text-xl font-extrabold">{r.points}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {year > 2026 && <Link className="link mt-8 inline-block" href={`/ranglijst?jaar=${year - 1}`}>Bekijk {year - 1}</Link>}
    </>
  );
}

async function World({ page, q }: { page: number; q: string }) {
  let rows: WorldRow[], total = 0, at: string | null = null;
  if (q.length > 2) rows = await limit("wereld", 120, 600).then(() => searchWorld(q, 50)).catch(() => []);
  else ({ rows, total, at } = await worldPage(page, SIZE));
  return (
    <>
      <Form action="/ranglijst" className="mb-6 flex max-w-xl gap-2" scroll={false}>
        <input type="hidden" name="lijst" value="wereld" />
        <input type="search" name="q" defaultValue={q} key={q} className="veld" aria-label="Zoek een speler" placeholder="Zoek een speler" minLength={3} maxLength={60} />
        <button className="knop"><Icon name="zoek" className="size-6" /><span className="sr-only">Zoek</span></button>
      </Form>
      {rows.length ? (
        <table className={table}>
          <thead><tr className="border-b-2 border-rand text-left text-sm text-as"><Head>#</Head><Head>Speler</Head><Head className="text-right max-xs:hidden">Laatst gespeeld</Head><Head className="pl-4 text-right">Rating</Head></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-b-2 border-rand">
                <td className={place(r.rank)}>{number(r.rank)}</td>
                <td className="py-2.5 font-bold [overflow-wrap:anywhere]">
                  {r.mp_id || r.ifpa_id ? <a className="hover:text-goud" rel="noreferrer" href={r.mp_id ? `https://app.matchplay.events/users/${r.mp_id}` : `https://www.ifpapinball.com/player.php?p=${r.ifpa_id}`}>{r.name}</a> : r.name}
                </td>
                <td className="py-2.5 text-right text-as max-xs:hidden">{r.last_on && shortDate(r.last_on)}</td>
                <td className="cijfers py-2.5 pl-4 text-right text-xl font-extrabold">{Math.round(r.low)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p className="text-lg text-as">Niemand gevonden.</p>}
      {q ? <Link href="/ranglijst?lijst=wereld" className="link mt-4 inline-block">Wis de zoekopdracht</Link> : <Pager base="/ranglijst?lijst=wereld" page={page} more={rows.length === SIZE} />}
      <p className="mt-6 text-sm text-as">Bron: <a className="link" href="https://app.matchplay.events">Match Play Ratings</a>{total > 0 && `, ${number(total)} spelers`}{at && `, bijgewerkt ${ago(at)}`}</p>
    </>
  );
}

function Wppr({ rows, page, at, tab }: { rows: RankRow[]; page: number; at: string; tab: Tab }) {
  const shown = rows.slice((page - 1) * SIZE, page * SIZE);
  return (
    <>
      <table className={table}>
        <thead><tr className="border-b-2 border-rand text-left text-sm text-as"><Head>#</Head><Head>Speler</Head><Head className="text-right max-xs:hidden">{tab === "wppr" ? "Land" : "Plaats"}</Head><Head className="pl-4 text-right">Punten</Head></tr></thead>
        <tbody>
          {shown.map((r, i) => {
            const n = tab === "nederland" ? (page - 1) * SIZE + i + 1 : r.rank;
            return (
              <tr key={r.id} className="border-b-2 border-rand">
                <td className={place(n)}>{number(n)}</td>
                <td className="py-2.5 font-bold"><a className="hover:text-goud" rel="noreferrer" href={`https://www.ifpapinball.com/player.php?p=${r.id}`}>{r.name}</a></td>
                <td className="py-2.5 text-right text-as max-xs:hidden">{tab === "wppr" ? r.country && countryName(r.country) : r.city}</td>
                <td className="cijfers py-2.5 pl-4 text-right text-xl font-extrabold">{r.points.toLocaleString("nl-NL", { maximumFractionDigits: 1 })}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <Pager base={`/ranglijst?lijst=${tab}`} page={page} more={rows.length > page * SIZE} />
      <p className="mt-6 text-sm text-as">Bron: <a className="link" href="https://www.ifpapinball.com">IFPA</a>, bijgewerkt {ago(at)}</p>
    </>
  );
}

function Pager({ base, page, more }: { base: string; page: number; more: boolean }) {
  return (
    <p className="mt-6 flex gap-3">
      {page > 1 && <Link className="knop knop-klein" href={`${base}&p=${page - 1}`}><Icon name="pijl" className="size-5 rotate-180" />Vorige</Link>}
      {more && <Link className="knop knop-klein" href={`${base}&p=${page + 1}`}>Volgende<Icon name="pijl" className="size-5" /></Link>}
    </p>
  );
}
