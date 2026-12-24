"use client";
import { useState, useTransition } from "react";
import { Icon } from "./Icon";
import type { Result } from "@/lib/errors";

type Option = { id: string; name: string };

export function ScoreForm({ players, machines, save }: {
  players: Option[]; machines: Option[]; save: (input: { entry: string; machine: string; score: string }) => Promise<Result>;
}) {
  const [entry, setEntry] = useState("");
  const [machine, setMachine] = useState("");
  const [score, setScore] = useState("");
  const [note, setNote] = useState<Result | null>(null);
  const [busy, run] = useTransition();
  return (
    <form className="plaat grid gap-4 p-5" onSubmit={(e) => {
      e.preventDefault();
      run(async () => {
        const res = await save({ entry, machine, score });
        setNote(res);
        if (res.ok) setScore("");
      });
    }}>
      <label className="font-bold">Speler
        <select className="veld mt-1" value={entry} onChange={(e) => setEntry(e.target.value)} required>
          <option value="">Kies je naam</option>
          {players.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </label>
      <label className="font-bold">Kast
        <select className="veld mt-1" value={machine} onChange={(e) => setMachine(e.target.value)} required>
          <option value="">Kies de kast</option>
          {machines.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </label>
      <label className="font-bold">Score
        <input className="veld cijfers mt-1 text-2xl font-extrabold" inputMode="numeric" value={score} required placeholder="0"
          onChange={(e) => { const n = e.target.value.replace(/\D/g, "").slice(0, 11); setScore(n && Number(n).toLocaleString("nl-NL")); }} />
      </label>
      <button className="knop knop-vuur" disabled={busy}><Icon name="ok" />{busy ? "Opslaan..." : "Score opslaan"}</button>
      {note && <p role={note.ok ? "status" : "alert"} className="font-bold text-goud">{note.ok ? note.message : note.error}</p>}
    </form>
  );
}
