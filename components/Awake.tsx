"use client";
import { useEffect } from "react";

/** Houdt het scherm aan zolang deze pagina openstaat. */
export function Awake() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let gone = false;
    const ask = async () => {
      if (document.visibilityState !== "visible" || !("wakeLock" in navigator)) return;
      // Weigert het apparaat (lege accu bijvoorbeeld), dan blijft alles verder werken
      const got = await navigator.wakeLock.request("screen").catch(() => null);
      if (gone) got?.release(); else lock = got;
    };
    ask();
    document.addEventListener("visibilitychange", ask);
    return () => { gone = true; document.removeEventListener("visibilitychange", ask); lock?.release(); };
  }, []);
  return null;
}
