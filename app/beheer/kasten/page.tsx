import Link from "next/link";
import { changeMachine, solveFault } from "@/app/actions/admin";
import { AddMachine } from "@/components/admin/AddMachine";
import { MachineName } from "@/components/admin/MachineName";
import { PasteList } from "@/components/admin/PasteList";
import { Backglass } from "@/components/Backglass";
import { Icon } from "@/components/Icon";
import { ActionButton, Toggle } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { listMachines } from "@/lib/data";
import { db, must } from "@/lib/db";
import { ago, type FaultKind, FAULTS } from "@/lib/format";
import { toPick } from "@/lib/pick";

export default async function Machines() {
  const me = await requireStaff();
  const [machines, open] = await Promise.all([
    listMachines(me.club_id), db().from("faults").select("id, kind, note, created_at, machine_id, machines!inner(name, club_id, active)").is("solved_at", null).eq("machines.club_id", me.club_id).order("created_at").limit(100),
  ]);
  const faults = must(open);
  const small = "grid size-11 place-items-center rounded-lg text-as hover:bg-sintel hover:text-goud";
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <h1 className="chroom w-fit text-5xl">Kasten</h1>
        {machines.length > 0 && <Link href="/beheer/kasten/qr" className="knop sm:ml-auto"><Icon name="qr" />QR-kaarten printen</Link>}
      </div>
      {faults.length > 0 && (
        <section className="plaat mb-10 p-5" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>
          <h2 className="mb-2 flex items-center gap-3 text-3xl"><Icon name="steek" className="size-7 text-vlam" />Storingen</h2>
          <ul>
            {faults.map((f) => (
              <li key={f.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b-2 border-rand py-3 last:border-0">
                <p className="min-w-0 flex-1 basis-60"><strong className="block text-lg">{f.machines.name}</strong><span className="[overflow-wrap:anywhere]">{FAULTS[f.kind as FaultKind]}{f.note && `: ${f.note}`}</span> <span className="text-sm text-as">{ago(f.created_at)}</span></p>
                <Toggle on={f.machines.active} action={async () => { "use server"; return changeMachine(f.machine_id, f.machines.active ? "uit" : "aan"); }}>In de zaal</Toggle>
                <ActionButton className="knop knop-klein knop-vuur" action={solveFault.bind(null, f.id)}><Icon name="ok" />Opgelost</ActionButton>
              </li>
            ))}
          </ul>
        </section>
      )}
      <AddMachine own={machines.map(toPick)} />
      <PasteList open={!machines.length} />
      <ul className="mt-10">
        {machines.map((m) => (
          <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b-2 border-rand py-2.5">
            <Backglass image={m.info?.image} className={`h-14 w-16 rounded-lg ${m.active ? "" : "opacity-40"}`} />
            <div className="min-w-0 flex-1 basis-52">
              <MachineName id={m.id} name={m.name} />
              <span className="text-sm text-as">{[m.manufacturer, m.year].filter(Boolean).join(" ") || "Eigen kast"}</span>
            </div>
            <Toggle on={m.active} action={async () => { "use server"; return changeMachine(m.id, m.active ? "uit" : "aan"); }}>In de zaal</Toggle>
            <span className="flex">
              <Link href={`/kasten/${m.slug}`} className={small} title="Bekijk"><Icon name="oog" className="size-6" /><span className="sr-only">Bekijk</span></Link>
              <ActionButton className={small} action={changeMachine.bind(null, m.id, "dubbel")}><Icon name="kopie" className="size-6" /><span className="sr-only">Tweede exemplaar</span></ActionButton>
              <ActionButton className={`${small} w-auto min-w-11 px-2`} action={changeMachine.bind(null, m.id, "verwijder")} confirm="Zeker weten?"><Icon name="weg" className="size-6" /><span className="sr-only">Verwijder</span></ActionButton>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
