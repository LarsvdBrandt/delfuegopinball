import { Form } from "@/components/Taal";
import { notFound } from "next/navigation";
import { PlayerAdmin } from "@/components/admin/PlayerAdmin";
import { Icon } from "@/components/Icon";
import { requireStaff } from "@/lib/auth";
import { db, must } from "@/lib/db";
import { vertaal } from "@/lib/i18n";

export default async function PlayersPage({ searchParams }: PageProps<"/[lang]/beheer/spelers">) {
  if ((await requireStaff()).role !== "eigenaar") notFound();
  const { t, number } = await vertaal();
  const asked = (await searchParams).q;
  const q = (typeof asked === "string" ? asked : "").trim().slice(0, 40);
  let query = db().from("players").select("id, name, slug, ifpa_id, mp_id, ifpa_rank, entries(count)", { count: "exact" }).eq("hidden", false).order("name").limit(100);
  if (q) query = query.ilike("name", `%${q.replace(/[%_\\]/g, "")}%`);
  const [res, all] = await Promise.all([query, db().from("players").select("id, name").eq("hidden", false).order("name").limit(1000)]);
  const rows = must(res).map((p) => ({ id: p.id, name: p.name, slug: p.slug, ifpa: p.ifpa_id, mp: p.mp_id, events: (p.entries as unknown as { count: number }[])[0]?.count ?? 0 }));
  return (
    <>
      <h1 className="titel mb-6">{t("Spelers")}</h1>
      <Form action="/beheer/spelers" className="mb-6 flex max-w-xl gap-2">
        <input type="search" name="q" defaultValue={q} key={q} className="veld" aria-label={t("Zoek een speler")} placeholder={t("Zoek een speler")} />
        <button className="knop"><Icon name="zoek" /><span className="sr-only">{t("Zoek")}</span></button>
      </Form>
      {rows.length ? <PlayerAdmin rows={rows} all={must(all)} /> : <p className="text-as">{t(q ? "Niemand gevonden." : "Nog geen spelers.")}</p>}
      {(res.count ?? 0) > rows.length && <p className="mt-4 text-as">{t("{n} van {totaal}. Zoek om verder te kijken.", { n: rows.length, totaal: number(res.count ?? 0) })}</p>}
    </>
  );
}
