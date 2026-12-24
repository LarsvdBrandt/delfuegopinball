"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [["/beheer", "Toernooien"], ["/beheer/kasten", "Kasten"], ["/beheer/fotos", "Foto's"], ["/beheer/instellingen", "Instellingen"]] as const;

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Beheer" className="flex flex-wrap gap-x-5 gap-y-1">
      {LINKS.map(([href, label]) => {
        const on = href === "/beheer" ? path === href || path.startsWith("/beheer/toernooi") || path.startsWith("/beheer/nieuw") : path.startsWith(href);
        return <Link key={href} href={href} aria-current={on ? "page" : undefined}
          className={`border-b-[3px] py-2 font-bold ${on ? "border-vlam text-chroom" : "border-transparent text-as hover:text-chroom"}`}>{label}</Link>;
      })}
    </nav>
  );
}
