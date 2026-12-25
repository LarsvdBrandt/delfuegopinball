"use client";
import { addMyScore, claimEntry, saveMyMatch, withdraw } from "@/app/actions/public";
import { useState } from "react";
import { Icon } from "./Icon";
import { MatchCard, type MatchView } from "./MatchCard";
import { ScoreForm } from "./ScoreForm";
import { useTaal } from "./Taal";
import { ActionButton, Note, useAct } from "./ui";

export const MyMatch = ({ entry, match }: { entry: string; match: MatchView }) => <MatchCard match={match} save={saveMyMatch.bind(null, entry)} />;

export const MyScore = ({ entry, machines, strokes }: { entry: { id: string; name: string }; machines: { id: string; name: string }[]; strokes: boolean }) =>
  <ScoreForm players={[entry]} machines={machines} strokes={strokes} save={addMyScore.bind(null, entry.id)} />;

export function Withdraw({ entry }: { entry: string }) {
  const { t } = useTaal();
  return <ActionButton className="knop knop-klein" action={withdraw.bind(null, entry)} confirm={t("Ja, meld me af")}><Icon name="uit" />{t("Afmelden")}</ActionButton>;
}

/** Delen via het deelmenu van de telefoon, of anders de link kopieren. */
export function Share({ title, className = "knop knop-klein" }: { title: string; className?: string }) {
  const [done, setDone] = useState(false), { t } = useTaal();
  return (
    <button type="button" className={className} onClick={async () => {
      const url = location.href.split(/[?#]/)[0];
      try {
        if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ title, url });
        await navigator.clipboard.writeText(url);
        setDone(true);
        setTimeout(() => setDone(false), 1800);
      } catch { /* deelmenu gesloten */ }
    }}><Icon name={done ? "ok" : "deel"} />{t(done ? "Link gekopieerd" : "Delen")}</button>
  );
}

export function Claim({ scoreKey, players }: { scoreKey: string; players: { id: string; name: string }[] }) {
  const [entry, setEntry] = useState(""), { t } = useTaal();
  const { busy, res, act } = useAct();
  return (
    <form className="plaat grid gap-3 p-5" onSubmit={(e) => { e.preventDefault(); act(() => claimEntry(scoreKey, entry)); }}>
      <label className="font-bold">{t("Wie ben jij?")}
        <select className="veld mt-1" value={entry} onChange={(e) => setEntry(e.target.value)} required>
          <option value="">{t("Kies je naam")}</option>
          {players.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </label>
      <button className="knop knop-vuur" disabled={busy || !entry}><Icon name="speler" />{t(busy ? "Bezig..." : "Dat ben ik")}</button>
      <Note res={res} />
    </form>
  );
}
