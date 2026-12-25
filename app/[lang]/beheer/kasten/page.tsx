import { Link } from "@/components/Taal";
import { changeMachine, solveFault } from "@/app/actions/admin";
import { AddMachine } from "@/components/admin/AddMachine";
import { MachineName } from "@/components/admin/MachineName";
import { PasteList } from "@/components/admin/PasteList";
import { Backglass } from "@/components/Backglass";
import { Icon } from "@/components/Icon";
import { Kop } from "@/components/Section";
import { ActionButton, Toggle } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { listMachines } from "@/lib/data";
import { db, must } from "@/lib/db";
import { type FaultKind, FAULTS } from "@/lib/format";
import { vertaal } from "@/lib/i18n";
import { toPick } from "@/lib/pick";

export default async function Machines() {
  const me = await requireStaff();
  const { t, ago } = await vertaal();
  const [machines, open] = await Promise.all([
    listMachines(me.club_id), db().from("faults").select("id, kind, note, created_at, machine_id, machines!inner(name, club_id, active)").is("solved_at", null).eq("machines.club_id", me.club_id).order("created_at").limit(100),
  ]);
  const faults = must(open);
  const small = "grid size-11 place-items-center rounded-full text-as transition-colors hover:bg-white/10 hover:text-chroom";
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <h1 className="titel">{t("Kasten")}</h1>
        {machines.length > 0 && <Link href="/beheer/kasten/qr" className="knop sm:ml-auto"><Icon name="qr" />{t("QR-kaarten printen")}</Link>}
      </div>
      {faults.length > 0 && (
        <section className="plaat mb-10 p-5" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>
          <Kop icon="steek" className="mb-2">{t("Storingen")}</Kop>
          <ul>
            {faults.map((f) => (
              <li key={f.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-rand py-3 last:border-0">
                <p className="min-w-0 flex-1 basis-60"><strong className="block text-lg">{f.machines.name}</strong><span className="[overflow-wrap:anywhere]">{t(FAULTS[f.kind as FaultKind])}{f.note && `: ${f.note}`}</span></p>
                <span className="pil">{ago(f.created_at)}</span>
                <Toggle on={f.machines.active} action={async () => { "use server"; return changeMachine(f.machine_id, f.machines.active ? "uit" : "aan"); }}>{t("In de zaal")}</Toggle>
                <ActionButton className="knop knop-klein" action={solveFault.bind(null, f.id)}><Icon name="ok" />{t("Opgelost")}</ActionButton>
              </li>
            ))}
          </ul>
        </section>
      )}
      <AddMachine own={machines.map(toPick)} />
      <PasteList open={!machines.length} />
      <ul className="mt-10">
        {machines.map((m) => (
          <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-rand py-2.5">
            <Backglass image={m.info?.image} className={`h-14 w-16 rounded-lg ${m.active ? "" : "opacity-40"}`} />
            <div className="min-w-0 flex-1 basis-52">
              <MachineName id={m.id} name={m.name} />
              <span className="text-sm text-as">{[m.manufacturer, m.year].filter(Boolean).join(" ") || t("Eigen kast")}</span>
            </div>
            <Toggle on={m.active} action={async () => { "use server"; return changeMachine(m.id, m.active ? "uit" : "aan"); }}>{t("In de zaal")}</Toggle>
            <span className="flex">
              <Link href={`/kasten/${m.slug}`} className={small} title={t("Bekijk")}><Icon name="oog" className="size-6" /><span className="sr-only">{t("Bekijk")}</span></Link>
              <ActionButton className={small} action={changeMachine.bind(null, m.id, "dubbel")}><Icon name="kopie" className="size-6" /><span className="sr-only">{t("Tweede exemplaar")}</span></ActionButton>
              <ActionButton className={`${small} w-auto min-w-11 px-2`} action={changeMachine.bind(null, m.id, "verwijder")} confirm={t("Zeker weten?")}><Icon name="weg" className="size-6" /><span className="sr-only">{t("Verwijder")}</span></ActionButton>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
