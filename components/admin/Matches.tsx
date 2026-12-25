"use client";
import { useState } from "react";
import { deleteScore, saveMatch, setMatchMachine } from "@/app/actions/admin";
import { MatchCard, type MatchView } from "@/components/MatchCard";
import { number } from "@/lib/format";
import { Icon } from "@/components/Icon";
import { ActionButton, Note, useAct } from "../ui";

export function AdminMatch({ match, machineId, machines, old = false }: { match: MatchView; machineId: string | null; machines: { id: string; name: string }[]; old?: boolean }) {
  const { busy, res, act } = useAct();
  return (
    <MatchCard match={match} save={saveMatch} canClear={!old} canFix>
      {!match.done && machines.length > 0 && match.players.length > 1 && (
        <label className="mt-3 flex items-center gap-2 text-as"><Icon name="schud" /><span className="sr-only">Andere kast</span>
          <select className="veld min-h-10 py-1 text-base" value={machineId ?? ""} disabled={busy} onChange={(e) => act(() => setMatchMachine(match.id, e.target.value))}>
            <option value="">Vrije keuze</option>
            {machines.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </label>
      )}
      {res && !res.ok && <Note res={res} />}
    </MatchCard>
  );
}

export function ScoreLog({ rows }: { rows: { id: string; player: string; machine: string; score: number }[] }) {
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = words.length ? rows.filter((s) => { const text = `${s.player} ${s.machine} ${s.score}`.toLowerCase(); return words.every((w) => text.includes(w)); }) : rows;
  const shown = all ? found : found.slice(0, 15);
  return (
    <>
    {rows.length > 8 && <input type="search" className="veld mb-3" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Zoek op speler of kast" aria-label="Zoek op speler of kast" />}
    <ul>
      {shown.map((s) => (
        <li key={s.id} className="flex flex-wrap items-center gap-x-4 border-b-2 border-rand py-2">
          <strong className="flex-1 basis-32">{s.player}</strong>
          <span className="text-as">{s.machine}</span>
          <span className="cijfers font-extrabold">{number(s.score)}</span>
          <ActionButton className="link text-sm" action={deleteScore.bind(null, s.id)} confirm="Zeker weten?"><Icon name="weg" /><span className="sr-only">Wis</span></ActionButton>
        </li>
      ))}
    </ul>
    {!found.length && <p className="text-as">Niets gevonden.</p>}
    {found.length > shown.length && <button type="button" className="knop knop-klein mt-4" onClick={() => setAll(true)}>Alle {found.length}</button>}
    </>
  );
}
