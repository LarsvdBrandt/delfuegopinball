"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Gevonden, Hit } from "@/lib/zoek";
import { pad } from "@/lib/taal";
import { Backglass } from "./Backglass";
import { Icon } from "./Icon";
import { Link, useTaal } from "./Taal";

const VOORBEELDEN = ["Wanneer is het volgende toernooi?", "Wie staat er bovenaan?", "Hoe werkt pingolf?", "Waar zitten jullie?", "Wat is een multiball?", "Hoeveel kasten hebben jullie?"];

/** Zoekt door alles op de site en geeft antwoord op vragen. Opent met de knop, met / of met cmd+K. */
export function Zoeker() {
  const { t, taal } = useTaal(), router = useRouter();
  const box = useRef<HTMLDialogElement>(null), field = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState(""), [found, setFound] = useState<(Gevonden & { q: string }) | null>(null), [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  const open = () => { if (!box.current?.open) { box.current?.showModal(); field.current?.select(); } };
  const shut = () => box.current?.close();

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey)) { e.preventDefault(); open(); }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  const ask = q.trim();
  useEffect(() => {
    setFailed(false);
    if (ask.length < 2) { setFound(null); setBusy(false); return; }
    setBusy(true);
    const stop = new AbortController();
    const wait = setTimeout(async () => {
      try {
        const res = await fetch(`/api/zoek?taal=${taal}&q=${encodeURIComponent(ask)}`, { signal: stop.signal });
        if (!res.ok) throw new Error(String(res.status));
        setFound({ ...((await res.json()) as Gevonden), q: ask });
        setBusy(false);
      } catch { if (!stop.signal.aborted) { setBusy(false); setFailed(true); } }
    }, 180);
    return () => { clearTimeout(wait); stop.abort(); };
  }, [ask, taal]);

  const answer = found?.antwoord, first = found?.groepen[0]?.hits[0];
  const step = (e: React.KeyboardEvent, by: 1 | -1) => {
    const all = [field.current!, ...box.current!.querySelectorAll<HTMLElement>("[data-hit]")], at = all.indexOf(document.activeElement as HTMLInputElement);
    e.preventDefault();
    all[(at + by + all.length) % all.length]?.focus();
  };
  return (
    <>
      <button type="button" onClick={open} aria-label={t("Zoek of stel een vraag")} aria-haspopup="dialog"
        className="flex h-10 items-center gap-2.5 rounded-full text-[0.9375rem] text-as transition-colors hover:text-chroom max-lg:w-10 max-lg:justify-center max-lg:hover:bg-white/10 lg:mx-1 lg:w-64 lg:border lg:border-white/10 lg:bg-white/5 lg:pl-3.5 lg:pr-2 lg:hover:border-white/25">
        <Icon name="zoek" className="size-[1.125rem]" />
        <span className="max-lg:hidden">{t("Zoek of vraag iets")}</span>
        <kbd aria-hidden className="ml-auto rounded-full bg-white/8 px-2 py-0.5 font-sans text-xs max-lg:hidden">/</kbd>
      </button>
      <dialog ref={box} aria-label={t("Zoeken")} onClick={(e) => { if (e.target === e.currentTarget) shut(); }} onKeyDown={(e) => { if (e.key === "ArrowDown") step(e, 1); else if (e.key === "ArrowUp") step(e, -1); else if (e.key === "Escape") { e.preventDefault(); shut(); } }}
        className="zoeker balk">
        <form role="search" className="flex items-center gap-3 border-b border-white/10 py-2 pl-5 pr-2" onSubmit={(e) => { e.preventDefault(); if (!answer && first && found?.q === ask) { shut(); if (first.ext) location.href = first.href; else router.push(pad(taal, first.href)); } }}>
          <Icon name="zoek" className={`size-5 text-vlam ${busy ? "animate-pulse" : ""}`} />
          <input ref={field} type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={120} enterKeyHint="search" autoComplete="off" spellCheck={false}
            aria-label={t("Zoek of stel een vraag")} placeholder={t("Zoek of stel een vraag")} className="h-12 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-as [&::-webkit-search-cancel-button]:hidden" />
          <button type="button" onClick={shut} aria-label={t("Sluit")} className="grid size-11 shrink-0 place-items-center rounded-full text-as hover:bg-white/10 hover:text-chroom"><Icon name="kruis" className="size-5" /></button>
        </form>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3" aria-live="polite" aria-busy={busy}
          onClick={(e) => { if ((e.target as HTMLElement).closest("a")) shut(); }}>
          {ask.length < 2 ? (
            <div className="p-2">
              <p className="mb-3 text-sm text-as">{t("Vraag bijvoorbeeld")}</p>
              <ul className="flex flex-wrap gap-2">
                {VOORBEELDEN.map((v) => <li key={v}><button type="button" data-hit className="pil pil-groot text-left" onClick={() => { setQ(t(v)); field.current?.focus(); }}>{t(v)}</button></li>)}
              </ul>
            </div>
          ) : failed ? <p className="p-3 text-as">{t("Zoeken lukt even niet. Probeer het zo nog een keer.")}</p>
            : found && (
              <div className={`transition-opacity ${busy ? "opacity-60" : ""}`}>
                {answer && (
                  <section className="mb-2 rounded-2xl bg-white/6 p-4 sm:p-5">
                    <div className="flex gap-3.5">
                      <span className="vakje"><Icon name={answer.icon} className="size-[1.125rem]" /></span>
                      <div className="min-w-0 pt-1.5">
                        <h2 className="text-lg leading-snug [overflow-wrap:anywhere]">{answer.title}</h2>
                        {answer.text && <p className="mt-1.5 whitespace-pre-line text-[#ddd3cc]">{answer.text}</p>}
                        {answer.facts && <p className="mt-3 flex flex-wrap gap-1.5">{answer.facts.map(([icon, text]) => <span key={text} className="pil"><Icon name={icon} />{text}</span>)}</p>}
                        {answer.links && <p className="mt-4 flex flex-wrap gap-2">{answer.links.map(([icon, label, href]) => <Link key={href} data-hit className="knop knop-klein" href={href} prefetch={false}><Icon name={icon} />{label}</Link>)}</p>}
                      </div>
                    </div>
                  </section>
                )}
                {found.groepen.map((g) => (
                  <section key={g.titel} className="py-1.5">
                    <h2 className="px-2 pb-1 text-xs font-semibold tracking-normal text-as">{g.titel}</h2>
                    <ul>{g.hits.map((h) => <li key={h.href + h.title}><Rij hit={h} /></li>)}</ul>
                  </section>
                ))}
                {!answer && !found.groepen.length && <p className="p-3 text-as">{t("Niets gevonden. Probeer een ander woord, of stel een vraag.")}</p>}
              </div>
            )}
        </div>
      </dialog>
    </>
  );
}

function Rij({ hit }: { hit: Hit }) {
  const inside = (
    <>
      {hit.image ? <Backglass image={hit.image} className="size-9.5 rounded-xl" /> : <span className="vakje"><Icon name={hit.icon} className="size-[1.125rem]" /></span>}
      <span className="min-w-0 flex-1 truncate font-semibold">{hit.title}</span>
      {hit.sub && <span className="cijfers shrink-0 text-sm text-as max-xs:max-w-28 max-xs:truncate">{hit.sub}</span>}
      <Icon name={hit.ext ? "link" : "pijl"} className="size-4 text-as opacity-60" />
    </>
  );
  const look = "flex min-h-12 items-center gap-3.5 rounded-2xl px-2 py-1 hover:bg-white/8 focus:bg-white/8 focus-visible:outline-offset-[-2px]";
  return hit.ext ? <a data-hit className={look} href={hit.href} rel="noreferrer">{inside}</a> : <Link data-hit className={look} href={hit.href} prefetch={false}>{inside}</Link>;
}
