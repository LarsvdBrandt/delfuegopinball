"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import logo from "@/public/brand/logo-klein.webp";

const LINKS = [
  ["/toernooien", "Toernooien", "kalender"],
  ["/kasten", "Kasten", "kast"],
  ["/ranglijst", "Ranglijst", "beker"],
  ["/spelen", "Spelen", "flipper"],
] as const;

export function Header() {
  const path = usePathname();
  if (path.endsWith("/tv")) return null;
  return (
    <header className="print:hidden sticky top-0 z-40 border-b border-rand bg-roet/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 max-xs:px-2.5 sm:px-6 md:gap-6">
        <Link href="/" aria-label="Del Fuego Pinball, naar de voorpagina" className="shrink-0">
          <Image src={logo} alt="" className="h-14 w-auto max-xs:h-12" priority />
        </Link>
        <nav aria-label="Hoofdmenu" className="ml-auto flex items-center md:gap-2">
          {LINKS.map(([href, label, icon]) => {
            const on = path.startsWith(href) || (href === "/kasten" && path.startsWith("/register"));
            return (
              <Link key={href} href={href} aria-current={on ? "page" : undefined}
                className={`flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold transition-colors max-[23rem]:px-1.5 max-[23rem]:[font-stretch:85%] max-sm:flex-col max-sm:gap-0.5 max-sm:py-1.5 xs:px-3 sm:text-base ${on ? "bg-sintel text-chroom" : "text-as hover:text-chroom"}`}>
                <Icon name={icon} className={`size-5 ${on ? "text-vlam" : ""}`} />{label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
