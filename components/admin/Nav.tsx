"use client";
import { Icon } from "@/components/Icon";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [["/beheer", "Toernooien", "beker"], ["/beheer/kasten", "Kasten", "kast"], ["/beheer/fotos", "Foto's", "camera"], ["/beheer/instellingen", "Instellingen", "regel"]] as const;

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Beheer" className="flex flex-wrap gap-x-5 gap-y-1">
      {LINKS.map(([href, label, icon]) => {
        const on = href === "/beheer" ? path === href || path.startsWith("/beheer/toernooi") || path.startsWith("/beheer/nieuw") : path.startsWith(href);
        return <Link key={href} href={href} aria-current={on ? "page" : undefined}
          className={`flex items-center gap-2 border-b-[3px] py-2 font-bold ${on ? "border-vlam text-chroom" : "border-transparent text-as hover:text-chroom"}`}><Icon name={icon} />{label}</Link>;
      })}
    </nav>
  );
}
