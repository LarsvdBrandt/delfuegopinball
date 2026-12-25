import { Link } from "@/components/Taal";
import { deleteGameScore, judgeRecord } from "@/app/actions/admin";
import { ECHT } from "@/components/game/echt/lijst";
import { TABLES } from "@/components/game/tables/catalog";
import { Fact, Icon } from "@/components/Icon";
import { Kop } from "@/components/Section";
import { ActionButton } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { topScores } from "@/lib/data";
import { db, must } from "@/lib/db";
import { vertaal } from "@/lib/i18n";

export default async function Scores() {
  const me = await requireStaff();
  const { t, ago, number, shortDate } = await vertaal();
  const owner = me.role === "eigenaar";
  const list = (status: string, max: number) => {
    const query = db().from("records").select("id, name, score, photo, created_at, machines!inner(id, name, slug, club_id)").eq("status", status).order("created_at", { ascending: false }).limit(max);
    return owner ? query : query.eq("machines.club_id", me.club_id);
  };
  const [fresh, good, online] = await Promise.all([list("nieuw", 60), list("goed", 40), owner ? topScores(1000) : []]);
  const waiting = must(fresh);
  const photos = waiting.map((r) => r.photo).filter((p) => p !== null);
  const signed = photos.length ? (await db().storage.from("scores").createSignedUrls(photos, 3600)).data ?? [] : [];
  const url = new Map(signed.map((s) => [s.path ?? "", s.signedUrl ?? undefined]));
  const ids = [...new Set(waiting.map((r) => r.machines.id))];
  const best = new Map<string, number>();
  if (ids.length) for (const b of must(await db().from("best_scores").select("machine_id, score").in("machine_id", ids))) best.set(b.machine_id!, Math.max(best.get(b.machine_id!) ?? 0, b.score!));
  const bin = <><Icon name="weg" /><span className="sr-only">{t("Verwijder")}</span></>;
  return (
    <div className="space-y-14">
      <section>
        <h1 className="titel mb-6">{t("Scores")}</h1>
        {waiting.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {waiting.map((r) => (
              <li key={r.id} className="plaat flex flex-col gap-3 p-5" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>
                {r.photo && url.get(r.photo) && (
                  <a href={url.get(r.photo)} target="_blank" rel="noreferrer"><img src={url.get(r.photo)} alt={t("Foto van de score van {naam}", { naam: r.name })} className="max-h-72 w-full rounded-lg object-cover" /></a>
                )}
                <p><strong className="cijfers block text-2xl font-bold">{number(r.score)}</strong><span className="text-lg font-bold">{r.name}</span></p>
                <p className="flex flex-wrap gap-2">
                  {r.score > (best.get(r.machines.id) ?? 0) && <Fact icon="kroon" className="pil-goud">{t("Nieuw record")}</Fact>}
                  <Fact icon="kast">{r.machines.name}</Fact>
                  <Fact icon="klok">{ago(r.created_at)}</Fact>
                  {!r.photo && <Fact icon="camera">{t("Zonder foto")}</Fact>}
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-1">
                  <ActionButton className="knop knop-klein" action={judgeRecord.bind(null, r.id, true)}><Icon name="ok" />{t("Klopt")}</ActionButton>
                  <ActionButton className="knop knop-klein" action={judgeRecord.bind(null, r.id, false)} confirm={t("Zeker weten?")}><Icon name="kruis" />{t("Klopt niet")}</ActionButton>
                </div>
              </li>
            ))}
          </ul>
        ) : <p><Fact icon="ok" className="pil-groot">{t("Alles is bekeken")}</Fact></p>}
      </section>
      {must(good).length > 0 && (
        <section className="max-w-4xl">
          <Kop icon="ok">{t("Goedgekeurd")}</Kop>
          <ul>
            {must(good).map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-rand py-2">
                <strong className="flex-1 basis-32">{r.name}</strong><Link className="pil" href={`/kasten/${r.machines.slug}`}><Icon name="kast" />{r.machines.name}</Link><span className="text-sm text-as">{shortDate(r.created_at)}</span>
                <span className="cijfers font-extrabold">{number(r.score)}</span>
                <ActionButton className="knop knop-klein" action={judgeRecord.bind(null, r.id, false)} confirm={t("Zeker weten?")}>{bin}</ActionButton>
              </li>
            ))}
          </ul>
        </section>
      )}
      {online.length > 0 && (
        <section>
          <Kop icon="flipper">{t("Online speelkasten")}</Kop>
          <div className="grid gap-x-10 gap-y-8 lg:grid-cols-2">
            {[...TABLES, ...ECHT].map((x) => ({ ...x, top: online.filter((s) => s.kast === x.slug).slice(0, 10) })).filter((x) => x.top.length).map((table) => (
              <div key={table.slug}>
                <h3 className="mb-2 text-lg text-as">{table.name}</h3>
                <ul>
                  {table.top.map((s) => (
                    <li key={s.id} className="flex items-center gap-4 border-b border-rand py-2"><strong className="min-w-0 flex-1 truncate">{s.name}</strong><span className="cijfers">{number(s.score)}</span>
                      <ActionButton className="knop knop-klein" action={deleteGameScore.bind(null, s.id)} confirm={t("Zeker weten?")}>{bin}</ActionButton></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
