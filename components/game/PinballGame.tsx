"use client";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { startGame, submitGameScore } from "@/app/actions/public";
import { DotScreen, textWidth } from "@/lib/dots";
import { number } from "@/lib/format";
import { Icon } from "../Icon";
import { type GameEvent, Pinball, TOTAL_BALLS } from "./engine";
import { Renderer } from "./render";
import { Sound } from "./sound";

type Show = Extract<GameEvent, { type: "show" }>;

/** De speelbare Del Fuego-kast. Speelt zichzelf tot iemand op start drukt. */
export function PinballGame({ champion, className = "" }: { champion?: { name: string; score: number }; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const table = useRef<HTMLCanvasElement>(null);
  const dmd = useRef<HTMLCanvasElement>(null);
  const game = useRef<Pinball | null>(null);
  const sound = useRef<Sound | null>(null);
  const session = useRef<Promise<string | null>>(Promise.resolve(null));
  const show = useRef<{ e: Show; until: number } | null>(null);
  const [phase, setPhase] = useState<"attract" | "playing" | "over">("attract");
  const [score, setScore] = useState(0);
  const [muted, setMuted] = useState(false);
  const championKey = champion ? `${champion.name}|${champion.score}` : "";

  useEffect(() => {
    const g = (game.current = new Pinball());
    const s = (sound.current = new Sound());
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const render = new Renderer(table.current!, null, calm);
    const screen = new DotScreen(128, 32);
    const dots = dmd.current!, dctx = dots.getContext("2d")!;
    const [champName, champScore] = championKey.split("|");
    const idle = ["DEL FUEGO", "DRUK OP START", ...(champName ? [champName, number(Number(champScore))] : [])];
    let frame = 0, last = performance.now(), visible = true, dotsAt = 0;

    const logo = new Image();
    logo.onload = () => { render.setLogo(logo); if (calm) render.draw(g, 0); };
    logo.src = "/brand/logo-klein.webp";

    const resize = () => {
      render.resize();
      const dpr = Math.min(2, devicePixelRatio);
      dots.width = dots.clientWidth * dpr;
      dots.height = dots.clientHeight * dpr;
      if (calm && g.phase === "attract") { render.draw(g, 0); paintDots(performance.now()); }
    };
    const paintDots = (now: number) => {
      screen.clear();
      const active = show.current && now < show.current.until ? show.current.e : null;
      if (g.phase === "attract") {
        if (!calm) screen.fire(0.5);
        const line = idle[Math.floor(now / 2200) % idle.length];
        const scale = textWidth(line, 2) <= 124 ? 2 : 1;
        screen.text(line, scale === 2 ? 8 : 12, { scale });
      } else if (active) {
        if (active.big && !calm) screen.fire(0.75);
        const scale = textWidth(active.text, 2) <= 124 ? 2 : 1;
        if (!active.big || calm || Math.floor(now / 110) % 3) screen.text(active.text, active.sub ? 3 : 9, { scale });
        if (active.sub) screen.text(active.sub, 22, { v: 2 });
      } else {
        const text = number(g.score);
        screen.text(text, textWidth(text, 2) <= 126 ? 3 : 7, { scale: textWidth(text, 2) <= 126 ? 2 : 1 });
        const hint = g.waiting && !g.charging && g.phase === "playing" && Math.floor(now / 500) % 2;
        screen.text(hint ? "HOU VAST, LAAT LOS" : `BAL ${g.ballNr}/${TOTAL_BALLS}${g.mult > 1 ? `   X${g.mult}` : ""}`, 23, { v: 2 });
      }
      screen.draw(dctx, dots.width, dots.height);
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible && g.phase !== "playing") return;
      g.update(dt);
      const events = g.events.splice(0);
      render.react(events);
      if (g.phase !== "attract") s.react(events);
      for (const e of events) {
        if (e.type === "show") show.current = { e, until: now + (e.big ? 1900 : 1300) };
        if (e.type === "over") { setScore(g.score); setPhase("over"); }
      }
      render.draw(g, dt);
      if (now - dotsAt > 45) { dotsAt = now; paintDots(now); }
    };

    const watch = new ResizeObserver(resize);
    watch.observe(table.current!);
    const seen = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    seen.observe(table.current!);
    resize();
    // Wie minder beweging wil, ziet een stilstaande kast tot het potje begint.
    const run = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); } };
    if (!calm) run();
    const node = box.current!;
    node.addEventListener("fuego:start", run);
    return () => {
      node.removeEventListener("fuego:start", run);
      cancelAnimationFrame(frame);
      watch.disconnect();
      seen.disconnect();
      s.close();
    };
  }, [championKey]);

  const start = useCallback(() => {
    session.current = startGame();
    sound.current!.wake();
    show.current = null;
    game.current!.start();
    setPhase("playing");
    box.current!.dispatchEvent(new Event("fuego:start"));
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }, []);

  const stop = useCallback(() => {
    game.current!.attract();
    show.current = null;
    setPhase("attract");
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    const side = (e: KeyboardEvent) => (["ArrowLeft", "KeyZ", "KeyA", "ShiftLeft"].includes(e.code) ? 0 : ["ArrowRight", "KeyM", "KeyL", "Slash", "ShiftRight"].includes(e.code) ? 1 : null);
    const down = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const g = game.current!, s = side(e);
      if (s !== null) g.flip(s, true);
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
    const blur = () => { game.current!.flip(0, false); game.current!.flip(1, false); game.current!.pull(false); };
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    addEventListener("blur", blur);
    return () => {
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
      removeEventListener("blur", blur);
    };
  }, [phase, stop]);

  // Tikken: linkerhelft en rechterhelft zijn de flippers. Ligt de bal klaar, dan span je de plunjer.
  const fingers = useRef(new Map<number, 0 | 1 | "pull">());
  const press = (e: React.PointerEvent) => {
    if (phase !== "playing" || (e.target as HTMLElement).closest("button")) return;
    e.preventDefault();
    const g = game.current!, rect = box.current!.getBoundingClientRect();
    if (g.waiting && !g.multiball) {
      fingers.current.set(e.pointerId, "pull");
      g.pull(true);
      return;
    }
    const s = e.clientX < rect.left + rect.width / 2 ? 0 : 1;
    fingers.current.set(e.pointerId, s);
    g.flip(s, true);
  };
  const release = (e: React.PointerEvent) => {
    const what = fingers.current.get(e.pointerId);
    fingers.current.delete(e.pointerId);
    if (what === "pull") game.current!.pull(false);
    else if (what !== undefined && ![...fingers.current.values()].includes(what)) game.current!.flip(what, false);
  };

  const playing = phase === "playing";
  return (
    <div ref={box} onPointerDown={press} onPointerUp={release} onPointerCancel={release} onPointerLeave={release}
      className={`relative mx-auto select-none ${playing ? "touch-none max-lg:fixed max-lg:inset-0 max-lg:z-50 max-lg:flex max-lg:items-center max-lg:justify-center max-lg:bg-roet" : ""} ${className}`}>
      <div className={`relative mx-auto border-[6px] border-[#1d0d08] bg-black outline-2 outline-rand w-[min(100%,calc((100dvh-7.5rem)/2.09))] ${playing ? "max-lg:w-[min(100%,calc(100dvh/2.09))]" : ""}`}>
        <canvas ref={dmd} aria-hidden className="block aspect-[4/1] w-full" />
        <canvas ref={table} className="block aspect-[540/960] w-full" role="img"
          aria-label="Flipperkast van Del Fuego. Speel met de pijltjestoetsen en de spatiebalk." />

        {phase === "attract" && (
          <div className="absolute inset-x-0 bottom-[17%] flex justify-center">
            <button type="button" onClick={start} className="knop knop-vuur px-9 text-2xl"><Icon name="speel" />Start</button>
          </div>
        )}
        {playing && (
          <div className="absolute inset-x-0 top-[12.5%] flex justify-between">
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
      className="grid size-11 place-items-center text-as hover:text-goud">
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
      const res = await submitGameScore(id, name, score);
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
