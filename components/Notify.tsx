"use client";
import { useEffect, useState } from "react";
import { dropPush, savePush } from "@/app/actions/public";
import { Fact, Icon } from "./Icon";
import { useTaal } from "./Taal";
import { Note, useAct } from "./ui";

const bytes = (key: string) => Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const mark = (entry: string) => `seintje:${entry}`;

/** Zet een seintje aan of uit voor een aanmelding op deze telefoon. */
export function Notify({ entry, pushKey }: { entry: string; pushKey: string }) {
  const [state, setState] = useState<"" | "uit" | "aan" | "beginscherm">("");
  const { busy, res, act } = useAct(), { t, taal } = useTaal();

  useEffect(() => {
    const able = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
    if (able) return setState(Notification.permission === "granted" && localStorage.getItem(mark(entry)) ? "aan" : "uit");
    // Op een iPhone kan het pas als de site op het beginscherm staat
    if (/iPhone|iPad/.test(navigator.userAgent) && !matchMedia("(display-mode: standalone)").matches) setState("beginscherm");
  }, [entry]);

  const on = () => act(async () => {
    if ((await Notification.requestPermission()) !== "granted") return { ok: false, error: "Sta meldingen toe in je browser." };
    try {
      await navigator.serviceWorker.register(taal === "en" ? "/sw.js?en" : "/sw.js", { updateViaCache: "none" });
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(pushKey) }));
      const saved = await savePush(entry, JSON.parse(JSON.stringify(sub)));
      if (saved.ok) localStorage.setItem(mark(entry), sub.endpoint);
      return saved;
    } catch { return { ok: false, error: "Dit lukt niet in deze browser." }; }
  }, () => setState("aan"));
  const off = () => act(async () => {
    const saved = await dropPush(entry, localStorage.getItem(mark(entry)) ?? "");
    localStorage.removeItem(mark(entry));
    return saved;
  }, () => setState("uit"));

  if (!state) return null;
  if (state === "beginscherm") return <Fact icon="bericht">{t("Seintje? Zet de site op je beginscherm")}</Fact>;
  return (
    <div className="space-y-2">
      <button type="button" aria-pressed={state === "aan"} disabled={busy} onClick={state === "aan" ? off : on} className="knop knop-klein">
        <Icon name={state === "aan" ? "ok" : "bericht"} />{t(busy ? "Bezig..." : state === "aan" ? "Seintje staat aan" : "Seintje als ik moet spelen")}
      </button>
      {res && !res.ok && <Note res={res} />}
    </div>
  );
}
