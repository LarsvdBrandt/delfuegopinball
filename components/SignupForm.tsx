"use client";
import { useActionState } from "react";
import { Icon } from "./Icon";
import { signup } from "@/app/actions/public";

export function SignupForm({ tournament, full }: { tournament: string; full: boolean }) {
  const [res, action, busy] = useActionState(signup, null);
  if (res?.ok) {
    return (
      <div className="plaat binnen p-6 text-center" role="status" style={{ "--lijn": "#ffb81c" } as React.CSSProperties}>
        <Icon name="ok" className="mx-auto block size-16 text-goud" />
        <p className="mt-2 text-2xl font-extrabold italic">{res.message}</p>
      </div>
    );
  }
  return (
    <form action={action} className="plaat grid gap-4 p-6" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>
      <h2 className="flex items-center gap-3 text-3xl"><Icon name="flipper" className="size-8 text-vlam" />Doe mee</h2>
      <input type="hidden" name="tournament" value={tournament} />
      <div aria-hidden className="absolute -left-[999rem]"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <label className="font-bold">Je naam
        <input name="name" className="veld mt-1" required minLength={2} maxLength={40} autoComplete="name" />
      </label>
      <details>
        <summary className="link w-fit">Ik heb een IFPA-nummer</summary>
        <label className="mt-3 block font-bold">IFPA-nummer
          <input name="ifpa" className="veld mt-1" inputMode="numeric" pattern="\d{1,7}" title="Alleen cijfers" />
        </label>
      </details>
      <button className="knop knop-vuur" disabled={busy}><Icon name={full ? "klok" : "ok"} />{busy ? "Bezig..." : full ? "Op de wachtlijst" : "Meld me aan"}</button>
      {res && !res.ok && <p role="alert" className="font-bold text-goud">{res.error}</p>}
      <p className="flex items-center gap-2 text-sm text-as"><Icon name="oog" />Je naam is zichtbaar op de site</p>
    </form>
  );
}
