"use client";
import { useEffect, useState } from "react";
import { reach } from "@/components/reach";
import { pickMachine } from "@/app/actions/admin";
import { Backglass } from "@/components/Backglass";
import { Icon } from "@/components/Icon";
import { useTaal } from "@/components/Taal";
import { type Pick, toPick } from "@/lib/pick";

type Found = { id: string; name: string; maker: string | null; year: number | null; image: string | null };
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Zoekt in de zaal en in het hele register. Een kast uit het register komt met een tik in de zaal te staan. */
export function MachinePicker({ own, onPick, club, picked }: { own: Pick[]; onPick: (m: Pick, isNew: boolean) => void; club?: string; picked?: Set<string> }) {
  const { t } = useTaal();
  const [text, setText] = useState("");
  const [found, setFound] = useState<{ q: string; rows: Found[] }>({ q: "", rows: [] });
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const q = text.trim();

  useEffect(() => {
    if (q.length < 2) return;
    const stop = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/kasten?q=${encodeURIComponent(q)}`, { signal: stop.signal }).then((r) => (r.ok ? r.json() : [])).then((rows) => setFound({ q, rows })).catch(() => {});
    }, 180);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [q]);

  const words = plain(q).split(/\s+/).filter(Boolean);
  const here = q.length > 1 ? own.filter((m) => words.every((w) => plain(`${m.name} ${m.maker} ${m.year}`).includes(w))) : [];
  const known = new Set(own.map((m) => m.opdbId));
  const rows = q.length > 1 ? found.rows.filter((r) => !known.has(r.id)) : [];

  const add = async (input: { opdbId: string } | { name: string }, key: string) => {
    setBusy(key);
    setError("");
    const res = await reach(() => pickMachine(input, club));
    setBusy("");
    if (!res.ok) return setError(t(res.error));
    onPick(toPick(res.machine), true);
    setText("");
  };

  return (
    <div className="relative">
      <label className="relative block">
        <span className="sr-only">{t("Zoek een kast")}</span>
        <Icon name="zoek" className="pointer-events-none absolute left-3.5 top-3 size-6 text-as" />
        <input type="search" className="veld pl-12" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("Zoek een kast")} autoComplete="off" spellCheck={false} maxLength={60}
          onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} />
      </label>
      {q.length > 1 && (
        <ul className="plaat mt-2 max-h-96 overflow-y-auto overscroll-contain" aria-label={t("Gevonden kasten")}>
          {here.map((m) => (
            <Row key={m.id} m={m} icon={picked?.has(m.id) ? "ok" : "huis"} label={t("In de zaal")} onClick={() => { onPick(m, false); setText(""); }} />
          ))}
          {rows.map((m) => <Row key={m.id} m={m} icon="plus" label={t("Toevoegen")} busy={busy === m.id} disabled={busy !== ""} onClick={() => add({ opdbId: m.id }, m.id)} />)}
          <li>
            <button type="button" disabled={busy !== ""} onClick={() => add({ name: q }, "eigen")} className="flex min-h-14 w-full items-center gap-3 px-3 py-2 text-left text-as hover:bg-sintel hover:text-chroom">
              <Icon name="potlood" className="mx-3 size-6" /><span className="flex-1">{t("Eigen kast")}: <strong>{q}</strong></span><Icon name="plus" className="size-6" />
            </button>
          </li>
        </ul>
      )}
      {error && <p role="alert" className="mt-2 font-bold text-goud">{error}</p>}
    </div>
  );
}

function Row({ m, icon, label, onClick, busy, disabled }: { m: Omit<Pick, "opdbId">; icon: "ok" | "plus" | "huis"; label: string; onClick: () => void; busy?: boolean; disabled?: boolean }) {
  return (
    <li className="border-b border-rand">
      <button type="button" disabled={disabled} onClick={onClick} className={`flex min-h-14 w-full items-center gap-3 px-3 py-2 text-left hover:bg-sintel ${busy ? "animate-pulse bg-sintel" : ""}`}>
        <Backglass image={m.image} className="h-10 w-12 rounded" />
        <span className="min-w-0 flex-1"><strong className="block leading-tight">{m.name}</strong><span className="text-sm text-as">{[m.maker, m.year].filter(Boolean).join(" ")}</span></span>
        <Icon name={icon} className={`size-6 ${icon === "plus" ? "text-vlam" : "text-goud"}`} /><span className="sr-only">{label}</span>
      </button>
    </li>
  );
}
