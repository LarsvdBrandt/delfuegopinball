// Font Awesome Free 7 (https://fontawesome.com, CC BY 4.0). Open waar dat kan; van iconen die gratis alleen gevuld bestaan, tekenen we de omtrek.
import { faFacebookF, faInstagram } from "@fortawesome/free-brands-svg-icons";
import {
  faBell, faCalendarDays, faCalendarPlus, faCamera, faChartBar, faCircleDot, faClock, faCompass, faCopy, faEnvelope, faEye, faFlag, faHouse, faLightbulb, faPenToSquare, faShareFromSquare, faTrashCan, faUser,
} from "@fortawesome/free-regular-svg-icons";
import {
  faArrowRight, faArrowRightFromBracket, faArrowRotateRight, faBars, faBookOpen, faBullseye, faCheck, faChevronDown, faCodeMerge, faCrown, faDisplay, faDownload, faEuroSign, faFireFlameCurved, faGamepad, faGlobe, faGolfBallTee,
  faKey, faLink, faLocationDot, faLock, faMagnifyingGlass, faMinus, faMobileScreenButton, faPause, faPhone, faPlay, faPlus, faPrint, faQrcode, faShuffle, faSitemap, faSliders, faStopwatch, faTabletScreenButton, faTrophy, faUserGroup,
  faVolumeHigh, faVolumeXmark, faWrench, faXmark, type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";

const omtrek = (icon: IconDefinition) => ({ icon, open: true });
const P = {
  flipper: omtrek(faGamepad), bal: faCircleDot, kast: omtrek(faTabletScreenButton), beker: omtrek(faTrophy), kroon: omtrek(faCrown), vuur: omtrek(faFireFlameCurved),
  kalender: faCalendarDays, agenda: faCalendarPlus, klok: faClock, stopwatch: omtrek(faStopwatch), pin: omtrek(faLocationDot), route: faCompass,
  spelers: omtrek(faUserGroup), speler: faUser, qr: faQrcode, tv: omtrek(faDisplay), telefoon: omtrek(faMobileScreenButton), speel: omtrek(faPlay), pauze: omtrek(faPause),
  plus: faPlus, minder: faMinus, ok: faCheck, kruis: faXmark, schud: faShuffle, opnieuw: faArrowRotateRight, pijl: faArrowRight, omlaag: faChevronDown, menu: faBars,
  weg: faTrashCan, kopie: faCopy, regel: faSliders, camera: faCamera, link: faLink, download: omtrek(faDownload), deel: faShareFromSquare, print: omtrek(faPrint), potlood: faPenToSquare,
  doel: faBullseye, sleutel: omtrek(faKey), slot: omtrek(faLock), uit: faArrowRightFromBracket, mail: faEnvelope, bel: omtrek(faPhone), bericht: faBell, zoek: faMagnifyingGlass, oog: faEye,
  wereld: omtrek(faGlobe), finish: faFlag, munt: faEuroSign, schema: omtrek(faSitemap), golf: omtrek(faGolfBallTee), lamp: faLightbulb, boek: omtrek(faBookOpen), huis: faHouse, samen: faCodeMerge, grafiek: faChartBar,
  steek: omtrek(faWrench), geluid: omtrek(faVolumeHigh), stil: omtrek(faVolumeXmark), instagram: faInstagram, facebook: omtrek(faFacebookF),
} as const;

export type IconName = keyof typeof P;

export function Icon({ name, className = "size-[1.25em]" }: { name: IconName; className?: string }) {
  const it = P[name], open = "open" in it;
  const [w, h, , , path] = (open ? it.icon : it).icon;
  const size = Math.max(w, h, 512) + 48; // vierkant, met plek voor de lijn
  return (
    <svg viewBox={`${(w - size) / 2} ${(h - size) / 2} ${size} ${size}`} className={`inline-block shrink-0 ${className}`} aria-hidden
      {...(open ? { fill: "none", stroke: "currentColor", strokeWidth: 44, strokeLinejoin: "round" as const } : { fill: "currentColor" })}>
      <path d={typeof path === "string" ? path : path.join(" ")} />
    </svg>
  );
}

/** Pil met een icoon en een kort feitje, bijvoorbeeld een tijd of een aantal. */
export function Fact({ icon, children, label, className = "" }: { icon: IconName; children: React.ReactNode; label?: string; className?: string }) {
  return (
    <span className={`pil ${className}`}>
      <Icon name={icon} />
      {label && <span className="sr-only">{label}: </span>}
      <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
    </span>
  );
}

/** Rijtje pillen met waar de gegevens vandaan komen. */
export function Bronnen({ label, items, children }: { label: string; items: [name: string, href: string][]; children?: React.ReactNode }) {
  return (
    <ul aria-label={label} className="mt-6 flex flex-wrap items-center gap-2">
      {items.map(([name, href]) => <li key={name}><a className="pil" href={href} rel="noreferrer"><Icon name="link" />{name}</a></li>)}
      {children}
    </ul>
  );
}
