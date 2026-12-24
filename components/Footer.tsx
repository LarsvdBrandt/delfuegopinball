import Image from "next/image";
import Link from "next/link";
import logo from "@/public/brand/logo-klein.webp";
import { getClub } from "@/lib/data";
import { HideOnTv } from "./HideOnTv";

export async function Footer() {
  const club = await getClub();
  return (
    <HideOnTv>
      <footer className="mt-24">
        <div className="vuurlijn" />
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:flex-row sm:items-center sm:px-6">
          <Image src={logo} alt="Del Fuego Pinball" className="h-28 w-auto self-start" />
          <address className="not-italic text-as">
            <strong className="text-chroom">Del Fuego Pinball</strong><br />
            {club.adres}{club.wijk && <><br />{club.wijk}</>}
            {club.email && <><br /><a className="link" href={`mailto:${club.email}`}>{club.email}</a></>}
            {club.telefoon && <><br /><a className="link" href={`tel:${club.telefoon.replace(/[^\d+]/g, "")}`}>{club.telefoon}</a></>}
          </address>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 sm:ml-auto">
            {club.instagram && <li><a className="link" href={club.instagram}>Instagram</a></li>}
            {club.facebook && <li><a className="link" href={club.facebook}>Facebook</a></li>}
            <li><Link className="link" href="/privacy">Privacy</Link></li>
            <li><Link className="link" href="/beheer" prefetch={false}>Voor de organisatie</Link></li>
          </ul>
        </div>
      </footer>
    </HideOnTv>
  );
}
