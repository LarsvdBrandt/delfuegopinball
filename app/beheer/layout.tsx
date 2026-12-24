import type { Metadata } from "next";
import { logout } from "@/app/actions/auth";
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
        <form action={logout} className="text-as">{me.display_name} <button className="link ml-2">Uitloggen</button></form>
      </div>
      {children}
    </div>
  );
}
