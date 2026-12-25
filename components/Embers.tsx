"use client";
import { useEffect, useRef } from "react";

/** Vonken achter elke pagina. Ze stijgen op en springen weg voor je muis of vinger. */
export function Embers() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current!, ctx = canvas.getContext("2d")!;
    let w = 0, h = 0, frame = 0, last = performance.now(), visible = true;
    const mouse = { x: -999, y: -999, vx: 0, vy: 0 };
    type P = { x: number; y: number; vx: number; vy: number; r: number; life: number; age: number };
    const make = (anywhere: boolean): P => ({
      x: Math.random() * w, y: anywhere ? Math.random() * h : h + 10, vx: 0, vy: -30 - Math.random() * 70,
      r: 0.8 + Math.random() * 2.2, life: 4 + Math.random() * 6, age: anywhere ? Math.random() * 5 : 0,
    });
    let parts: P[] = [];
    const size = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w; canvas.height = h;
      parts = Array.from({ length: Math.min(55, Math.round(w / 24)) }, () => make(true));
    };
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      mouse.vx = x - mouse.x; mouse.vy = y - mouse.y; mouse.x = x; mouse.y = y;
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      parts.forEach((p, i) => {
        p.age += dt;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 14000) {
          const k = (1 - d2 / 14000) * 26;
          p.vx += (dx / (Math.sqrt(d2) + 1)) * k + Math.max(-30, Math.min(30, mouse.vx)) * 0.7;
          p.vy += (dy / (Math.sqrt(d2) + 1)) * k + Math.max(-30, Math.min(30, mouse.vy)) * 0.7;
        }
        p.vx = p.vx * (1 - 1.6 * dt) + Math.sin(now / 900 + i) * 26 * dt;
        p.vy = p.vy * (1 - 0.9 * dt) - 52 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const fade = Math.min(1, p.age * 2, (p.life - p.age) * 0.8);
        if (fade <= 0 || p.y < -10) { parts[i] = make(false); return; }
        ctx.globalAlpha = fade * (0.55 + 0.45 * Math.sin(now / 130 + i * 3));
        ctx.fillStyle = i % 5 === 0 ? "#ffd257" : i % 3 === 0 ? "#e1350c" : "#ff7a10";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
      });
      ctx.globalAlpha = 1;
    };
    const watch = new ResizeObserver(size);
    watch.observe(canvas);
    const seen = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    seen.observe(canvas);
    addEventListener("pointermove", move, { passive: true });
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect(); seen.disconnect();
      removeEventListener("pointermove", move);
    };
  }, []);
  return (
    <div aria-hidden className="gloed pointer-events-none fixed inset-0 -z-10 print:hidden"><canvas ref={ref} className="size-full" /></div>
  );
}
