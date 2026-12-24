import type { Format, Standing } from "@/lib/engine";
import { number } from "@/lib/format";

const HEAD: Record<Format, [string, string]> = {
  matchplay: ["Punten", "Gewonnen"], strikes: ["Strikes", "Gewonnen"], highscore: ["Punten", "Beste kast"],
};

export function Standings({ rows, format, strikes, big = false }: { rows: Standing[]; format: Format; strikes: number; big?: boolean }) {
  if (!rows.length) return <p className="text-as">Er zijn nog geen spelers.</p>;
  const [points, wins] = HEAD[format];
  return (
    <table className={`w-full border-collapse ${big ? "text-2xl" : ""}`}>
      <thead>
        <tr className="border-b-2 border-rand text-left text-sm text-as">
          <th className="w-12 py-2 pr-2 font-semibold"><span className="sr-only">Plek</span>#</th>
          <th className="py-2 font-semibold">Speler</th>
          <th className="py-2 text-right font-semibold max-xs:hidden">{wins}</th>
          <th className="py-2 pl-4 text-right font-semibold">{points}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.entryId} className={`border-b border-rand/60 ${r.out ? "text-as" : ""}`}>
            <td className={`cijfers py-2.5 pr-2 text-[1.2em] font-extrabold italic ${r.position <= 3 && !r.out ? "text-goud" : ""}`}>{r.position}</td>
            <td className="py-2.5 font-bold [overflow-wrap:anywhere]">{r.name}{r.out && format === "strikes" && <span className="ml-2 text-sm font-normal">ligt eruit</span>}</td>
            <td className="cijfers py-2.5 text-right max-xs:hidden">{r.wins}</td>
            <td className="cijfers py-2.5 pl-4 text-right text-[1.2em] font-extrabold">
              {format === "strikes" ? (
                <span aria-label={`${r.points} van ${strikes}`} className="inline-flex gap-1">
                  {strikes > 6 ? `${r.points}/${strikes}` : Array.from({ length: strikes }, (_, i) => (
                    <span key={i} aria-hidden className={`size-3.5 rounded-full border-2 ${i < r.points ? "border-gloed bg-gloed" : "border-rand"}`} />
                  ))}
                </span>
              ) : number(r.points)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
