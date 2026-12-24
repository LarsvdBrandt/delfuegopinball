import { changeMachine } from "@/app/actions/admin";
import { AddMachine } from "@/components/admin/AddMachine";
import { ActionButton } from "@/components/admin/ui";
import { Icon } from "@/components/Icon";
import { requireStaff } from "@/lib/auth";
import { listMachines } from "@/lib/data";

export default async function Machines() {
  await requireStaff();
  const machines = await listMachines();
  return (
    <>
      <h1 className="chroom mb-6 w-fit text-5xl">Kasten</h1>
      <AddMachine />
      <ul className="mt-10 max-w-3xl">
        {machines.map((m) => (
          <li key={m.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b-2 border-rand py-3">
            <div className={`min-w-0 flex-1 basis-48 ${m.active ? "" : "text-as"}`}>
              <strong className="text-lg">{m.name}</strong>
              <span className="ml-3 text-sm text-as">{[m.manufacturer, m.year].filter(Boolean).join(" ")}{!m.active && " (staat uit)"}</span>
            </div>
            <ActionButton className="link" action={changeMachine.bind(null, m.id, m.active ? "uit" : "aan")}>{m.active ? "Zet uit" : "Zet aan"}</ActionButton>
            <ActionButton className="link" action={changeMachine.bind(null, m.id, "verwijder")} confirm="Zeker weten?"><Icon name="weg" className="size-6" /><span className="sr-only">Verwijder</span></ActionButton>
          </li>
        ))}
      </ul>
    </>
  );
}
