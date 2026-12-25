import { vertaal } from "@/lib/i18n";
import type { BracketRound } from "@/lib/view";
import { Icon } from "./Icon";

/** Afvalschema of finale, met de rondes naast elkaar. Op de tv (`big`) vullen ze samen de breedte. */
export async function Bracket({ rounds, big = false }: { rounds: BracketRound[]; big?: boolean }) {
  const { t } = await vertaal();
  const wide = big && rounds.length === 1; // eerste ronde op de tv: potjes naast elkaar
  return (
    <div className={big ? "" : "-mx-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0"} tabIndex={big ? undefined : 0} role="region" aria-label={t("Schema")}>
      <ol className={`flex gap-6 ${big ? "" : "w-max min-w-full"}`}>
        {rounds.map((r) => (
          <li key={r.round} className={`flex flex-col ${big ? `min-w-0 flex-1 ${wide ? "" : "max-w-xl"}` : "w-60"}`}>
            <h3 className="mb-3 text-lg text-goud">{r.title}</h3>
            <ul className={wide ? "grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4" : "flex flex-1 flex-col justify-around gap-3"}>
              {r.matches.map((m) => (
                <li key={m.id} className="plaat overflow-hidden" style={m.done ? undefined : ({ "--lijn": "#ff6a00" } as React.CSSProperties)}>
                  {(m.bronze || (!m.done && m.machine)) && (
                    <p className="flex items-center gap-2 px-3 pt-1.5 text-sm text-as">
                      {m.bronze && <span className="shrink-0">{m.label}</span>}
                      {!m.done && m.machine && <span className="flex min-w-0 items-center gap-1.5"><Icon name="kast" className="size-4 shrink-0 text-vlam" /><span className="truncate">{m.machine}</span></span>}
                    </p>
                  )}
                  <ul>
                    {[...m.players].sort((a, b) => (a.place ?? 9) - (b.place ?? 9)).map((p) => (
                      <li key={p.id} className={`flex items-center gap-2 border-b border-rand px-3 py-1.5 last:border-b-0 ${m.done && p.place === 1 && m.players.length > 1 ? "font-extrabold text-goud" : m.done && m.players.length > 1 ? "text-as" : "font-bold"}`}>
                        <span className="min-w-0 flex-1 truncate">{p.name}</span>
                        {m.done && p.place === 1 && m.players.length > 1 && <Icon name="ok" className="size-4" />}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
