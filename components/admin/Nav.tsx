"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/Icon";

export type AdminLink = { href: string; label: string; icon: IconName; count?: number };

export function AdminNav({ links }: { links: AdminLink[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Beheer" className="flex flex-wrap gap-x-5 gap-y-1">
      {links.map(({ href, label, icon, count }) => {
        const on = href === "/beheer" ? path === href || path.startsWith("/beheer/toernooi") || path.startsWith("/beheer/nieuw") : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`flex items-center gap-2 border-b-[3px] py-2 font-bold ${on ? "border-vlam text-chroom" : "border-transparent text-as hover:text-chroom"}`}>
            <Icon name={icon} />{label}
            {Boolean(count) && <span className="cijfers grid h-6 min-w-6 place-items-center rounded-full bg-vlam px-1.5 text-sm font-extrabold text-roet">{count}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
