"use client";
import { useState, useTransition } from "react";
import { Icon } from "./Icon";
import type { Result } from "@/lib/errors";
import { reach } from "./reach";

export type MatchView = {
  id: string; position: number; label: string; machine: string | null; done: boolean; players: { id: string; name: string; place: number | null }[];
};

/** Tik de spelers aan van winnaar tot laatste. De laatste vult zichzelf in en dan wordt het meteen bewaard. */
export function MatchCard({ match, save, locked = false, canClear = false, canFix = canClear, children }: {
  match: MatchView; save?: (id: string, order: string[]) => Promise<Result>; locked?: boolean; canClear?: boolean; canFix?: boolean; children?: React.ReactNode;
}) {
  const [picked, setPicked] = useState<string[] | null>(null);
  const [error, setError] = useState("");
  const [busy, run] = useTransition();
  const stored = [...match.players].filter((p) => p.place).sort((a, b) => a.place! - b.place!).map((p) => p.id);
  const order = picked ?? stored;
  const bye = match.players.length === 1;
  const open = save && !locked && !bye && (!match.done || canFix);

  const send = (next: string[]) => run(async () => {
    setError("");
    const res = await reach(() => save!(match.id, next));
    if (!res.ok) setError(res.error);
    setPicked(null);
  });
  const tap = (id: string) => {
    let next = order.includes(id) ? order.filter((x) => x !== id) : [...order, id];
    if (order.length === match.players.length) next = [id]; // opnieuw beginnen
    if (next.length === match.players.length - 1) next = [...next, match.players.find((p) => !next.includes(p.id))!.id];
    setPicked(next);
    if (next.length === match.players.length) send(next);
  };

  return (
    <article className="plaat p-4" style={match.done ? undefined : ({ "--lijn": "#ff6a00" } as React.CSSProperties)}>
      <header className="mb-3 flex items-baseline justify-between gap-3 pl-3">
        <h3 className="flex items-center gap-2 text-xl [overflow-wrap:anywhere]"><Icon name={bye ? "klok" : "kast"} className="size-6 text-vlam" />{bye ? "Vrije ronde" : (match.machine ?? "Vrije keuze")}</h3>
        <span className="shrink-0 text-sm text-as">{busy ? "Opslaan..." : match.done ? <><Icon name="ok" className="size-5 text-goud" /><span className="sr-only">Klaar</span></> : match.label}</span>
      </header>
      <ul className="space-y-1.5">
        {match.players.map((p) => {
          const place = order.indexOf(p.id) + 1;
          const row = (
            <>
              <span className={`cijfers grid size-9 shrink-0 place-items-center rounded-md text-lg font-extrabold ${place === 1 ? "bg-goud text-roet" : place ? "bg-rand" : "border-2 border-dashed border-rand"}`}>
                {place === 1 ? <><Icon name="kroon" className="size-5" /><span className="sr-only">1</span></> : place || ""}
              </span>
              <span className="min-w-0 text-left font-bold [overflow-wrap:anywhere]">{p.name}</span>
            </>
          );
          return (
            <li key={p.id}>
              {open ? (
                <button type="button" disabled={busy} onClick={() => tap(p.id)} aria-label={`${p.name}${place ? `, plek ${place}` : ""}`}
                  className="flex min-h-12 w-full items-center gap-3 rounded-lg bg-sintel px-2 py-1.5 transition-colors hover:bg-rand active:bg-vlam/40">{row}</button>
              ) : <div className="flex min-h-11 items-center gap-3 px-2">{row}</div>}
            </li>
          );
        })}
      </ul>
      {open && !match.done && !busy && order.length < match.players.length && <p className="mt-3 pl-1 text-sm text-as">{order.length ? `Wie werd ${order.length + 1}e?` : "Tik eerst de winnaar aan."}</p>}
      {open && match.done && canClear && <button type="button" disabled={busy} onClick={() => send([])} className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-as hover:text-goud"><Icon name="opnieuw" />Wissen</button>}
      {error && <p role="alert" className="mt-3 font-bold text-goud">{error}</p>}
      {children}
    </article>
  );
}
