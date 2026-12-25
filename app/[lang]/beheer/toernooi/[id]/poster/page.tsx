import Image from "next/image";
import { Link } from "@/components/Taal";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/admin/PrintButton";
import { Icon, type IconName } from "@/components/Icon";
import { Qr } from "@/components/Qr";
import { FORMAT_ICON } from "@/lib/formaticon";
import { requireStaff } from "@/lib/auth";
import { getTournament } from "@/lib/data";
import { db, must } from "@/lib/db";
import { isSolo } from "@/lib/engine";
import { FORMATS } from "@/lib/format";
import { vertaal } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import { pad } from "@/lib/taal";
import logo from "@/public/brand/logo.webp";

/** Twee vellen A4: een om mensen uit te nodigen, een voor bij de kasten. */
export default async function Poster({ params }: PageProps<"/[lang]/beheer/toernooi/[id]/poster">) {
  const me = await requireStaff();
  const { t, taal, longDate, clock } = await vertaal();
  const event = await getTournament({ id: (await params).id });
  if (!event || (me.role !== "eigenaar" && event.club_id !== me.club_id)) notFound();
  const [club, site] = await Promise.all([db().from("clubs").select("name, slug, address, city").eq("id", event.club_id).single().then(must), siteUrl()]);
  const home = club.slug === "del-fuego"; // andere clubs krijgen hun eigen naam in plaats van ons logo
  const top = home ? <Image src={logo} alt="Del Fuego Pinball" className="mx-auto h-[36cqw] w-auto" loading="eager" /> : <p className="px-[5cqw] py-[6cqw] text-[9cqw] font-extrabold leading-none text-white [font-stretch:80%]">{club.name}</p>;
  const size = event.name.length > 52 ? "text-[6cqw]" : event.name.length > 28 ? "text-[8cqw]" : "text-[10.5cqw]";
  const steps: [IconName, string][] = [["telefoon", t("Scan")], ["speler", t("Kies je naam")], isSolo(event.format) ? ["kroon", t("Vul je score in")] : ["ok", t("Tik de winnaar aan")]];
  return (
    <>
      <div className="mb-8 flex flex-wrap items-center gap-4 print:hidden">
        <h1 className="titel">{t("Posters")}</h1><PrintButton />
        <Link className="knop" href={`/beheer/toernooi/${event.id}`}>{t("Terug")}</Link>
      </div>
      <div className="grid gap-6 md:grid-cols-2 print:block">
        <Sheet top={top}>
          <h2 className={`${size} [overflow-wrap:anywhere]`}>{event.name}</h2>
          <ul className="mt-[3.5cqw] flex flex-wrap justify-center gap-x-[5cqw] gap-y-[0.8cqw] text-[3.8cqw] font-bold">
            <Line icon="kalender">{longDate(event.starts_at)}</Line>
            <Line icon="klok">{t("{tijd} uur", { tijd: clock(event.starts_at) })}</Line>
            <Line icon={FORMAT_ICON[event.format]}>{t(FORMATS[event.format].name)}</Line>
            {event.fee && <Line icon="munt">{event.fee}</Line>}
            <Line icon="pin">{club.address || club.city}</Line>
          </ul>
          <div className="mt-auto flex items-center gap-[5cqw]">
            <Qr url={site + pad(taal, `/toernooien/${event.slug}`)} label={t("QR-code om je aan te melden")} className="w-[36cqw]" />
            <p className="whitespace-pre-line text-left text-[8.5cqw] font-extrabold leading-none [font-stretch:80%]">{t("Scan\nen doe\nmee")}</p>
          </div>
        </Sheet>
        <Sheet>
          <h2 className="mt-[2cqw] text-[12.5cqw]">{t("Uitslag invullen")}</h2>
          <Qr url={site + pad(taal, `/scoor/${event.score_key}`)} label={t("QR-code om een uitslag in te vullen")} className="mt-[2cqw] w-[62cqw]" />
          <ol className="mt-[2cqw] grid gap-[2.5cqw] text-[6cqw] font-extrabold">
            {steps.map(([icon, text]) => <li key={text} className="flex items-center gap-[3cqw]"><Icon name={icon} className="size-[8cqw] text-[#d94f00]" />{text}</li>)}
          </ol>
          <p className="mt-auto text-[3.6cqw] font-bold">{event.name}</p>
        </Sheet>
      </div>
    </>
  );
}

const Sheet = ({ top, children }: { top?: React.ReactNode; children: React.ReactNode }) => (
  <section className="vel">
    <div className="flex h-full flex-col text-center">
      {top && <div className="border-b-[1.2cqw] border-[#ff6a00] bg-black py-[3cqw]">{top}</div>}
      <div className="flex min-h-0 flex-1 flex-col items-center px-[6cqw] pb-[5cqw] pt-[5cqw]">{children}</div>
    </div>
  </section>
);
const Line = ({ icon, children }: { icon: IconName; children: React.ReactNode }) => <li className="flex items-center gap-[1.5cqw]"><Icon name={icon} className="size-[5cqw] text-[#d94f00]" />{children}</li>;
