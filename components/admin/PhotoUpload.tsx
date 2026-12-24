"use client";
import { useState } from "react";
import { changePhoto, uploadPhoto } from "@/app/actions/admin";
import { Icon } from "@/components/Icon";
import { Note, useAct } from "./ui";

/** Verkleint in de browser. Zo gaat uploaden snel en verdwijnen locatiegegevens uit de foto. */
async function shrink(file: File): Promise<FormData> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * k);
  canvas.height = Math.round(bitmap.height * k);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", 0.85));
  if (!blob) throw new Error("leeg");
  const form = new FormData();
  form.set("file", new File([blob], "foto.jpg", { type: "image/jpeg" }));
  form.set("width", String(canvas.width));
  form.set("height", String(canvas.height));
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
              try { form = await shrink(file); } catch { return { ok: false, error: `${file.name} kan je browser niet openen. Kies een jpg of png.` }; }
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
