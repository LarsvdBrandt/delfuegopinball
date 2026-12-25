"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/Icon";

export type AdminLink = { href: string; label: string; icon: IconName; count?: number };

export function AdminNav({ links }: { links: AdminLink[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Beheer" className="grid w-full grid-cols-4 gap-1 sm:flex sm:w-auto sm:flex-wrap">
      {links.map(({ href, label, icon, count }) => {
        const on = href === "/beheer" ? path === href || path.startsWith("/beheer/toernooi") || path.startsWith("/beheer/nieuw") : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`relative flex flex-col items-center gap-1 rounded-lg py-2 text-xs font-semibold transition-colors sm:flex-row sm:gap-2 sm:px-3 sm:text-[0.9375rem] ${on ? "bg-sintel text-chroom" : "text-as hover:text-chroom"}`}>
            <Icon name={icon} className={`size-5 ${on ? "text-vlam" : ""}`} />{label}
            {Boolean(count) && <span className="cijfers grid h-5 min-w-5 max-sm:absolute max-sm:right-2 max-sm:top-0 place-items-center rounded-full bg-vlam px-1.5 text-xs font-bold text-roet">{count}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
