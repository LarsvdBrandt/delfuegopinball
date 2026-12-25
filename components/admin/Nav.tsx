"use client";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/Icon";
import { Link, useTaal } from "@/components/Taal";
import { zonderTaal } from "@/lib/taal";

export type AdminLink = { href: string; label: string; icon: IconName; count?: number };

export function AdminNav({ links }: { links: AdminLink[] }) {
  const path = zonderTaal(usePathname()), { t } = useTaal();
  return (
    <nav aria-label={t("Beheer")} className="grid w-full grid-cols-4 gap-1 sm:flex sm:w-auto sm:flex-wrap">
      {links.map(({ href, label, icon, count }) => {
        const on = href === "/beheer" ? path === href || path.startsWith("/beheer/toernooi") || path.startsWith("/beheer/nieuw") : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`relative flex flex-col items-center gap-1 rounded-2xl py-2 text-xs font-medium transition-colors max-sm:[font-stretch:80%] sm:h-10 sm:flex-row sm:gap-2 sm:rounded-full sm:px-3.5 sm:py-0 sm:text-[0.9375rem] ${on ? "bg-white/10 text-chroom" : "text-as hover:text-chroom"}`}>
            <Icon name={icon} className={`size-5 sm:size-[1.125rem] ${on ? "text-vlam" : ""}`} />{label}
            {Boolean(count) && <span className="cijfers grid h-5 min-w-5 max-sm:absolute max-sm:right-2 max-sm:top-0 place-items-center rounded-full bg-vlam px-1.5 text-xs font-bold text-roet">{count}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
