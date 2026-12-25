import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Backglass } from "@/components/Backglass";
import { Icon } from "@/components/Icon";
import { OpdbCredit } from "@/components/MachineCards";
import { MachineFacts, MachineLinks, Tips } from "@/components/MachineInfo";
import { getCatalog, tipsFor } from "@/lib/data";
import { db } from "@/lib/db";

export const revalidate = 86400;
const find = async (params: Promise<{ id: string }>) => {
  const { id } = await params;
  return /^[\w-]{3,40}$/.test(id) ? getCatalog(id) : null;
};
export async function generateMetadata({ params }: PageProps<"/register/[id]">): Promise<Metadata> {
  return { title: (await find(params))?.name ?? "Kast", robots: { index: false } };
}

export default async function CatalogPage({ params }: PageProps<"/register/[id]">) {
  const c = await find(params);
  if (!c) notFound();
  const [tips, places, siblings] = await Promise.all([
    tipsFor(c.opdb_id),
    db().from("machines").select("slug, clubs!inner(name, status)").eq("opdb_id", c.opdb_id).eq("active", true).eq("clubs.status", "actief").limit(20),
    db().from("catalog").select("opdb_id, name, maker, year").eq("group_id", c.group_id).neq("opdb_id", c.opdb_id).order("year").limit(20),
  ]);
  return (
    <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-start">
        <div className="min-w-0 space-y-10">
          <div><h1 className="chroom w-fit text-5xl sm:text-7xl [overflow-wrap:anywhere]">{c.name}</h1><MachineFacts info={c} maker={c.maker} year={c.year} /></div>
          {(places.data ?? []).length > 0 && (
            <ul className="flex flex-wrap gap-3">{places.data!.map((p) => <li key={p.slug}><Link className="knop knop-vuur" href={`/kasten/${p.slug}`}><Icon name="pin" />Speel hem bij {p.clubs.name}</Link></li>)}</ul>
          )}
          <MachineLinks info={c} />
          <Tips tips={tips} />
          {(siblings.data ?? []).length > 0 && (
            <section>
              <h2 className="mb-3 text-3xl">Andere uitvoeringen</h2>
              <ul>{siblings.data!.map((s) => <li key={s.opdb_id} className="border-b-2 border-rand py-2"><Link className="font-bold hover:text-goud" href={`/register/${s.opdb_id}`} prefetch={false}>{s.name}</Link> <span className="text-sm text-as">{[s.maker, s.year].filter(Boolean).join(" ")}</span></li>)}</ul>
            </section>
          )}
        </div>
        {c.image && <Backglass image={c.image} size="medium" className="aspect-[5/4] w-full rounded-2xl max-lg:order-first max-lg:max-w-sm" />}
      </div>
      <OpdbCredit />
    </div>
  );
}
