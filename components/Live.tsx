"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Haalt de pagina steeds opnieuw op zolang het tabblad open is. */
export function Live({ seconds = 10 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const refresh = () => { if (!document.hidden) router.refresh(); };
    const timer = setInterval(refresh, seconds * 1000);
    document.addEventListener("visibilitychange", refresh);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", refresh); };
  }, [router, seconds]);
  return null;
}
