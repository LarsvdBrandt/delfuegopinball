import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/Section";
import { clubRanking } from "@/lib/data";
import { number } from "@/lib/format";

export const metadata: Metadata = { title: "Ranglijst", description: "De clubranglijst van Del Fuego Pinball in Weert." };

export default async function Ranking({ searchParams }: PageProps<"/ranglijst">) {
  const now = new Date().getFullYear();
  const asked = Number((await searchParams).jaar);
  const year = asked >= 2020 && asked <= now ? asked : now;
  const rows = await clubRanking(year);
  const world = rows.some((r) => r.ifpaRank);
  return (
    <>
      <PageTitle intro="Een punt voor elk toernooi waaraan je meedoet, plus een punt voor elke speler die onder je eindigt.">Ranglijst {year}</PageTitle>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        {rows.length ? (
          <table className="w-full max-w-4xl border-collapse text-lg">
            <thead>
              <tr className="border-b-2 border-rand text-left text-sm text-as">
                <th className="w-12 py-2 font-semibold">#</th><th className="py-2 font-semibold">Speler</th>
                <th className="py-2 text-right font-semibold max-xs:hidden">Toernooien</th><th className="py-2 pl-4 text-right font-semibold max-xs:hidden">Gewonnen</th>
                {world && <th className="py-2 pl-4 text-right font-semibold">Wereld</th>}
                <th className="py-2 pl-4 text-right font-semibold">Punten</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const place = 1 + rows.filter((o) => o.points > r.points).length;
                return (
                  <tr key={r.id} className="border-b border-rand/60">
                    <td className={`cijfers py-3 text-2xl font-extrabold italic ${place <= 3 ? "text-goud" : ""}`}>{place}</td>
                    <td className="py-3 font-bold [overflow-wrap:anywhere]">{r.name}</td>
                    <td className="cijfers py-3 text-right max-xs:hidden">{r.events}</td><td className="cijfers py-3 text-right max-xs:hidden">{r.wins}</td>
                    {world && <td className="cijfers py-3 text-right">{r.ifpaRank && r.ifpaId ? <a className="link" href={`https://www.ifpapinball.com/player.php?p=${r.ifpaId}`}>{number(r.ifpaRank)}</a> : ""}</td>}
                    <td className="cijfers py-3 text-right text-2xl font-extrabold">{r.points}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="plaat p-8">
            <p className="text-lg">In {year} is er nog geen toernooi afgerond. Na het eerste toernooi staat de stand hier.</p>
            <Link href="/toernooien" className="knop knop-vuur mt-5">Bekijk de toernooien</Link>
          </div>
        )}
        {year === now && now > 2027 && <Link className="link mt-8 inline-block" href={`/ranglijst?jaar=${now - 1}`}>Bekijk {now - 1}</Link>}
      </div>
    </>
  );
}
