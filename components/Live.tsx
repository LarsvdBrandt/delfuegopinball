"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/** Houdt de pagina bij zolang het tabblad open is. Met `watch` (een toernooi) halen we hem alleen opnieuw als er iets veranderd is. */
export function Live({ seconds = 10, watch, stamp }: { seconds?: number; watch?: string; stamp?: string }) {
  const router = useRouter();
  const known = useRef(new Set<string>()); // een stempel komt nooit terug, dus wat we kennen is oud nieuws
  useEffect(() => {
    if (stamp) known.current.add(stamp);
    const check = async () => {
      if (document.hidden) return;
      if (!watch) return router.refresh();
      try {
        const res = await fetch(`/api/stand/${watch}`);
        const now = res.ok ? await res.text() : "";
        if (now && known.current.has(now)) return;
        if (now) known.current.add(now);
        router.refresh();
      } catch { /* even geen internet */ }
    };
    const timer = setInterval(check, seconds * 1000);
    document.addEventListener("visibilitychange", check);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", check); };
  }, [router, seconds, watch, stamp]);
  return null;
}
