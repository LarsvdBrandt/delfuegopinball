"use client";
import { useEffect, useState } from "react";
import { linkPlayer } from "@/app/actions/admin";
import { Fact, Icon, type IconName } from "@/components/Icon";
import { useTaal } from "@/components/Taal";
import type { Known, World } from "@/lib/pick";
import { ActionButton, Note, useAct } from "../ui";

/** Zoekt mee in de wereldranglijst terwijl je typt. */
export function useWorld(q: string): { rows: World[]; busy: boolean } {
  const [found, setFound] = useState<{ q: string; rows: World[] }>({ q: "", rows: [] });
  const ask = q.trim();
  useEffect(() => {
    if (ask.length < 3) return;
    const stop = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/spelers?wereld=1&q=${encodeURIComponent(ask)}`, { signal: stop.signal }).then((r) => (r.ok ? r.json() : [])).then((rows) => setFound({ q: ask, rows })).catch(() => {});
    }, 250);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [ask]);
  return { rows: ask.length < 3 ? [] : found.rows, busy: ask.length >= 3 && found.q !== ask };
}

/** Zijn plek in de club en op de wereldranglijst. */
export function Places({ club, world }: { club: number | null; world: number | null }) {
  const { t, number } = useTaal();
  return (
    <>
      {club && <Fact icon="beker" label={t("Plek op de clubranglijst")}>#{number(club)}</Fact>}
      {world && <Fact icon="wereld" className="pil-goud" label={t("Plek op de wereldranglijst")}>#{number(world)}</Fact>}
    </>
  );
}

/** Een speler in een lijst: een tik en hij is gekozen. */
export function PickRow({ icon, name, label, sign = "plus", busy, onPick, children }: { icon: IconName; name: string; label: string; sign?: IconName; busy: boolean; onPick: () => void; children?: React.ReactNode }) {
  return (
    <li>
      <button type="button" aria-label={label} disabled={busy} onClick={onPick} className="group flex min-h-12 w-full items-center gap-2.5 rounded-2xl px-2 py-1 text-left hover:bg-white/8 disabled:opacity-60">
        <span className="vakje"><Icon name={icon} className="size-[1.125rem]" /></span>
        <strong className="min-w-0 flex-1 truncate">{name}</strong>
        {children}
        <Icon name={sign} className="mx-1 size-5 shrink-0 text-as group-hover:text-chroom" />
      </button>
    </li>
  );
}

/** Koppelt een speler aan zijn plek op de wereldranglijst, of haalt die koppeling weg. `children`: de nummers zelf invullen, voor wie niet in de lijst staat. */
export function Koppel({ p, children }: { p: Pick<Known, "id" | "name" | "mp" | "ifpa" | "world">; children?: React.ReactNode }) {
  const { t, number } = useTaal();
  const [open, setOpen] = useState(false), [q, setQ] = useState(p.name);
  const { rows, busy: looking } = useWorld(open ? q : "");
  const { busy, res, act } = useAct();
  const w = p.world;
  if (w || p.mp || p.ifpa) return (
    <div className="flex flex-wrap items-center gap-2">
      <Fact icon="wereld" className="pil-goud pil-groot">{w ? t("Nummer {n} van de wereld", { n: number(w.rank) }) : p.ifpa ? `IFPA ${p.ifpa}` : `Match Play ${p.mp}`}</Fact>
      {w && w.name.toLowerCase() !== p.name.toLowerCase() && <Fact icon="speler" className="pil-groot">{w.name}</Fact>}
      {p.mp && <a className="knop knop-klein" href={`https://app.matchplay.events/users/${p.mp}`} target="_blank" rel="noreferrer"><Icon name="link" />Match Play</a>}
      <ActionButton className="knop knop-klein" action={linkPlayer.bind(null, p.id, null)} confirm={t("Zeker weten?")}><Icon name="kruis" />{t("Ontkoppel")}</ActionButton>
    </div>
  );
  if (!open) return <button type="button" className="knop knop-klein" onClick={() => setOpen(true)}><Icon name="wereld" />{t("Koppel aan de wereldranglijst")}</button>;
  return (
    <div className="w-full max-w-xl rounded-2xl bg-white/5 p-3">
      <div className="flex gap-2">
        <input type="search" autoFocus className="veld" value={q} onChange={(e) => setQ(e.target.value)} maxLength={40} aria-label={t("Zoek op de wereldranglijst")} placeholder={t("Zoek op de wereldranglijst")} />
        <button type="button" className="grid size-11 shrink-0 place-items-center rounded-full text-as hover:bg-white/10 hover:text-chroom" aria-label={t("Sluit")} onClick={() => setOpen(false)}><Icon name="kruis" className="size-5" /></button>
      </div>
      {rows.length > 0 && (
        <ul className="mt-2" aria-label={t("Wereldranglijst")} aria-busy={looking}>
          {rows.map((r) => (
            <PickRow key={`${r.mp}-${r.ifpa}`} icon="wereld" name={r.name} label={t("Koppel aan {naam}, nummer {n}", { naam: r.name, n: number(r.rank) })} sign="link" busy={busy} onPick={() => act(() => linkPlayer(p.id, r), () => setOpen(false))}>
              <Places club={null} world={r.rank} />
            </PickRow>
          ))}
        </ul>
      )}
      {!rows.length && !looking && q.trim().length > 2 && <p className="px-2 pt-2 text-as">{t("Niemand gevonden.")}</p>}
      <Note res={res} />
      {children && <details className="mt-2 px-2"><summary className="cursor-pointer py-2 text-sm text-as hover:text-chroom">{t("Nummer zelf invullen")}</summary><div className="pb-1 pt-2">{children}</div></details>}
    </div>
  );
}
