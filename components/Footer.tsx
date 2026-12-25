import Image from "next/image";
import Link from "next/link";
import logo from "@/public/brand/logo-klein.webp";
import { homeClub } from "@/lib/data";
import { Icon } from "./Icon";
import { HideOnTv } from "./HideOnTv";

export async function Footer() {
  const club = await homeClub();
  return (
    <HideOnTv>
      <footer className="mt-20 border-t border-rand text-[0.9375rem] print:hidden">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
          <Image src={logo} alt="Del Fuego Pinball" className="h-20 w-auto self-start" />
          <address className="not-italic text-as">
            <strong className="text-chroom">Del Fuego Pinball</strong><br />
            {club.address}{club.area && <><br />{club.area}</>}
          </address>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 sm:ml-auto">
            {club.instagram && <li><a className="hover:text-chroom" href={club.instagram} aria-label="Instagram"><Icon name="instagram" className="size-6" /></a></li>}
            {club.facebook && <li><a className="hover:text-chroom" href={club.facebook} aria-label="Facebook"><Icon name="facebook" className="size-6" /></a></li>}
            <li><Link className="text-as hover:text-chroom" href="/clubs">Clubs</Link></li>
            <li><Link className="text-as hover:text-chroom" href="/privacy">Privacy</Link></li>
            <li><Link className="flex items-center gap-2 text-as hover:text-chroom" href="/beheer" prefetch={false}><Icon name="slot" />Beheer</Link></li>
          </ul>
        </div>
      </footer>
    </HideOnTv>
  );
}
