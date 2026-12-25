import { notFound } from "next/navigation";
import { ClubRequests } from "@/components/admin/ClubRequests";
import { Fact } from "@/components/Icon";
import { Kop } from "@/components/Section";
import { requireStaff } from "@/lib/auth";
import { db, must } from "@/lib/db";
import { vertaal } from "@/lib/i18n";

export default async function ClubsAdmin() {
  if ((await requireStaff()).role !== "eigenaar") notFound();
  const { t, countryName, shortDate } = await vertaal();
  const clubs = must(await db().from("clubs").select("*, staff(username, display_name)").order("created_at"));
  const asked = clubs.filter((c) => c.status === "aangevraagd"), active = clubs.filter((c) => c.status === "actief");
  return (
    <div className="space-y-12">
      <h1 className="titel">{t("Clubs")}</h1>
      <section>
        <Kop icon="bericht">{t("Aanvragen")}</Kop>
        <ClubRequests rows={asked.map((c) => ({ id: c.id, name: c.name, place: `${c.city}, ${countryName(c.country)}`, contact: c.contact_name, email: c.contact_email }))} />
      </section>
      <section>
        <Kop icon="huis">{t("Actief")}</Kop>
        <ul className="max-w-4xl">
          {active.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-2 border-b border-rand py-3">
              <strong className="flex-1 basis-48 text-lg">{c.name}</strong>
              {c.city && <Fact icon="pin">{c.city}</Fact>}
              {c.staff.map((s) => <Fact key={s.username} icon="speler">{s.username}</Fact>)}
              <Fact icon="kalender">{shortDate(c.created_at)}</Fact>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
