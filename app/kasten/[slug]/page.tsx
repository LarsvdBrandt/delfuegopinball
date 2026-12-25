import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Backglass } from "@/components/Backglass";
import { Fact, Icon } from "@/components/Icon";
import { OpdbCredit } from "@/components/MachineCards";
import { MachineFacts, MachineLinks, Tips } from "@/components/MachineInfo";
import { MyScore } from "@/components/Mine";
import { RecordForm } from "@/components/RecordForm";
import { FaultForm } from "@/components/FaultForm";
import { Records } from "@/components/Records";
import { bestScores, getMachine, tipsFor } from "@/lib/data";
import { db } from "@/lib/db";
import { feedValueRaw } from "@/lib/feedstore";
import { number } from "@/lib/format";
import { readMe } from "@/lib/me";
import type { MapScore } from "@/lib/pinballmap";

export async function generateMetadata({ params }: PageProps<"/kasten/[slug]">): Promise<Metadata> {
  const m = await getMachine((await params).slug);
  return m ? { title: m.name, description: `De hoogste scores op ${m.name} bij ${m.club.name}.` } : {};
}

/** Doe je mee aan een toernooi met losse scores op deze kast, dan vul je hier meteen je score in. */
async function running(entries: string[], machine: { id: string; club_id: string }) {
  if (!entries.length) return [];
  const { data } = await db().from("entries").select("id, name, tournaments!inner(name, slug, format, status, club_id, machine_ids, matches(id))")
    .in("id", entries).eq("status", "aangemeld").eq("tournaments.status", "bezig").eq("tournaments.club_id", machine.club_id).in("tournaments.format", ["highscore", "pingolf"]);
  return (data ?? []).filter((e) => !e.tournaments.matches.length && (!e.tournaments.machine_ids.length || e.tournaments.machine_ids.includes(machine.id)));
}

export default async function MachinePage({ params }: PageProps<"/kasten/[slug]">) {
  const m = await getMachine((await params).slug);
  if (!m) notFound();
  const me = await readMe();
  const [best, tips, world, now] = await Promise.all([
    bestScores({ machine: m.id }), m.opdb_id ? tipsFor(m.opdb_id) : [], feedValueRaw<Record<string, Partial<MapScore>>>("records"), running(me.entries, m),
  ]);
  const map = m.opdb_id ? world?.[m.opdb_id] : undefined;
  return (
    <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-start">
        <div className="min-w-0">
          <h1 className="chroom w-fit text-5xl sm:text-7xl [overflow-wrap:anywhere]">{m.name}</h1>
          <MachineFacts info={m.info} maker={m.manufacturer} year={m.year} />
          {!m.active && <p className="mt-4 text-lg text-goud"><Fact icon="klok">Staat nu niet in de zaal</Fact></p>}
        </div>
        {m.info?.image && <Backglass image={m.info.image} size="medium" className="aspect-[5/4] w-full rounded-2xl max-lg:max-w-sm" />}
      </div>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_24rem] lg:items-start">
        <div className="min-w-0 space-y-12">
          <section>
            <h2 className="mb-4 text-4xl">Records</h2>
            <Records rows={best.slice(0, 20)} />
            {map?.score && <p className="mt-4"><Fact icon="wereld">Hoogst gemeld: <strong className="cijfers">{number(map.score)}</strong>{map.name && ` door ${map.name}`} (<a className="link" href="https://pinballmap.com">Pinball Map</a>)</Fact></p>}
          </section>
          <Tips tips={tips} />
          <MachineLinks info={m.info} />
        </div>
        <aside className="space-y-5 max-lg:order-first" id="score">
          {now.map((e) => (
            <section key={e.id} className="space-y-3">
              <h2 className="flex items-center gap-3 text-2xl"><Icon name="beker" className="size-7 text-vlam" /><Link className="hover:text-goud" href={`/toernooien/${e.tournaments.slug}`}>{e.tournaments.name}</Link></h2>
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
