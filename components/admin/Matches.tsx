"use client";
import { useState } from "react";
import { deleteScore, dropMatch, saveMatch, setMatchMachine } from "@/app/actions/admin";
import { MatchCard, type MatchView } from "@/components/MatchCard";
import { Icon } from "@/components/Icon";
import { useTaal } from "@/components/Taal";
import { ActionButton, Note, useAct } from "../ui";

export function AdminMatch({ match, machineId, machines, old = false, canDrop = false }: { match: MatchView; machineId: string | null; machines: { id: string; name: string }[]; old?: boolean; canDrop?: boolean }) {
  const { t } = useTaal();
  const { busy, res, act } = useAct();
  return (
    <MatchCard match={match} save={saveMatch} canClear={!old} canFix>
      {!match.done && machines.length > 0 && match.players.length > 1 && (
        <label className="mt-3 flex items-center gap-2 text-as"><Icon name="schud" /><span className="sr-only">{t("Andere kast")}</span>
          <select className="veld min-h-10 py-1 text-base" value={machineId ?? ""} disabled={busy} onChange={(e) => act(() => setMatchMachine(match.id, e.target.value))}>
            <option value="">{t("Vrije keuze")}</option>
            {machines.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </label>
      )}
      {canDrop && <ActionButton className="knop knop-klein mt-3" action={dropMatch.bind(null, match.id)} confirm={t("Zeker weten?")}><Icon name="kruis" />{t("Gaat niet door")}</ActionButton>}
      {res && !res.ok && <Note res={res} />}
    </MatchCard>
  );
}

/** Gespeelde potjes van Flip Frenzy. Tik de andere speler aan om de uitslag om te draaien. */
export function MatchLog({ matches }: { matches: MatchView[] }) {
  const { t } = useTaal();
  const [q, setQ] = useState("");
  const [max, setMax] = useState(9);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = matches.filter((m) => { const text = [m.machine, ...m.players.map((p) => p.name)].join(" ").toLowerCase(); return words.every((w) => text.includes(w)); });
  return (
    <>
      {matches.length > 6 && <input type="search" className="veld mb-4 max-w-md" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Zoek op speler of kast")} aria-label={t("Zoek op speler of kast")} />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{found.slice(0, max).map((m) => <AdminMatch key={m.id} match={m} machines={[]} machineId={null} old />)}</div>
      {!found.length && <p className="text-as">{t("Niets gevonden.")}</p>}
      {found.length > max && <button type="button" className="knop knop-klein mt-4" onClick={() => setMax(max + 30)}><Icon name="plus" />{t("Meer")}</button>}
    </>
  );
}

export function ScoreLog({ rows }: { rows: { id: string; player: string; machine: string; score: number }[] }) {
  const { t, number } = useTaal();
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = words.length ? rows.filter((s) => { const text = `${s.player} ${s.machine} ${s.score}`.toLowerCase(); return words.every((w) => text.includes(w)); }) : rows;
  const shown = all ? found : found.slice(0, 15);
  return (
    <>
    {rows.length > 8 && <input type="search" className="veld mb-3" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Zoek op speler of kast")} aria-label={t("Zoek op speler of kast")} />}
    <ul>
      {shown.map((s) => (
        <li key={s.id} className="flex flex-wrap items-center gap-x-4 border-b border-rand py-2">
          <strong className="flex-1 basis-32">{s.player}</strong>
          <span className="text-as">{s.machine}</span>
          <span className="cijfers font-extrabold">{number(s.score)}</span>
          <ActionButton className="knop knop-klein" action={deleteScore.bind(null, s.id)} confirm={t("Zeker weten?")}><Icon name="weg" /><span className="sr-only">{t("Wis")}</span></ActionButton>
        </li>
      ))}
    </ul>
    {!found.length && <p className="text-as">{t("Niets gevonden.")}</p>}
    {found.length > shown.length && <button type="button" className="knop knop-klein mt-4" onClick={() => setAll(true)}><Icon name="plus" />{t("Alle {n}", { n: found.length })}</button>}
    </>
  );
}
