import { vertaal } from "@/lib/i18n";
import type { MatchView } from "./MatchCard";
import { Icon } from "./Icon";

/** Wie er bij Flip Frenzy op een kast wacht. */
export async function Queue({ rows, mine = [], big = false }: { rows: { id: string; name: string }[]; mine?: string[]; big?: boolean }) {
  if (!rows.length) return null;
  const { t } = await vertaal();
  return (
    <section>
      <h3 className={`mb-2 flex items-center gap-2 ${big ? "text-2xl" : "text-lg"}`}><Icon name="spelers" className="size-5 text-vlam" />{t("In de rij")}</h3>
      <ol className="flex flex-wrap gap-2">
        {rows.map((r, i) => (
          <li key={r.id} className={`pil ${big ? "text-lg!" : "pil-groot"} ${mine.includes(r.id) ? "bg-goud! text-roet!" : ""}`}>
            <span className={`cijfers ${mine.includes(r.id) ? "" : "text-goud"}`}>{i + 1}</span><span className="min-w-0 [overflow-wrap:anywhere]">{r.name}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Gespeelde potjes, kort onder elkaar. */
export async function Results({ matches }: { matches: MatchView[] }) {
  if (!matches.length) return null;
  const { t } = await vertaal();
  return (
    <details>
      <summary className="knop knop-klein marker:content-none [&::-webkit-details-marker]:hidden"><Icon name="finish" />{t("Uitslagen ({n})", { n: matches.length })}</summary>
      <ul className="mt-4">
        {matches.map((m) => {
          const [win, lose] = [...m.players].sort((a, b) => (a.place ?? 9) - (b.place ?? 9));
          return (
            <li key={m.id} className="flex flex-wrap items-baseline gap-x-3 border-b border-rand py-2">
              <span className="font-bold"><Icon name="kroon" className="size-5 text-goud" /><span className="sr-only">{t("Winnaar")}</span> {win?.name}</span>
              <span className="text-as">{t("tegen {naam}", { naam: lose?.name ?? "" })}</span>
              <span className="ml-auto text-sm text-as">{m.machine}</span>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
