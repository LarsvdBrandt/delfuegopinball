"use client";
import { useState } from "react";
import { type ListMatch, matchList, placeList } from "@/app/actions/admin";
import { Backglass } from "@/components/Backglass";
import { Icon } from "@/components/Icon";
import { useTaal } from "@/components/Taal";
import { Note, useAct } from "../ui";

/** Hele kastenlijst in een keer: plakken, varianten nalopen, in de zaal zetten. */
export function PasteList({ open = false }: { open?: boolean }) {
  const { t } = useTaal();
  const [start] = useState(open); // blijft staan als de eerste kast erbij komt
  const [text, setText] = useState("");
  const [rows, setRows] = useState<(ListMatch & { choice: string })[] | null>(null); // keuze: register-id, "eigen" of "" (overslaan)
  const { busy, res, act } = useAct();
  const chosen = rows?.filter((r) => r.choice) ?? [];
  const find = () => act(async () => {
    const found = await matchList(text);
    if (!found.length) return { ok: false, error: t("Zet elke kast op een eigen regel.") };
    setRows(found.map((r) => ({ ...r, choice: r.here ? "" : (r.options[0]?.id ?? "eigen") })));
    return { ok: true };
  });
  const place = () => act(() => placeList(chosen.map((r) => (r.choice === "eigen" ? { name: r.line } : { opdbId: r.choice }))), () => { setRows(null); setText(""); });
  return (
    <details open={start} className="mt-5 max-w-3xl">
      <summary className="knop knop-klein"><Icon name="kopie" />{t("Hele lijst plakken")}</summary>
      {!rows ? (
        <div className="mt-4 grid gap-3">
          <textarea className="veld min-h-48" value={text} onChange={(e) => setText(e.target.value)} aria-label={t("Lijst met kasten")} placeholder={"Medieval Madness\nGodzilla Premium\nThe Addams Family"} />
          <button type="button" className="knop w-fit" disabled={busy || text.trim().length < 2} onClick={find}><Icon name="zoek" />{t(busy ? "Zoeken..." : "Zoek op")}</button>
        </div>
      ) : (
        <>
          <ul className="mt-4">
            {rows.map((r, i) => {
              const hit = r.options.find((o) => o.id === r.choice);
              return (
                <li key={r.line} className={`flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-rand py-2.5 ${r.choice ? "" : "opacity-60"}`}>
                  <Backglass image={hit?.image} className="h-12 w-14 rounded-lg" />
                  <strong className="min-w-0 flex-1 basis-40 [overflow-wrap:anywhere]">{r.line}</strong>
                  <select className="veld min-h-11 w-full py-1 text-base sm:w-80" aria-label={t("Kast voor {regel}", { regel: r.line })} value={r.choice} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, choice: e.target.value } : x)))}>
                    {r.options.map((o) => <option key={o.id} value={o.id}>{o.name}{(o.maker || o.year) && ` (${[o.maker, o.year].filter(Boolean).join(" ")})`}</option>)}
                    <option value="eigen">{t("Eigen kast")}: {r.line}</option>
                    <option value="">{t(r.here ? "Staat er al" : "Overslaan")}</option>
                  </select>
                </li>
              );
            })}
          </ul>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" className="knop knop-vuur" disabled={busy || !chosen.length} onClick={place}><Icon name="plus" />{busy ? t("Bezig...") : t("Zet {n} in de zaal", { n: chosen.length })}</button>
            <button type="button" className="knop" disabled={busy} onClick={() => setRows(null)}>{t("Terug")}</button>
          </div>
        </>
      )}
      <div className="mt-3"><Note res={res} /></div>
    </details>
  );
}
