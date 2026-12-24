import type { Metadata } from "next";
import { logout } from "@/app/actions/auth";
import { Icon } from "@/components/Icon";
import { AdminNav } from "@/components/admin/Nav";
import { requireStaff } from "@/lib/auth";

export const metadata: Metadata = { title: "Beheer", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const me = await requireStaff();
  return (
    <div className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 sm:pl-28">
        <AdminNav />
        <form action={logout} className="flex items-center gap-4 text-as"><span className="flex items-center gap-2"><Icon name="speler" />{me.display_name}</span><button className="hover:text-goud" aria-label="Uitloggen" title="Uitloggen"><Icon name="uit" className="size-6" /></button></form>
      </div>
      {children}
    </div>
  );
}
