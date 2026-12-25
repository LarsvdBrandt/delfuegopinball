import type { Metadata } from "next";
import { Link } from "@/components/Taal";
import { notFound } from "next/navigation";
import { Backglass } from "@/components/Backglass";
import { Icon } from "@/components/Icon";
import { KnownMachines, OpdbCredit } from "@/components/MachineCards";
import { MachineFacts, MachineLinks, Story, Tips } from "@/components/MachineInfo";
import { Kop } from "@/components/Section";
import { KastUitleg } from "@/components/game/echt/KastUitleg";
import { getCatalog, tipsFor } from "@/lib/data";
import { db } from "@/lib/db";
import { vertaal } from "@/lib/i18n";

export const revalidate = 86400;
const find = async (params: Promise<{ id: string }>) => {
  const { id } = await params;
  return /^[\w-]{3,40}$/.test(id) ? getCatalog(id) : null;
};
export async function generateMetadata({ params }: PageProps<"/[lang]/register/[id]">): Promise<Metadata> {
  return { title: (await find(params))?.name ?? (await vertaal()).t("Kast"), robots: { index: false } };
}

export default async function CatalogPage({ params }: PageProps<"/[lang]/register/[id]">) {
  const c = await find(params);
  if (!c) notFound();
  const [{ t, taal }, tips, places, siblings] = await Promise.all([
    vertaal(), tipsFor(c.opdb_id),
    db().from("machines").select("slug, clubs!inner(name, status)").eq("opdb_id", c.opdb_id).eq("active", true).eq("clubs.status", "actief").limit(20),
    db().from("catalog").select("opdb_id, name, maker, year, image").eq("group_id", c.group_id).neq("opdb_id", c.opdb_id).order("year").limit(12),
  ]);
  return (
    <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-start">
        <div className="min-w-0 space-y-10">
          <div><h1 className="titel start">{c.name}</h1><MachineFacts info={c} maker={c.maker} year={c.year} /></div>
          {(places.data ?? []).length > 0 && (
            <ul className="flex flex-wrap gap-3">{places.data!.map((p) => <li key={p.slug}><Link className="knop knop-vuur" href={`/kasten/${p.slug}`}><Icon name="pin" />{t("Speel hem bij {club}", { club: p.clubs.name })}</Link></li>)}</ul>
          )}
          <MachineLinks info={c} />
          <Story info={c} name={c.name.replace(/ \([^)]*\)$/, "")} />
          <Tips tips={tips} />
        </div>
        {c.image && <Backglass image={c.image} size="medium" className="start aspect-[5/4] w-full rounded-3xl max-lg:order-first max-lg:max-w-sm" />}
      </div>
      <div className="mt-16 empty:hidden"><KastUitleg info={c} taal={taal} /></div>
      {(siblings.data ?? []).length > 0 && (
        <section className="mt-16">
          <Kop icon="kast">{t("Andere uitvoeringen")}</Kop>
          <KnownMachines rows={siblings.data!} full />
        </section>
      )}
      <OpdbCredit />
    </div>
  );
}
