"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const WORD = ["F", "U", "E", "G", "O"];
const Ctx = createContext<{ lit: string; hit: (letter: string) => void }>({ lit: "", hit: () => {} });

/** Verstopte lampjes op de site: laat F-U-E-G-O branden en je krijgt multiball. */
export function Letters({ children }: { children: React.ReactNode }) {
  const [lit, setLit] = useState("");
  const [party, setParty] = useState(false);

  useEffect(() => {
    try { setLit(sessionStorage.getItem("fuego") ?? ""); } catch { /* opslag kan uit staan */ }
  }, []);

  const hit = useCallback((letter: string) => {
    if (lit.includes(letter)) return;
    const next = lit + letter;
    const done = WORD.every((l) => next.includes(l));
    setLit(next);
    if (done) setParty(true);
    try { sessionStorage.setItem("fuego", done ? "" : next); } catch { /* idem */ }
  }, [lit]);

  return (
    <Ctx value={{ lit, hit }}>
      {children}
      {party && <Multiball onDone={() => { setParty(false); setLit(""); }} />}
    </Ctx>
  );
}

export function Lamp({ letter }: { letter: string }) {
  const { lit, hit } = useContext(Ctx);
  const on = lit.includes(letter);
  const count = WORD.filter((l) => lit.includes(l)).length;
  return (
    <button type="button" onClick={() => hit(letter)} aria-pressed={on}
      aria-label={on ? `Lampje ${letter} brandt, ${count} van 5` : `Laat lampje ${letter} branden`}
      title={on ? `${count} van 5 lampjes` : "Tik me aan"}
      className="group grid size-11 shrink-0 place-items-center">
      <span className={`grid size-8 place-items-center rounded-full border text-sm font-bold transition-all duration-200 ${
        on ? "border-vlam bg-vlam text-roet shadow-[0_0_18px_2px_#ff6a0066]" : "border-rand text-[#94867e] group-hover:border-goud group-hover:text-goud"}`}>{letter}</span>
    </button>
  );
}

function Multiball({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const end = setTimeout(() => done.current(), still ? 2500 : 7000);
    if (still) return () => clearTimeout(end);
    const canvas = ref.current!, ctx = canvas.getContext("2d")!;
    const dpr = Math.min(2, devicePixelRatio);
    const W = innerWidth, H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.scale(dpr, dpr);
    const balls = Array.from({ length: Math.min(46, 16 + W / 30) }, () => ({
      x: Math.random() * W, y: -40 - Math.random() * H * 1.1, vx: (Math.random() - 0.5) * 380, vy: 0, r: 13 + Math.random() * 13,
    }));
    let frame = 0, last = performance.now();
    const start = last;
    const loop = (now: number) => {
      const dt = Math.min(0.03, (now - last) / 1000);
      last = now;
      const open = now - start > 5000;
      ctx.clearRect(0, 0, W, H);
      for (const b of balls) {
        b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (!open && b.y > H - b.r) { b.y = H - b.r; b.vy *= -0.72; b.vx *= 0.99; }
        if (b.x < b.r || b.x > W - b.r) { b.x = Math.max(b.r, Math.min(W - b.r, b.x)); b.vx *= -0.8; }
      }
      for (let i = 0; i < balls.length; i++)
        for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, o = a.r + b.r - d;
          if (o <= 0) continue;
          const nx = dx / d, ny = dy / d;
          a.x -= nx * o / 2; a.y -= ny * o / 2; b.x += nx * o / 2; b.y += ny * o / 2;
          const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          if (v > 0) { a.vx -= v * nx * 0.9; a.vy -= v * ny * 0.9; b.vx += v * nx * 0.9; b.vy += v * ny * 0.9; }
        }
      for (const b of balls) {
        const g = ctx.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.1, b.x, b.y, b.r);
        g.addColorStop(0, "#fff"); g.addColorStop(0.35, "#cfcdca"); g.addColorStop(0.75, "#5d5a57"); g.addColorStop(1, "#ff7a1a");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(frame); clearTimeout(end); };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center overflow-hidden">
      <canvas ref={ref} className="absolute inset-0 size-full" aria-hidden />
      <p role="status" className="binnen chroom relative text-6xl font-extrabold [font-stretch:75%] sm:text-9xl">Multiball!</p>
    </div>
  );
}
