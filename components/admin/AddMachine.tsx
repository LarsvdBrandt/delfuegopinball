"use client";
import { useEffect, useState } from "react";
import { addMachine } from "@/app/actions/admin";
import { Icon } from "@/components/Icon";
import { Note, useAct } from "./ui";

type Found = { id: string; name: string; maker: string; year: number | null };

export function AddMachine() {
  const [text, setText] = useState("");
  const [found, setFound] = useState<Found[]>([]);
  const { busy, res, act } = useAct();

  useEffect(() => {
    const q = text.trim();
    if (q.length < 2) return setFound([]);
    const stop = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/opdb?q=${encodeURIComponent(q)}`, { signal: stop.signal }).then((r) => (r.ok ? r.json() : [])).then(setFound).catch(() => {});
    }, 220);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [text]);

  const add = (m: Parameters<typeof addMachine>[0]) => act(() => addMachine(m), () => { setText(""); setFound([]); });
  return (
    <div className="max-w-xl space-y-3">
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); add({ name: text }); }}>
        <input className="veld min-w-0 flex-1 basis-56" value={text} onChange={(e) => setText(e.target.value)} required maxLength={80} aria-label="Naam van de kast" placeholder="Bijvoorbeeld: Medieval Madness" />
        <button className="knop" disabled={busy}><Icon name="plus" />{busy ? "Bezig..." : "Voeg toe"}</button>
      </form>
      {found.length > 0 && (
        <ul className="border-2 border-rand">
          {found.map((m) => (
            <li key={m.id}>
              <button type="button" disabled={busy} className="flex w-full items-baseline justify-between gap-4 px-3 py-2.5 text-left hover:bg-sintel"
                onClick={() => add({ name: m.name, manufacturer: m.maker, year: m.year, opdbId: m.id })}>
                <strong>{m.name}</strong><span className="shrink-0 text-sm text-as">{[m.maker, m.year].filter(Boolean).join(" ")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Note res={res} />
    </div>
  );
}
