"use client";
import { useEffect, useRef } from "react";
import { DotScreen, textWidth } from "@/lib/dots";

/** Het oranje puntjesscherm. Toont om de beurt elke regel; te lange regels schuiven door. */
export function Dmd({ lines, className = "", fire = true }: { lines: string[]; className?: string; fire?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = lines.join("\n");

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const screen = new DotScreen(128, 20);
    const list = key.split("\n");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let at = 0, since = performance.now(), frame = 0, last = 0, visible = true;

    const size = () => {
      const dpr = Math.min(2, devicePixelRatio);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      paint(performance.now());
    };
    const paint = (now: number) => {
      const line = list[at], wide = textWidth(line);
      const scroll = wide > 122;
      const hold = scroll ? (wide + 128) * 28 : 3600;
      if (!still && list.length + Number(scroll) > 1 && now - since > hold) {
        at = (at + 1) % list.length;
        since = now;
        return paint(now);
      }
      screen.clear();
      if (fire && !still) screen.fire(0.42);
      const age = now - since;
      if (scroll && !still) screen.text(line, 6, { x: Math.round(128 - age / 28) });
      else screen.text(line, still ? 6 : Math.max(6, 20 - Math.floor(age / 22)), scroll ? { x: 3 } : {});
      screen.draw(ctx, canvas.width, canvas.height);
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible || now - last < 45) return;
      last = now;
      paint(now);
    };
    const resize = new ResizeObserver(size);
    resize.observe(canvas);
    const seen = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    seen.observe(canvas);
    size();
    if (!still) frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
    };
  }, [key, fire]);

  return (
    <div className={`overflow-hidden rounded-xl border border-rand bg-[#0b0402] p-2.5 ${className}`}>
      <canvas ref={ref} aria-hidden className="block aspect-[128/20] w-full" />
      <ul className="sr-only">{lines.map((l) => <li key={l}>{l}</li>)}</ul>
    </div>
  );
}
