"use client";
import { useState } from "react";
import { createTournament, updateTournament } from "@/app/actions/admin";
import { type Format, isSolo, type Options, POINTS, SCORING, STRIKES } from "@/lib/engine";
import { FORMATS } from "@/lib/format";
import type { Pick } from "@/lib/pick";
import { Backglass } from "../Backglass";
import { Icon } from "../Icon";
import { FORMAT_ICON } from "@/lib/formaticon";
import { useTaal } from "../Taal";
import { Note, useSubmit } from "../ui";
import { MachinePicker } from "./MachinePicker";

export type FormValues = {
  id?: string; club?: string; name: string; description: string; starts: string; format: Format; group_size: number;
  rounds_planned: number; strikes: number; max_players: number | null; machine_ids: string[]; fee: string; options: Options;
};

export function TournamentForm({ values, machines, locked = false }: { values: FormValues; machines: Pick[]; locked?: boolean }) {
  const { t, duration } = useTaal();
  const { res, busy, onSubmit } = useSubmit(values.id ? updateTournament : createTournament);
  const [format, setFormat] = useState<Format>(values.format);
  const [group, setGroup] = useState(values.group_size);
  const [finals, setFinals] = useState<number>(values.options.finalists);
  const [own, setOwn] = useState(machines);
  const [picked, setPicked] = useState(new Set(values.machine_ids));
  const toggle = (id: string, on?: boolean) => setPicked((old) => {
    const next = new Set(old);
    if (on ?? !next.has(id)) next.add(id); else next.delete(id);
    return next;
  });
  const o = values.options;
  const canFinale = format !== "afval" && format !== "strikes";
  const named = (set: Record<string, { name: string }>) => Object.entries(set).map(([k, v]) => <option key={k} value={k}>{t(v.name)}</option>);
  const holes = format === "pingolf" ? own.filter((m) => !picked.size || picked.has(m.id)) : [];

  return (
    <form onSubmit={onSubmit} className="grid max-w-3xl gap-8">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      {locked && <input type="hidden" name="format" value={values.format} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="font-bold sm:col-span-2">{t("Naam")}
          <input name="name" className="veld mt-1 text-lg" defaultValue={values.name} required minLength={3} maxLength={80} placeholder={t("Vrijdagavondtoernooi")} />
        </label>
        <label className="font-bold">{t("Wanneer")}
          <input name="starts" type="datetime-local" className="veld mt-1" defaultValue={values.starts} required />
        </label>
        <div className="grid grid-cols-2 gap-5">
          <label className="font-bold">{t("Max. spelers")}
            <input name="max_players" type="number" min={2} max={200} className="veld mt-1" defaultValue={values.max_players ?? ""} placeholder={t("Geen")} />
          </label>
          <label className="font-bold">{t("Inschrijfgeld")}
            <input name="fee" className="veld mt-1" maxLength={40} defaultValue={values.fee} placeholder="€ 10" />
          </label>
        </div>
      </div>

      <fieldset>
        <legend className="mb-2 font-bold">{t("Kasten")}</legend>
        <MachinePicker own={own} club={values.club} picked={picked} onPick={(m, isNew) => {
          if (isNew) setOwn((old) => (old.some((x) => x.id === m.id) ? old : [m, ...old]));
          toggle(m.id, true);
        }} />
        {own.length > 0 && (
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {own.map((m) => {
              const on = picked.has(m.id);
              return (
                <li key={m.id}>
                  <label className={`flex h-full min-h-14 cursor-pointer items-center gap-2.5 rounded-xl border p-1.5 leading-tight has-focus-visible:outline-3 has-focus-visible:outline-goud ${on ? "border-vlam bg-sintel" : "border-rand hover:border-goud"} ${picked.size && !on ? "text-as" : ""}`}>
                    <input type="checkbox" name="machine_ids" value={m.id} checked={on} className="sr-only" onChange={() => toggle(m.id)} />
                    <Backglass image={m.image} className="h-11 w-12 rounded-lg" />
                    <span className="min-w-0 flex-1 text-sm font-bold [overflow-wrap:anywhere]">{m.name}</span>
                    {on && <Icon name="ok" className="size-5 text-goud" />}
                  </label>
                </li>
              );
            })}
          </ul>
        )}
        <p className="mt-2 text-sm text-as" aria-live="polite">{picked.size ? t("{n} gekozen", { n: picked.size }) : own.length ? t("Niets gekozen: alle kasten doen mee") : ""}</p>
      </fieldset>

      <fieldset disabled={locked}>
        <legend className="mb-2 font-bold">{t("Spelvorm")}</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {(Object.keys(FORMATS) as Format[]).map((key) => (
            <label key={key} className={`cursor-pointer rounded-xl border p-4 has-focus-visible:outline-3 has-focus-visible:outline-goud ${format === key ? "border-vlam bg-sintel" : "border-rand bg-kool"} ${locked ? "opacity-60" : "hover:border-goud"}`}>
              <input type="radio" name="format" value={key} checked={format === key} onChange={() => setFormat(key)} className="sr-only" />
              <span className="flex items-center gap-2 text-lg font-bold"><Icon name={FORMAT_ICON[key]} className="size-6 text-vlam" />{t(FORMATS[key].name)}</span>
              <span className="text-sm text-as">{t(FORMATS[key].short)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {holes.length > 0 && (
        <fieldset disabled={locked}>
          <legend className="mb-2 font-bold">{t("Doelscore per kast")}</legend>
          <ul className="grid gap-2 sm:grid-cols-2">
            {holes.map((m) => <Target key={m.id} machine={m} value={o.targets[m.id]} />)}
          </ul>
        </fieldset>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        {(format === "matchplay" || format === "strikes") && (
          <label className="font-bold">{t("Spelers per potje")}
            <select name="group_size" className="veld mt-1" value={group} onChange={(e) => setGroup(Number(e.target.value))} disabled={locked}>
              <option value={4}>{t("Groepjes van 4 (of 3)")}</option>
              <option value={2}>{t("Eén tegen één")}</option>
            </select>
          </label>
        )}
        {format === "matchplay" && (
          <label className="font-bold">{t("Aantal rondes")}
            <input name="rounds_planned" type="number" min={1} max={30} className="veld mt-1" defaultValue={values.rounds_planned} required />
          </label>
        )}
        {format === "frenzy" && (
          <label className="font-bold">{t("Speeltijd")}
            <select name="minutes" className="veld mt-1" defaultValue={o.minutes} disabled={locked}>
              {[30, 60, 90, 120, 150, 180, 240, 300].map((n) => <option key={n} value={n}>{duration(n)}</option>)}
            </select>
          </label>
        )}
        {format === "strikes" && (
          <label className="font-bold">{t("Eruit bij hoeveel strikes?")}
            <input name="strikes" type="number" min={1} max={12} className="veld mt-1" defaultValue={values.strikes} disabled={locked} required />
          </label>
        )}
        {canFinale && (
          <label className="font-bold">{t("Finale")}
            <select name="finalists" className="veld mt-1" value={finals} onChange={(e) => setFinals(Number(e.target.value))} disabled={locked}>
              <option value={0}>{t("Geen finale")}</option>
              {[4, 8, 16].map((n) => <option key={n} value={n}>{t("Beste {n}", { n })}</option>)}
            </select>
          </label>
        )}
        {canFinale && finals > 0 && (
          <label className="font-bold">{t("Vorm van de finale")}
            <select name="finalForm" className="veld mt-1" defaultValue={o.finalForm} disabled={locked}>
              <option value="duel">{t("Eén tegen één")}</option><option value="groep">{t("Groepjes van 4, beste 2 door")}</option>
            </select>
          </label>
        )}
      </div>

      {format !== "afval" && format !== "pingolf" && format !== "frenzy" && (
        <details>
          <summary className="knop knop-klein"><Icon name="regel" />{t("Puntentelling")}</summary>
          <fieldset disabled={locked} className="mt-4 grid gap-5 sm:grid-cols-2">
            {format === "matchplay" && group === 4 && <label className="font-bold">{t("Punten voor plek 1, 2, 3, 4")}<select name="points" className="veld mt-1" defaultValue={o.points}>{named(POINTS)}</select></label>}
            {format === "strikes" && group === 4 && <label className="font-bold">{t("Wie krijgt een strike?")}<select name="strikeRule" className="veld mt-1" defaultValue={o.strikeRule}>{named(STRIKES)}</select></label>}
            {!isSolo(format) && (
              <label className="font-bold">{t("Loting")}
                <select name="pairing" className="veld mt-1" defaultValue={o.pairing}><option value="niveau">{t("Gelijk niveau bij elkaar")}</option><option value="willekeurig">{t("Willekeurig")}</option></select>
              </label>
            )}
            {format === "highscore" && (
              <>
                <label className="font-bold">{t("Punten per kast")}<select name="scoring" className="veld mt-1" defaultValue={o.scoring}>{named(SCORING)}</select></label>
                <label className="font-bold">{t("Beste kasten die tellen")}<input name="best" type="number" min={1} max={50} className="veld mt-1" defaultValue={o.best ?? ""} placeholder={t("Allemaal")} /></label>
              </>
            )}
          </fieldset>
        </details>
      )}

      <label className="font-bold">{t("Extra info")}
        <textarea name="description" rows={3} maxLength={1500} className="veld mt-1" defaultValue={values.description} placeholder={t("Prijzen, tijden, eten")} />
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <button className={values.id ? "knop" : "knop knop-vuur"} disabled={busy}><Icon name="ok" />{t(busy ? "Opslaan..." : values.id ? "Opslaan" : "Zet online")}</button>
        <Note res={res} />
      </div>
    </form>
  );
}

function Target({ machine, value }: { machine: Pick; value?: number }) {
  const { t, number } = useTaal();
  const [text, setText] = useState(value ? number(value) : "");
  return (
    <li>
      <label className="flex items-center gap-3">
        <span className="min-w-0 flex-1 truncate font-bold">{machine.name}</span>
        <input name={`doel:${machine.id}`} inputMode="numeric" className="veld cijfers w-44 text-right" value={text} placeholder={t("Doel")}
          onChange={(e) => { const n = e.target.value.replace(/\D/g, "").slice(0, 12); setText(n && number(Number(n))); }} />
      </label>
    </li>
  );
}
