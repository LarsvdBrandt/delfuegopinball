"use client";
import { useState } from "react";
import type { Result } from "@/lib/errors";
import { Icon } from "./Icon";
import { useTaal } from "./Taal";
import { Note, useAct } from "./ui";

type Option = { id: string; name: string };

/** Losse score invullen. Een vaste speler of kast hoef je niet meer te kiezen. */
export function ScoreForm({ players, machines, save, strokes = false }: {
  players: Option[]; machines: Option[]; strokes?: boolean; save: (input: { entry: string; machine: string; score: string }) => Promise<Result>;
}) {
  const [entry, setEntry] = useState(players.length === 1 ? players[0].id : "");
  const [machine, setMachine] = useState(machines.length === 1 ? machines[0].id : "");
  const [score, setScore] = useState(""), { t, number } = useTaal();
  const { busy, res, act } = useAct();
  return (
    <form className="plaat grid gap-4 p-5" onSubmit={(e) => { e.preventDefault(); if (score) act(() => save({ entry, machine, score }), () => setScore("")); }}>
      {players.length > 1 && (
        <label className="font-bold">{t("Speler")}
          <select className="veld mt-1" value={entry} onChange={(e) => setEntry(e.target.value)} required>
            <option value="">{t("Kies je naam")}</option>
            {players.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
      )}
      {machines.length > 1 && (
        <label className="font-bold">{t("Kast")}
          <select className="veld mt-1" value={machine} onChange={(e) => setMachine(e.target.value)} required>
            <option value="">{t("Kies de kast")}</option>
            {machines.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </label>
      )}
      {strokes ? (
        <fieldset>
          <legend className="mb-1 font-bold">{t("Slagen")}</legend>
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 10 }, (_, i) => String(i + 1)).map((n) => (
              <button key={n} type="button" aria-pressed={score === n} onClick={() => setScore(n)}
                className={`cijfers min-h-12 rounded-full border text-lg font-bold ${score === n ? "border-vlam bg-vlam text-roet" : "border-white/10 bg-white/7 hover:border-goud"}`}>{n}</button>
            ))}
          </div>
        </fieldset>
      ) : (
        <label className="font-bold">Score
          <input className="veld cijfers mt-1 text-2xl font-extrabold" inputMode="numeric" value={score} required placeholder="0"
            onChange={(e) => { const n = e.target.value.replace(/\D/g, "").slice(0, 12); setScore(n && number(Number(n))); }} />
        </label>
      )}
      <button className="knop knop-vuur" disabled={busy || !score}><Icon name="ok" />{t(busy ? "Opslaan..." : "Opslaan")}</button>
      <Note res={res} />
    </form>
  );
}
