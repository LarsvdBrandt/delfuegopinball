"use client";
import { useActionState } from "react";
import { Icon } from "@/components/Icon";
import { reach } from "@/components/reach";
import { login } from "@/app/actions/auth";
import type { Result } from "@/lib/errors";

export function LoginForm() {
  const [res, action, busy] = useActionState((old: Result | null, form: FormData) => reach(() => login(old, form)), null);
  return (
    <form action={action} className="mt-8 grid gap-4">
      <label className="font-bold">Gebruikersnaam
        <input name="username" className="veld mt-1" autoComplete="username" autoCapitalize="none" spellCheck={false} required />
      </label>
      <label className="font-bold">Wachtwoord
        <input name="password" type="password" className="veld mt-1" autoComplete="current-password" required />
      </label>
      {res && !res.ok && <p role="alert" className="font-bold text-goud">{res.error}</p>}
      <button className="knop knop-vuur" disabled={busy}><Icon name="sleutel" />{busy ? "Bezig..." : "Log in"}</button>
    </form>
  );
}
