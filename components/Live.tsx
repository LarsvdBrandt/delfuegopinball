"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { refresh } from "./refresh";

/** Houdt de pagina bij zolang het tabblad open is. Met `watch` (een toernooi) halen we hem alleen opnieuw als er iets veranderd is. */
export function Live({ seconds = 10, watch, stamp }: { seconds?: number; watch?: string; stamp?: string }) {
  const router = useRouter();
  const now = useRef(stamp);
  const past = useRef(new Map<string, number>()); // vorige stempels, met wanneer ze voorbij waren
  useEffect(() => {
    const move = (next: string) => {
      if (now.current && now.current !== next) past.current.set(now.current, Date.now());
      now.current = next;
    };
    if (stamp) move(stamp);
    const check = async () => {
      if (document.hidden) return;
      if (!watch) return void refresh(router);
      try {
        const res = await fetch(`/api/stand/${watch}`);
        const found = res.ok ? await res.text() : "";
        if (found && found === now.current) return;
        // Het antwoord wordt 2 seconden gedeeld en kan dus net achterlopen. Later kan een oude stempel echt terugkomen: score erbij, score weer weg.
        if (found && Date.now() - (past.current.get(found) ?? 0) < 6000) return;
        if (found) move(found);
        router.refresh();
      } catch { /* even geen internet */ }
    };
    const timer = setInterval(check, seconds * 1000);
    document.addEventListener("visibilitychange", check);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", check); };
  }, [router, seconds, watch, stamp]);
  return null;
}
