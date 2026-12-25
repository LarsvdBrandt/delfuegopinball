"use client";
import { useState } from "react";
import { changePhoto, uploadPhoto } from "@/app/actions/admin";
import { Icon } from "@/components/Icon";
import { Note, useAct } from "../ui";
import { shrink } from "@/lib/shrink";

async function prepare(file: File): Promise<FormData> {
  const small = await shrink(file);
  const form = new FormData();
  form.set("file", small.file);
  form.set("width", String(small.width));
  form.set("height", String(small.height));
  form.set("alt", "");
  return form;
}

export function PhotoUpload() {
  const { busy, res, act } = useAct();
  const [progress, setProgress] = useState("");
  return (
    <div className="space-y-3">
      <label className={`knop knop-vuur has-focus-visible:outline-3 ${busy ? "opacity-50" : "cursor-pointer"}`}>
        <Icon name="camera" />{busy ? progress || "Bezig..." : "Kies foto's"}
        <input type="file" accept="image/*" multiple disabled={busy} className="sr-only" onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          if (!files.length) return;
          act(async () => {
            for (const [i, file] of files.entries()) {
              setProgress(`Foto ${i + 1} van ${files.length}`);
              let form: FormData;
              try { form = await prepare(file); } catch { return { ok: false, error: `${file.name} kan je browser niet openen. Kies een jpg of png.` }; }
              const r = await uploadPhoto(form);
              if (!r.ok) return r;
            }
            return { ok: true, message: files.length === 1 ? "De foto staat online." : `${files.length} foto's staan online.` };
          });
        }} />
      </label>
      <Note res={res} />
    </div>
  );
}

export function PhotoAlt({ id, alt }: { id: string; alt: string }) {
  const [text, setText] = useState(alt);
  const { act } = useAct();
  return (
    <input className="veld min-h-10 py-1.5" value={text} maxLength={140} aria-label="Wat is er te zien?" placeholder="Wat is er te zien?"
      onChange={(e) => setText(e.target.value)} onBlur={() => { if (text !== alt) act(() => changePhoto(id, { alt: text })); }} />
  );
}
