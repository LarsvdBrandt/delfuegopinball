"use client";
import { useState } from "react";
import { startFinale } from "@/app/actions/admin";
import { Icon } from "@/components/Icon";
import { ActionButton } from "../ui";

/** Begint de finale. Staan er spelers gelijk om de laatste plek, dan wijst de host aan wie er doorgaat. */
export function FinaleStart({ tournament, tied, places, main }: { tournament: string; tied: { id: string; name: string }[]; places: number; main: boolean }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const short = chosen.length !== places;
  return (
    <div className="space-y-3">
      {places > 0 && (
        <fieldset>
          <legend className="mb-2 font-bold">Gelijke stand. Wie {places === 1 ? "gaat" : "gaan"} door? <span className="text-goud">{chosen.length} van {places}</span></legend>
          <div className="flex flex-wrap gap-2">
            {tied.map((p) => {
              const on = chosen.includes(p.id);
              return (
                <button key={p.id} type="button" aria-pressed={on} disabled={!on && !short} onClick={() => setChosen(on ? chosen.filter((x) => x !== p.id) : [...chosen, p.id])}
                  className={`knop knop-klein ${on ? "knop-vuur" : ""}`}>{on && <Icon name="ok" />}{p.name}</button>
              );
            })}
          </div>
        </fieldset>
      )}
      {(!places || !short) && <ActionButton className={main ? "knop knop-vuur" : "knop"} action={() => startFinale(tournament, chosen)} confirm="Ja, begin de finale"><Icon name="kroon" />Start de finale</ActionButton>}
    </div>
  );
}
