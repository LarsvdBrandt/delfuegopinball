import type { Club } from "@/lib/data";
import { Icon } from "./Icon";

/** Adres, tijden en route van een club. */
export function Contact({ club }: { club: Club }) {
  const icon = "mt-1 size-7 text-vlam";
  const where = club.address || club.city;
  return (
    <div className="flex flex-wrap items-end justify-between gap-8 border-y-4 border-rand py-8">
      <address className="grid gap-3 text-xl not-italic sm:text-2xl">
        <span className="flex gap-3"><Icon name="pin" className={icon} /><span className="font-bold">{where}{club.area && <><br />{club.area}</>}</span></span>
        {club.hours && <span className="flex gap-3"><Icon name="klok" className={icon} /><span className="whitespace-pre-line">{club.hours}</span></span>}
        {club.phone && <span className="flex gap-3"><Icon name="bel" className={icon} /><a className="link" href={`tel:${club.phone.replace(/[^\d+]/g, "")}`}>{club.phone}</a></span>}
        {club.email && <span className="flex gap-3"><Icon name="mail" className={icon} /><a className="link" href={`mailto:${club.email}`}>{club.email}</a></span>}
        {club.website && <span className="flex gap-3"><Icon name="link" className={icon} /><a className="link" href={club.website}>{new URL(club.website).hostname}</a></span>}
      </address>
      <a className="knop knop-vuur" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${club.name}, ${where}`)}`}><Icon name="route" />Route</a>
    </div>
  );
}
