"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import logo from "@/public/brand/logo-klein.webp";

// De laatste is de oranje knop: daar draait het om.
const LINKS = [
  ["/kasten", "Kasten", "kast"],
  ["/ranglijst", "Ranglijst", "beker"],
  ["/spelen", "Spelen", "flipper"],
  ["/toernooien", "Toernooien", "kalender"],
] as const;

/** Zwevende balk. Hij neemt bovenaan 4,25rem in (vanaf sm 4,75rem); de voorpagina loopt erachter door. */
export function Header() {
  const path = usePathname();
  if (path.endsWith("/tv")) return null;
  return (
    <header className="pointer-events-none sticky top-3 z-40 mt-3 flex justify-center px-3 sm:top-5 sm:mt-5 sm:px-4 print:hidden">
      <nav aria-label="Hoofdmenu" className="balk pointer-events-auto flex h-14 w-full max-w-[45rem] items-center gap-1 pl-2 pr-1.5 sm:pl-3 sm:pr-2">
        <Link href="/" aria-label="Del Fuego Pinball, naar de voorpagina" className="mr-auto flex shrink-0 items-center gap-2.5 rounded-xl">
          <Image src={logo} alt="" className="h-11 w-auto max-xs:h-10" priority />
          <span className="font-bold tracking-tight max-sm:hidden">Del Fuego</span>
        </Link>
        {LINKS.map(([href, label, icon], i) => {
          const on = path.startsWith(href) || (href === "/kasten" && path.startsWith("/register")), main = i === LINKS.length - 1;
          return (
            <Link key={href} href={href} aria-current={on ? "page" : undefined}
              className={`flex items-center gap-2 rounded-xl px-2.5 text-[0.9375rem] font-semibold transition-colors max-sm:h-11 max-sm:flex-col max-sm:justify-center max-sm:gap-0 max-sm:text-[0.6875rem] max-sm:leading-tight max-[23rem]:px-1.5 sm:h-10 sm:px-3 ${
                main ? "bg-vlam text-[#1a0700] hover:bg-[#ff8330] sm:ml-2 sm:px-4" : on ? "bg-white/10 text-chroom" : "text-as hover:text-chroom"}`}>
              <Icon name={icon} className={`size-5 ${on && !main ? "text-vlam" : ""}`} />{label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
