import { Link } from "@/components/Taal";
import { Icon } from "@/components/Icon";
import { Dmd } from "@/components/Dmd";
import { vertaal } from "@/lib/i18n";

export default async function NotFound() {
  const { t } = await vertaal();
  return (
    <div className="mx-auto max-w-2xl px-4 pt-20 text-center">
      <Dmd lines={["TILT!", t("BAL KWIJT")]} />
      <h1 className="titel mt-8">{t("Deze pagina bestaat niet")}</h1>
      <Link href="/" className="knop knop-vuur mt-8"><Icon name="pijl" />{t("Naar de voorpagina")}</Link>
    </div>
  );
}
