import type { BracketRound } from "@/lib/view";
import { Icon } from "./Icon";

/** Afvalschema of finale, met de rondes naast elkaar. */
export function Bracket({ rounds }: { rounds: BracketRound[] }) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0" tabIndex={0} role="region" aria-label="Schema">
      <ol className="flex w-max min-w-full gap-6">
        {rounds.map((r) => (
          <li key={r.round} className="flex w-60 flex-col">
            <h3 className="mb-3 text-xl text-goud">{r.title}</h3>
            <ul className="flex flex-1 flex-col justify-around gap-3">
              {r.matches.map((m) => (
                <li key={m.id} className="plaat overflow-hidden" style={m.done ? undefined : ({ "--lijn": "#ff6a00" } as React.CSSProperties)}>
                  {m.label === "Om plek 3" && <p className="px-3 pt-1.5 text-sm text-as">Om plek 3</p>}
                  <ul>
                    {[...m.players].sort((a, b) => (a.place ?? 9) - (b.place ?? 9)).map((p) => (
                      <li key={p.id} className={`flex items-center gap-2 border-b-2 border-rand px-3 py-1.5 last:border-b-0 ${m.done && p.place === 1 && m.players.length > 1 ? "font-extrabold text-goud" : m.done && m.players.length > 1 ? "text-as" : "font-bold"}`}>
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
