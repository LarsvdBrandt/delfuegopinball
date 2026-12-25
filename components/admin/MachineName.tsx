"use client";
import { useState } from "react";
import { renameMachine } from "@/app/actions/admin";
import { useTaal } from "@/components/Taal";
import { Note, useAct } from "../ui";

/** Naam aanpassen door erop te tikken. */
export function MachineName({ id, name }: { id: string; name: string }) {
  const { t } = useTaal();
  const [text, setText] = useState(name);
  const { res, act } = useAct();
  return (
    <>
      <input className="-ml-0.5 w-full rounded-md border border-transparent bg-transparent text-lg font-bold hover:border-rand focus:border-goud focus:px-2 focus:outline-none" aria-label={t("Naam van {kast}", { kast: name })} value={text} maxLength={80}
        onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
        onBlur={() => { const next = text.trim(); if (!next) setText(name); else if (next !== name) act(() => renameMachine(id, next)); }} />
      {res && !res.ok && <Note res={res} />}
    </>
  );
}
