import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Backglass } from "@/components/Backglass";
import { Icon } from "@/components/Icon";
import { MachineCards, OpdbCredit } from "@/components/MachineCards";
import { PageTitle } from "@/components/Section";
import { bestScores, homeClub, listMachines, searchCatalog } from "@/lib/data";
import { limit } from "@/lib/secrets";

export const metadata: Metadata = { title: "Kasten", description: "Alle flipperkasten van Del Fuego Pinball in Weert, met de hoogste scores per kast." };

export default async function Machines({ searchParams }: PageProps<"/kasten">) {
  const asked = (await searchParams).q;
  const q = (typeof asked === "string" ? asked : "").trim().slice(0, 60);
  const club = await homeClub();
  const machines = (await listMachines(club.id)).filter((m) => m.active);
  const [best, found] = await Promise.all([
    bestScores({ machines: machines.map((m) => m.id) }),
    q.length > 1 ? limit("register", 120, 600).then(() => searchCatalog(q, 40)).catch(() => []) : [],
  ]);
  const here = new Map(machines.map((m) => [m.opdb_id, m.slug]));
  return (
    <>
      <PageTitle icon="kast">Kasten</PageTitle>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <Form action="/kasten" className="flex max-w-xl gap-2" scroll={false}>
          <input type="search" name="q" defaultValue={q} key={q} className="veld" aria-label="Zoek elke flipperkast ooit gemaakt" placeholder="Zoek elke kast ooit gemaakt" maxLength={60} />
          <button className="knop"><Icon name="zoek" className="size-6" /><span className="sr-only">Zoek</span></button>
        </Form>
        {q && (
          <section className="mt-6">
            {found.length ? (
              <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                {found.map((c) => (
                  <li key={c.opdb_id} className="border-b-2 border-rand">
                    <Link href={here.has(c.opdb_id) ? `/kasten/${here.get(c.opdb_id)}` : `/register/${c.opdb_id}`} prefetch={false} className="group flex items-center gap-3 py-2">
                      <Backglass image={c.image} className="h-12 w-14 rounded" />
                      <span className="min-w-0 flex-1 leading-tight"><strong className="block group-hover:text-goud">{c.name}</strong><span className="text-sm text-as">{[c.maker, c.year].filter(Boolean).join(" ")}</span></span>
                      {here.has(c.opdb_id) && <span className="text-goud"><Icon name="huis" className="size-6" /><span className="sr-only">Staat bij ons</span></span>}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="text-lg text-as">Geen kast gevonden.</p>}
            <Link href="/kasten" className="link mt-4 inline-block">Wis de zoekopdracht</Link>
          </section>
        )}
        {!q && (
          <div className="mt-10">
            {machines.length ? <MachineCards machines={machines} best={best} />
              : <p className="flex items-center gap-4 border-y-4 border-rand py-8 text-2xl font-extrabold"><Icon name="kast" className="size-9 text-vlam" />De lijst van onze kasten volgt</p>}
          </div>
        )}
        {(q || machines.length > 0) && <OpdbCredit />}
      </div>
    </>
  );
}
