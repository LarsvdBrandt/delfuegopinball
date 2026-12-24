"use client";
import { useActionState } from "react";
import { signup } from "@/app/actions/public";

export function SignupForm({ tournament, full }: { tournament: string; full: boolean }) {
  const [res, action, busy] = useActionState(signup, null);
  if (res?.ok) {
    return (
      <div className="plaat binnen p-6 text-center" role="status" style={{ "--lijn": "#ffb81c" } as React.CSSProperties}>
        <p className="chroom mx-auto w-fit text-4xl font-extrabold italic [font-stretch:75%]">Gelukt!</p>
        <p className="mt-2 text-lg">{res.message}</p>
      </div>
    );
  }
  return (
    <form action={action} className="plaat grid gap-4 p-6" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>
      <h2 className="text-3xl">Doe mee</h2>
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
      <button className="knop knop-vuur" disabled={busy}>{busy ? "Bezig..." : full ? "Zet me op de wachtlijst" : "Meld me aan"}</button>
      {res && !res.ok && <p role="alert" className="font-bold text-goud">{res.error}</p>}
      <p className="text-sm text-as">Je naam komt op de openbare deelnemerslijst.</p>
    </form>
  );
}
