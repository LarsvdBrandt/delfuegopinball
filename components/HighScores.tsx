"use client";
import type { HighScore } from "@/lib/data";
import { Fact, Icon } from "./Icon";
import { useTaal } from "./Taal";

export function HighScores({ rows }: { rows: HighScore[] }) {
  const { t, number } = useTaal();
  if (!rows.length) return <Fact icon="kroon">{t("Nog leeg. Wie wordt nummer 1?")}</Fact>;
  return (
    <ol>
      {rows.map((r, i) => (
        <li key={r.id} className={`flex items-baseline gap-4 border-b border-rand py-2.5 ${i === 0 ? "text-lg text-goud" : ""}`}>
          <span className="cijfers w-8 shrink-0 font-extrabold">{i === 0 ? <Icon name="kroon" className="size-5" /> : i + 1}</span>
          <span className="min-w-0 flex-1 truncate font-bold">{r.name}</span>
          <span className="cijfers font-extrabold">{number(r.score)}</span>
        </li>
      ))}
    </ol>
  );
}
