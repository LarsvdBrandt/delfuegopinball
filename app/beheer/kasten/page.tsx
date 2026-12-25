import Link from "next/link";
import { changeMachine } from "@/app/actions/admin";
import { AddMachine } from "@/components/admin/AddMachine";
import { MachineName } from "@/components/admin/MachineName";
import { Backglass } from "@/components/Backglass";
import { Icon } from "@/components/Icon";
import { ActionButton, Toggle } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { listMachines } from "@/lib/data";
import { toPick } from "@/lib/pick";

export default async function Machines() {
  const me = await requireStaff();
  const machines = await listMachines(me.club_id);
  const small = "grid size-11 place-items-center rounded-lg text-as hover:bg-sintel hover:text-goud";
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <h1 className="chroom w-fit text-5xl">Kasten</h1>
        {machines.length > 0 && <Link href="/beheer/kasten/qr" className="knop sm:ml-auto"><Icon name="qr" />QR-kaarten printen</Link>}
      </div>
      <AddMachine own={machines.map(toPick)} />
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
