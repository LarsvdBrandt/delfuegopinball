import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Dmd } from "@/components/Dmd";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-20 text-center">
      <Dmd lines={["TILT!", "BAL KWIJT"]} />
      <h1 className="mt-8 text-4xl">Deze pagina bestaat niet</h1>
      <Link href="/" className="knop knop-vuur mt-8"><Icon name="pijl" />Naar de voorpagina</Link>
    </div>
  );
}
