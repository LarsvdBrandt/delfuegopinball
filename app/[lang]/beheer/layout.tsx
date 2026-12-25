import type { Metadata } from "next";
import { logout } from "@/app/actions/auth";
import { Fact, Icon } from "@/components/Icon";
import { AdminNav, type AdminLink } from "@/components/admin/Nav";
import { requireStaff } from "@/lib/auth";
import { db } from "@/lib/db";
import { vertaal } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await vertaal();
  return { title: t("Beheer"), robots: { index: false } };
}
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const me = await requireStaff();
  const { t } = await vertaal();
  const owner = me.role === "eigenaar";
  let pending = db().from("records").select("id, machines!inner(club_id)", { count: "exact", head: true }).eq("status", "nieuw");
  if (!owner) pending = pending.eq("machines.club_id", me.club_id);
  const faults = db().from("faults").select("id, machines!inner(club_id)", { count: "exact", head: true }).is("solved_at", null).eq("machines.club_id", me.club_id);
  const [records, broken, clubs] = await Promise.all([pending, faults, owner ? db().from("clubs").select("id", { count: "exact", head: true }).eq("status", "aangevraagd") : { count: 0 }]);
  const links: AdminLink[] = [
    { href: "/beheer", label: t("Toernooien"), icon: "beker" },
    { href: "/beheer/kasten", label: t("Kasten"), icon: "kast", count: broken.count ?? 0 },
    { href: "/beheer/scores", label: t("Scores"), icon: "kroon", count: records.count ?? 0 },
    ...(owner ? ([
      { href: "/beheer/spelers", label: t("Spelers"), icon: "spelers" }, { href: "/beheer/fotos", label: t("Foto's"), icon: "camera" },
      { href: "/beheer/clubs", label: t("Clubs"), icon: "huis", count: clubs.count ?? 0 },
    ] satisfies AdminLink[]) : []),
    { href: "/beheer/instellingen", label: t("Instellingen"), icon: "regel" },
  ];
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-14 print:max-w-none print:p-0">
      <div className="print:hidden mb-8 sm:mb-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <AdminNav links={links} />
        <form action={logout} className="flex items-center gap-2 max-sm:w-full max-sm:justify-end"><Fact icon="speler">{me.display_name}</Fact><button className="knop knop-klein" aria-label={t("Uitloggen")} title={t("Uitloggen")}><Icon name="uit" /></button></form>
      </div>
      {children}
    </div>
  );
}
