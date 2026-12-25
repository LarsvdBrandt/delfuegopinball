"use client";
import { useState } from "react";
import { linkMatchplay, setIfpaTournament } from "@/app/actions/admin";
import { Icon } from "@/components/Icon";
import { useTaal } from "@/components/Taal";
import { Note, useAct } from "../ui";

export function LinkField({ id, kind, value }: { id: string; kind: "matchplay" | "ifpa"; value: string }) {
  const { t } = useTaal();
  const [text, setText] = useState(value);
  const { busy, res, act } = useAct();
  const mp = kind === "matchplay";
  return (
    <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); act(() => (mp ? linkMatchplay(id, text) : setIfpaTournament(id, text))); }}>
      <label className="block font-bold">{t(mp ? "Link van Match Play" : "IFPA-toernooinummer")}
        <span className="mt-1 flex flex-wrap gap-2">
          <input className="veld min-w-0 flex-1 basis-40" value={text} onChange={(e) => setText(e.target.value)} placeholder={mp ? "https://app.matchplay.events/tournaments/..." : t("Bijvoorbeeld 98765")} />
          <button className="knop" disabled={busy}><Icon name="ok" />{t(busy ? "Bezig..." : "Bewaar")}</button>
        </span>
      </label>
      <Note res={res} />
    </form>
  );
}
