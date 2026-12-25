import type { Catalog } from "@/lib/data";
import { Fact, Icon, type IconName } from "./Icon";

const KIND: Record<string, string> = { em: "Elektromechanisch", ss: "Elektronisch", me: "Mechanisch", dmd: "Dotmatrix", lcd: "LCD-scherm" };
const LINKS: [string, string, IconName][] = [["uitleg", "Uitleg voor beginners", "boek"], ["regels", "Alle regels", "regel"], ["kaart", "Spelkaart", "download"]];

export function MachineFacts({ info, maker, year }: { info: Catalog | null; maker: string | null; year: number | null }) {
  const kind = KIND[info?.display ?? ""] ?? KIND[info?.kind ?? ""];
  return (
    <p className="mt-5 flex flex-wrap gap-x-7 gap-y-2 text-lg font-bold">
      {maker && <Fact icon="kast">{maker}</Fact>}
      {year && <Fact icon="kalender">{year}</Fact>}
      {info?.players && <Fact icon="spelers" label="Spelers">{info.players}</Fact>}
      {kind && <Fact icon="tv">{kind}</Fact>}
      {info?.designer && <Fact icon="potlood" label="Ontwerp">{info.designer}</Fact>}
    </p>
  );
}

export function MachineLinks({ info }: { info: Catalog | null }) {
  const links = (info?.links ?? {}) as Record<string, string>;
  const shown = LINKS.filter(([k]) => links[k]);
  if (!shown.length) return null;
  return (
    <div className="flex flex-wrap gap-3">
      {shown.map(([k, label, icon]) => <a key={k} className="knop knop-klein" href={links[k]} rel="noreferrer"><Icon name={icon} />{label}</a>)}
    </div>
  );
}

export function Tips({ tips }: { tips: { id: number; text: string }[] }) {
  if (!tips.length) return null;
  return (
    <section>
      <h2 className="mb-4 flex items-center gap-3 text-3xl"><Icon name="lamp" className="size-8 text-vlam" />Tips</h2>
      <ul className="kaart grid gap-3 p-5" lang="en">
        {tips.map((t) => <li key={t.id} className="flex gap-3"><Icon name="bal" className="mt-1 size-5 text-gloed" /><span className="min-w-0 [overflow-wrap:anywhere]">{t.text}</span></li>)}
      </ul>
      <p className="mt-3 text-sm text-as">Tips van spelers op <a className="link" href="https://pintips.net">PinTips</a></p>
    </section>
  );
}
