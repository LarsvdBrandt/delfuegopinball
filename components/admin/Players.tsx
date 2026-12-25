"use client";
import { reach } from "@/components/reach";
import { useOptimistic, useState, useTransition } from "react";
import { addEntry, changeEntry, judgeClaim, setPlayerIfpa, tickEntry } from "@/app/actions/admin";
import { Fact, Icon, type IconName } from "@/components/Icon";
import { NameField, NOBODY, type Who } from "@/components/NameField";
import { ActionButton, Note, useAct } from "../ui";

export type PlayerRow = { id: string; name: string; status: string; ifpaId: number | null; played: boolean; here: boolean; paid: boolean; claim: string | null };

export function AddPlayer({ tournament }: { tournament: string }) {
  const [who, setWho] = useState<Who>(NOBODY);
  const [round, setRound] = useState(0);
  const { busy, res, act } = useAct();
  return (
    <form className="grid max-w-xl gap-3" onSubmit={(e) => { e.preventDefault(); act(() => addEntry(tournament, who), () => { setWho(NOBODY); setRound((n) => n + 1); }); }}>
      <NameField label="Naam van de speler" who={who} onChange={setWho} min={2} focus={round} />
      <div className="flex flex-wrap items-center gap-4"><button className="knop" disabled={busy}><Icon name="plus" />{busy ? "Bezig..." : "Voeg toe"}</button><Note res={res} /></div>
    </form>
  );
}

/** Vinkje bij de deur. Springt meteen om en gaat terug als het opslaan mislukt. */
function Tick({ player, what, icon, label }: { player: PlayerRow; what: "here" | "paid"; icon: IconName; label: string }) {
  const [on, setOn] = useOptimistic(player[what]);
  const [, start] = useTransition();
  return (
    <button type="button" aria-pressed={on} aria-label={`${player.name}: ${label}`} title={label} onClick={() => start(async () => { setOn(!on); await reach(() => tickEntry(player.id, what, !on)); })}
      className={`grid size-11 shrink-0 place-items-center rounded-lg border-2 ${on ? "border-goud bg-goud text-roet" : "border-dashed border-rand text-as hover:border-goud"}`}><Icon name={icon} className="size-6" /></button>
  );
}

export function PlayerList({ rows, status, fee }: { rows: PlayerRow[]; status: string; fee: boolean }) {
  if (!rows.length) return <p className="text-as">Nog geen spelers.</p>;
  const here = rows.filter((p) => p.here).length, paid = rows.filter((p) => p.paid).length;
  return (
    <>
    {status !== "afgelopen" && (
      <p className="mb-2 flex flex-wrap gap-x-6 gap-y-1 font-bold text-as">
        {status === "gepland" && <Fact icon="ok">{here} van {rows.length} aanwezig</Fact>}
        {fee && <Fact icon="munt">{paid} van {rows.length} betaald</Fact>}
      </p>
    )}
    <ul>
      {rows.map((p) => (
        <li key={p.id} className="flex items-start gap-2 border-b-2 border-rand py-1">
          {status === "gepland" && <Tick player={p} what="here" icon="ok" label="Aanwezig" />}
          {fee && <Tick player={p} what="paid" icon="munt" label="Betaald" />}
          <details className="group min-w-0 flex-1">
            <summary className="flex min-h-11 items-center gap-3 pl-1 marker:content-none">
              <span className={`min-w-0 flex-1 font-bold [overflow-wrap:anywhere] ${p.status === "gestopt" ? "text-as line-through" : ""}`}>{p.name}</span>
              {p.status === "wachtlijst" && <span className="text-sm text-goud"><Icon name="klok" /> wachtlijst</span>}
              {p.claim && <span className="text-goud"><Icon name="wereld" /><span className="sr-only">Vraag over de wereldlijst</span></span>}
              {p.ifpaId && <span className="text-sm text-as max-xs:hidden">IFPA {p.ifpaId}</span>}
              <span aria-hidden className="px-2 text-as transition-transform group-open:rotate-90">›</span>
            </summary>
            {p.claim && (
              <div className="flex flex-wrap items-center gap-2 pb-3 pt-1">
                <p className="basis-full font-bold"><Fact icon="wereld">Zegt: {p.claim}</Fact></p>
                <ActionButton className="knop knop-klein knop-vuur" action={judgeClaim.bind(null, p.id, "zelfde")}><Icon name="ok" />Klopt</ActionButton>
                <ActionButton className="knop knop-klein" action={judgeClaim.bind(null, p.id, "nieuw")}><Icon name="spelers" />Is een naamgenoot</ActionButton>
                <ActionButton className="knop knop-klein" action={judgeClaim.bind(null, p.id, "nee")}><Icon name="kruis" />Klopt niet</ActionButton>
              </div>
            )}
            <div className="flex flex-wrap items-start gap-2 pb-4 pt-1">
              <IfpaField player={p} />
              {status !== "afgelopen" && (
                p.status === "wachtlijst" || p.status === "gestopt"
                  ? <ActionButton className="knop knop-klein" action={changeEntry.bind(null, p.id, "doet-mee")}><Icon name="ok" />Doet mee</ActionButton>
                  : status === "bezig" && <ActionButton className="knop knop-klein" action={changeEntry.bind(null, p.id, "stop")} confirm="Zeker weten?"><Icon name="uit" />Stopt ermee</ActionButton>
              )}
              {status !== "afgelopen" && !p.played && <ActionButton className="knop knop-klein" action={changeEntry.bind(null, p.id, "verwijder")} confirm="Zeker weten?"><Icon name="weg" />Verwijder</ActionButton>}
            </div>
          </details>
        </li>
      ))}
    </ul>
    </>
  );
}

function IfpaField({ player }: { player: PlayerRow }) {
  const [value, setValue] = useState(String(player.ifpaId ?? ""));
  const { busy, res, act } = useAct();
  return (
    <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); act(() => setPlayerIfpa(player.id, value)); }}>
      <input className="veld h-10 min-h-0 w-36 py-1" inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} aria-label={`IFPA-nummer van ${player.name}`} placeholder="IFPA-nummer" />
      <button className="knop knop-klein" disabled={busy}>Bewaar</button>
      <Note res={res} />
    </form>
  );
}
