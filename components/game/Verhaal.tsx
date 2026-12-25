"use client";
import { Kop } from "@/components/Section";
import { useTaal } from "@/components/Taal";
import type { Eigen } from "./tables/catalog";
import { VERHAAL } from "./verhalen";

/** Het verhaaltje achter een kast. Verzonnen, en dat staat er ook bij. */
export function Verhaal({ kast }: { kast: Eigen }) {
  const { t } = useTaal(), { titel, tekst } = VERHAAL[kast];
  return (
    <section id="verhaal">
      <Kop icon="potlood" className="mb-3">{t("Het verhaal")}</Kop>
      <div className="plaat p-5">
        <p className="mb-2 text-lg font-bold">{t(titel)}</p>
        <p className="text-as">{t(tekst)}</p>
        <p className="mt-3 text-sm text-as opacity-70">{t("Verzonnen, net als de kast.")}</p>
      </div>
    </section>
  );
}
