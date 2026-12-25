"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { useTaal } from "./Taal";

export type Who = { name: string; ifpa: number | null; mp: number | null; rank?: number | null };
type Found = Who & { own: boolean };
export const NOBODY: Who = { name: "", ifpa: null, mp: null };

/** Naamveld dat meezoekt in de wereldranglijst. Tik je jezelf aan, dan kloppen je nummers meteen. */
export function NameField({ who, onChange, label, min = 4, focus = 0 }: { who: Who; onChange: (w: Who) => void; label: string; min?: number; focus?: number }) {
  const [found, setFound] = useState<{ q: string; rows: Found[] }>({ q: "", rows: [] });
  const input = useRef<HTMLInputElement>(null), { t, number } = useTaal();
  const q = who.name.trim();
  const linked = who.ifpa !== null || who.mp !== null;

  useEffect(() => { if (focus) input.current?.focus(); }, [focus]);
  useEffect(() => {
    if (q.length < min || linked) return;
    const stop = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/spelers?q=${encodeURIComponent(q)}`, { signal: stop.signal }).then((r) => (r.ok ? r.json() : [])).then((rows) => setFound({ q, rows })).catch(() => {});
    }, 300);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [q, linked, min]);

  const rows = !linked && q.length >= min && q.toLowerCase().startsWith(found.q.toLowerCase().slice(0, min)) ? found.rows : [];
  return (
    <div>
      <label className="block font-bold">{label}
        <input ref={input} name="name" className="veld mt-1" value={who.name} onChange={(e) => onChange({ ...NOBODY, name: e.target.value })} required minLength={2} maxLength={40} autoComplete="name" />
      </label>
      {linked && (
        <p className="pil pil-goud pil-groot mt-2"><Icon name="wereld" />
          <span className="font-bold">{who.rank ? t("Nummer {n} van de wereld", { n: number(who.rank) }) : who.ifpa ? `IFPA ${who.ifpa}` : `Match Play ${who.mp}`}</span>
          <button type="button" className="grid place-items-center text-as hover:text-goud" aria-label={t("Dit ben ik niet")} onClick={() => onChange({ ...NOBODY, name: who.name })}><Icon name="kruis" /></button>
        </p>
      )}
      {rows.length > 0 && (
        <ul className="plaat mt-2 overflow-hidden rounded-2xl" aria-label={t("Gevonden spelers")}>
          {rows.map((r) => (
            <li key={`${r.mp}-${r.ifpa}-${r.name}`} className="border-b border-rand last:border-b-0">
              <button type="button" onClick={() => { onChange(r); setFound({ q: "", rows: [] }); }} className="flex min-h-12 w-full items-center gap-3 px-3 py-2 text-left hover:bg-white/8">
                <Icon name={r.own ? "speler" : "wereld"} className="size-5 text-vlam" /><strong className="min-w-0 flex-1 truncate">{r.name}</strong>
                {r.rank && <span className="cijfers text-as">#{number(r.rank)}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
