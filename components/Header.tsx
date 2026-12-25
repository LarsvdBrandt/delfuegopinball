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
    <header className="print:hidden sticky top-0 z-40 bg-roet">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 max-xs:px-2.5 sm:px-6 md:gap-6">
        <Link href="/" aria-label="Del Fuego Pinball, naar de voorpagina" className="relative z-10 mt-6 shrink-0 sm:mt-9 transition-transform hover:scale-105">
          <Image src={logo} alt="" className="h-20 w-auto max-xs:h-[4.5rem] sm:h-24" priority />
        </Link>
        <nav aria-label="Hoofdmenu" className="ml-auto flex items-center md:gap-2">
          {LINKS.map(([href, label, icon]) => {
            const on = path.startsWith(href) || (href === "/kasten" && path.startsWith("/register"));
            return (
              <Link key={href} href={href} aria-current={on ? "page" : undefined}
                className={`flex items-center gap-2 px-2 py-2 text-sm font-extrabold max-[23rem]:px-1 max-[23rem]:text-xs [font-stretch:80%] max-sm:flex-col max-sm:gap-0.5 xs:px-3 sm:text-base md:text-lg ${on ? "text-goud" : "text-chroom hover:text-goud"}`}>
                <Icon name={icon} className="size-6" />{label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="vuurlijn" />
    </header>
  );
}
