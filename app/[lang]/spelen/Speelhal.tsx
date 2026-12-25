"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { type Bediening, type Phase, PinballGame } from "@/components/game/PinballGame";
import { REGELS } from "@/components/game/regels";
import { STIL } from "@/components/game/stil";
import { type Eigen, findTable, TABLES } from "@/components/game/tables/catalog";
import { Uitleg } from "@/components/game/Uitleg";
import { Verhaal } from "@/components/game/Verhaal";
import { HighScores } from "@/components/HighScores";
import { Fact, Icon, type IconName } from "@/components/Icon";
import { Kop } from "@/components/Section";
import { useTaal } from "@/components/Taal";
import type { HighScore } from "@/lib/data";

const STIJL: Record<Eigen, string> = { blus: "Stijl jaren 90", vuurtoren: "Moderne stijl", smederij: "Stijl jaren 80", vuurvreter: "Stijl jaren 60" };
const TOETSEN: [string, IconName, string][] = [["← →", "flipper", "Flippers"], ["Spatie", "bal", "Hou vast, laat los"], ["↑", "schud", "Duwen"], ["P", "klok", "Pauze"], ["Esc", "kruis", "Stop"]];

/** Kies een kast en speel. De keuze staat in de link, bijvoorbeeld /spelen#smederij. */
export function Speelhal({ scores }: { scores: Record<Eigen, HighScore[]> }) {
  const { t } = useTaal();
  const [kast, setKast] = useState<Eigen>("blus");
  const [phase, setPhase] = useState<Phase>("attract");
  const [gekozen, setGekozen] = useState<string | null>(null);
  const tafel = useRef<Bediening>(null);
  const info = findTable(kast)!, playing = phase === "playing";

  useEffect(() => {
    const read = () => {
      const hash = location.hash.slice(1), table = TABLES.find((x) => x.slug === (hash === "verhaal" ? "blus" : hash)); // de link bij de kast voor je pc wijst naar het verhaal van Blus het vuur
      if (table) setKast(table.slug);
      if (hash === "verhaal") requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView());
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  const pick = (slug: Eigen) => {
    setKast(slug);
    history.replaceState(null, "", `#${slug}`);
  };
  const toon = useCallback((id: string) => tafel.current?.toon(id), []);

  return (
    <div className="mx-auto grid max-w-7xl gap-x-12 gap-y-8 px-4 pt-8 sm:px-6 lg:grid-cols-[1fr_25rem] lg:grid-rows-[auto_1fr] lg:pt-10">
      <div className="lg:col-start-2">
        <div className="grid grid-cols-4 gap-2.5" role="group" aria-label={t("Kies een kast")}>
          {TABLES.map((x) => (
            <button key={x.slug} type="button" aria-label={`${x.name}, ${t(STIJL[x.slug])}`} aria-pressed={x.slug === kast} disabled={playing} onClick={() => pick(x.slug)}
              className={`overflow-hidden rounded-xl border-2 transition-[border-color,opacity] ${x.slug === kast ? "border-vlam" : "border-rand opacity-60 enabled:hover:border-goud enabled:hover:opacity-100"}`}>
              <Image src={STIL[x.slug]} alt="" loading="eager" sizes="(min-width: 1024px) 6rem, 24vw" className="aspect-square w-full object-cover object-[50%_60%] lg:aspect-[3/4]" />
            </button>
          ))}
        </div>
        <h1 className="titel mt-5">{info.name}</h1>
        <p className="mt-3 flex flex-wrap gap-2"><Fact icon="klok">{t(STIJL[kast])}</Fact><Fact icon="bal">{t("{n} ballen", { n: info.display === "rollen" ? 5 : 3 })}</Fact></p>
      </div>
      <PinballGame ref={tafel} kast={kast} champion={scores[kast][0]} regels={REGELS[kast]} onPhase={setPhase} onKies={setGekozen} className="w-full lg:sticky lg:top-24 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start" />
      <div className="space-y-10 lg:col-start-2">
        <dl className="grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-3 max-lg:hidden">
          {TOETSEN.map(([k, icon, v]) => (
            <div key={k} className="contents">
              <dt className="min-w-16 rounded-lg bg-[#ffffff12] px-2.5 py-1 text-center text-sm font-bold">{t(k)}</dt><dd><Fact icon={icon}>{t(v)}</Fact></dd>
            </div>
          ))}
        </dl>
        <p className="grid grid-cols-3 gap-3 text-center text-sm font-bold lg:hidden">
          <span className="plaat flex flex-col items-center gap-2 p-3"><Icon name="flipper" className="size-6 text-vlam" />{t("Tik links")}</span>
          <span className="plaat flex flex-col items-center gap-2 p-3"><Icon name="schud" className="size-6 text-vlam" />{t("Veeg omhoog")}</span>
          <span className="plaat flex flex-col items-center gap-2 p-3"><Icon name="flipper" className="size-6 -scale-x-100 text-vlam" />{t("Tik rechts")}</span>
        </p>
        <Uitleg regels={REGELS[kast]} gekozen={gekozen} bezig={playing} onToon={toon} />
        <Verhaal kast={kast} />
        <section>
          <Kop icon="kroon" className="mb-3">{t("Topscores")}</Kop>
          <HighScores rows={scores[kast]} />
        </section>
      </div>
    </div>
  );
}
