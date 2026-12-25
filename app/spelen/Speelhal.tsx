"use client";
import Image, { type StaticImageData } from "next/image";
import { useCallback, useEffect, useState } from "react";
import { PinballGame } from "@/components/game/PinballGame";
import blus from "@/components/game/tables/blus/poster.webp";
import { findTable, type Slug, TABLES } from "@/components/game/tables/catalog";
import { Uitleg } from "@/components/game/Uitleg";
import smederij from "@/components/game/tables/smederij/poster.webp";
import vuurtoren from "@/components/game/tables/vuurtoren/poster.webp";
import vuurvreter from "@/components/game/tables/vuurvreter/poster.webp";
import { HighScores } from "@/components/HighScores";
import { Fact, Icon, type IconName } from "@/components/Icon";
import type { HighScore } from "@/lib/data";

const POSTERS: Record<Slug, StaticImageData> = { blus, vuurtoren, smederij, vuurvreter };
const STYLE: Record<Slug, string> = { blus: "Stijl jaren 90", vuurtoren: "Moderne stijl", smederij: "Stijl jaren 80", vuurvreter: "Stijl jaren 60" };
const GOALS: Record<Slug, [IconName, string][]> = {
  blus: [["vuur", "Blus 5 branden"], ["slot", "3 ballen in de Kelder"], ["kroon", "Inferno"]],
  vuurtoren: [["oog", "Volg het licht"], ["slot", "3 ballen in de Draaikolk"], ["kroon", "Springtij"]],
  smederij: [["doel", "I-J-Z-E-R"], ["slot", "Blokken om, Oven in"], ["vuur", "Aambeeld laat de ballen los"]],
  vuurvreter: [["vuur", "Fakkels A tot E"], ["bal", "In de muil"], ["plus", "Vrije bal"]],
};
const KEYS: [string, IconName, string][] = [["← →", "flipper", "Flippers"], ["Spatie", "bal", "Hou vast, laat los"], ["↑", "schud", "Duwen"], ["Esc", "kruis", "Stop"]];

/** Kies een kast en speel. De keuze staat in de link, bijvoorbeeld /spelen#smederij. */
export function Speelhal({ scores }: { scores: Record<Slug, HighScore[]> }) {
  const [kast, setKast] = useState<Slug>("blus");
  const [playing, setPlaying] = useState(false);
  const info = findTable(kast)!;
  const onPhase = useCallback((phase: string) => setPlaying(phase === "playing"), []);

  useEffect(() => {
    const read = () => { const t = findTable(location.hash.slice(1)); if (t) setKast(t.slug); };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  const pick = (slug: Slug) => {
    setKast(slug);
    history.replaceState(null, "", `#${slug}`);
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-x-12 gap-y-8 px-4 pt-8 sm:px-6 lg:grid-cols-[1fr_25rem] lg:grid-rows-[auto_1fr] lg:pt-10">
      <div className="lg:col-start-2">
        <div className="grid grid-cols-4 gap-2.5" role="group" aria-label="Kies een kast">
          {TABLES.map((t) => (
            <button key={t.slug} type="button" aria-label={`${t.name}, ${STYLE[t.slug].toLowerCase()}`} aria-pressed={t.slug === kast} disabled={playing} onClick={() => pick(t.slug)}
              className={`overflow-hidden rounded-xl border-2 transition-[border-color,opacity] ${t.slug === kast ? "border-vlam" : "border-rand opacity-60 enabled:hover:border-goud enabled:hover:opacity-100"}`}>
              <Image src={POSTERS[t.slug]} alt="" loading="eager" sizes="(min-width: 1024px) 6rem, 24vw" className="aspect-square w-full object-cover object-[50%_60%] lg:aspect-[6/11]" />
            </button>
          ))}
        </div>
        <h1 className="titel mt-5 flex items-baseline justify-between gap-4">{info.name}<span className="cijfers text-lg font-semibold tracking-normal whitespace-nowrap text-as">{STYLE[kast]}</span></h1>
      </div>
      <PinballGame kast={kast} champion={scores[kast][0]} onPhase={onPhase} className="w-full lg:col-start-1 lg:row-span-2 lg:row-start-1" />
      <div className="space-y-9 lg:col-start-2">
        <ul className="grid gap-3 text-lg font-semibold">
          {GOALS[kast].map(([icon, text]) => <li key={text} className="flex items-center gap-4"><Icon name={icon} className="size-6 text-vlam" />{text}</li>)}
        </ul>
        <Uitleg kast={kast} />
        <section>
          <h2 className="flex items-center gap-3 kop"><Icon name="kroon" className="size-6 text-vlam" />Topscores</h2>
          <div className="mt-3"><HighScores rows={scores[kast]} /></div>
        </section>
        <dl className="grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-3 max-lg:hidden">
          {KEYS.map(([k, icon, v]) => (
            <div key={k} className="contents">
              <dt className="min-w-16 rounded-md border border-b-2 border-[#6b5347] bg-kool px-2.5 py-0.5 text-center text-sm font-bold">{k}</dt><dd><Fact icon={icon}>{v}</Fact></dd>
            </div>
          ))}
        </dl>
        <p className="grid grid-cols-3 gap-3 text-center font-bold lg:hidden">
          <span className="flex flex-col items-center gap-2 rounded-lg border border-rand p-3"><Icon name="flipper" className="size-6 text-vlam" />Tik links</span>
          <span className="flex flex-col items-center gap-2 rounded-lg border border-rand p-3"><Icon name="schud" className="size-6 text-vlam" />Veeg omhoog</span>
          <span className="flex flex-col items-center gap-2 rounded-lg border border-rand p-3"><Icon name="flipper" className="size-6 -scale-x-100 text-vlam" />Tik rechts</span>
        </p>
      </div>
    </div>
  );
}
