"use client";
import { useState } from "react";
import { reportFault } from "@/app/actions/public";
import { type FaultKind, FAULTS } from "@/lib/format";
import { Icon } from "./Icon";
import { useTaal } from "./Taal";
import { Note, useAct } from "./ui";

/** Storing melden bij de kast: aantikken wat er stuk is en klaar. */
export function FaultForm({ machine }: { machine: string }) {
  const [kind, setKind] = useState<FaultKind | null>(null);
  const [note, setNote] = useState(""), { t } = useTaal();
  const { busy, res, act } = useAct();
  if (res?.ok) return <Note res={res} />;
  return (
    <details>
      <summary className="knop knop-klein marker:content-none [&::-webkit-details-marker]:hidden"><Icon name="steek" />{t("Kast stuk?")}</summary>
      <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); if (kind) act(() => reportFault(machine, kind, note)); }}>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t("Wat is er stuk?")}>
          {(Object.keys(FAULTS) as FaultKind[]).map((k) => (
            <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)} className={`knop knop-klein ${k === kind ? "knop-aan" : ""}`}>{t(FAULTS[k])}</button>
          ))}
        </div>
        {kind && (
          <>
            <input className="veld" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} aria-label={t("Toelichting")} placeholder={t(kind === "anders" ? "Wat is er stuk?" : "Waar precies?")} required={kind === "anders"} />
            <button className="knop w-fit" disabled={busy}><Icon name="ok" />{t(busy ? "Versturen..." : "Meld storing")}</button>
          </>
        )}
        <Note res={res} />
      </form>
    </details>
  );
}
