import type { HighScore } from "@/lib/data";
import { number } from "@/lib/format";

export function HighScores({ rows }: { rows: HighScore[] }) {
  if (!rows.length) return <p className="text-lg text-as">Er staat nog niemand op de lijst. Zet jij de eerste score neer?</p>;
  return (
    <ol className="text-xl">
      {rows.map((r, i) => (
        <li key={r.id} className={`flex items-baseline gap-4 border-b border-rand/60 py-2.5 ${i === 0 ? "text-3xl text-goud" : ""}`}>
          <span className="cijfers w-8 shrink-0 font-extrabold italic">{i + 1}</span>
          <span className="min-w-0 flex-1 truncate font-bold">{r.name}</span>
          <span className="cijfers font-extrabold">{number(r.score)}</span>
        </li>
      ))}
    </ol>
  );
}
