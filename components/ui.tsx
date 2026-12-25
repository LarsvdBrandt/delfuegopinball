"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { Icon } from "@/components/Icon";
import type { Result } from "@/lib/errors";
import { reach } from "./reach";
import { useTaal } from "./Taal";

export function Note({ res }: { res: Result | null }) {
  const { t } = useTaal(); // wat de server zegt is al vertaald, wat we hier zelf melden nog niet
  if (!res || (res.ok && !res.message)) return null;
  return <span role={res.ok ? "status" : "alert"} className={`flex items-center gap-2 font-bold ${res.ok ? "text-chroom" : "text-goud"}`}><Icon name={res.ok ? "ok" : "kruis"} /><span>{t((res.ok ? res.message : res.error) ?? "")}</span></span>;
}

export function useAct() {
  const [busy, start] = useTransition();
  const [res, setRes] = useState<Result | null>(null);
  const act = (fn: () => Promise<Result>, then?: () => void) => start(async () => {
    const r = await reach(fn);
    setRes(r);
    if (r?.ok) then?.();
  });
  return { busy, res, act };
}

/** Formulier versturen zonder dat de velden leeglopen als er iets niet klopt. */
export function useSubmit(action: (_: Result | null, form: FormData) => Promise<Result>, then?: () => void) {
  const { busy, res, act } = useAct();
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    act(() => action(null, form), then);
  };
  return { busy, res, onSubmit };
}

/** Knop voor een beheeractie. Met `confirm` vraagt hij eerst om bevestiging in de knop zelf. */
export function ActionButton({ action, children, confirm, className = "knop", noteClass = "mt-2" }: {
  action: () => Promise<Result>; children: React.ReactNode; confirm?: string; className?: string; noteClass?: string;
}) {
  const { busy, res, act } = useAct();
  const [sure, setSure] = useState(false), { t } = useTaal();
  useEffect(() => {
    if (!sure) return;
    const t = setTimeout(() => setSure(false), 5000);
    return () => clearTimeout(t);
  }, [sure]);
  return (
    <span className="inline-block max-w-full">
      <button type="button" disabled={busy} className={className}
        onClick={() => { if (confirm && !sure) return setSure(true); setSure(false); act(action); }}>
        {busy ? t("Bezig...") : sure ? confirm : children}
      </button>
      {res && <span className={`block ${noteClass}`}><Note res={res} /></span>}
    </span>
  );
}

export function Toggle({ on, action, children }: { on: boolean; action: (next: boolean) => Promise<Result>; children: React.ReactNode }) {
  const { busy, res, act } = useAct();
  return (
    <div>
      <button type="button" role="switch" aria-checked={on} disabled={busy} onClick={() => act(() => action(!on))} className="flex min-h-11 items-center gap-3 text-left font-bold">
        <span className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors ${on ? "border-vlam bg-vlam" : "border-white/20 bg-white/8"}`}>
          <span className={`absolute top-[3px] size-5 rounded-full bg-chroom transition-all ${on ? "left-[1.45rem]" : "left-[3px]"}`} />
        </span>
        {children}
      </button>
      {res && !res.ok && <Note res={res} />}
    </div>
  );
}

export function Copy({ text, children, className = "knop knop-klein" }: { text: string; children: React.ReactNode; className?: string }) {
  const [done, setDone] = useState(false), { t } = useTaal();
  const area = useRef<HTMLTextAreaElement>(null);
  const [fallback, setFallback] = useState(false);
  return (
    <span className="inline-block">
      <button type="button" className={className} onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        } catch {
          setFallback(true);
          setTimeout(() => area.current?.select());
        }
      }}>{done ? <><Icon name="ok" />{t("Gekopieerd")}</> : <><Icon name="kopie" />{children}</>}</button>
      {fallback && <textarea ref={area} readOnly value={text} rows={4} className="veld mt-2" aria-label={t("Tekst om te kopiëren")} />}
    </span>
  );
}
