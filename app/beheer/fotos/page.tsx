import Image from "next/image";
import { changePhoto } from "@/app/actions/admin";
import { PhotoAlt, PhotoUpload } from "@/components/admin/PhotoUpload";
import { ActionButton } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth";
import { listPhotos } from "@/lib/data";

export default async function Photos() {
  await requireStaff();
  const photos = await listPhotos();
  return (
    <>
      <h1 className="chroom w-fit text-5xl">Foto&apos;s</h1>
      <p className="mb-6 mt-3 max-w-2xl text-as">Foto&apos;s van de zaal komen op de voorpagina. Je kunt er meerdere tegelijk kiezen, ook vanaf je telefoon.</p>
      <PhotoUpload />
      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((p) => (
          <li key={p.id} className="space-y-2">
            <Image src={p.url} alt={p.alt} width={p.width} height={p.height} sizes="22rem" className="aspect-[4/3] w-full object-cover" />
            <PhotoAlt id={p.id} alt={p.alt} />
            <ActionButton className="link" action={changePhoto.bind(null, p.id, "verwijder")} confirm="Zeker weten?">Verwijder</ActionButton>
          </li>
        ))}
      </ul>
    </>
  );
}
