import type { HighScore } from "@/lib/data";
import { Icon } from "./Icon";
import { number } from "@/lib/format";

export function HighScores({ rows }: { rows: HighScore[] }) {
  if (!rows.length) return <p className="text-lg text-as">Nog leeg. Wie wordt nummer 1?</p>;
  return (
    <ol className="text-xl">
      {rows.map((r, i) => (
        <li key={r.id} className={`flex items-baseline gap-4 border-b-2 border-rand py-2.5 ${i === 0 ? "text-3xl text-goud" : ""}`}>
          <span className="cijfers w-8 shrink-0 font-extrabold italic">{i === 0 ? <Icon name="kroon" className="size-7" /> : i + 1}</span>
          <span className="min-w-0 flex-1 truncate font-bold">{r.name}</span>
          <span className="cijfers font-extrabold">{number(r.score)}</span>
        </li>
      ))}
    </ol>
  );
}
