import Image from "next/image";
import { notFound } from "next/navigation";
import { changePhoto } from "@/app/actions/admin";
import { PhotoAlt, PhotoUpload } from "@/components/admin/PhotoUpload";
import { ActionButton } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { requireStaff } from "@/lib/auth";
import { listPhotos } from "@/lib/data";
import { vertaal } from "@/lib/i18n";

export default async function Photos() {
  if ((await requireStaff()).role !== "eigenaar") notFound();
  const { t } = await vertaal();
  const photos = await listPhotos();
  return (
    <>
      <h1 className="titel mb-6">{t("Foto's")}</h1>
      <PhotoUpload />
      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((p) => (
          <li key={p.id} className="space-y-2">
            <Image src={p.url} alt={p.alt} width={p.width} height={p.height} sizes="22rem" className="aspect-[4/3] w-full rounded-xl object-cover" />
            <PhotoAlt id={p.id} alt={p.alt} />
            <ActionButton className="knop knop-klein" action={changePhoto.bind(null, p.id, "verwijder")} confirm={t("Zeker weten?")}><Icon name="weg" />{t("Verwijder")}</ActionButton>
          </li>
        ))}
      </ul>
    </>
  );
}
