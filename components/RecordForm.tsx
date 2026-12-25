"use client";
import { useState } from "react";
import { sendRecord } from "@/app/actions/public";
import { shrink } from "@/lib/shrink";
import { Icon } from "./Icon";
import { Note, useAct } from "./ui";

/** Een score insturen op een echte kast, met eventueel een foto van het scherm. */
export function RecordForm({ machine, name }: { machine: string; name: string }) {
  const [score, setScore] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const { busy, res, act } = useAct();
  return (
    <form className="plaat grid gap-4 p-5" style={{ "--lijn": "#ff6a00" } as React.CSSProperties} onSubmit={(e) => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      form.delete("photo");
      act(async () => {
        if (photo) try { form.set("photo", (await shrink(photo, 1400)).file); } catch { return { ok: false, error: "Deze foto kan je telefoon niet openen." }; }
        return sendRecord(null, form);
      }, () => { setScore(""); setPhoto(null); });
    }}>
      <h2 className="flex items-center gap-3 text-3xl"><Icon name="kroon" className="size-8 text-vlam" />Jouw score</h2>
      <input type="hidden" name="machine" value={machine} />
      <div aria-hidden className="absolute -left-[999rem]"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <label className="font-bold">Je naam<input name="name" className="veld mt-1" defaultValue={name} required minLength={2} maxLength={40} autoComplete="name" /></label>
      <label className="font-bold">Score
        <input name="score" className="veld cijfers mt-1 text-2xl font-extrabold" inputMode="numeric" value={score} required placeholder="0"
          onChange={(e) => { const n = e.target.value.replace(/\D/g, "").slice(0, 12); setScore(n && Number(n).toLocaleString("nl-NL")); }} />
      </label>
      <label className="knop has-focus-visible:outline-3 has-focus-visible:outline-goud">
        <Icon name={photo ? "ok" : "camera"} />{photo ? "Foto erbij" : "Foto van het scherm"}
        <input type="file" name="photo" accept="image/*" className="sr-only" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
      </label>
      <button className="knop knop-vuur" disabled={busy || !score}><Icon name="ok" />{busy ? "Versturen..." : "Verstuur"}</button>
      <Note res={res} />
    </form>
  );
}
