"use client";
import { registerClub } from "@/app/actions/public";
import { countryName } from "@/lib/format";
import { Icon } from "./Icon";
import { Note, useSubmit } from "./ui";

const COUNTRIES = ["NL", "BE", "DE", "FR", "GB", "IE", "LU", "AT", "CH", "DK", "SE", "NO", "FI", "PL", "CZ", "IT", "ES", "PT", "HU", "US", "CA", "AU", "NZ"];

export function ClubSignup() {
  const { res, busy, onSubmit } = useSubmit(registerClub);
  if (res?.ok) return <p role="status" className="plaat binnen flex items-center gap-4 p-6 text-xl font-bold" style={{ "--lijn": "#ffb81c" } as React.CSSProperties}><Icon name="ok" className="size-10 text-goud" />{res.message}</p>;
  return (
    <form onSubmit={onSubmit} className="plaat grid gap-4 p-6 sm:grid-cols-2" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>
      <div aria-hidden className="absolute -left-[999rem]"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <label className="font-bold sm:col-span-2">Naam van de club<input name="name" className="veld mt-1" required minLength={2} maxLength={60} autoComplete="organization" /></label>
      <label className="font-bold">Plaats<input name="city" className="veld mt-1" required minLength={2} maxLength={60} autoComplete="address-level2" /></label>
      <label className="font-bold">Land<select name="country" className="veld mt-1" defaultValue="NL">{COUNTRIES.map((c) => <option key={c} value={c}>{countryName(c)}</option>)}</select></label>
      <label className="font-bold">Je naam<input name="contact_name" className="veld mt-1" required minLength={2} maxLength={40} autoComplete="name" /></label>
      <label className="font-bold">E-mail<input name="contact_email" type="email" className="veld mt-1" required maxLength={120} autoComplete="email" /></label>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2"><button className="knop knop-vuur" disabled={busy}><Icon name="ok" />{busy ? "Versturen..." : "Doe mee"}</button><Note res={res} /></div>
    </form>
  );
}
