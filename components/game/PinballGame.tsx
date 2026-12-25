"use client";
import Image from "next/image";
import { type Ref, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, useTransition } from "react";
import { startGame, submitGameScore } from "@/app/actions/public";
import { reach } from "../reach";
import { Icon, type IconName } from "../Icon";
import { useTaal } from "../Taal";
import { glasMaat, makeDisplay } from "./display";
import { projectie } from "./drie/kijk";
import { kijkVan } from "./drie/stand";
import { vindEcht } from "./echt/lijst";
import type { Regel } from "./regels";
import { Sound } from "./sound";
import type { Speler } from "./speler";
import { STIL } from "./stil";
import { type Eigen, findTable, type Slug } from "./tables/catalog";
import { heel, maakZeg, zegEcht } from "./zeg";

export type Phase = "attract" | "playing" | "over" | "demo";
/** Zo laat de pagina een onderdeel zien op de tafel. */
export type Bediening = { toon(id: string): void };

/** Een speelbare kast. Tot iemand op start drukt is het een plaatje; pas daarna komt het spel binnen. Met `regels` kun je onderdelen aantikken en voorbeelden zien. */
export function PinballGame({ kast = "blus", champion, onPhase, regels, onKies, ref, className = "" }: {
  kast?: Slug; champion?: { name: string; score: number }; onPhase?: (phase: Phase) => void; regels?: readonly Regel[]; onKies?: (id: string | null) => void; ref?: Ref<Bediening>; className?: string;
}) {
  const info = findTable(kast)!, { taal, t, number } = useTaal();
  const box = useRef<HTMLDivElement>(null);
  const table = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLCanvasElement>(null);
  const speler = useRef<Speler | null>(null);
  const haal = useRef<Promise<Speler> | null>(null);
  const session = useRef<Promise<string | null>>(Promise.resolve(null));
  const [phase, setPhase] = useState<Phase>("attract");
  /** Het echte beeld staat over het plaatje heen. */
  const [echt, setEcht] = useState(false);
  const [laadt, setLaadt] = useState(false);
  const [pauze, setPauze] = useState(false);
  const [score, setScore] = useState(0);
  const [muted, setMuted] = useState(false);
  const [kies, setKies] = useState<string | null>(null);
  const [stap, setStap] = useState(0);
  const woorden = useRef({ taal: "nl", zeg: (s: string) => s, getal: (n: number) => String(n) });
  const zeg = useMemo(() => (vindEcht(kast) ? zegEcht(number) : maakZeg(taal, t, number)), [kast, taal, t, number]);
  useEffect(() => { woorden.current = { taal, zeg, getal: number }; }, [taal, zeg, number]);

  useEffect(() => { onPhase?.(phase); }, [phase, onPhase]);
  // Zolang de tafel beweegt staan de vonken achter de pagina stil, dan is al het rekenwerk voor de bal.
  useEffect(() => {
    if (phase !== "playing" && phase !== "demo") return;
    const html = document.documentElement;
    html.dataset.speelt = "";
    return () => { delete html.dataset.speelt; dispatchEvent(new Event("speelt")); };
  }, [phase]);
  useEffect(() => { onKies?.(kies); }, [kies, onKies]);

  // Andere kast: alles van de vorige weg
  useEffect(() => {
    setPhase("attract");
    setKies(null);
    setEcht(false);
    setPauze(false);
    setLaadt(false);
    return () => { haal.current?.then((s) => s.weg(), () => {}); haal.current = speler.current = null; };
  }, [kast]);

  // In rust staat er een naam op het scherm, een keer getekend.
  useEffect(() => {
    if (echt) return;
    const glas = screen.current!, scherm = makeDisplay(info.display);
    const teken = () => {
      if (!glas.clientWidth) return;
      [glas.width, glas.height] = glasMaat(info.display, glas.clientWidth, glas.clientHeight);
      scherm.rust(glas.getContext("2d")!, glas.width, glas.height, { naam: info.name, kampioen: champion && `${champion.name}  ${number(champion.score)}`, score: champion?.score, zeg });
    };
    const maat = new ResizeObserver(teken);
    maat.observe(glas);
    void document.fonts.ready.then(() => { if (glas.isConnected && info.display === "rollen") teken(); });
    return () => maat.disconnect();
  }, [echt, info, champion, zeg, number]);

  /** Haalt het spel op. Moet beginnen in de klik zelf, anders mag het geluid niet aan. */
  const open = useCallback(async () => {
    if (!haal.current) {
      const geluid = new Sound(info.display), vak = table.current!, glas = screen.current!;
      geluid.wake();
      setLaadt(true);
      haal.current = import("./speler").then((m) => m.maakSpeler(info.slug, vak, glas, geluid, () => woorden.current, {
        over: (n) => { setScore(n); setPhase("over"); },
        klaar: () => setPhase("attract"),
        stap: setStap,
        pauze: () => setPauze(true),
      })).catch((e) => { geluid.close(); throw e; });
    }
    const bezig = haal.current;
    try {
      const s = await bezig;
      if (haal.current !== bezig) return null; // intussen een andere kast gekozen
      if (process.env.NODE_ENV === "development") Object.assign(window, { __speler: s }); // om standen te bekijken
      return (speler.current = s);
    } catch (e) {
      console.error(e);
      if (haal.current === bezig) haal.current = null;
      return null;
    } finally { setLaadt(false); }
  }, [info]);

  const start = useCallback(async () => {
    const s = await open();
    if (!s) return;
    session.current = startGame(info.slug).catch(() => null);
    setEcht(true);
    setKies(null);
    setPauze(false);
    setPhase("playing");
    s.start();
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }, [info, open]);

  /** Terug naar het plaatje. */
  const stop = useCallback(() => {
    speler.current?.stop();
    setEcht(false);
    setPauze(false);
    setPhase("attract");
  }, []);
  const verder = useCallback(() => { setPauze(false); speler.current?.verder(); }, []);
  const rustig = useCallback(() => { setPauze(true); speler.current?.pauze(); }, []);

  // ---------- Voorbeelden ----------

  const toon = useCallback(async (id: string) => {
    setKies(id);
    const s = await open();
    if (!s?.toon(id)) return;
    setEcht(true);
    setPhase("demo");
    box.current!.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [open]);
  useImperativeHandle(ref, () => ({ toon }), [toon]);
  useEffect(() => { if (process.env.NODE_ENV === "development") Object.assign(window, { __toon: toon, __regels: regels?.map((r) => r.id) }); }, [toon, regels]);
  useEffect(() => {
    if (phase !== "demo") return;
    const key = (e: KeyboardEvent) => { if (e.code === "Escape") { stop(); setKies(null); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [phase, stop]);

  // ---------- Besturing ----------

  useEffect(() => {
    if (phase !== "playing") return;
    const side = (e: KeyboardEvent) => (["ArrowLeft", "KeyZ", "KeyA", "ShiftLeft"].includes(e.code) ? 0 : ["ArrowRight", "KeyM", "KeyL", "Slash", "ShiftRight"].includes(e.code) ? 1 : null);
    const down = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === "Escape") { e.preventDefault(); return stop(); }
      if (e.code === "KeyP" && !e.repeat) return pauze ? verder() : rustig();
      if (pauze) return;
      const g = speler.current!.g, s = side(e);
      if (s !== null) { if (!e.repeat) g.flip(s, true); }
      else if (e.code === "Space" || e.code === "ArrowDown") { if (!e.repeat) g.pull(true); }
      else if (e.code === "ArrowUp") { if (!e.repeat) g.nudge(Math.random() < 0.5 ? -1 : 1); }
      else return;
      e.preventDefault();
    };
    const up = (e: KeyboardEvent) => {
      const g = speler.current?.g, s = side(e);
      if (s !== null) g?.flip(s, false);
      else if (e.code === "Space" || e.code === "ArrowDown") g?.pull(false);
    };
    const blur = () => { const g = speler.current?.g; g?.flip(0, false); g?.flip(1, false); g?.pull(false); };
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    addEventListener("blur", blur);
    return () => {
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
      removeEventListener("blur", blur);
    };
  }, [phase, pauze, stop, verder, rustig]);

  // Tikken: links en rechts zijn de flippers. Ligt de bal klaar, dan span je de plunjer. Omhoog vegen is duwen.
  const fingers = useRef(new Map<number, { what: 0 | 1 | "pull"; y: number; pushed: boolean }>());
  const press = (e: React.PointerEvent) => {
    if (phase !== "playing" || pauze || (e.target as HTMLElement).closest("button")) return;
    e.preventDefault();
    const g = speler.current!.g, rect = box.current!.getBoundingClientRect(), left = e.clientX < rect.left + rect.width / 2;
    const pulling = [...fingers.current.values()].some((f) => f.what === "pull");
    const what = g.waiting && g.inPlay === 1 && !pulling ? "pull" : left ? 0 : 1;
    fingers.current.set(e.pointerId, { what, y: e.clientY, pushed: false });
    if (what === "pull") g.pull(true);
    else g.flip(what, true);
  };
  const drag = (e: React.PointerEvent) => {
    const f = fingers.current.get(e.pointerId);
    if (!f || f.what === "pull" || f.pushed || f.y - e.clientY < 70) return;
    f.pushed = true;
    speler.current?.g.nudge(f.what === 0 ? 1 : -1);
  };
  const release = (e: React.PointerEvent) => {
    const f = fingers.current.get(e.pointerId);
    if (!f) return;
    fingers.current.delete(e.pointerId);
    if (f.what === "pull") speler.current?.g.pull(false);
    else if (![...fingers.current.values()].some((x) => x.what === f.what)) speler.current?.g.flip(f.what, false);
  };

  const playing = phase === "playing", bezig = playing || phase === "demo", kijk = kijkVan(kast), plat = echt && speler.current?.beeld.plat;
  const hoog = plat ? info.h / info.w : kijk.ratio, ratio = hoog + 0.25, plek = plat ? speler.current!.beeld.plek.bind(speler.current!.beeld) : projectie(kijk);
  const gekozen = regels?.find((r) => r.id === kies), regel = phase === "demo" ? speler.current?.tekst(kies ?? "", stap) : gekozen?.tekst;
  return (
    <div ref={box} onPointerDown={press} onPointerMove={drag} onPointerUp={release} onPointerCancel={release} onPointerLeave={release}
      className={`relative mx-auto select-none ${bezig ? "touch-none max-lg:fixed max-lg:inset-0 max-lg:z-50 max-lg:flex max-lg:items-center max-lg:justify-center max-lg:bg-roet" : ""} ${className}`}>
      <div style={{ "--ratio": ratio } as React.CSSProperties}
        className={`relative mx-auto overflow-hidden rounded-xl border-[6px] border-[#1d0d08] bg-black outline-2 outline-rand w-[min(100%,calc((100dvh-7.5rem)/var(--ratio)))] ${bezig ? "max-lg:w-[min(100%,calc((100dvh-12px)/var(--ratio)))]" : ""}`}>
        <canvas ref={screen} aria-hidden className="block aspect-[4/1] w-full" />
        <div className="relative" style={{ aspectRatio: `1 / ${hoog}` }}>
          <Image src={kast in STIL ? STIL[kast as Eigen] : `/spel/${kast}/stil.webp`} fill alt={t("{naam}, flipperkast van Del Fuego", { naam: info.name })} loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 36rem, 100vw" className="object-cover" />
          <div ref={table} role="img" aria-label={t("Speeltafel. Speel met de pijltjestoetsen en de spatiebalk.")} aria-hidden={!echt} className={`absolute inset-0 ${echt ? "" : "invisible"}`} />
          {phase === "attract" && !laadt && regels?.map((r) => {
            const p = plek(r.punt.x, r.punt.y, r.punt.z);
            return (
              <button key={r.id} type="button" aria-label={t(r.naam)} title={t(r.naam)} aria-pressed={r.id === kies} onClick={() => setKies(r.id === kies ? null : r.id)}
                style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }} className="group absolute grid size-11 -translate-1/2 place-items-center">
                <span className={`grid size-7 place-items-center rounded-full border-2 shadow-[0_2px_8px_#000a] transition-transform group-hover:scale-115 ${r.id === kies ? "border-chroom bg-vlam text-roet" : "border-goud bg-roet/80 text-goud"}`}><Icon name={r.icon} className="size-3.5" /></span>
              </button>
            );
          })}
        </div>

        {phase === "attract" && !gekozen && (
          <div className="pointer-events-none absolute inset-x-0 bottom-[21%] flex justify-center">
            <button type="button" onClick={start} disabled={laadt} className="knop knop-vuur pointer-events-auto px-9 text-2xl shadow-[0_6px_0_#0008]"><Icon name="speel" />{t(laadt ? "Laden..." : "Start")}</button>
          </div>
        )}
        {gekozen && !playing && phase !== "over" && (
          <div className="absolute inset-x-2 bottom-2 rounded-xl border border-rand bg-roet/92 p-3 sm:inset-x-3 sm:bottom-3 sm:p-4">
            <div className="flex items-start gap-3">
              <Icon name={gekozen.icon} className={`size-5 shrink-0 text-vlam ${phase === "demo" ? "self-center" : "mt-1"}`} />
              <p className="min-w-0 flex-1 self-center leading-snug max-sm:text-sm" aria-live="polite">{phase === "demo" ? heel(t(regel ?? "")) : <><strong className="block text-base">{t(gekozen.naam)}</strong><span className="text-as">{heel(t(regel ?? ""))}</span></>}</p>
              <Klein label={t(phase === "demo" ? "Stop het voorbeeld" : "Sluiten")} icon="kruis" onClick={() => { stop(); setKies(null); }} />
            </div>
            {phase === "attract" && <button type="button" disabled={laadt} className="knop knop-klein mt-3 w-full" onClick={() => toon(gekozen.id)}><Icon name="oog" />{t(laadt ? "Laden..." : "Laat zien")}</button>}
          </div>
        )}
        {playing && (
          <div className="absolute inset-x-1 flex justify-between" style={{ top: `calc(${(25 / ratio).toFixed(2)}% + 0.25rem)` }}>
            <Klein label={t(muted ? "Geluid aan" : "Geluid uit")} icon={muted ? "stil" : "geluid"} onClick={() => { speler.current!.stilte(!muted); setMuted(!muted); }} />
            <span className="flex gap-1">
              <Klein label={t("Pauze")} icon="pauze" onClick={rustig} />
              <Klein label={t("Stop met spelen")} icon="kruis" onClick={stop} />
            </span>
          </div>
        )}
        {playing && pauze && (
          <div className="absolute inset-0 grid place-items-center bg-roet/75 p-4">
            <div className="binnen w-full max-w-60 text-center">
              <h2 className="titel mx-auto w-fit">{t("Pauze")}</h2>
              <button type="button" onClick={verder} className="knop knop-vuur mt-5 w-full"><Icon name="speel" />{t("Verder")}</button>
              <button type="button" onClick={stop} className="knop mt-3 w-full"><Icon name="kruis" />{t("Stoppen")}</button>
            </div>
          </div>
        )}
        {phase === "over" && <GameOver score={score} session={session.current} onAgain={start} onStop={stop} />}
      </div>
    </div>
  );
}

function Klein({ label, icon, onClick }: { label: string; icon: IconName; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className="grid size-10 shrink-0 place-items-center rounded-full bg-roet/75 text-chroom hover:text-goud">
      <Icon name={icon} className="size-5" />
    </button>
  );
}

function GameOver({ score, session, onAgain, onStop }: { score: number; session: Promise<string | null>; onAgain: () => void; onStop: () => void }) {
  const { t, number } = useTaal();
  const [name, setName] = useState("");
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, run] = useTransition();

  useEffect(() => {
    try { setName(localStorage.getItem("speler") ?? ""); } catch { /* opslag kan uit staan */ }
  }, []);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const id = await session;
      if (!id) return setNote({ ok: false, text: t("De ranglijst is even niet bereikbaar.") });
      const res = await reach(() => submitGameScore(id, name, score));
      try { localStorage.setItem("speler", name); } catch { /* idem */ }
      setNote(res.ok ? { ok: true, text: t(res.message ?? "Opgeslagen.") } : { ok: false, text: t(res.error) });
    });
  };

  return (
    <div className="absolute inset-0 grid place-items-center overflow-y-auto bg-roet/85 p-4">
      <div className="binnen w-full max-w-xs text-center">
        <h2 className="titel mx-auto w-fit">{t("Game over")}</h2>
        <p className="cijfers mt-3 text-4xl font-extrabold text-goud">{number(score)}</p>
        {note?.ok ? <p role="status" className="mt-4 font-bold">{note.text}</p> : (
          <form onSubmit={save} className="mt-5 space-y-3">
            <label className="block text-left font-bold">
              {t("Je naam")}
              <input className="veld mt-1" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={14} autoComplete="nickname" />
            </label>
            {note && <p role="alert" className="font-bold text-goud">{note.text}</p>}
            <button className="knop w-full" disabled={busy || score < 1}><Icon name="kroon" />{t(busy ? "Opslaan..." : "Zet op de lijst")}</button>
          </form>
        )}
        <button type="button" onClick={onAgain} className="knop knop-vuur mt-3 w-full"><Icon name="opnieuw" />{t("Nog een keer")}</button>
        <button type="button" onClick={onStop} className="knop mt-3 w-full"><Icon name="kruis" />{t("Stoppen")}</button>
      </div>
    </div>
  );
}
