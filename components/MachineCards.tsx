import Link from "next/link";
import type { Best, Catalog, MachineView } from "@/lib/data";
import { number } from "@/lib/format";
import { Backglass } from "./Backglass";
import { Icon } from "./Icon";

export function MachineCards({ machines, best }: { machines: MachineView[]; best: Best[] }) {
  const top = new Map<string, Best>();
  for (const b of best) if (!top.has(b.machineId)) top.set(b.machineId, b);
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {machines.map((m) => {
        const no1 = top.get(m.id);
        return (
          <li key={m.id}>
            <Link href={`/kasten/${m.slug}`} className="plaat group flex h-full flex-col overflow-hidden hover:border-vlam">
              <Backglass image={m.info?.image} size="medium" className="aspect-[5/4] w-full" />
              <span className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
                <strong className="text-lg font-extrabold leading-tight group-hover:text-goud [font-stretch:80%] sm:text-2xl [overflow-wrap:anywhere]">{m.name}</strong>
                <span className="text-sm text-as">{[m.manufacturer, m.year].filter(Boolean).join(" ")}</span>
                {no1 && <span className="cijfers mt-auto flex flex-wrap items-center gap-x-2 pt-2 text-sm"><Icon name="kroon" className="size-5 text-goud" /><span className="min-w-0 truncate font-bold">{no1.name}</span><span className="ml-auto text-goud">{number(no1.score)}</span></span>}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
/** Kasten uit het register. Staat zo'n kast bij ons, dan gaat de link naar onze eigen. */
export function KnownMachines({ rows, here }: { rows: Catalog[]; here: Map<string | null, string> }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
      {rows.map((c) => (
        <li key={c.opdb_id}>
          <Link href={here.has(c.opdb_id) ? `/kasten/${here.get(c.opdb_id)}` : `/register/${c.opdb_id}`} prefetch={false} className="group block">
            <Backglass image={c.image} size="medium" className="aspect-[5/4] w-full rounded-lg" />
            <strong className="mt-2 block leading-tight group-hover:text-goud">{c.name.replace(/ \([^)]*\)$/, "")}</strong><span className="text-sm text-as">{[c.maker, c.year].filter(Boolean).join(" ")}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export const OpdbCredit = () => <p className="mt-6 text-sm text-as">Kastgegevens en backglasses: <a className="link" href="https://opdb.org">OPDB</a></p>;
