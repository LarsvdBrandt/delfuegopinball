"use client";
import { Icon } from "@/components/Icon";
import { Kop } from "@/components/Section";
import { useTaal } from "@/components/Taal";
import type { Regel } from "./regels";
import { heel } from "./zeg";

/** Uitleg van een kast. Klik op een onderdeel en je ziet het gebeuren op de tafel. */
export function Uitleg({ regels, gekozen, bezig, onToon, className = "" }: { regels: readonly Regel[]; className?: string; gekozen: string | null; bezig: boolean; onToon: (id: string) => void }) {
  const { t } = useTaal();
  return (
    <section className={className}>
      <Kop icon="boek" className="mb-3">{t("Speluitleg")}</Kop>
      <ul className="plaat divide-y divide-rand overflow-hidden">
        {regels.map((r) => (
          <li key={r.id}>
            <button type="button" disabled={bezig} aria-pressed={r.id === gekozen} onClick={() => onToon(r.id)}
              className={`group flex w-full items-start gap-3 px-4 py-3 text-left transition-colors enabled:hover:bg-[#ffffff0f] disabled:opacity-60 ${r.id === gekozen ? "bg-[#ff6a001f]" : ""}`}>
              <Icon name={r.icon} className="mt-1 size-5 shrink-0 text-vlam" />
              <span className="min-w-0 flex-1"><strong className="block">{t(r.naam)}</strong><span className="text-sm text-as">{heel(t(r.tekst))}</span></span>
              <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-[#ffffff12] text-as transition-colors group-enabled:group-hover:bg-vlam group-enabled:group-hover:text-roet"><Icon name="speel" className="size-3.5" /></span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
