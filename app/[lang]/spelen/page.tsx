import type { Metadata } from "next";
import Image from "next/image";
import { type Slug, TABLES } from "@/components/game/tables/catalog";
import { Fact, Icon } from "@/components/Icon";
import { Kop } from "@/components/Section";
import { topScores } from "@/lib/data";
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
  const [{ t }, ...lists] = await Promise.all([vertaal(), ...TABLES.map((x) => topScores(10, x.slug))]);
  return (
    <>
      <Speelhal scores={Object.fromEntries(TABLES.map((x, i) => [x.slug, lists[i]])) as Record<Slug, Awaited<ReturnType<typeof topScores>>>} />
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
