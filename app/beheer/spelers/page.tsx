import Form from "next/form";
import { notFound } from "next/navigation";
import { PlayerAdmin } from "@/components/admin/PlayerAdmin";
import { Icon } from "@/components/Icon";
import { requireStaff } from "@/lib/auth";
import { db, must } from "@/lib/db";

export default async function PlayersPage({ searchParams }: PageProps<"/beheer/spelers">) {
  if ((await requireStaff()).role !== "eigenaar") notFound();
  const asked = (await searchParams).q;
  const q = (typeof asked === "string" ? asked : "").trim().slice(0, 40);
  let query = db().from("players").select("id, name, slug, ifpa_id, mp_id, ifpa_rank, entries(count)", { count: "exact" }).eq("hidden", false).order("name").limit(100);
  if (q) query = query.ilike("name", `%${q.replace(/[%_\\]/g, "")}%`);
  const [res, all] = await Promise.all([query, db().from("players").select("id, name").eq("hidden", false).order("name").limit(1000)]);
  const rows = must(res).map((p) => ({ id: p.id, name: p.name, slug: p.slug, ifpa: p.ifpa_id, mp: p.mp_id, events: (p.entries as unknown as { count: number }[])[0]?.count ?? 0 }));
  return (
    <>
      <h1 className="chroom mb-6 w-fit text-5xl">Spelers</h1>
      <Form action="/beheer/spelers" className="mb-6 flex max-w-xl gap-2">
        <input type="search" name="q" defaultValue={q} key={q} className="veld" aria-label="Zoek een speler" placeholder="Zoek een speler" />
        <button className="knop"><Icon name="zoek" className="size-6" /><span className="sr-only">Zoek</span></button>
      </Form>
      {rows.length ? <PlayerAdmin rows={rows} all={must(all)} /> : <p className="text-as">{q ? "Niemand gevonden." : "Nog geen spelers."}</p>}
      {(res.count ?? 0) > rows.length && <p className="mt-4 text-as">{rows.length} van {res.count}. Zoek om verder te kijken.</p>}
    </>
  );
}
