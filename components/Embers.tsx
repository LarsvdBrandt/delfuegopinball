"use client";
import { useEffect, useRef } from "react";
import { tik } from "@/lib/tik";

/**
 * Vonken achter elke pagina. Ze stijgen op en springen weg voor je muis of vinger.
 * Elke vonk is een los puntje. Een doek zo groot als het scherm ziet er hetzelfde uit, maar dan tekent de browser steeds de hele pagina opnieuw.
 */
export function Embers() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = ref.current!;
    let w = 0, h = 0, last = performance.now(), beat = 0;
    const mouse = { x: -999, y: -999, vx: 0, vy: 0 };
    const make = (anywhere: boolean) => ({
      x: Math.random() * w, y: anywhere ? Math.random() * h : h + 10, vx: 0, vy: -30 - Math.random() * 70,
      life: 4 + Math.random() * 6, age: anywhere ? Math.random() * 5 : 0,
    });
    let parts: (ReturnType<typeof make> & { dot: HTMLElement })[] = [];
    const size = () => {
      w = box.clientWidth; h = box.clientHeight;
      const want = Math.min(36, Math.round(w / 34));
      while (parts.length > want) parts.pop()!.dot.remove();
      while (parts.length < want) {
        const dot = document.createElement("i"), i = parts.length, r = (0.8 + Math.random() * 2.2) * 2;
        dot.className = "vonk";
        dot.style.cssText = `width:${r}px;height:${r}px;background:${i % 5 === 0 ? "#ffd257" : i % 3 === 0 ? "#e1350c" : "#ff7a10"}`;
        box.append(dot);
        parts.push({ ...make(true), dot });
      }
    };
    const move = (e: PointerEvent) => { mouse.vx = e.clientX - mouse.x; mouse.vy = e.clientY - mouse.y; mouse.x = e.clientX; mouse.y = e.clientY; };
    const loop = tik((now) => {
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now; beat++;
      parts.forEach((p, i) => {
        p.age += dt;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 14000) {
          const k = (1 - d2 / 14000) * 1600 * dt, d = Math.sqrt(d2) + 1;
          p.vx += (dx / d) * k + Math.max(-30, Math.min(30, mouse.vx)) * 0.7;
          p.vy += (dy / d) * k + Math.max(-30, Math.min(30, mouse.vy)) * 0.7;
        }
        p.vx = p.vx * (1 - 1.6 * dt) + Math.sin(now / 900 + i) * 26 * dt;
        p.vy = p.vy * (1 - 0.9 * dt) - 52 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        let fade = Math.min(1, p.age * 2, (p.life - p.age) * 0.8);
        if (fade <= 0 || p.y < -10) { Object.assign(p, make(false)); fade = 0; }
        p.dot.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`;
        // Flikkeren hoeft niet elke keer: om de beurt, dat scheelt de helft van het werk
        if (fade === 0 || (beat + i) % 4 === 0) p.dot.style.opacity = (fade * (0.55 + 0.45 * Math.sin(now / 130 + i * 3))).toFixed(2);
      });
      mouse.vx = mouse.vy = 0;
    }, 34, () => !("speelt" in document.documentElement.dataset) && (document.hasFocus() || /\/tv$/.test(location.pathname))); // een groot scherm hangt er zonder dat iemand het aanraakt
    const watch = new ResizeObserver(size);
    watch.observe(box);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("focus", loop.wek);
    addEventListener("speelt", loop.wek); // het potje is klaar
    return () => {
      loop.stop(); watch.disconnect();
      removeEventListener("pointermove", move); removeEventListener("focus", loop.wek); removeEventListener("speelt", loop.wek);
      parts.forEach((p) => p.dot.remove()); parts = [];
    };
  }, []);
  return <div aria-hidden ref={ref} className="gloed pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden" />;
}
