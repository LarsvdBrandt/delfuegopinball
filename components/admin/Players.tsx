"use client";
import { useState } from "react";
import { addEntry, changeEntry, setPlayerIfpa } from "@/app/actions/admin";
import { Icon } from "@/components/Icon";
import { NameField, NOBODY, type Who } from "@/components/NameField";
import { ActionButton, Note, useAct } from "../ui";

export type PlayerRow = { id: string; name: string; status: string; ifpaId: number | null; played: boolean };

export function AddPlayer({ tournament }: { tournament: string }) {
  const [who, setWho] = useState<Who>(NOBODY);
  const [round, setRound] = useState(0);
  const { busy, res, act } = useAct();
  return (
    <form className="grid max-w-xl gap-3" onSubmit={(e) => { e.preventDefault(); act(() => addEntry(tournament, who), () => { setWho(NOBODY); setRound((n) => n + 1); }); }}>
      <NameField label="Naam van de speler" who={who} onChange={setWho} min={2} focus={round} />
      <div className="flex flex-wrap items-center gap-4"><button className="knop" disabled={busy}><Icon name="plus" />{busy ? "Bezig..." : "Voeg toe"}</button><Note res={res} /></div>
    </form>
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
    <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); act(() => setPlayerIfpa(player.id, value)); }}>
      <input className="veld h-10 min-h-0 w-36 py-1" inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} aria-label={`IFPA-nummer van ${player.name}`} placeholder="IFPA-nummer" />
      <button className="knop knop-klein" disabled={busy}>Bewaar</button>
      <Note res={res} />
    </form>
  );
}
