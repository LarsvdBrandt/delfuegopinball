import type { Metadata } from "next";
import Image from "next/image";
import { type Slug, TABLES } from "@/components/game/tables/catalog";
import { Fact, Icon } from "@/components/Icon";
import { topScores } from "@/lib/data";
import achterglas from "./achterglas.webp";
import kast from "./kast.webp";
import { Speelhal } from "./Speelhal";

export const metadata: Metadata = { title: "Speel online", description: "Speel de online flipperkasten van Del Fuego Pinball en zet je naam op de ranglijst." };
export const revalidate = 300;

export default async function Play() {
  const lists = await Promise.all(TABLES.map((t) => topScores(10, t.slug)));
  return (
    <>
      <Speelhal scores={Object.fromEntries(TABLES.map((t, i) => [t.slug, lists[i]])) as Record<Slug, Awaited<ReturnType<typeof topScores>>>} />
      <section className="mt-24 border-y border-rand bg-kool">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-[17rem_1fr] lg:grid-cols-[20rem_1fr] lg:gap-16">
          <Image src={kast} alt="De speeltafel van Blus het vuur, met ramps, brandweerwagen en brandend clubhuis" sizes="(min-width: 1024px) 20rem, (min-width: 768px) 17rem, 90vw" className="mx-auto w-full max-w-72 rounded-xl md:max-w-none" />
          <div>
            <h2 className="kop">De hele kast op je pc</h2>
            <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-semibold">
              <Fact icon="vuur">5 branden</Fact><Fact icon="bal">3 multiballs</Fact><Fact icon="spelers">1 tot 4 spelers</Fact><Fact icon="boek">Uitleg zit erbij</Fact>
            </p>
            <Image src={achterglas} alt="Het achterglas van Blus het vuur" sizes="(min-width: 768px) 30rem, 90vw" className="mt-7 w-full max-w-md rounded-xl" />
            <div className="mt-8 flex flex-wrap gap-3">
              <a className="knop knop-vuur" href="/download/del-fuego-blus-het-vuur.zip" download><Icon name="download" />Download, 19 MB</a>
              <a className="knop" href="https://github.com/vpinball/vpinball/releases"><Icon name="link" />Visual Pinball, gratis</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
