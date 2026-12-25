import type { Best } from "@/lib/data";
import { vertaal } from "@/lib/i18n";
import { Fact, Icon } from "./Icon";
import { Link } from "./Taal";

export async function Records({ rows }: { rows: Best[] }) {
  const { t, number, shortDate } = await vertaal();
  if (!rows.length) return <Fact icon="kroon">{t("Nog leeg. Wie wordt nummer 1?")}</Fact>;
  return (
    <ol>
      {rows.map((r, i) => (
        <li key={`${r.playerId ?? r.name}`} className={`flex items-baseline gap-4 border-b border-rand py-2.5 ${i ? "" : "text-lg text-goud"}`}>
          <span className="cijfers w-8 shrink-0 font-extrabold">{i ? i + 1 : <Icon name="kroon" className="size-5" />}</span>
          <span className="min-w-0 flex-1 font-bold [overflow-wrap:anywhere]">{r.slug ? <Link className="hover:text-goud" href={`/spelers/${r.slug}`} prefetch={false}>{r.name}</Link> : r.name}</span>
          <span className="text-sm text-as max-sm:hidden">{shortDate(r.at)}</span>
          <span className="cijfers font-extrabold">{number(r.score)}</span>
        </li>
      ))}
    </ol>
  );
}
