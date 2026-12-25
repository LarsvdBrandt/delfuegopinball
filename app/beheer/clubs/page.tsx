import { notFound } from "next/navigation";
import { ClubRequests } from "@/components/admin/ClubRequests";
import { requireStaff } from "@/lib/auth";
import { db, must } from "@/lib/db";
import { countryName, shortDate } from "@/lib/format";

export default async function ClubsAdmin() {
  if ((await requireStaff()).role !== "eigenaar") notFound();
  const clubs = must(await db().from("clubs").select("*, staff(username, display_name)").order("created_at"));
  const asked = clubs.filter((c) => c.status === "aangevraagd"), active = clubs.filter((c) => c.status === "actief");
  return (
    <div className="space-y-12">
      <h1 className="chroom w-fit text-5xl">Clubs</h1>
      <section>
        <h2 className="mb-4 text-3xl">Aanvragen</h2>
        <ClubRequests rows={asked.map((c) => ({ id: c.id, name: c.name, place: `${c.city}, ${countryName(c.country)}`, contact: c.contact_name, email: c.contact_email }))} />
      </section>
      <section>
        <h2 className="mb-4 text-3xl">Actief</h2>
        <ul className="max-w-3xl">
          {active.map((c) => (
            <li key={c.id} className="flex flex-wrap items-baseline gap-x-5 border-b-2 border-rand py-3">
              <strong className="flex-1 basis-48 text-lg">{c.name}</strong><span className="text-as">{c.city}</span>
              <span className="text-as">{c.staff.map((s) => s.username).join(", ")}</span><span className="text-sm text-as">{shortDate(c.created_at)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
