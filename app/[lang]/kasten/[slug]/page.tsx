import type { Metadata } from "next";
import { Link } from "@/components/Taal";
import { notFound } from "next/navigation";
import { Backglass } from "@/components/Backglass";
import { Fact, Icon } from "@/components/Icon";
import { OpdbCredit } from "@/components/MachineCards";
import { MachineFacts, MachineLinks, Story, Tips } from "@/components/MachineInfo";
import { MyScore } from "@/components/Mine";
import { RecordForm } from "@/components/RecordForm";
import { FaultForm } from "@/components/FaultForm";
import { Records } from "@/components/Records";
import { Kop } from "@/components/Section";
import { bestScores, getMachine, tipsFor } from "@/lib/data";
import { db } from "@/lib/db";
import { feedValueRaw } from "@/lib/feedstore";
import { vertaal } from "@/lib/i18n";
import { readMe } from "@/lib/me";
import type { MapScore } from "@/lib/pinballmap";

export async function generateMetadata({ params }: PageProps<"/[lang]/kasten/[slug]">): Promise<Metadata> {
  const m = await getMachine((await params).slug), { t } = await vertaal();
  return m ? { title: m.name, description: t("De hoogste scores op {kast} bij {club}.", { kast: m.name, club: m.club.name }) } : {};
}

/** Doe je mee aan een toernooi met losse scores op deze kast, dan vul je hier meteen je score in. */
async function running(entries: string[], machine: { id: string; club_id: string }) {
  if (!entries.length) return [];
  const { data } = await db().from("entries").select("id, name, tournaments!inner(name, slug, format, status, club_id, machine_ids, matches(id))")
    .in("id", entries).eq("status", "aangemeld").eq("tournaments.status", "bezig").eq("tournaments.club_id", machine.club_id).in("tournaments.format", ["highscore", "pingolf"]);
  return (data ?? []).filter((e) => !e.tournaments.matches.length && (!e.tournaments.machine_ids.length || e.tournaments.machine_ids.includes(machine.id)));
}

export default async function MachinePage({ params }: PageProps<"/[lang]/kasten/[slug]">) {
  const m = await getMachine((await params).slug);
  if (!m) notFound();
  const [me, { t, number }] = await Promise.all([readMe(), vertaal()]);
  const [best, tips, world, now] = await Promise.all([
    bestScores({ machine: m.id }), m.opdb_id ? tipsFor(m.opdb_id) : [], feedValueRaw<Record<string, Partial<MapScore>>>("records"), running(me.entries, m),
  ]);
  const map = m.opdb_id ? world?.[m.opdb_id] : undefined;
  return (
    <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-start">
        <div className="min-w-0">
          <h1 className="titel start">{m.name}</h1>
          <MachineFacts info={m.info} maker={m.manufacturer} year={m.year} />
          {!m.active && <p className="mt-3"><Fact icon="klok" className="pil-goud">{t("Staat nu niet in de zaal")}</Fact></p>}
        </div>
        {m.info?.image && <Backglass image={m.info.image} size="medium" className="start aspect-[5/4] w-full rounded-3xl max-lg:max-w-sm" />}
      </div>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_24rem] lg:items-start">
        <div className="min-w-0 space-y-12">
          <section>
            <Kop icon="kroon">{t("Records")}</Kop>
            <Records rows={best.slice(0, 20)} />
            {map?.score && <p className="mt-5 flex flex-wrap gap-2"><Fact icon="wereld">{map.name ? t("Hoogst gemeld: {score} door {naam}", { score: number(map.score), naam: map.name }) : t("Hoogst gemeld: {score}", { score: number(map.score) })}</Fact><a className="pil" href="https://pinballmap.com" rel="noreferrer"><Icon name="link" />Pinball Map</a></p>}
          </section>
          <Story info={m.info} name={m.name} />
          <Tips tips={tips} />
          <MachineLinks info={m.info} />
        </div>
        <aside className="space-y-5 max-lg:order-first" id="score">
          {now.map((e) => (
            <section key={e.id} className="space-y-3">
              <Kop icon="beker"><Link className="hover:text-goud" href={`/toernooien/${e.tournaments.slug}`}>{e.tournaments.name}</Link></Kop>
              <MyScore entry={{ id: e.id, name: e.name }} machines={[{ id: m.id, name: m.name }]} strokes={e.tournaments.format === "pingolf"} />
            </section>
          ))}
          {m.active && !now.length && <RecordForm machine={m.id} name={me.name} />}
          {m.active && <FaultForm machine={m.id} />}
        </aside>
      </div>
      {m.info && <OpdbCredit />}
    </div>
  );
}
