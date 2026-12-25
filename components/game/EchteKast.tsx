"use client";
import { useCallback, useRef, useState } from "react";
import type { HighScore } from "@/lib/data";
import { HighScores } from "../HighScores";
import { Bronnen, Fact } from "../Icon";
import { Kop } from "../Section";
import { useTaal } from "../Taal";
import type { EchtSlug } from "./echt/lijst";
import { type Bediening, type Phase, PinballGame } from "./PinballGame";
import type { Regel } from "./regels";
import { Uitleg } from "./Uitleg";

/** Een kast uit de zaal, nagebouwd om te oefenen: klik op een onderdeel en je ziet het gebeuren. */
export function EchteKast({ kast, regels, scores, bronnen }: { kast: EchtSlug; regels: readonly Regel[]; scores: HighScore[]; bronnen: [naam: string, adres: string][] }) {
  const { t } = useTaal();
  const [phase, setPhase] = useState<Phase>("attract");
  const [gekozen, setGekozen] = useState<string | null>(null);
  const tafel = useRef<Bediening>(null), toon = useCallback((id: string) => tafel.current?.toon(id), []);
  return (
    <section id="uitleg" className="grid gap-x-12 gap-y-8 lg:grid-cols-[1fr_25rem]">
      <PinballGame ref={tafel} kast={kast} champion={scores[0]} regels={regels} onPhase={setPhase} onKies={setGekozen} className="w-full lg:sticky lg:top-24 lg:self-start" />
      <div className="min-w-0 space-y-10">
        <div>
          <Uitleg regels={regels} gekozen={gekozen} bezig={phase === "playing"} onToon={toon} />
          <Bronnen label={t("Bronnen")} items={bronnen}><li><Fact icon="potlood">{t("Zelf nagebouwd om te oefenen")}</Fact></li></Bronnen>
        </div>
        <div>
          <Kop icon="kroon" className="mb-3">{t("Online topscores")}</Kop>
          <HighScores rows={scores} />
        </div>
      </div>
    </section>
  );
}
