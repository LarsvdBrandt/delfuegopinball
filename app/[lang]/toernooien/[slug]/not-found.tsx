import { Dmd } from "@/components/Dmd";
import { Icon } from "@/components/Icon";
import { Link } from "@/components/Taal";
import { vertaal } from "@/lib/i18n";

/** Een oude link of een toernooi dat de host heeft weggehaald. */
export default async function NotFound() {
  const { t } = await vertaal();
  return (
    <div className="mx-auto max-w-2xl px-4 pt-20 text-center">
      <Dmd lines={["TILT!", t("BAL KWIJT")]} />
      <h1 className="titel mt-8">{t("Dit toernooi is er niet meer")}</h1>
      <Link href="/toernooien" className="knop knop-vuur mt-8"><Icon name="beker" />{t("Alle toernooien")}</Link>
    </div>
  );
}
