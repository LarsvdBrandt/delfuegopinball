"use client";
import { useState } from "react";
import { signup } from "@/app/actions/public";
import { Icon } from "./Icon";
import { Kop } from "./Section";
import { useTaal } from "./Taal";
import { NameField, type Who } from "./NameField";
import { Note, useSubmit } from "./ui";

export function SignupForm({ tournament, full, me }: { tournament: string; full: boolean; me: Who }) {
  const [who, setWho] = useState<Who>(me), { t } = useTaal();
  const { res, busy, onSubmit } = useSubmit(signup);
  return (
    <form onSubmit={onSubmit} className="plaat grid gap-4 p-5 sm:p-6">
      <Kop icon="flipper" className="">{t("Doe mee")}</Kop>
      <input type="hidden" name="tournament" value={tournament} />
      <input type="hidden" name="mp" value={who.mp ?? ""} />
      <input type="hidden" name="ifpa" value={who.ifpa ?? ""} />
      <div aria-hidden className="absolute -left-[999rem]"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <NameField label={t("Je naam")} who={who} onChange={setWho} />
      <button className="knop knop-vuur" disabled={busy}><Icon name={full ? "klok" : "ok"} />{t(busy ? "Bezig..." : full ? "Op de wachtlijst" : "Meld me aan")}</button>
      <Note res={res} />
      <p className="pil justify-self-start"><Icon name="oog" />{t("Je naam is zichtbaar op de site")}</p>
    </form>
  );
}
