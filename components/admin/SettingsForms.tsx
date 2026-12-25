"use client";
import { useState } from "react";
import { addStaff, changePassword, saveApiKey, saveClub } from "@/app/actions/admin";
import type { Club } from "@/lib/data";
import type { SecretName } from "@/lib/secrets";
import { Icon } from "@/components/Icon";
import { useTaal } from "@/components/Taal";
import { Note, useAct, useSubmit } from "../ui";

export function ClubForm({ club }: { club: Club }) {
  const { t } = useTaal();
  const { res, busy, onSubmit } = useSubmit(saveClub);
  const field = (name: "name" | "city" | "address" | "area" | "email" | "phone" | "website" | "instagram" | "facebook", label: string, type = "text", hint = "") => (
    <label className="font-bold">{label}<input name={name} type={type} className="veld mt-1" defaultValue={club[name]} placeholder={hint} /></label>
  );
  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
      {field("name", t("Naam"))}
      {field("city", t("Plaats"))}
      {field("address", t("Adres"), "text", t("Straat en huisnummer, Weert"))}
      {field("area", t("Extra regel onder het adres"))}
      {field("email", t("E-mail"), "email")}
      {field("phone", t("Telefoon"), "tel")}
      {field("website", t("Website"), "url", "https://")}
      {field("instagram", "Instagram", "url", "https://www.instagram.com/...")}
      {field("facebook", "Facebook", "url", "https://www.facebook.com/...")}
      <label className="font-bold sm:col-span-2">{t("Openingstijden")}<textarea name="hours" rows={4} className="veld mt-1" defaultValue={club.hours} /></label>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2"><button className="knop knop-vuur" disabled={busy}><Icon name="ok" />{t("Opslaan")}</button><Note res={res} /></div>
    </form>
  );
}

const API: Record<SecretName, string> = { matchplay: "Match Play", ifpa: "IFPA", pinballmap: "Pinball Map" };

export function ApiKey({ name, hint, children }: { name: SecretName; hint: string | null; children: React.ReactNode }) {
  const { t } = useTaal();
  const [value, setValue] = useState("");
  const { busy, res, act } = useAct();
  return (
    <div className="plaat space-y-4 p-6" style={hint ? ({ "--lijn": "#ffb81c" } as React.CSSProperties) : undefined}>
      <h3 className="flex flex-wrap items-center gap-2 text-lg"><Icon name={hint ? "ok" : "link"} className={`size-6 ${hint ? "text-goud" : "text-as"}`} />{API[name]} <span className={`pil ${hint ? "pil-goud" : ""}`}>{hint ? t("Verbonden (...{einde})", { einde: hint }) : t("Niet verbonden")}</span></h3>
      {children}
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); act(() => saveApiKey(name, value), () => setValue("")); }}>
        <input type="password" autoComplete="off" className="veld min-w-0 flex-1 basis-48" value={value} onChange={(e) => setValue(e.target.value)} required aria-label={t("Sleutel")} placeholder={t("Plak hier de sleutel")} />
        <button className="knop" disabled={busy}><Icon name="ok" />{t(busy ? "Testen..." : "Test en bewaar")}</button>
      </form>
      {hint && <button type="button" className="knop knop-klein" disabled={busy} onClick={() => act(() => saveApiKey(name, ""))}><Icon name="weg" />{t("Koppeling verwijderen")}</button>}
      <Note res={res} />
    </div>
  );
}

export function PasswordForm() {
  const { t } = useTaal();
  const { res, busy, onSubmit } = useSubmit(changePassword);
  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <label className="font-bold">{t("Huidig wachtwoord")}<input name="current" type="password" className="veld mt-1" autoComplete="current-password" required /></label>
      <label className="font-bold">{t("Nieuw wachtwoord")}<input name="next" type="password" className="veld mt-1" autoComplete="new-password" minLength={10} maxLength={72} required /></label>
      <button className="knop" disabled={busy}><Icon name="sleutel" />{t("Wijzig wachtwoord")}</button>
      <Note res={res} />
    </form>
  );
}

export function StaffForm() {
  const { t } = useTaal();
  const { res, busy, onSubmit } = useSubmit(addStaff);
  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <label className="font-bold">{t("Naam")}<input name="display_name" className="veld mt-1" required minLength={2} maxLength={40} autoComplete="off" /></label>
      <label className="font-bold">{t("Gebruikersnaam")}<input name="username" className="veld mt-1" required pattern="[a-z0-9._\-]{3,24}" title={t("3 tot 24 kleine letters of cijfers")} autoCapitalize="none" autoComplete="off" /></label>
      <label className="font-bold">{t("Wachtwoord")}<input name="password" className="veld mt-1" required minLength={10} maxLength={72} autoComplete="off" /></label>
      <button className="knop" disabled={busy}><Icon name="plus" />{t("Voeg toe")}</button>
      <Note res={res} />
    </form>
  );
}
