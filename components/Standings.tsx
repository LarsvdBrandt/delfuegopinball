import { Link } from "@/components/Taal";
import type { Format, Standing } from "@/lib/engine";
import type { T } from "@/lib/taal";
import { vertaal } from "@/lib/i18n";
import { Fact } from "./Icon";

type Cell = (r: Standing) => React.ReactNode;
const columns = (t: T, number: (n: number) => string): Record<Format, [string, Cell, string, Cell]> => ({
  matchplay: ["Punten", (r) => number(r.points), "Gewonnen", (r) => r.wins],
  strikes: ["Strikes", (r) => r.points, "Gewonnen", (r) => r.wins],
  highscore: ["Punten", (r) => number(r.points), "Kasten", (r) => r.played],
  pingolf: ["Slagen", (r) => r.points, "Holes", (r) => r.played],
  frenzy: ["Saldo", (r) => (r.points > 0 ? `+${r.points}` : r.points), "Gewonnen", (r) => t("{n} van {totaal}", { n: r.wins, totaal: r.played })],
  afval: ["Gewonnen", (r) => r.wins, "Gespeeld", (r) => r.played],
});

export async function Standings({ rows, format, strikes, big = false, links = {}, mine = [] }: {
  rows: Standing[]; format: Format; strikes: number; big?: boolean; links?: Record<string, string>; mine?: string[];
}) {
  const { t, number } = await vertaal();
  if (!rows.length) return <Fact icon="spelers">{t("Nog geen spelers")}</Fact>;
  const [main, mainCell, side, sideCell] = columns(t, number)[format];
  return (
    <table className={`w-full border-collapse ${big ? "text-2xl" : ""}`}>
      <thead>
        <tr className="border-b border-rand text-left text-sm text-as">
          <th className="w-12 py-2 pr-2 font-semibold"><span className="sr-only">{t("Plek")}</span>#</th>
          <th className="py-2 font-semibold">{t("Speler")}</th>
          <th className="py-2 text-right font-semibold max-xs:hidden">{t(side)}</th>
          <th className="py-2 pl-4 text-right font-semibold">{t(main)}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.entryId} className={`border-b border-rand ${r.out ? "text-as" : ""} ${mine.includes(r.entryId) ? "bg-white/8" : ""}`}>
            <td className={`cijfers py-2.5 pl-1 pr-2 font-bold ${r.position <= 3 && !r.out && (r.played || r.points) ? "text-goud" : ""}`}>{r.played || r.points ? r.position : "-"}</td>
            <td className="py-2.5 font-bold [overflow-wrap:anywhere]">
              {links[r.entryId] ? <Link className="hover:text-goud" href={`/spelers/${links[r.entryId]}`} prefetch={false}>{r.name}</Link> : r.name}
              {r.out && format === "strikes" && <span className="pil ml-2">{t("Ligt eruit")}</span>}
            </td>
            <td className="cijfers py-2.5 text-right max-xs:hidden">{sideCell(r)}</td>
            <td className="cijfers py-2.5 pl-4 pr-1 text-right font-bold">
              {format === "strikes" ? (
                <span aria-label={t("{n} van {totaal}", { n: r.points, totaal: strikes })} className="inline-flex gap-1">
                  {strikes > 6 ? `${r.points}/${strikes}` : Array.from({ length: strikes }, (_, i) => (
                    <span key={i} aria-hidden className={`size-3.5 rounded-full border ${i < r.points ? "border-gloed bg-gloed" : "border-rand"}`} />
                  ))}
                </span>
              ) : mainCell(r)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
