import type { Metadata } from "next";
import Image from "next/image";
import { ECHT } from "@/components/game/echt/lijst";
import { type Eigen, TABLES } from "@/components/game/tables/catalog";
import { Fact, Icon } from "@/components/Icon";
import { Kop } from "@/components/Section";
import { Link } from "@/components/Taal";
import { homeClub, listMachines, topScores } from "@/lib/data";
import { vertaal } from "@/lib/i18n";
import achterglas from "./achterglas.webp";
import kast from "./kast.webp";
import { Speelhal } from "./Speelhal";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await vertaal();
  return { title: t("Speel online"), description: t("Speel de online flipperkasten van Del Fuego Pinball en zet je naam op de ranglijst.") };
}
export const revalidate = 300;

export default async function Play() {
  const [{ t }, zaal, ...lists] = await Promise.all([vertaal(), homeClub().then((c) => listMachines(c.id)), ...TABLES.map((x) => topScores(10, x.slug))]);
  const echt = ECHT.flatMap((k) => { const m = zaal.find((x) => x.active && x.opdb_id === k.id); return m ? [{ ...k, name: m.name, href: `/kasten/${m.slug}#uitleg` }] : []; }).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <Speelhal scores={Object.fromEntries(TABLES.map((x, i) => [x.slug, lists[i]])) as Record<Eigen, Awaited<ReturnType<typeof topScores>>>} />
      {echt.length > 0 && (
        <section id="zaal" className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
          <Kop icon="kast">{t("Oefen op de kasten uit onze zaal")}</Kop>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5 lg:grid-cols-6">
            {echt.map((k) => (
              <li key={k.slug} className="op">
                <Link href={k.href} prefetch={false} className="plaat group flex h-full flex-col overflow-hidden">
                  <span className="relative block aspect-[3/4] overflow-hidden"><Image src={`/spel/${k.slug}/stil.webp`} alt="" fill sizes="(min-width: 1024px) 12rem, (min-width: 640px) 25vw, 50vw" className="object-cover object-[50%_35%] transition-transform duration-500 group-hover:scale-[1.03]" /></span>
                  <span className="flex flex-1 flex-col gap-1 p-3"><strong className="leading-snug [overflow-wrap:anywhere]">{k.name}</strong><span className="text-sm text-as">{k.year}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <Kop icon="tv">{t("De hele kast op je pc")}</Kop>
        <div className="plaat grid items-center gap-8 p-5 sm:p-8 md:grid-cols-[17rem_1fr] lg:grid-cols-[20rem_1fr] lg:gap-14">
          <Image src={kast} alt={t("De speeltafel van Blus het vuur, met ramps, brandweerwagen en brandend clubhuis")} sizes="(min-width: 1024px) 20rem, (min-width: 768px) 17rem, 90vw" className="mx-auto w-full max-w-72 rounded-xl md:max-w-none" />
          <div>
            <p className="flex flex-wrap gap-2">
              <Fact icon="vuur">{t("5 branden")}</Fact><Fact icon="bal">{t("3 multiballs")}</Fact><Fact icon="spelers">{t("1 tot 4 spelers")}</Fact><Fact icon="boek">{t("Uitleg zit erbij")}</Fact>
              <a className="pil pil-vuur" href="#verhaal"><Icon name="vuur" />{t("Lees het verhaal")}</a>
            </p>
            <Image src={achterglas} alt={t("Het achterglas van Blus het vuur")} sizes="(min-width: 768px) 30rem, 90vw" className="mt-6 w-full max-w-md rounded-xl" />
            <div className="mt-7 flex flex-wrap gap-3">
              <a className="knop knop-vuur" href="/download/del-fuego-blus-het-vuur.zip" download><Icon name="download" />{t("Download, {n} MB", { n: 19 })}</a>
              <a className="knop" href="https://github.com/vpinball/vpinball/releases"><Icon name="link" />{t("Visual Pinball, gratis")}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
