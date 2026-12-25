"use client";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { startGame, submitGameScore } from "@/app/actions/public";
import { reach } from "../reach";
import { number } from "@/lib/format";
import { Icon } from "../Icon";
import { makeDisplay, type Show } from "./display";
import { Machine } from "./engine";
import { loadTable } from "./load";
import { Renderer } from "./render";
import { Sound } from "./sound";
import { findTable, type Slug } from "./tables/catalog";

type Phase = "attract" | "playing" | "over";

/** Een speelbare kast. Speelt zichzelf tot iemand op start drukt. */
export function PinballGame({ kast = "blus", champion, onPhase, className = "" }: {
  kast?: Slug; champion?: { name: string; score: number }; onPhase?: (phase: Phase) => void; className?: string;
}) {
  const info = findTable(kast)!;
  const box = useRef<HTMLDivElement>(null);
  const table = useRef<HTMLCanvasElement>(null);
  const screen = useRef<HTMLCanvasElement>(null);
  const game = useRef<Machine | null>(null);
  const sound = useRef<Sound | null>(null);
  const session = useRef<Promise<string | null>>(Promise.resolve(null));
  const show = useRef<{ e: Show; until: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [phase, setPhase] = useState<Phase>("attract");
  const [score, setScore] = useState(0);
  const [muted, setMuted] = useState(false);
  const champ = useRef(champion);
  useEffect(() => { champ.current = champion; }, [champion]);

  useEffect(() => { onPhase?.(phase); }, [phase, onPhase]);

  useEffect(() => {
    let gone = false, stopAll = () => {};
    setReady(false);
    setPhase("attract");
    // Het lettertype moet er zijn voor de kast getekend wordt
    const font = getComputedStyle(document.body).fontFamily, fonts = ["", "italic "].map((i) => document.fonts.load(`${i}800 20px ${font}`));
    void Promise.all([loadTable(info.slug), Promise.allSettled(fonts)]).then(([{ table: spec, art }]) => {
      if (gone || !table.current || !screen.current || !box.current) return;
      const g = (game.current = new Machine(spec));
      const s = (sound.current = new Sound(info.display));
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const render = new Renderer(table.current, g, art, null, calm);
      const display = makeDisplay(info.display), glass = screen.current, dctx = glass.getContext("2d")!;
      const idle = [info.name.toUpperCase(), "DRUK OP START", ...(champ.current ? [champ.current.name, number(champ.current.score)] : [])];
      const queue: Show[] = [];
      let frame = 0, last = performance.now(), visible = true, glassAt = 0, idleFor = 0;

      const logo = new Image();
      logo.onload = () => { render.setLogo(logo); if (!frame) render.draw(0); };
      logo.src = "/brand/logo-klein.webp";

      const paintGlass = (now: number) => display.paint(dctx, glass.width, glass.height, { g, now, show: show.current && now < show.current.until ? show.current.e : null, idle, calm });
      const resize = () => {
        render.resize();
        const dpr = Math.min(2, devicePixelRatio);
        glass.width = glass.clientWidth * dpr;
        glass.height = glass.clientHeight * dpr;
        if (!frame && g.phase === "attract") { render.draw(0); paintGlass(performance.now()); }
      };
      const loop = (now: number) => {
        frame = requestAnimationFrame(loop);
        if (now - last < (g.phase === "playing" ? 15 : 48)) return; // rustig aan zolang er niemand speelt, en nooit meer dan 60 beelden per seconde
        const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
        last = now;
        // Speelt er niemand, dan staat de kast na een paar tellen stil. Dat scheelt de laptop een hoop werk.
        idleFor = g.phase === "attract" ? idleFor + dt : 0;
        if (idleFor > 2.5) { cancelAnimationFrame(frame); frame = 0; idleFor = 0; return; }
        if (!visible && g.phase !== "playing") return;
        g.update(dt);
        const events = g.events.splice(0);
        render.react(events);
        if (g.phase !== "attract") { s.react(events); s.drive(dt, g.phase === "playing" && !g.tilted ? g.rules.mood?.() ?? 0 : 0); }
        for (const e of events) {
          if (e.type === "show") queue.push(e);
          if (e.type === "cue" && e.name === "over") { setScore(g.score); setPhase("over"); }
        }
        // Meldingen wachten kort op elkaar, een grote gaat voor
        if (queue.length && (!show.current || now > show.current.until - (queue[0].big && !show.current.e.big ? 9999 : 550))) {
          const e = queue.shift()!;
          show.current = { e, until: now + (e.big ? 1900 : 1200) };
          if (queue.length > 3) queue.splice(0, queue.length - 3);
        }
        render.draw(dt);
        if (now - glassAt > 45) { glassAt = now; paintGlass(now); }
      };

      const watch = new ResizeObserver(resize);
      watch.observe(table.current);
      const seen = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      seen.observe(table.current);
      resize();
      // Wie minder beweging wil, ziet een stilstaande kast tot het potje begint.
      const run = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); } };
      if (!calm) run();
      const node = box.current;
      node.addEventListener("fuego:start", run);
      setReady(true);
      stopAll = () => {
        node.removeEventListener("fuego:start", run);
        cancelAnimationFrame(frame);
        watch.disconnect();
        seen.disconnect();
        s.close();
        game.current = null;
        show.current = null;
      };
    });
    return () => { gone = true; stopAll(); };
  }, [info]);

  const start = useCallback(() => {
    if (!game.current) return;
    session.current = startGame(info.slug).catch(() => null);
    sound.current!.wake();
    show.current = null;
    game.current.start();
    setPhase("playing");
    box.current!.dispatchEvent(new Event("fuego:start"));
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }, [info]);

  const stop = useCallback(() => {
    game.current?.attract();
    show.current = null;
    setPhase("attract");
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    const side = (e: KeyboardEvent) => (["ArrowLeft", "KeyZ", "KeyA", "ShiftLeft"].includes(e.code) ? 0 : ["ArrowRight", "KeyM", "KeyL", "Slash", "ShiftRight"].includes(e.code) ? 1 : null);
    const down = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const g = game.current!, s = side(e);
      if (s !== null) { if (!e.repeat) g.flip(s, true); }
      else if (e.code === "Space" || e.code === "ArrowDown") { if (!e.repeat) g.pull(true); }
      else if (e.code === "ArrowUp") { if (!e.repeat) g.nudge(Math.random() < 0.5 ? -1 : 1); }
      else if (e.code === "Escape") stop();
      else return;
      e.preventDefault();
    };
    const up = (e: KeyboardEvent) => {
      const g = game.current!, s = side(e);
      if (s !== null) g.flip(s, false);
      else if (e.code === "Space" || e.code === "ArrowDown") g.pull(false);
    };
    const blur = () => { const g = game.current; g?.flip(0, false); g?.flip(1, false); g?.pull(false); };
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    addEventListener("blur", blur);
    return () => {
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
      removeEventListener("blur", blur);
    };
  }, [phase, stop]);

  // Tikken: links en rechts zijn de flippers. Ligt de bal klaar, dan span je de plunjer. Omhoog vegen is duwen.
  const fingers = useRef(new Map<number, { what: 0 | 1 | "pull"; y: number; pushed: boolean }>());
  const press = (e: React.PointerEvent) => {
    if (phase !== "playing" || (e.target as HTMLElement).closest("button")) return;
    e.preventDefault();
    const g = game.current!, rect = box.current!.getBoundingClientRect(), left = e.clientX < rect.left + rect.width / 2;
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
    game.current!.nudge(f.what === 0 ? 1 : -1);
  };
  const release = (e: React.PointerEvent) => {
    const f = fingers.current.get(e.pointerId);
    if (!f) return;
    fingers.current.delete(e.pointerId);
    if (f.what === "pull") game.current?.pull(false);
    else if (![...fingers.current.values()].some((x) => x.what === f.what)) game.current?.flip(f.what, false);
  };

  const playing = phase === "playing", ratio = info.h / info.w + 0.25;
  return (
    <div ref={box} onPointerDown={press} onPointerMove={drag} onPointerUp={release} onPointerCancel={release} onPointerLeave={release}
      className={`relative mx-auto select-none ${playing ? "touch-none max-lg:fixed max-lg:inset-0 max-lg:z-50 max-lg:flex max-lg:items-center max-lg:justify-center max-lg:bg-roet" : ""} ${className}`}>
      <div style={{ "--ratio": ratio } as React.CSSProperties}
        className={`relative mx-auto overflow-hidden rounded-xl border-[6px] border-[#1d0d08] bg-black outline-2 outline-rand w-[min(100%,calc((100dvh-7.5rem)/var(--ratio)))] ${playing ? "max-lg:w-[min(100%,calc((100dvh-12px)/var(--ratio)))]" : ""}`}>
        <canvas ref={screen} aria-hidden className="block aspect-[4/1] w-full" />
        <canvas ref={table} className="block w-full" style={{ aspectRatio: `${info.w} / ${info.h}` }} role="img"
          aria-label={`${info.name}, flipperkast van Del Fuego. Speel met de pijltjestoetsen en de spatiebalk.`} />

        {phase === "attract" && ready && (
          <div className="absolute inset-x-0 bottom-[21%] flex justify-center">
            <button type="button" onClick={start} className="knop knop-vuur px-9 text-2xl shadow-[0_6px_0_#0008]"><Icon name="speel" />Start</button>
          </div>
        )}
        {playing && (
          <div className="absolute inset-x-1 flex justify-between" style={{ top: `calc(${(25 / ratio).toFixed(2)}% + 0.25rem)` }}>
            <Small label={muted ? "Geluid aan" : "Geluid uit"} onClick={() => { sound.current!.muted = !muted; setMuted(!muted); }}><Speaker off={muted} /></Small>
            <Small label="Stop met spelen" onClick={stop}><Cross /></Small>
          </div>
        )}
        {phase === "over" && <GameOver score={score} session={session.current} onAgain={start} onStop={stop} />}
      </div>
    </div>
  );
}

function Small({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick}
      className="grid size-10 place-items-center rounded-lg bg-roet/75 text-chroom hover:text-goud">
      {children}
    </button>
  );
}

const Speaker = ({ off }: { off: boolean }) => (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
    <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
    {off ? <path d="m17 9 5 6m0-6-5 6" /> : <path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a9 9 0 0 1 0 12" />}
  </svg>
);
const Cross = () => (
  <svg viewBox="0 0 24 24" className="size-5" stroke="currentColor" strokeWidth="3" aria-hidden><path d="m5 5 14 14M19 5 5 19" /></svg>
);

function GameOver({ score, session, onAgain, onStop }: { score: number; session: Promise<string | null>; onAgain: () => void; onStop: () => void }) {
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
      if (!id) return setNote({ ok: false, text: "De ranglijst is even niet bereikbaar." });
      const res = await reach(() => submitGameScore(id, name, score));
      try { localStorage.setItem("speler", name); } catch { /* idem */ }
      setNote(res.ok ? { ok: true, text: res.message ?? "Opgeslagen." } : { ok: false, text: res.error });
    });
  };

  return (
    <div className="absolute inset-0 grid place-items-center overflow-y-auto bg-roet/85 p-4">
      <div className="binnen w-full max-w-xs text-center">
        <h2 className="chroom mx-auto w-fit text-5xl">Game over</h2>
        <p className="cijfers mt-3 text-4xl font-extrabold text-goud">{number(score)}</p>
        {note?.ok ? <p role="status" className="mt-4 font-bold">{note.text}</p> : (
          <form onSubmit={save} className="mt-5 space-y-3">
            <label className="block text-left font-bold">
              Je naam
              <input className="veld mt-1" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={14} autoComplete="nickname" />
            </label>
            {note && <p role="alert" className="font-bold text-goud">{note.text}</p>}
            <button className="knop w-full" disabled={busy || score < 1}><Icon name="kroon" />{busy ? "Opslaan..." : "Zet op de lijst"}</button>
          </form>
        )}
        <button type="button" onClick={onAgain} className="knop knop-vuur mt-3 w-full"><Icon name="opnieuw" />Nog een keer</button>
        <button type="button" onClick={onStop} className="link mt-4">Stoppen</button>
      </div>
    </div>
  );
}
