import type { Club } from "@/lib/data";
import { vertaal } from "@/lib/i18n";
import { Icon, type IconName } from "./Icon";

/** Adres, tijden en route van een club. */
export async function Contact({ club }: { club: Club }) {
  const { t } = await vertaal();
  const where = club.address || club.city;
  const links: [IconName, string, string][] = [
    ...(club.phone ? [["bel", `tel:${club.phone.replace(/[^\d+]/g, "")}`, club.phone] as [IconName, string, string]] : []),
    ...(club.email ? [["mail", `mailto:${club.email}`, club.email] as [IconName, string, string]] : []),
    ...(club.website ? [["link", club.website, new URL(club.website).hostname] as [IconName, string, string]] : []),
  ];
  return (
    <div className="plaat flex flex-wrap items-center justify-between gap-6 p-5 sm:p-7">
      <address className="grid gap-4 text-lg not-italic">
        <span className="flex items-center gap-4"><span className="vakje"><Icon name="pin" className="size-[1.125rem]" /></span><span className="font-bold leading-snug">{where}{club.area && <><br />{club.area}</>}</span></span>
        {club.hours && <span className="flex items-center gap-4"><span className="vakje"><Icon name="klok" className="size-[1.125rem]" /></span><span className="whitespace-pre-line leading-snug">{club.hours}</span></span>}
        {links.length > 0 && <span className="flex flex-wrap gap-2">{links.map(([icon, href, text]) => <a key={href} className="pil pil-groot" href={href}><Icon name={icon} />{text}</a>)}</span>}
      </address>
      <a className="knop" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${club.name}, ${where}`)}`}><Icon name="route" />{t("Route")}</a>
    </div>
  );
}
