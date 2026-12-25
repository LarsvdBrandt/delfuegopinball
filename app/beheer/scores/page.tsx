import Link from "next/link";
import { deleteGameScore, judgeRecord } from "@/app/actions/admin";
import { TABLES } from "@/components/game/tables/catalog";
import { Icon } from "@/components/Icon";
import { ActionButton } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { topScores } from "@/lib/data";
import { db, must } from "@/lib/db";
import { ago, number, shortDate } from "@/lib/format";

export default async function Scores() {
  const me = await requireStaff();
  const owner = me.role === "eigenaar";
  const list = (status: string, max: number) => {
    const query = db().from("records").select("id, name, score, photo, created_at, machines!inner(id, name, slug, club_id)").eq("status", status).order("created_at", { ascending: false }).limit(max);
    return owner ? query : query.eq("machines.club_id", me.club_id);
  };
  const [fresh, good, online] = await Promise.all([list("nieuw", 60), list("goed", 40), owner ? Promise.all(TABLES.map((t) => topScores(10, t.slug))) : []]);
  const waiting = must(fresh);
  const photos = waiting.map((r) => r.photo).filter((p) => p !== null);
  const signed = photos.length ? (await db().storage.from("scores").createSignedUrls(photos, 3600)).data ?? [] : [];
  const url = new Map(signed.map((s) => [s.path ?? "", s.signedUrl ?? undefined]));
  const ids = [...new Set(waiting.map((r) => r.machines.id))];
  const best = new Map<string, number>();
  if (ids.length) for (const b of must(await db().from("best_scores").select("machine_id, score").in("machine_id", ids))) best.set(b.machine_id!, Math.max(best.get(b.machine_id!) ?? 0, b.score!));
  const bin = <><Icon name="weg" className="size-6" /><span className="sr-only">Verwijder</span></>;
  return (
    <div className="space-y-14">
      <section>
        <h1 className="chroom mb-6 w-fit text-5xl">Scores</h1>
        {waiting.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {waiting.map((r) => (
              <li key={r.id} className="plaat flex flex-col gap-3 p-5" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>
                {r.photo && url.get(r.photo) && (
                  <a href={url.get(r.photo)} target="_blank" rel="noreferrer"><img src={url.get(r.photo)} alt={`Foto van de score van ${r.name}`} className="max-h-72 w-full rounded-lg object-cover" /></a>
                )}
                <p><strong className="cijfers block text-3xl font-extrabold">{number(r.score)}</strong><span className="text-lg font-bold">{r.name}</span></p>
                <p className="text-as">{r.machines.name}, {ago(r.created_at)}{!r.photo && ", zonder foto"}</p>
                {r.score > (best.get(r.machines.id) ?? 0) && <p className="flex items-center gap-2 font-bold text-goud"><Icon name="kroon" />Nieuw record</p>}
                <div className="mt-auto flex flex-wrap gap-2 pt-1">
                  <ActionButton className="knop knop-klein knop-vuur" action={judgeRecord.bind(null, r.id, true)}><Icon name="ok" />Klopt</ActionButton>
                  <ActionButton className="knop knop-klein" action={judgeRecord.bind(null, r.id, false)} confirm="Zeker weten?"><Icon name="kruis" />Klopt niet</ActionButton>
                </div>
              </li>
            ))}
          </ul>
        ) : <p className="flex items-center gap-3 text-xl font-bold text-as"><Icon name="ok" className="size-7 text-goud" />Alles is bekeken</p>}
      </section>
      {must(good).length > 0 && (
        <section className="max-w-3xl">
          <h2 className="mb-4 text-3xl">Goedgekeurd</h2>
          <ul>
            {must(good).map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-x-4 border-b-2 border-rand py-2">
                <strong className="flex-1 basis-32">{r.name}</strong><Link className="text-as hover:text-goud" href={`/kasten/${r.machines.slug}`}>{r.machines.name}</Link><span className="text-sm text-as">{shortDate(r.created_at)}</span>
                <span className="cijfers font-extrabold">{number(r.score)}</span>
                <ActionButton className="link" action={judgeRecord.bind(null, r.id, false)} confirm="Zeker weten?">{bin}</ActionButton>
              </li>
            ))}
          </ul>
        </section>
      )}
      {online.some((l) => l.length) && (
        <section>
          <h2 className="mb-4 text-3xl">Online speelkasten</h2>
          <div className="grid gap-x-10 gap-y-8 lg:grid-cols-2">
            {TABLES.map((t, i) => online[i].length > 0 && (
              <div key={t.slug}>
                <h3 className="mb-2 text-xl text-as">{t.name}</h3>
                <ul>
                  {online[i].map((s) => (
                    <li key={s.id} className="flex items-center gap-4 border-b-2 border-rand py-2"><strong className="min-w-0 flex-1 truncate">{s.name}</strong><span className="cijfers">{number(s.score)}</span>
                      <ActionButton className="link" action={deleteGameScore.bind(null, s.id)} confirm="Zeker weten?">{bin}</ActionButton></li>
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
