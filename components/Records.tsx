import Link from "next/link";
import type { Best } from "@/lib/data";
import { number, shortDate } from "@/lib/format";
import { Icon } from "./Icon";

export function Records({ rows }: { rows: Best[] }) {
  if (!rows.length) return <p className="text-lg text-as">Nog leeg. Wie wordt nummer 1?</p>;
  return (
    <ol className="text-lg">
      {rows.map((r, i) => (
        <li key={`${r.playerId ?? r.name}`} className={`flex items-baseline gap-4 border-b-2 border-rand py-2.5 ${i ? "" : "text-2xl text-goud"}`}>
          <span className="cijfers w-8 shrink-0 font-extrabold">{i ? i + 1 : <Icon name="kroon" className="size-7" />}</span>
          <span className="min-w-0 flex-1 font-bold [overflow-wrap:anywhere]">{r.slug ? <Link className="hover:text-goud" href={`/spelers/${r.slug}`} prefetch={false}>{r.name}</Link> : r.name}</span>
          <span className="text-sm text-as max-sm:hidden">{shortDate(r.at)}</span>
          <span className="cijfers font-extrabold">{number(r.score)}</span>
        </li>
      ))}
    </ol>
  );
}
