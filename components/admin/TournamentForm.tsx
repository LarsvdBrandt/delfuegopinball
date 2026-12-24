"use client";
import { useActionState, useState } from "react";
import { createTournament, updateTournament } from "@/app/actions/admin";
import type { Format } from "@/lib/engine";
import { FORMATS } from "@/lib/format";
import { Icon } from "../Icon";
import { FORMAT_ICON } from "../Rules";
import { Note } from "./ui";

export type FormValues = {
  id?: string; name: string; description: string; starts: string; format: Format; group_size: number;
  rounds_planned: number; strikes: number; max_players: number | null; machine_ids: string[];
};

export function TournamentForm({ values, machines, locked = false }: { values: FormValues; machines: { id: string; name: string }[]; locked?: boolean }) {
  const [res, action, busy] = useActionState(values.id ? updateTournament : createTournament, null);
  const [format, setFormat] = useState<Format>(values.format);
  const [picked, setPicked] = useState(new Set(values.machine_ids));
  return (
    <form action={action} className="grid max-w-3xl gap-7">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="font-bold sm:col-span-2">Naam
          <input name="name" className="veld mt-1 text-xl" defaultValue={values.name} required minLength={3} maxLength={80} placeholder="Bijvoorbeeld: Vrijdagavondtoernooi" />
        </label>
        <label className="font-bold">Wanneer
          <input name="starts" type="datetime-local" className="veld mt-1" defaultValue={values.starts} required />
        </label>
        <label className="font-bold">Maximaal aantal spelers
          <input name="max_players" type="number" min={2} max={200} className="veld mt-1" defaultValue={values.max_players ?? ""} placeholder="Geen maximum" />
        </label>
      </div>

      <fieldset disabled={locked}>
        <legend className="mb-2 font-bold">Spelvorm</legend>
        {locked && <input type="hidden" name="format" value={values.format} />}
        <div className="grid gap-2 sm:grid-cols-3">
          {(Object.keys(FORMATS) as Format[]).map((key) => (
            <label key={key} className={`cursor-pointer border-2 p-4 has-focus-visible:outline-3 has-focus-visible:outline-goud ${format === key ? "border-vlam bg-sintel" : "border-rand bg-kool"} ${locked ? "opacity-60" : "hover:border-goud"}`}>
              <input type="radio" name="format" value={key} checked={format === key} onChange={() => setFormat(key)} className="sr-only" />
              <span className="flex items-center gap-2 text-xl font-extrabold italic"><Icon name={FORMAT_ICON[key]} className="size-6 text-vlam" />{FORMATS[key].name}</span>
              <span className="text-sm text-as">{FORMATS[key].short}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        {format !== "highscore" && (
          <label className="font-bold">Spelers per potje
            <select name="group_size" className="veld mt-1" defaultValue={values.group_size} disabled={locked}>
              <option value={4}>Groepjes van 4 (of 3)</option>
              <option value={2}>Eén tegen één</option>
            </select>
            {locked && <input type="hidden" name="group_size" value={values.group_size} />}
          </label>
        )}
        {format === "matchplay" && (
          <label className="font-bold">Aantal rondes
            <input name="rounds_planned" type="number" min={1} max={30} className="veld mt-1" defaultValue={values.rounds_planned} required />
          </label>
        )}
        {format === "strikes" && (
          <label className="font-bold">Bij hoeveel strikes lig je eruit?
            <input name="strikes" type="number" min={1} max={12} className="veld mt-1" defaultValue={values.strikes} readOnly={locked} required />
          </label>
        )}
      </div>

      {machines.length > 0 && (
        <fieldset>
          <legend className="mb-2 font-bold">Kasten <span className="font-normal text-as">(niets gekozen = allemaal)</span></legend>
          <div className="flex flex-wrap gap-2">
            {machines.map((m) => (
              <label key={m.id} className={`cursor-pointer border-2 px-3 py-2 font-bold has-focus-visible:outline-3 has-focus-visible:outline-goud ${picked.has(m.id) ? "border-vlam bg-sintel" : "border-rand text-as"}`}>
                <input type="checkbox" name="machine_ids" value={m.id} checked={picked.has(m.id)} className="sr-only"
                  onChange={() => setPicked((old) => { const n = new Set(old); if (!n.delete(m.id)) n.add(m.id); return n; })} />
                {m.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <label className="font-bold">Extra info
        <textarea name="description" rows={4} maxLength={1500} className="veld mt-1" defaultValue={values.description} placeholder="Inschrijfgeld, prijzen, tijden..." />
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <button className="knop knop-vuur" disabled={busy}><Icon name="ok" />{busy ? "Opslaan..." : values.id ? "Opslaan" : "Zet online"}</button>
        <Note res={res} />
      </div>
    </form>
  );
}
