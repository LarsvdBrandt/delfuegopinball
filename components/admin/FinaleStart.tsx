"use client";
import { useState } from "react";
import { startFinale } from "@/app/actions/admin";
import { Icon } from "@/components/Icon";
import { useTaal } from "@/components/Taal";
import { ActionButton } from "../ui";

/** Begint de finale. Staan er spelers gelijk om de laatste plek, dan wijst de host aan wie er doorgaat. */
export function FinaleStart({ tournament, tied, places, main }: { tournament: string; tied: { id: string; name: string }[]; places: number; main: boolean }) {
  const { t } = useTaal();
  const [chosen, setChosen] = useState<string[]>([]);
  const short = chosen.length !== places;
  return (
    <div className="space-y-3">
      {places > 0 && (
        <fieldset>
          <legend className="mb-2 font-bold">{t(places === 1 ? "Gelijke stand. Wie gaat door?" : "Gelijke stand. Wie gaan door?")} <span className="pil pil-goud">{t("{n} van {totaal}", { n: chosen.length, totaal: places })}</span></legend>
          <div className="flex flex-wrap gap-2">
            {tied.map((p) => {
              const on = chosen.includes(p.id);
              return (
                <button key={p.id} type="button" aria-pressed={on} disabled={!on && !short} onClick={() => setChosen(on ? chosen.filter((x) => x !== p.id) : [...chosen, p.id])}
                  className={`knop knop-klein ${on ? "knop-aan" : ""}`}>{on && <Icon name="ok" />}{p.name}</button>
              );
            })}
          </div>
        </fieldset>
      )}
      {(!places || !short) && <ActionButton className={main ? "knop knop-vuur" : "knop"} action={() => startFinale(tournament, chosen)} confirm={t("Ja, begin de finale")}><Icon name="kroon" />{t("Start de finale")}</ActionButton>}
    </div>
  );
}
