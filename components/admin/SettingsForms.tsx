"use client";
import { useState } from "react";
import { addStaff, changePassword, saveApiKey, saveClub } from "@/app/actions/admin";
import type { Club } from "@/lib/data";
import type { SecretName } from "@/lib/secrets";
import { Icon } from "@/components/Icon";
import { Note, useAct, useSubmit } from "../ui";

export function ClubForm({ club }: { club: Club }) {
  const { res, busy, onSubmit } = useSubmit(saveClub);
  const field = (name: "name" | "city" | "address" | "area" | "email" | "phone" | "website" | "instagram" | "facebook", label: string, type = "text", hint = "") => (
    <label className="font-bold">{label}<input name={name} type={type} className="veld mt-1" defaultValue={club[name]} placeholder={hint} /></label>
  );
  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
      {field("name", "Naam")}
      {field("city", "Plaats")}
      {field("address", "Adres", "text", "Straat en huisnummer, Weert")}
      {field("area", "Extra regel onder het adres")}
      {field("email", "E-mail", "email")}
      {field("phone", "Telefoon", "tel")}
      {field("website", "Website", "url", "https://")}
      {field("instagram", "Instagram", "url", "https://www.instagram.com/...")}
      {field("facebook", "Facebook", "url", "https://www.facebook.com/...")}
      <label className="font-bold sm:col-span-2">Openingstijden<textarea name="hours" rows={4} className="veld mt-1" defaultValue={club.hours} /></label>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2"><button className="knop knop-vuur" disabled={busy}><Icon name="ok" />Opslaan</button><Note res={res} /></div>
    </form>
  );
}

const API: Record<SecretName, string> = { matchplay: "Match Play", ifpa: "IFPA", pinballmap: "Pinball Map" };

export function ApiKey({ name, hint, children }: { name: SecretName; hint: string | null; children: React.ReactNode }) {
  const [value, setValue] = useState("");
  const { busy, res, act } = useAct();
  return (
    <div className="plaat space-y-4 p-6" style={hint ? ({ "--lijn": "#ffb81c" } as React.CSSProperties) : undefined}>
      <h3 className="flex flex-wrap items-center gap-2 text-2xl"><Icon name={hint ? "ok" : "link"} className={`size-6 ${hint ? "text-goud" : "text-as"}`} />{API[name]} <span className="text-base font-normal text-as">{hint ? `verbonden (...${hint})` : "niet verbonden"}</span></h3>
      <div className="space-y-2 text-as">{children}</div>
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); act(() => saveApiKey(name, value), () => setValue("")); }}>
        <input type="password" autoComplete="off" className="veld min-w-0 flex-1 basis-48" value={value} onChange={(e) => setValue(e.target.value)} required aria-label="Sleutel" placeholder="Plak hier de sleutel" />
        <button className="knop" disabled={busy}>{busy ? "Testen..." : "Test en bewaar"}</button>
      </form>
      {hint && <button type="button" className="link text-sm" disabled={busy} onClick={() => act(() => saveApiKey(name, ""))}>Koppeling verwijderen</button>}
      <Note res={res} />
    </div>
  );
}

export function PasswordForm() {
  const { res, busy, onSubmit } = useSubmit(changePassword);
  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <label className="font-bold">Huidig wachtwoord<input name="current" type="password" className="veld mt-1" autoComplete="current-password" required /></label>
      <label className="font-bold">Nieuw wachtwoord<input name="next" type="password" className="veld mt-1" autoComplete="new-password" minLength={10} maxLength={72} required /></label>
      <button className="knop" disabled={busy}><Icon name="sleutel" />Wijzig wachtwoord</button>
      <Note res={res} />
    </form>
  );
}

export function StaffForm() {
  const { res, busy, onSubmit } = useSubmit(addStaff);
  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <label className="font-bold">Naam<input name="display_name" className="veld mt-1" required minLength={2} maxLength={40} autoComplete="off" /></label>
      <label className="font-bold">Gebruikersnaam<input name="username" className="veld mt-1" required pattern="[a-z0-9._\-]{3,24}" title="3 tot 24 kleine letters of cijfers" autoCapitalize="none" autoComplete="off" /></label>
      <label className="font-bold">Wachtwoord<input name="password" className="veld mt-1" required minLength={10} maxLength={72} autoComplete="off" /></label>
      <button className="knop" disabled={busy}><Icon name="plus" />Voeg toe</button>
      <Note res={res} />
    </form>
  );
}
