"use client";
import { useState } from "react";
import type { Result } from "@/lib/errors";
import { MatchCard, type MatchView } from "./MatchCard";
import { useTaal } from "./Taal";

export function MatchPicker({ matches, save }: { matches: MatchView[]; save: (id: string, order: string[]) => Promise<Result> }) {
  const [find, setFind] = useState(""), { t } = useTaal();
  const q = find.trim().toLowerCase();
  const shown = matches.filter((m) => !q || m.players.some((p) => p.name.toLowerCase().includes(q)));
  return (
    <div className="space-y-4">
      {matches.length > 3 && (
        <label className="block font-bold">{t("Zoek je naam")}
          <input type="search" className="veld mt-1" value={find} onChange={(e) => setFind(e.target.value)} />
        </label>
      )}
      {shown.sort((a, b) => Number(a.done) - Number(b.done)).map((m) => <MatchCard key={m.id} match={m} save={save} />)}
      {!shown.length && <p className="text-as">{t("Geen potje gevonden met deze naam.")}</p>}
    </div>
  );
}
