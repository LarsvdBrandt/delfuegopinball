"use client";
import { useEffect, useRef } from "react";
import { DotScreen, textWidth } from "@/lib/dots";
import { tik } from "@/lib/tik";

/** Het oranje puntjesscherm. Toont om de beurt elke regel; te lange regels schuiven door. Met `wide` vult het de hele breedte zonder heel hoog te worden. */
export function Dmd({ lines, className = "", fire = true, wide = false }: { lines: string[]; className?: string; fire?: boolean; wide?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = lines.join("\n");

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let screen = new DotScreen(128, 20);
    const list = key.split("\n");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let at = 0, since = performance.now(), s = 1, fresh = true, visible = true;

    const size = () => {
      const dpr = Math.min(2, devicePixelRatio);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      s = Math.max(1, Math.floor(canvas.height / 20)); // hele pixels per puntje, zo blijft het scherp
      const cols = Math.floor(canvas.width / s) || 128; // breder scherm, meer puntjes
      if (cols !== screen.w) screen = new DotScreen(cols, 20);
      fresh = true;
      paint(performance.now());
    };
    const paint = (now: number) => {
      const line = list[at], wide = textWidth(line), w = screen.w;
      const scroll = wide > w - 6;
      const hold = scroll ? (wide + w) * 28 : 3600;
      if (!still && list.length + Number(scroll) > 1 && now - since > hold) {
        at = (at + 1) % list.length;
        since = now;
        return paint(now);
      }
      screen.clear();
      if (fire && !still) screen.fire(0.42);
      const age = now - since;
      if (scroll && !still) screen.text(line, 6, { x: Math.round(w - age / 28) });
      else screen.text(line, still ? 6 : Math.max(6, 20 - Math.floor(age / 22)), scroll ? { x: 3 } : {});
      screen.update(ctx, s, fresh);
      fresh = false;
    };
    const loop = still ? null : tik(paint, 50, () => visible);
    const resize = new ResizeObserver(size);
    resize.observe(canvas);
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; loop?.wek(); });
    seen.observe(canvas);
    size();
    return () => {
      loop?.stop();
      resize.disconnect();
      seen.disconnect();
    };
  }, [key, fire]);

  return (
    <div className={`overflow-hidden rounded-2xl border border-white/8 bg-[#0b0402] p-2.5 sm:p-3 ${className}`}>
      <canvas ref={ref} aria-hidden className={`block w-full ${wide ? "aspect-[128/20] sm:aspect-[180/20] lg:aspect-[224/20]" : "aspect-[128/20]"}`} />
      <ul className="sr-only">{lines.map((l) => <li key={l}>{l}</li>)}</ul>
    </div>
  );
}
