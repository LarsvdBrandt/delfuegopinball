"use client";
import { Children, useEffect, useState } from "react";

/** Laat de dia's om de beurt zien, zonder dat iemand iets hoeft te doen. */
export function Slides({ children, seconds = 14 }: { children: React.ReactNode; seconds?: number }) {
  const list = Children.toArray(children);
  const [at, setAt] = useState(0);
  const n = list.length;
  useEffect(() => {
    if (n < 2) return;
    const t = setInterval(() => setAt((x) => x + 1), seconds * 1000);
    return () => clearInterval(t);
  }, [n, seconds]);
  if (!n) return null;
  return (
    <div className="relative min-h-0 flex-1">
      {list.map((x, i) => <div key={i} aria-hidden={i !== at % n} className={`absolute inset-0 transition-opacity duration-700 ${i === at % n ? "" : "invisible opacity-0"}`}>{x}</div>)}
    </div>
  );
}
