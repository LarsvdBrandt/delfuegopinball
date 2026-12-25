import Link from "next/link";
import type { Format, Standing } from "@/lib/engine";
import { number } from "@/lib/format";

type Cell = (r: Standing) => React.ReactNode;
const COLUMNS: Record<Format, [string, Cell, string, Cell]> = {
  matchplay: ["Punten", (r) => number(r.points), "Gewonnen", (r) => r.wins],
  strikes: ["Strikes", (r) => r.points, "Gewonnen", (r) => r.wins],
  highscore: ["Punten", (r) => number(r.points), "Kasten", (r) => r.played],
  pingolf: ["Slagen", (r) => r.points, "Holes", (r) => r.played],
  frenzy: ["Saldo", (r) => (r.points > 0 ? `+${r.points}` : r.points), "Gewonnen", (r) => `${r.wins} van ${r.played}`],
  afval: ["Gewonnen", (r) => r.wins, "Gespeeld", (r) => r.played],
};

export function Standings({ rows, format, strikes, big = false, links = {}, mine = [] }: {
  rows: Standing[]; format: Format; strikes: number; big?: boolean; links?: Record<string, string>; mine?: string[];
}) {
  if (!rows.length) return <p className="text-as">Nog geen spelers.</p>;
  const [main, mainCell, side, sideCell] = COLUMNS[format];
  return (
    <table className={`w-full border-collapse ${big ? "text-2xl" : ""}`}>
      <thead>
        <tr className="border-b-2 border-rand text-left text-sm text-as">
          <th className="w-12 py-2 pr-2 font-semibold"><span className="sr-only">Plek</span>#</th>
          <th className="py-2 font-semibold">Speler</th>
          <th className="py-2 text-right font-semibold max-xs:hidden">{side}</th>
          <th className="py-2 pl-4 text-right font-semibold">{main}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.entryId} className={`border-b-2 border-rand ${r.out ? "text-as" : ""} ${mine.includes(r.entryId) ? "bg-sintel" : ""}`}>
            <td className={`cijfers py-2.5 pl-1 pr-2 text-[1.2em] font-extrabold ${r.position <= 3 && !r.out && (r.played || r.points) ? "text-goud" : ""}`}>{r.played || r.points ? r.position : "-"}</td>
            <td className="py-2.5 font-bold [overflow-wrap:anywhere]">
              {links[r.entryId] ? <Link className="hover:text-goud" href={`/spelers/${links[r.entryId]}`} prefetch={false}>{r.name}</Link> : r.name}
              {r.out && format === "strikes" && <span className="ml-2 text-sm font-normal">ligt eruit</span>}
            </td>
            <td className="cijfers py-2.5 text-right max-xs:hidden">{sideCell(r)}</td>
            <td className="cijfers py-2.5 pl-4 pr-1 text-right text-[1.2em] font-extrabold">
              {format === "strikes" ? (
                <span aria-label={`${r.points} van ${strikes}`} className="inline-flex gap-1">
                  {strikes > 6 ? `${r.points}/${strikes}` : Array.from({ length: strikes }, (_, i) => (
                    <span key={i} aria-hidden className={`size-3.5 rounded-full border-2 ${i < r.points ? "border-gloed bg-gloed" : "border-rand"}`} />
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
