"use client";
import { useState } from "react";
import { signup } from "@/app/actions/public";
import { Icon } from "./Icon";
import { NameField, type Who } from "./NameField";
import { Note, useSubmit } from "./ui";

export function SignupForm({ tournament, full, me }: { tournament: string; full: boolean; me: Who }) {
  const [who, setWho] = useState<Who>(me);
  const { res, busy, onSubmit } = useSubmit(signup);
  return (
    <form onSubmit={onSubmit} className="plaat grid gap-4 p-6" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>
      <h2 className="flex items-center gap-3 text-3xl"><Icon name="flipper" className="size-8 text-vlam" />Doe mee</h2>
      <input type="hidden" name="tournament" value={tournament} />
      <input type="hidden" name="mp" value={who.mp ?? ""} />
      <input type="hidden" name="ifpa" value={who.ifpa ?? ""} />
      <div aria-hidden className="absolute -left-[999rem]"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <NameField label="Je naam" who={who} onChange={setWho} />
      <button className="knop knop-vuur" disabled={busy}><Icon name={full ? "klok" : "ok"} />{busy ? "Bezig..." : full ? "Op de wachtlijst" : "Meld me aan"}</button>
      <Note res={res} />
      <p className="flex items-center gap-2 text-sm text-as"><Icon name="oog" />Je naam is zichtbaar op de site</p>
    </form>
  );
}
