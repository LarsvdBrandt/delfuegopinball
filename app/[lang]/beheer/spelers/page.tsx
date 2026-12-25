import { Form } from "@/components/Taal";
import { notFound } from "next/navigation";
import { PlayerAdmin } from "@/components/admin/PlayerAdmin";
import { AddPlayer } from "@/components/admin/Players";
import { Icon } from "@/components/Icon";
import { requireStaff } from "@/lib/auth";
import { homeClub, knownPlayers } from "@/lib/data";
import { db, must } from "@/lib/db";
import { vertaal } from "@/lib/i18n";

export default async function PlayersPage({ searchParams }: PageProps<"/[lang]/beheer/spelers">) {
  if ((await requireStaff()).role !== "eigenaar") notFound();
  const { t, number } = await vertaal();
  const asked = (await searchParams).q;
  const q = (typeof asked === "string" ? asked : "").trim().slice(0, 40);
  const [{ rows, total }, all] = await Promise.all([
    homeClub().then((club) => knownPlayers(club.id, { q, limit: 100 })), db().from("players").select("id, name").eq("hidden", false).order("name").limit(1000),
  ]);
  return (
    <>
      <h1 className="titel mb-6">{t("Spelers")}</h1>
      <Form action="/beheer/spelers" className="mb-6 flex max-w-xl gap-2">
        <input type="search" name="q" defaultValue={q} key={q} className="veld" aria-label={t("Zoek een speler")} placeholder={t("Zoek een speler")} />
        <button className="knop"><Icon name="zoek" /><span className="sr-only">{t("Zoek")}</span></button>
      </Form>
      <details className="mb-6">
        <summary className="knop"><Icon name="plus" />{t("Nieuwe speler")}</summary>
        <div className="plaat mt-4 max-w-2xl p-5"><AddPlayer known={rows} /></div>
      </details>
      {rows.length ? <PlayerAdmin rows={[...rows].sort((a, b) => a.name.localeCompare(b.name))} all={must(all)} /> : <p className="text-as">{t(q ? "Niemand gevonden." : "Nog geen spelers.")}</p>}
      {total > rows.length && <p className="mt-4 text-as">{t("{n} van {totaal}. Zoek om verder te kijken.", { n: rows.length, totaal: number(total) })}</p>}
    </>
  );
}
