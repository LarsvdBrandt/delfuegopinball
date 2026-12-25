import { PrintButton } from "@/components/admin/PrintButton";
import { Qr } from "@/components/Qr";
import { requireStaff } from "@/lib/auth";
import { listMachines } from "@/lib/data";
import { vertaal } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import { pad } from "@/lib/taal";

/** Vel met een QR-kaart per kast. Printen, knippen, op de kast plakken. */
export default async function QrCards() {
  const me = await requireStaff();
  const { t, taal } = await vertaal();
  const [machines, site] = await Promise.all([listMachines(me.club_id), siteUrl()]);
  return (
    <>
      <div className="mb-8 flex flex-wrap items-center gap-4 print:hidden"><h1 className="titel">{t("QR-kaarten")}</h1><PrintButton /></div>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 print:grid-cols-3 print:gap-0">
        {machines.filter((m) => m.active).map((m) => (
          <li key={m.id} className="flex break-inside-avoid flex-col items-center rounded-xl bg-white p-4 text-center text-black print:rounded-none print:border print:border-dashed print:border-neutral-400">
            <Qr url={site + pad(taal, `/kasten/${m.slug}`)} label={t("QR-code voor {kast}", { kast: m.name })} className="w-full max-w-44" />
            <strong className="mt-1 text-lg leading-tight [font-stretch:80%]">{m.name}</strong>
            <span className="text-sm">{t("Scan en vul je score in")}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
