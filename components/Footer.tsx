import Image from "next/image";
import { homeClub } from "@/lib/data";
import { vertaal } from "@/lib/i18n";
import logo from "@/public/brand/logo-klein.webp";
import { HideOnTv } from "./HideOnTv";
import { Icon } from "./Icon";
import { Link } from "./Taal";

export async function Footer() {
  const [club, { t }] = await Promise.all([homeClub(), vertaal()]);
  return (
    <HideOnTv>
      <footer className="mt-24 border-t border-white/8 print:hidden">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6">
          <Image src={logo} alt="Del Fuego Pinball" className="h-20 w-auto self-start" />
          <address className="text-[0.9375rem] not-italic text-as">
            <strong className="text-chroom">Del Fuego Pinball</strong><br />
            {club.address}{club.area && <><br />{club.area}</>}
          </address>
          <ul className="flex flex-wrap items-center gap-2 sm:ml-auto">
            {club.instagram && <li><a className="pil pil-groot" href={club.instagram}><Icon name="instagram" />Instagram</a></li>}
            {club.facebook && <li><a className="pil pil-groot" href={club.facebook}><Icon name="facebook" />Facebook</a></li>}
            <li><Link className="pil pil-groot" href="/clubs"><Icon name="huis" />Clubs</Link></li>
            <li><Link className="pil pil-groot" href="/privacy"><Icon name="oog" />Privacy</Link></li>
            <li><Link className="pil pil-groot" href="/beheer" prefetch={false}><Icon name="slot" />{t("Beheer")}</Link></li>
          </ul>
        </div>
      </footer>
    </HideOnTv>
  );
}
