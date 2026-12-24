"use client";
import { useRef, useState } from "react";
import { addEntry, changeEntry, findIfpa, setPlayerIfpa } from "@/app/actions/admin";
import type { IfpaPlayer } from "@/lib/ifpa";
import { Icon } from "@/components/Icon";
import { ActionButton, Note, useAct } from "./ui";

export type PlayerRow = { id: string; playerId: string; name: string; status: string; ifpaId: number | null; played: boolean };

export function AddPlayer({ tournament, hasIfpa }: { tournament: string; hasIfpa: boolean }) {
  const [name, setName] = useState("");
  const [ifpa, setIfpa] = useState("");
  const [found, setFound] = useState<IfpaPlayer[] | null>(null);
  const [oops, setOops] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const { busy, res, act } = useAct();
  const reset = () => { setName(""); setIfpa(""); setFound(null); setOops(""); input.current?.focus(); };
  return (
    <div className="space-y-3">
      <form onSubmit={(e) => { e.preventDefault(); act(() => addEntry(tournament, name, ifpa), reset); }} className="flex flex-wrap gap-2">
        <input ref={input} className="veld min-w-0 flex-1 basis-48" value={name} onChange={(e) => { setName(e.target.value); setIfpa(""); }} required minLength={2} maxLength={40} aria-label="Naam van de speler" placeholder="Naam" />
        <button className="knop knop-vuur" disabled={busy}><Icon name="plus" />{busy ? "Bezig..." : "Voeg toe"}</button>
        {hasIfpa && <button type="button" className="knop" disabled={busy || name.trim().length < 2}
          onClick={() => act(async () => { const r = await findIfpa(name); setFound(r.players); setOops(r.error ?? ""); return { ok: true }; })}><Icon name="zoek" />IFPA</button>}
      </form>
      {ifpa && <p className="text-as">Met IFPA-nummer {ifpa}</p>}
      {oops && <p role="alert" className="font-bold text-goud">{oops}</p>}
      {found && (found.length ? (
        <ul className="border-2 border-rand">
          {found.map((p) => (
            <li key={p.id}>
              <button type="button" className="w-full px-3 py-2.5 text-left hover:bg-sintel" onClick={() => { setName(p.name); setIfpa(String(p.id)); setFound(null); }}>
                <strong>{p.name}</strong> <span className="text-as">{[p.city, p.country, p.rank && `nr. ${p.rank.toLocaleString("nl-NL")}`].filter(Boolean).join(", ")}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : !oops && <p className="text-as">Niemand gevonden met deze naam.</p>)}
      <Note res={res} />
    </div>
  );
}

export function PlayerList({ rows, status }: { rows: PlayerRow[]; status: string }) {
  if (!rows.length) return <p className="text-as">Nog geen spelers.</p>;
  return (
    <ul>
      {rows.map((p) => (
        <li key={p.id} className="border-b-2 border-rand">
          <details className="group">
            <summary className="flex min-h-12 items-center gap-3 py-1.5 marker:content-none">
              <span className={`flex-1 font-bold ${p.status === "gestopt" ? "text-as line-through" : ""}`}>{p.name}</span>
              {p.status === "wachtlijst" && <span className="text-sm text-goud"><Icon name="klok" /> wachtlijst</span>}
              {p.ifpaId && <span className="text-sm text-as">IFPA {p.ifpaId}</span>}
              <span aria-hidden className="text-as transition-transform group-open:rotate-90">›</span>
            </summary>
            <div className="flex flex-wrap items-start gap-2 pb-4 pt-1">
              <IfpaField player={p} />
              {status !== "afgelopen" && (
                p.status === "wachtlijst" || p.status === "gestopt"
                  ? <ActionButton className="knop knop-klein" action={changeEntry.bind(null, p.id, "doet-mee")}><Icon name="ok" />Doet mee</ActionButton>
                  : status === "bezig" && <ActionButton className="knop knop-klein" action={changeEntry.bind(null, p.id, "stop")} confirm="Zeker weten?"><Icon name="uit" />Stopt ermee</ActionButton>
              )}
              {status !== "afgelopen" && !p.played && <ActionButton className="knop knop-klein" action={changeEntry.bind(null, p.id, "verwijder")} confirm="Zeker weten?"><Icon name="weg" />Verwijder</ActionButton>}
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}

function IfpaField({ player }: { player: PlayerRow }) {
  const [value, setValue] = useState(String(player.ifpaId ?? ""));
  const { busy, res, act } = useAct();
  return (
    <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); act(() => setPlayerIfpa(player.playerId, value)); }}>
      <input className="veld h-10 min-h-0 w-36 py-1" inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} aria-label={`IFPA-nummer van ${player.name}`} placeholder="IFPA-nummer" />
      <button className="knop knop-klein" disabled={busy}>Bewaar</button>
      <Note res={res} />
    </form>
  );
}
