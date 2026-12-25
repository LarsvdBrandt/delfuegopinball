import type { Club } from "@/lib/data";
import { Icon } from "./Icon";

/** Adres, tijden en route van een club. */
export function Contact({ club }: { club: Club }) {
  const icon = "mt-0.5 size-6 text-vlam";
  const where = club.address || club.city;
  return (
    <div className="plaat flex flex-wrap items-center justify-between gap-6 p-5 sm:p-7">
      <address className="grid gap-3 text-lg not-italic">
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
