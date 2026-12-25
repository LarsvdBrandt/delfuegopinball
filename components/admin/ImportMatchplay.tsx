"use client";
import { useState } from "react";
import { importMatchplay } from "@/app/actions/admin";
import { Icon } from "@/components/Icon";
import { Note, useAct } from "../ui";

export function ImportMatchplay() {
  const [link, setLink] = useState("");
  const { busy, res, act } = useAct();
  return (
    <form onSubmit={(e) => { e.preventDefault(); act(() => importMatchplay(link)); }} className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <input className="veld min-w-0 flex-1 basis-64" value={link} onChange={(e) => setLink(e.target.value)} required aria-label="Link van Match Play" placeholder="https://app.matchplay.events/tournaments/..." />
        <button className="knop" disabled={busy}><Icon name="download" />{busy ? "Ophalen..." : "Haal op"}</button>
      </div>
      <Note res={res} />
    </form>
  );
}
