"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/Icon";

export type AdminLink = { href: string; label: string; icon: IconName; count?: number };

export function AdminNav({ links }: { links: AdminLink[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Beheer" className="grid w-full grid-cols-4 gap-1 sm:flex sm:w-auto sm:flex-wrap sm:gap-x-5">
      {links.map(({ href, label, icon, count }) => {
        const on = href === "/beheer" ? path === href || path.startsWith("/beheer/toernooi") || path.startsWith("/beheer/nieuw") : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`relative flex flex-col items-center gap-1 border-b-[3px] py-2 text-xs font-bold sm:flex-row sm:gap-2 sm:text-base ${on ? "border-vlam text-chroom" : "border-transparent text-as hover:text-chroom"}`}>
            <Icon name={icon} className="size-6 sm:size-5" />{label}
            {Boolean(count) && <span className="cijfers grid h-6 min-w-6 max-sm:absolute max-sm:right-2 max-sm:top-0 place-items-center rounded-full bg-vlam px-1.5 text-sm font-extrabold text-roet">{count}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
