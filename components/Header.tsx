"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import logo from "@/public/brand/logo-klein.webp";

const LINKS = [
  ["/toernooien", "Toernooien"],
  ["/ranglijst", "Ranglijst"],
  ["/spelen", "Spelen"],
] as const;

export function Header() {
  const path = usePathname();
  if (path.endsWith("/tv")) return null;
  return (
    <header className="sticky top-0 z-40 bg-roet/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-6 sm:px-6">
        <Link href="/" aria-label="Del Fuego Pinball, naar de voorpagina" className="relative z-10 mt-6 shrink-0 sm:mt-9 transition-transform hover:scale-105">
          <Image src={logo} alt="" className="h-20 w-auto sm:h-24" priority />
        </Link>
        <nav aria-label="Hoofdmenu" className="ml-auto flex items-center sm:gap-2">
          {LINKS.map(([href, label]) => {
            const on = path.startsWith(href);
            return (
              <Link key={href} href={href} aria-current={on ? "page" : undefined}
                className={`px-2 py-3 text-[0.98rem] font-extrabold italic [font-stretch:80%] xs:px-3 sm:text-lg ${on ? "text-goud" : "text-chroom hover:text-goud"}`}>
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="vuurlijn" />
    </header>
  );
}
