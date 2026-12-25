import type { Best, Catalog, MachineView } from "@/lib/data";
import { vertaal } from "@/lib/i18n";
import { Backglass } from "./Backglass";
import { Bronnen, Icon } from "./Icon";
import { Link } from "./Taal";

const GRID = "grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4";

/** De kaart van een kast. Overal dezelfde: voorpagina, kasten, toernooien, clubs en het register. */
function Card({ href, image, name, maker, year, here, children }: {
  href: string; image?: string | null; name: string; maker?: string | null; year?: number | null; here?: string; children?: React.ReactNode;
}) {
  return (
    <li className="op">
      <Link href={href} prefetch={false} className="plaat group flex h-full flex-col overflow-hidden">
        <span className="block overflow-hidden"><Backglass image={image} size="medium" className="aspect-[5/4] w-full transition-transform duration-500 group-hover:scale-[1.03]" /></span>
        {here && <span className="pil absolute right-2.5 top-2.5 bg-roet/80 text-goud"><Icon name="huis" />{here}</span>}
        <span className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
          <strong className="font-bold leading-snug sm:text-lg [overflow-wrap:anywhere]">{name}</strong>
          <span className="text-sm text-as">{[maker, year].filter(Boolean).join(" ")}</span>
          {children}
        </span>
      </Link>
    </li>
  );
}

const Foot = ({ icon, name, value }: { icon: "kroon" | "golf"; name?: string; value: string }) => (
  <span className="cijfers mt-auto flex flex-wrap items-center gap-x-2 pt-2 text-sm"><Icon name={icon} className="size-5 text-goud" />{name && <span className="min-w-0 truncate font-bold">{name}</span>}<span className="ml-auto text-goud">{value}</span></span>
);

// Hoeveel vakken er in de laatste rij over zijn, bij 2, 3 en 4 kolommen.
const REST2 = ["col-span-2", "col-span-1"], REST3 = ["md:col-span-3", "md:col-span-2", "md:col-span-1"], REST4 = ["lg:col-span-4", "lg:col-span-3", "lg:col-span-2", "lg:col-span-1"];

/** Onze eigen kasten, met het record of (bij pingolf) de doelscore. */
export async function MachineCards({ machines, best = [], targets = {}, more = false }: { machines: MachineView[]; best?: Best[]; targets?: Record<string, number>; more?: boolean }) {
  const { t, number } = await vertaal();
  const top = new Map<string, Best>();
  for (const b of best) if (!top.has(b.machineId)) top.set(b.machineId, b);
  return (
    <ul className={GRID}>
      {machines.map((m) => {
        const no1 = top.get(m.id);
        return (
          <Card key={m.id} href={`/kasten/${m.slug}`} image={m.info?.image} name={m.name} maker={m.manufacturer} year={m.year}>
            {targets[m.id] ? <Foot icon="golf" value={number(targets[m.id])} /> : no1 && <Foot icon="kroon" name={no1.name} value={number(no1.score)} />}
          </Card>
        );
      })}
      {more && (
        <li className={`op ${REST2[machines.length % 2]} ${REST3[machines.length % 3]} ${REST4[machines.length % 4]}`}>
          <Link href="/kasten" className="plaat group flex h-full flex-col items-start justify-center gap-4 p-5 sm:p-8">
            <span className="vakje size-12 rounded-2xl"><Icon name="zoek" className="size-6" /></span>
            <span className="grid gap-1"><strong className="text-lg leading-snug sm:text-2xl">{t("Zoek elke kast ooit gemaakt")}</strong><span className="text-as">{t("Met verhaal, regels en tips")}</span></span>
            <Icon name="pijl" className="size-5 text-as transition-transform group-hover:translate-x-1 group-hover:text-chroom" />
          </Link>
        </li>
      )}
    </ul>
  );
}

type Known = Pick<Catalog, "opdb_id" | "name" | "maker" | "year"> & { image?: string | null };

/** Kasten uit het register. Staat zo'n kast bij ons, dan gaat de link naar onze eigen. */
export async function KnownMachines({ rows, here = new Map(), full = false }: { rows: Known[]; here?: Map<string | null, string>; full?: boolean }) {
  const { t } = await vertaal();
  return (
    <ul className={GRID}>
      {rows.map((c) => (
        <Card key={c.opdb_id} href={here.has(c.opdb_id) ? `/kasten/${here.get(c.opdb_id)}` : `/register/${c.opdb_id}`} image={c.image} name={full ? c.name : c.name.replace(/ \([^)]*\)$/, "")} maker={c.maker} year={c.year}
          here={here.has(c.opdb_id) ? t("Bij ons") : undefined} />
      ))}
    </ul>
  );
}

/** Waar de kastgegevens vandaan komen. */
export async function OpdbCredit({ tips = false }: { tips?: boolean }) {
  const { t } = await vertaal();
  return <Bronnen label={t("Bronnen")} items={[["OPDB", "https://opdb.org"], ...(tips ? [["PinTips", "https://pintips.net"] as [string, string]] : [])]} />;
}
