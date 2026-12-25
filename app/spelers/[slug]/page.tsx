import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon, type IconName } from "@/components/Icon";
import { bestScores, getPlayer, playerResults, worldRanks } from "@/lib/data";
import { db } from "@/lib/db";
import { number, shortDate } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/spelers/[slug]">): Promise<Metadata> {
  return { title: (await getPlayer((await params).slug))?.name ?? "Speler", robots: { index: false } };
}

export default async function PlayerPage({ params }: PageProps<"/spelers/[slug]">) {
  const p = await getPlayer((await params).slug);
  if (!p) notFound();
  const [results, best, ranks] = await Promise.all([playerResults(p.id), bestScores({ player: p.id }), worldRanks([p])]);
  const ids = best.map((b) => b.machineId);
  const [machines, all] = await Promise.all([
    ids.length ? db().from("machines").select("id, name, slug").in("id", ids).then((r) => r.data ?? []) : [], bestScores({ machines: ids }),
  ]);
  const world = ranks.get(p.id);
  const facts: [IconName, string, string, string?][] = [
    ["beker", String(results.length), results.length === 1 ? "toernooi" : "toernooien"],
    ["kroon", String(results.filter((r) => r.position === 1).length), "gewonnen"],
    ["vuur", number(results.reduce((s, r) => s + r.points, 0)), "clubpunten"],
    ...(world ? [["wereld", `#${number(world.rank)}`, "van de wereld", world.mp_id ? `https://app.matchplay.events/users/${world.mp_id}` : undefined] as [IconName, string, string, string?]] : []),
    ...(p.ifpa_rank && p.ifpa_id ? [["grafiek", `#${number(p.ifpa_rank)}`, "bij de IFPA", `https://www.ifpapinball.com/player.php?p=${p.ifpa_id}`] as [IconName, string, string, string?]] : []),
  ];
  return (
    <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
      <h1 className="chroom w-fit text-5xl sm:text-7xl [overflow-wrap:anywhere]">{p.name}</h1>
      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {facts.map(([icon, value, label, href]) => (
          <li key={label} className="plaat p-4">
            <Icon name={icon} className="size-7 text-vlam" />
            <span className="cijfers mt-2 block text-3xl font-extrabold [font-stretch:80%]">{value}</span>
            {href ? <a className="link" href={href} rel="noreferrer">{label}</a> : <span className="text-as">{label}</span>}
          </li>
        ))}
      </ul>
      <div className="mt-14 grid gap-12 lg:grid-cols-2">
        <section>
          <h2 className="mb-4 flex items-center gap-3 text-4xl"><Icon name="finish" className="size-9 text-vlam" />Uitslagen</h2>
          {results.length ? (
            <ul>
              {results.map((r) => (
                <li key={r.slug} className="flex items-baseline gap-4 border-b-2 border-rand py-2.5">
                  <span className={`cijfers w-10 text-2xl font-extrabold ${r.position <= 3 ? "text-goud" : ""}`}>{r.position}</span>
                  <Link className="min-w-0 flex-1 font-bold hover:text-goud [overflow-wrap:anywhere]" href={`/toernooien/${r.slug}`} prefetch={false}>{r.name}</Link>
                  <span className="shrink-0 text-sm text-as">{shortDate(r.date)}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-lg text-as">Nog geen uitslagen.</p>}
        </section>
        <section>
          <h2 className="mb-4 flex items-center gap-3 text-4xl"><Icon name="kast" className="size-9 text-vlam" />Beste scores</h2>
          {best.length ? (
            <ul>
              {best.map((b) => {
                const m = machines.find((x) => x.id === b.machineId);
                const rank = 1 + all.filter((o) => o.machineId === b.machineId && o.score > b.score).length;
                return m && (
                  <li key={b.machineId} className="flex items-baseline gap-4 border-b-2 border-rand py-2.5">
                    <span className={`cijfers w-10 text-2xl font-extrabold ${rank === 1 ? "text-goud" : ""}`}>{rank === 1 ? <Icon name="kroon" className="size-6" /> : rank}</span>
                    <Link className="min-w-0 flex-1 font-bold hover:text-goud" href={`/kasten/${m.slug}`} prefetch={false}>{m.name}</Link>
                    <span className="cijfers font-extrabold">{number(b.score)}</span>
                  </li>
                );
              })}
            </ul>
          ) : <p className="text-lg text-as">Nog geen scores.</p>}
        </section>
      </div>
    </div>
  );
}
