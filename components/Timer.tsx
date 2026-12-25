"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { refresh } from "./refresh";
import { useTaal } from "./Taal";

const two = (n: number) => String(n).padStart(2, "0");

/** Aftelklok. De server zegt hoeveel seconden er over zijn, dus een telefoon met een verkeerde klok telt toch goed af. */
export function Timer({ left, className = "" }: { left: number; className?: string }) {
  const router = useRouter(), { t } = useTaal();
  const [gone, setGone] = useState({ left, seconds: 0 });
  useEffect(() => {
    const start = performance.now();
    const timer = setInterval(() => setGone({ left, seconds: (performance.now() - start) / 1000 }), 500);
    return () => clearInterval(timer);
  }, [left]);
  useEffect(() => {
    if (!left) return;
    let end = setTimeout(async function over() { // tijd om: de rij verdwijnt
      if (!(await refresh(router))) end = setTimeout(over, 5000);
    }, left * 1000 + 700);
    return () => clearTimeout(end);
  }, [left, router]);
  const s = Math.max(0, Math.ceil(left - (gone.left === left ? gone.seconds : 0)));
  const hours = Math.floor(s / 3600);
  return (
    <span className={`inline-flex items-center gap-[0.35em] font-extrabold ${s < 300 ? "text-vlam" : "text-goud"} ${className}`}>
      <Icon name={s ? "klok" : "finish"} className="size-[1.1em]" />
      {s ? <span role="timer" aria-label={t("Resterende speeltijd")} className="cijfers" suppressHydrationWarning>{hours > 0 && `${hours}:`}{hours ? two(Math.floor(s / 60) % 60) : Math.floor(s / 60)}:{two(s % 60)}</span> : t("Laatste potjes")}
    </span>
  );
}
