"use client";
import Link from "next/link";
import { useState } from "react";
import { forgetPlayer, mergePlayers, renamePlayer, setPlayerNumbers } from "@/app/actions/admin";
import { Fact, Icon } from "@/components/Icon";
import { ActionButton, Note, useAct } from "../ui";

type Row = { id: string; name: string; slug: string | null; ifpa: number | null; mp: number | null; events: number };

export function PlayerAdmin({ rows, all }: { rows: Row[]; all: { id: string; name: string }[] }) {
  return <ul className="max-w-3xl">{rows.map((p) => <Player key={p.id} p={p} all={all} />)}</ul>;
}

function Player({ p, all }: { p: Row; all: { id: string; name: string }[] }) {
  const [name, setName] = useState(p.name);
  const [other, setOther] = useState("");
  const [ifpa, setIfpa] = useState(String(p.ifpa ?? "")), [mp, setMp] = useState(String(p.mp ?? ""));
  const { busy, res, act } = useAct();
  return (
    <li className="border-b-2 border-rand">
      <details className="group">
        <summary className="flex min-h-12 items-center gap-4 py-1.5 marker:content-none">
          <strong className="min-w-0 flex-1">{p.name}</strong>
          {(p.ifpa || p.mp) && <span className="text-goud"><Icon name="wereld" /><span className="sr-only">Gekoppeld</span></span>}
          <span className="text-as"><Fact icon="beker" label="Toernooien">{p.events}</Fact></span>
          <span aria-hidden className="text-as transition-transform group-open:rotate-90">›</span>
        </summary>
        <div className="grid gap-4 pb-5 pt-2">
          <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); act(() => renamePlayer(p.id, name)); }}>
            <input className="veld min-w-0 flex-1 basis-48" value={name} onChange={(e) => setName(e.target.value)} aria-label="Naam" required minLength={2} maxLength={40} />
            <button className="knop" disabled={busy}><Icon name="ok" />Wijzig naam</button>
          </form>
          <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); act(() => setPlayerNumbers(p.id, ifpa, mp)); }}>
            <label className="min-w-0 flex-1 basis-32 text-sm font-bold">IFPA-nummer<input className="veld mt-1" inputMode="numeric" value={ifpa} onChange={(e) => setIfpa(e.target.value)} /></label>
            <label className="min-w-0 flex-1 basis-32 text-sm font-bold">Match Play-nummer<input className="veld mt-1" inputMode="numeric" value={mp} onChange={(e) => setMp(e.target.value)} /></label>
            <button className="knop" disabled={busy}><Icon name="wereld" />Bewaar</button>
          </form>
          <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); act(() => mergePlayers(p.id, other)); }}>
            <select className="veld min-w-0 flex-1 basis-48" value={other} onChange={(e) => setOther(e.target.value)} aria-label="Is dezelfde speler als" required>
              <option value="">Is dezelfde speler als...</option>
              {all.filter((x) => x.id !== p.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
            <button className="knop" disabled={busy || !other}><Icon name="samen" />Voeg samen</button>
          </form>
          <div className="flex flex-wrap items-center gap-5">
            {p.slug && <Link className="link" href={`/spelers/${p.slug}`}>Bekijk profiel</Link>}
            <ActionButton className="link" action={forgetPlayer.bind(null, p.id)} confirm="Ja, haal de naam overal weg">Naam overal weghalen</ActionButton>
          </div>
          <Note res={res} />
        </div>
      </details>
    </li>
  );
}
