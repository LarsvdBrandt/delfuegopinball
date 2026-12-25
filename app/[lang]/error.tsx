"use client";
import { useTaal } from "@/components/Taal";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { t } = useTaal();
  return (
    <div className="mx-auto max-w-2xl px-4 pt-24 text-center">
      <h1 className="titel">Tilt</h1>
      <p className="mt-4 text-lg">{t("Deze pagina kon niet laden.")}</p>
      <button type="button" onClick={reset} className="knop knop-vuur mt-8">{t("Probeer opnieuw")}</button>
    </div>
  );
}
