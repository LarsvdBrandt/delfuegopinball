// Keurt een echte kast: hele potjes met de automatische speler, en elk voorbeeld uit de uitleg. Gebruikt door de test en door vpx/web/proef.mjs.
import { textWidth } from "@/lib/dots";
import { Voorbeeld } from "../demo";
import { Machine } from "../engine";
import type { Hulp } from "../load";
import { DT, rngFrom, simulate } from "../simulate";
import type { Table } from "../engine";
import type { EchtInfo } from "./lijst";

type Klaar = { table: Table; info: EchtInfo<string> } & Hulp;
const midden = (l: number[]) => [...l].sort((a, b) => a - b)[l.length >> 1];

/** `reeksen`: vanaf welk nummer, hoeveel potjes, en hoe goed de speler is. `alles`: elk onderdeel moet geraakt zijn. */
export function keur({ table, info }: Klaar, reeksen: readonly (readonly [number, number, number])[], alles = true) {
  const fouten = new Set<string>(), hits: Record<string, number> = {}, shows: Record<string, number> = {}, cijfers: string[] = [], l = table.layout;
  for (const [van, n, kunde] of reeksen) {
    const lijst = Array.from({ length: n }, (_, i) => simulate(table, van + i, kunde));
    lijst.forEach((r, i) => {
      const wie = `potje ${van + i}`;
      if (r.escaped) fouten.add(`${wie}: bal ontsnapt bij ${r.escaped}`);
      for (const s of r.stuck) fouten.add(`${wie}: bal lag vast bij ${s}`);
      if (!r.over) fouten.add(`${wie}: eindigt niet`);
      if (!(r.score > 0)) fouten.add(`${wie}: geen punten`);
      if (r.peak >= info.max) fouten.add(`${wie}: ${Math.round(r.peak)} punten per seconde, grens is ${info.max}`);
      if (r.score / r.seconds >= info.max / 4) fouten.add(`${wie}: gemiddeld ${Math.round(r.score / r.seconds)} per seconde, grens is ${info.max / 4}`);
      for (const [k, v] of Object.entries(r.hits)) hits[k] = (hits[k] ?? 0) + v;
      for (const [k, v] of Object.entries(r.shows)) shows[k] = (shows[k] ?? 0) + v;
      if (textWidth(r.longest, 1) > 128) fouten.add(`te breed: ${r.longest}`);
    });
    cijfers.push(`speler ${kunde}: midden ${midden(lijst.map((r) => r.score)).toLocaleString("nl-NL")}, hoogste ${Math.max(...lijst.map((r) => r.score)).toLocaleString("nl-NL")}, ${Math.round(midden(lijst.map((r) => r.seconds)))} s per potje, piek ${Math.round(Math.max(...lijst.map((r) => r.peak))).toLocaleString("nl-NL")} per s`);
  }
  for (const t of Object.keys(shows).flatMap((k) => k.split(" / "))) if (textWidth(t, 1) > 128) fouten.add(`te breed: ${t}`);
  if (alles) {
    const onderdelen = [...(l.ramps ?? []).map((x) => `ramp:${x.id}`), ...l.holes.map((x) => `hole:${x.id}`), ...l.spinners.map((x) => `spin:${x.id}`), ...l.bumpers.map((x) => `bumper:${x.id}`), ...l.sensors.map((x) => `lane:${x.id}`), ...l.walls.flatMap((x) => (x.kind === "target" ? [`target:${x.id}`] : []))];
    for (const k of onderdelen) if (!hits[k]) fouten.add(`nooit geraakt: ${k}`);
  }
  if (l.lamps.length > 96) fouten.add(`${l.lamps.length} lampjes, er passen er 96`);
  const dubbel = l.lamps.map((x) => x.id).filter((id, i, a) => a.indexOf(id) !== i);
  if (dubbel.length) fouten.add(`dubbele lampjes: ${dubbel}`);
  cijfers.push(`geraakt: ${Object.entries(hits).filter(([k]) => !/^(wall|bumper|sling)/.test(k)).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k.replace(/^\w+:/, "")} ${v}`).join(", ")}`);
  cijfers.push(`getoond: ${Object.entries(shows).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(", ")}`);
  return { fouten: [...fouten], cijfers };
}

/** Speelt elk voorbeeld uit de uitleg af. Een schot moet raak zijn. */
export function speel({ table, demos }: Klaar): string[] {
  const fouten: string[] = [];
  for (const [id, stappen] of Object.entries(demos)) {
    const raak = new Set<number>(), g = new Machine(table, rngFrom(3));
    const v = new Voorbeeld(g, stappen.map((s, i) => (s.klaar ? { ...s, klaar: (m: Machine) => { const ja = s.klaar!(m); if (ja) raak.add(i); return ja; } } : s)), () => {});
    for (let t = 0; t < 90 && !v.klaar; t += DT) v.tik(DT);
    if (!v.klaar) fouten.push(`voorbeeld ${id} komt niet af`);
    stappen.forEach((s, i) => { if (s.klaar && !raak.has(i)) fouten.push(`voorbeeld ${id}, stap ${i + 1}: het schot mist`); });
  }
  return fouten;
}
