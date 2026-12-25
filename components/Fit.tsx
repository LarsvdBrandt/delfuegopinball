"use client";
import { useEffect, useLayoutEffect, useRef } from "react";

/** Maakt de inhoud zo groot als past. Op een tv kan niemand scrollen. Op een klein scherm gebeurt er niets. */
export function Fit({ children, max = 1.7, min = 0.3 }: { children: React.ReactNode; max?: number; min?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const fit = () => {
    const b = box.current, i = inner.current;
    if (!b || !i) return;
    if (!matchMedia("(min-width: 1024px)").matches) { i.style.zoom = ""; return; }
    let lo = min, hi = max;
    for (let n = 0; n < 8; n++) {
      const mid = (lo + hi) / 2;
      i.style.zoom = String(mid);
      if (b.scrollHeight <= b.clientHeight && b.scrollWidth <= b.clientWidth) lo = mid; else hi = mid;
    }
    i.style.zoom = lo.toFixed(3);
  };
  useLayoutEffect(fit); // na elke verversing van de stand
  useEffect(() => {
    const watch = new ResizeObserver(fit);
    watch.observe(box.current!);
    document.fonts?.ready.then(fit);
    return () => watch.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <div ref={box} className="min-h-0 flex-1 lg:overflow-hidden"><div ref={inner}>{children}</div></div>;
}
