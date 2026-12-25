"use client";
import { useState } from "react";
import { changePhoto, uploadPhoto } from "@/app/actions/admin";
import { Icon } from "@/components/Icon";
import { useTaal } from "@/components/Taal";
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
  const { t } = useTaal();
  const { busy, res, act } = useAct();
  const [progress, setProgress] = useState("");
  return (
    <div className="space-y-3">
      <label className={`knop knop-vuur has-focus-visible:outline-3 ${busy ? "opacity-50" : "cursor-pointer"}`}>
        <Icon name="camera" />{busy ? progress || t("Bezig...") : t("Kies foto's")}
        <input type="file" accept="image/*" multiple disabled={busy} className="sr-only" onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          if (!files.length) return;
          act(async () => {
            for (const [i, file] of files.entries()) {
              setProgress(t("Foto {n} van {totaal}", { n: i + 1, totaal: files.length }));
              let form: FormData;
              try { form = await prepare(file); } catch { return { ok: false, error: t("{bestand} kan je browser niet openen. Kies een jpg of png.", { bestand: file.name }) }; }
              const r = await uploadPhoto(form);
              if (!r.ok) return r;
            }
            return { ok: true, message: files.length === 1 ? t("De foto staat online.") : t("{n} foto's staan online.", { n: files.length }) };
          });
        }} />
      </label>
      <Note res={res} />
    </div>
  );
}

export function PhotoAlt({ id, alt }: { id: string; alt: string }) {
  const { t } = useTaal();
  const [text, setText] = useState(alt);
  const { act } = useAct();
  return (
    <input className="veld min-h-10 py-1.5" value={text} maxLength={140} aria-label={t("Wat is er te zien?")} placeholder={t("Wat is er te zien?")}
      onChange={(e) => setText(e.target.value)} onBlur={() => { if (text !== alt) act(() => changePhoto(id, { alt: text })); }} />
  );
}
