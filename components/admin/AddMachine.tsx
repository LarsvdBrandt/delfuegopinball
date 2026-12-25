"use client";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { useTaal } from "@/components/Taal";
import type { Pick } from "@/lib/pick";
import { MachinePicker } from "./MachinePicker";

export function AddMachine({ own }: { own: Pick[] }) {
  const { t } = useTaal();
  const [last, setLast] = useState("");
  return (
    <div className="max-w-xl">
      <MachinePicker own={own} onPick={(m, isNew) => setLast(t(isNew ? "{kast} staat erbij." : "{kast} stond er al.", { kast: m.name }))} />
      {last && <p role="status" className="mt-3 flex items-center gap-2 font-bold"><Icon name="ok" className="size-6 text-goud" />{last}</p>}
    </div>
  );
}
