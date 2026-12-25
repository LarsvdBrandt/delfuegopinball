import type { Metadata } from "next";
import { Link } from "@/components/Taal";
import { notFound } from "next/navigation";
import { Fact, Icon, type IconName } from "@/components/Icon";
import { Kop } from "@/components/Section";
import { bestScores, getPlayer, playerResults, worldRanks } from "@/lib/data";
import { db } from "@/lib/db";
import { vertaal } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/spelers/[slug]">): Promise<Metadata> {
  return { title: (await getPlayer((await params).slug))?.name ?? (await vertaal()).t("Speler"), robots: { index: false } };
}

export default async function PlayerPage({ params }: PageProps<"/[lang]/spelers/[slug]">) {
  const [p, { t, number, shortDate }] = await Promise.all([params.then(({ slug }) => getPlayer(slug)), vertaal()]);
  if (!p) notFound();
  const [results, best, ranks] = await Promise.all([playerResults(p.id), bestScores({ player: p.id }), worldRanks([p])]);
  const ids = best.map((b) => b.machineId);
  const [machines, all] = await Promise.all([
    ids.length ? db().from("machines").select("id, name, slug").in("id", ids).then((r) => r.data ?? []) : [], bestScores({ machines: ids }),
  ]);
  const world = ranks.get(p.id);
  const facts: [IconName, string, string, string?][] = [
    ["beker", String(results.length), t(results.length === 1 ? "toernooi" : "toernooien")],
    ["kroon", String(results.filter((r) => r.position === 1).length), t("gewonnen")],
    ["vuur", number(results.reduce((s, r) => s + r.points, 0)), t("clubpunten")],
    ...(world ? [["wereld", `#${number(world.rank)}`, t("van de wereld"), world.mp_id ? `https://app.matchplay.events/users/${world.mp_id}` : undefined] as [IconName, string, string, string?]] : []),
    ...(p.ifpa_rank && p.ifpa_id ? [["grafiek", `#${number(p.ifpa_rank)}`, t("bij de IFPA"), `https://www.ifpapinball.com/player.php?p=${p.ifpa_id}`] as [IconName, string, string, string?]] : []),
  ];
  return (
    <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
      <div className="start flex items-center gap-4"><span className="vakje size-12 rounded-2xl sm:size-14"><Icon name="speler" className="size-6 sm:size-7" /></span><h1 className="titel min-w-0 [overflow-wrap:anywhere]">{p.name}</h1></div>
      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {facts.map(([icon, value, label, href]) => (
          <li key={label} className="plaat p-4">
            <span className="vakje"><Icon name={icon} className="size-[1.125rem]" /></span>
            <span className="cijfers mt-3 block text-2xl font-bold">{value}</span>
            {href ? <a className="link" href={href} rel="noreferrer">{label}</a> : <span className="text-as">{label}</span>}
          </li>
        ))}
      </ul>
      <div className="mt-14 grid gap-12 lg:grid-cols-2">
        <section>
          <Kop icon="finish">{t("Uitslagen")}</Kop>
          {results.length ? (
            <ul>
              {results.map((r) => (
                <li key={r.slug} className="flex items-baseline gap-4 border-b border-rand py-2.5">
                  <span className={`cijfers w-8 font-bold ${r.position <= 3 ? "text-goud" : ""}`}>{r.position}</span>
                  <Link className="min-w-0 flex-1 font-bold hover:text-goud [overflow-wrap:anywhere]" href={`/toernooien/${r.slug}`} prefetch={false}>{r.name}</Link>
                  <span className="shrink-0 text-sm text-as">{shortDate(r.date)}</span>
                </li>
              ))}
            </ul>
          ) : <Fact icon="finish">{t("Nog geen uitslagen")}</Fact>}
        </section>
        <section>
          <Kop icon="doel">{t("Beste scores")}</Kop>
          {best.length ? (
            <ul>
              {best.map((b) => {
                const m = machines.find((x) => x.id === b.machineId);
                const rank = 1 + all.filter((o) => o.machineId === b.machineId && o.score > b.score).length;
                return m && (
                  <li key={b.machineId} className="flex items-baseline gap-4 border-b border-rand py-2.5">
                    <span className={`cijfers w-8 font-bold ${rank === 1 ? "text-goud" : ""}`}>{rank === 1 ? <Icon name="kroon" className="size-5" /> : rank}</span>
                    <Link className="min-w-0 flex-1 font-bold hover:text-goud" href={`/kasten/${m.slug}`} prefetch={false}>{m.name}</Link>
                    <span className="cijfers font-extrabold">{number(b.score)}</span>
                  </li>
                );
              })}
            </ul>
          ) : <Fact icon="doel">{t("Nog geen scores")}</Fact>}
        </section>
      </div>
    </div>
  );
}
