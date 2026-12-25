"use client";
import { reach } from "@/components/reach";
import { useOptimistic, useRef, useState, useTransition } from "react";
import { addEntry, changeEntry, createPlayer, judgeClaim, setPlayerIfpa, tickEntry } from "@/app/actions/admin";
import { Fact, Icon, type IconName } from "@/components/Icon";
import { useTaal } from "@/components/Taal";
import { type Known, plat } from "@/lib/pick";
import { ActionButton, Note, useAct } from "../ui";
import { Koppel, PickRow, Places, useWorld } from "./Koppel";

export type PlayerRow = { id: string; name: string; status: string; ifpaId: number | null; played: boolean; here: boolean; paid: boolean; claim: string | null; known: Known | null };

/** Speler erbij: tik iemand uit de club aan, zoek op de wereldranglijst, of typ een nieuwe naam. Zonder toernooi komt hij alleen in de spelerslijst. */
export function AddPlayer({ tournament, known }: { tournament?: string; known: Known[] }) {
  const { t } = useTaal();
  const [q, setQ] = useState(""), input = useRef<HTMLInputElement>(null);
  const { rows: found } = useWorld(q);
  const { busy, res, act } = useAct();
  const typed = q.trim(), look = plat(typed);
  const own = (look ? known.filter((p) => plat(p.name).includes(look)) : tournament ? known : []).slice(0, look ? 6 : 8);
  const world = found.filter((w) => !known.some((p) => (w.mp && p.mp === w.mp) || (w.ifpa && p.ifpa === w.ifpa))).slice(0, 6);
  const add = (who: { name: string; ifpa: number | null; mp: number | null; player?: string }, focus: boolean) =>
    act(() => (tournament ? addEntry(tournament, who) : createPlayer(who)), () => { setQ(""); if (focus) input.current?.focus(); });
  return (
    <div className="max-w-xl">
      <form onSubmit={(e) => { e.preventDefault(); add({ name: typed, ifpa: null, mp: null }, true); }}>
        <label className="block font-bold" htmlFor="speler-erbij">{t("Naam van de speler")}</label>
        <div className="mt-1 flex gap-2">
          <input ref={input} id="speler-erbij" className="veld min-w-0 flex-1" value={q} onChange={(e) => setQ(e.target.value)} required minLength={2} maxLength={40} autoComplete="off" />
          <button className="knop shrink-0" disabled={busy}><Icon name="plus" />{t(busy ? "Bezig..." : "Voeg toe")}</button>
        </div>
      </form>
      <div className="mt-2 empty:hidden"><Note res={res} /></div>
      {own.length > 0 && (
        <>
          <h3 className="mb-1 mt-4 text-sm text-as">{t("Al bekend")}</h3>
          <ul>{own.map((p) => <PickRow key={p.id} icon="speler" name={p.name} sign={tournament ? "plus" : "ok"} label={t("Zet {naam} erbij", { naam: p.name })} busy={busy || !tournament} onPick={() => add({ name: p.name, ifpa: null, mp: null, player: p.id }, Boolean(look))}><Places club={p.club} world={p.world?.rank ?? null} /></PickRow>)}</ul>
        </>
      )}
      {world.length > 0 && (
        <>
          <h3 className="mb-1 mt-4 text-sm text-as">{t("Wereldranglijst")}</h3>
          <ul>{world.map((w) => <PickRow key={`${w.mp}-${w.ifpa}`} icon="wereld" name={w.name} label={t("Zet {naam} erbij", { naam: w.name })} busy={busy} onPick={() => add({ name: w.name.slice(0, 40), ifpa: w.ifpa, mp: w.mp }, true)}><Places club={null} world={w.rank} /></PickRow>)}</ul>
        </>
      )}
    </div>
  );
}

/** Vinkje bij de deur. Springt meteen om en gaat terug als het opslaan mislukt. */
function Tick({ player, what, icon, label }: { player: PlayerRow; what: "here" | "paid"; icon: IconName; label: string }) {
  const [on, setOn] = useOptimistic(player[what]);
  const [, start] = useTransition();
  return (
    <button type="button" aria-pressed={on} aria-label={`${player.name}: ${label}`} title={label} onClick={() => start(async () => { setOn(!on); await reach(() => tickEntry(player.id, what, !on)); })}
      className={`grid size-11 shrink-0 place-items-center rounded-full border ${on ? "border-goud bg-goud text-roet" : "border-dashed border-rand text-as hover:border-goud"}`}><Icon name={icon} className="size-6" /></button>
  );
}

export function PlayerList({ rows, status, fee }: { rows: PlayerRow[]; status: string; fee: boolean }) {
  const { t } = useTaal();
  if (!rows.length) return <p className="text-as">{t("Nog geen spelers.")}</p>;
  const here = rows.filter((p) => p.here).length, paid = rows.filter((p) => p.paid).length;
  return (
    <>
    {status !== "afgelopen" && (
      <p className="mb-3 flex flex-wrap gap-2">
        {status === "gepland" && <Fact icon="ok">{t("{n} van {totaal} aanwezig", { n: here, totaal: rows.length })}</Fact>}
        {fee && <Fact icon="munt">{t("{n} van {totaal} betaald", { n: paid, totaal: rows.length })}</Fact>}
      </p>
    )}
    <ul>
      {rows.map((p) => (
        <li key={p.id} className="flex items-start gap-2 border-b border-rand py-1">
          {status === "gepland" && <Tick player={p} what="here" icon="ok" label={t("Aanwezig")} />}
          {fee && <Tick player={p} what="paid" icon="munt" label={t("Betaald")} />}
          <details className="group min-w-0 flex-1">
            <summary className="flex min-h-11 items-center gap-3 pl-1 marker:content-none">
              <span className={`min-w-0 flex-1 font-bold [overflow-wrap:anywhere] ${p.status === "gestopt" ? "text-as line-through" : ""}`}>{p.name}</span>
              {p.status === "wachtlijst" && <Fact icon="klok" className="pil-goud">{t("Wachtlijst")}</Fact>}
              {p.claim && <span className="text-goud"><Icon name="wereld" /><span className="sr-only">{t("Vraag over de wereldlijst")}</span></span>}
              <span className="flex shrink-0 gap-1.5"><Places club={p.known?.club ?? null} world={p.known?.world?.rank ?? null} /></span>
              <span aria-hidden className="px-2 text-as transition-transform group-open:rotate-90">›</span>
            </summary>
            {p.claim && (
              <div className="flex flex-wrap items-center gap-2 pb-3 pt-1">
                <p className="basis-full"><Fact icon="wereld">{t("Zegt: {wie}", { wie: p.claim })}</Fact></p>
                <ActionButton className="knop knop-klein" action={judgeClaim.bind(null, p.id, "zelfde")}><Icon name="ok" />{t("Klopt")}</ActionButton>
                <ActionButton className="knop knop-klein" action={judgeClaim.bind(null, p.id, "nieuw")}><Icon name="spelers" />{t("Is een naamgenoot")}</ActionButton>
                <ActionButton className="knop knop-klein" action={judgeClaim.bind(null, p.id, "nee")}><Icon name="kruis" />{t("Klopt niet")}</ActionButton>
              </div>
            )}
            <div className="flex flex-wrap items-start gap-2 pb-4 pt-1">
              {p.known && <Koppel p={p.known}><IfpaField player={p} /></Koppel>}
              {status !== "afgelopen" && (
                p.status === "wachtlijst" || p.status === "gestopt"
                  ? <ActionButton className="knop knop-klein" action={changeEntry.bind(null, p.id, "doet-mee")}><Icon name="ok" />{t("Doet mee")}</ActionButton>
                  : status === "bezig" && <ActionButton className="knop knop-klein" action={changeEntry.bind(null, p.id, "stop")} confirm={t("Zeker weten?")}><Icon name="uit" />{t("Stopt ermee")}</ActionButton>
              )}
              {status !== "afgelopen" && !p.played && <ActionButton className="knop knop-klein" action={changeEntry.bind(null, p.id, "verwijder")} confirm={t("Zeker weten?")}><Icon name="weg" />{t("Verwijder")}</ActionButton>}
            </div>
          </details>
        </li>
      ))}
    </ul>
    </>
  );
}

function IfpaField({ player }: { player: PlayerRow }) {
  const { t } = useTaal();
  const [value, setValue] = useState(String(player.ifpaId ?? ""));
  const { busy, res, act } = useAct();
  return (
    <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); act(() => setPlayerIfpa(player.id, value)); }}>
      <input className="veld h-10 min-h-0 w-36 py-1" inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} aria-label={t("IFPA-nummer van {naam}", { naam: player.name })} placeholder={t("IFPA-nummer")} />
      <button className="knop knop-klein" disabled={busy}><Icon name="ok" />{t("Bewaar")}</button>
      <Note res={res} />
    </form>
  );
}
