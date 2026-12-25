"use client";
import { Link, useTaal } from "@/components/Taal";
import { useState } from "react";
import { forgetPlayer, mergePlayers, renamePlayer, setPlayerNumbers } from "@/app/actions/admin";
import { Fact, Icon } from "@/components/Icon";
import type { Known } from "@/lib/pick";
import { ActionButton, Note, useAct } from "../ui";
import { Koppel, Places } from "./Koppel";

export function PlayerAdmin({ rows, all }: { rows: Known[]; all: { id: string; name: string }[] }) {
  return <ul className="max-w-3xl">{rows.map((p) => <Player key={p.id} p={p} all={all} />)}</ul>;
}

function Player({ p, all }: { p: Known; all: { id: string; name: string }[] }) {
  const { t } = useTaal();
  const [name, setName] = useState(p.name);
  const [other, setOther] = useState("");
  const [ifpa, setIfpa] = useState(String(p.ifpa ?? "")), [mp, setMp] = useState(String(p.mp ?? ""));
  const { busy, res, act } = useAct();
  return (
    <li className="border-b border-rand">
      <details className="group">
        <summary className="flex min-h-12 items-center gap-4 py-1.5 marker:content-none">
          <strong className="min-w-0 flex-1 [overflow-wrap:anywhere]">{p.name}</strong>
          <span className="flex shrink-0 gap-1.5">
            <Places club={p.club} world={p.world?.rank ?? null} />
            {!p.world && (p.ifpa || p.mp) && <Fact icon="wereld" className="pil-goud">{t("Gekoppeld")}</Fact>}
          </span>
          <span aria-hidden className="text-as transition-transform group-open:rotate-90">›</span>
        </summary>
        <div className="grid gap-4 pb-5 pt-2">
          <Koppel p={p}>
            <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); act(() => setPlayerNumbers(p.id, ifpa, mp)); }}>
              <label className="min-w-0 flex-1 basis-32 text-sm font-bold">{t("IFPA-nummer")}<input className="veld mt-1" inputMode="numeric" value={ifpa} onChange={(e) => setIfpa(e.target.value)} /></label>
              <label className="min-w-0 flex-1 basis-32 text-sm font-bold">{t("Match Play-nummer")}<input className="veld mt-1" inputMode="numeric" value={mp} onChange={(e) => setMp(e.target.value)} /></label>
              <button className="knop" disabled={busy}><Icon name="wereld" />{t("Bewaar")}</button>
            </form>
          </Koppel>
          <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); act(() => renamePlayer(p.id, name)); }}>
            <input className="veld min-w-0 flex-1 basis-48" value={name} onChange={(e) => setName(e.target.value)} aria-label={t("Naam")} required minLength={2} maxLength={40} />
            <button className="knop" disabled={busy}><Icon name="ok" />{t("Wijzig naam")}</button>
          </form>
          <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); act(() => mergePlayers(p.id, other)); }}>
            <select className="veld min-w-0 flex-1 basis-48" value={other} onChange={(e) => setOther(e.target.value)} aria-label={t("Is dezelfde speler als")} required>
              <option value="">{t("Is dezelfde speler als")}...</option>
              {all.filter((x) => x.id !== p.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
            <button className="knop" disabled={busy || !other}><Icon name="samen" />{t("Voeg samen")}</button>
          </form>
          <div className="flex flex-wrap items-center gap-2">
            {p.slug && <Link className="knop knop-klein" href={`/spelers/${p.slug}`}><Icon name="speler" />{t("Bekijk profiel")}</Link>}
            <ActionButton className="knop knop-klein" action={forgetPlayer.bind(null, p.id)} confirm={t("Ja, haal de naam overal weg")}><Icon name="weg" />{t("Naam overal weghalen")}</ActionButton>
          </div>
          <Note res={res} />
        </div>
      </details>
    </li>
  );
}
