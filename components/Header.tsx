"use client";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { pad, zonderTaal } from "@/lib/taal";
import logo from "@/public/brand/logo-klein.webp";
import { Icon } from "./Icon";
import { Link, useTaal } from "./Taal";
import { Zoeker } from "./Zoeker";

const LINKS = [["/kasten", "Kasten", "kast"], ["/ranglijst", "Ranglijst", "beker"], ["/spelen", "Spelen", "flipper"]] as const;

/** Zwevende balk, even breed als de inhoud van de pagina. Hij neemt bovenaan 4,25rem in (vanaf sm 4,75rem); de voorpagina loopt erachter door. */
export function Header() {
  const path = zonderTaal(usePathname()), { t } = useTaal();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLElement>(null);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const shut = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("pointerdown", shut);
    addEventListener("keydown", shut);
    return () => { removeEventListener("pointerdown", shut); removeEventListener("keydown", shut); };
  }, [open]);
  if (path.endsWith("/tv")) return null;
  const here = (href: string) => path.startsWith(href) || (href === "/kasten" && path.startsWith("/register"));
  return (
    <header className="pointer-events-none sticky top-3 z-40 mx-auto mt-3 w-full max-w-7xl px-4 sm:top-5 sm:mt-5 sm:px-6 print:hidden">
      <nav ref={box} aria-label={t("Hoofdmenu")} className="balk pointer-events-auto relative flex h-14 items-center gap-1 pl-2 pr-1.5 sm:gap-1.5 sm:pl-4 sm:pr-2">
        <Link href="/" aria-label={t("Del Fuego Pinball, naar de voorpagina")} className="mr-auto flex shrink-0 items-center gap-2.5 rounded-xl md:mr-3 lg:mr-6">
          <Image src={logo} alt="" className="h-11 w-auto max-xs:h-10" priority />
          <span className="font-bold tracking-tight max-lg:hidden">Del Fuego</span>
        </Link>
        {LINKS.map(([href, label, icon]) => (
          <Link key={href} href={href} aria-current={here(href) ? "page" : undefined}
            className={`flex h-10 items-center gap-2 rounded-full px-3.5 text-[0.9375rem] font-medium transition-colors max-md:hidden ${here(href) ? "bg-white/10 text-chroom" : "text-as hover:text-chroom"}`}>
            <Icon name={icon} className={`size-[1.125rem] ${here(href) ? "text-vlam" : ""}`} />{t(label)}
          </Link>
        ))}
        <span className="flex-1 max-md:hidden" />
        <Zoeker />
        <Talen path={path} />
        <Link href="/toernooien" aria-current={here("/toernooien") ? "page" : undefined} className="knop knop-vuur knop-klein ml-0.5 min-h-10! max-xs:px-3.5!">
          <Icon name="kalender" className="size-[1.125rem] max-xs:hidden" />{t("Toernooien")}
        </Link>
        <button type="button" aria-expanded={open} aria-controls="menu" aria-label={t(open ? "Sluit het menu" : "Open het menu")} onClick={() => setOpen(!open)}
          className="grid size-10 place-items-center rounded-full text-chroom hover:bg-white/10 md:hidden"><Icon name={open ? "kruis" : "menu"} className="size-5" /></button>
        <ul id="menu" hidden={!open} className="balk binnen absolute inset-x-0 top-[calc(100%+0.5rem)] grid gap-1 p-2 md:hidden">
          {LINKS.map(([href, label, icon]) => (
            <li key={href}>
              <Link href={href} aria-current={here(href) ? "page" : undefined} className={`flex min-h-13 items-center gap-3.5 rounded-2xl px-2.5 text-lg font-semibold ${here(href) ? "bg-white/10" : "active:bg-white/10"}`}>
                <span className="vakje"><Icon name={icon} className="size-[1.125rem]" /></span>{t(label)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

/** NL of EN. Je blijft op dezelfde pagina, met dezelfde zoekopdracht. */
function Talen({ path }: { path: string }) {
  const { taal } = useTaal(), other = taal === "nl" ? "en" : "nl", href = pad(other, path);
  return (
    <a href={href} hrefLang={other} lang={other} aria-label={taal === "nl" ? "Switch to English" : "Naar het Nederlands"}
      onClick={(e) => { e.currentTarget.href = href + location.search + location.hash; }}
      className="flex h-9 shrink-0 items-center rounded-full border border-white/10 bg-white/5 p-[3px] text-xs font-bold tracking-wide transition-colors hover:border-white/25">
      {(["nl", "en"] as const).map((l) => <span key={l} aria-hidden className={`grid h-full place-items-center rounded-full px-2 ${l === taal ? "bg-chroom text-roet" : "text-as"}`}>{l.toUpperCase()}</span>)}
    </a>
  );
}
