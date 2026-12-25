import type { Catalog } from "@/lib/data";
import { vertaal } from "@/lib/i18n";
import { verhaalVan } from "@/lib/verhalen";
import { Bronnen, Fact, Icon, type IconName } from "./Icon";
import { Kop } from "./Section";

const KIND: Record<string, string> = { em: "Elektromechanisch", ss: "Elektronisch", me: "Mechanisch", dmd: "Dotmatrix", lcd: "LCD-scherm" };
const LINKS: [string, string, IconName][] = [["uitleg", "Uitleg voor beginners", "boek"], ["regels", "Alle regels", "regel"], ["kaart", "Spelkaart", "download"]];

export async function MachineFacts({ info, maker, year }: { info: Catalog | null; maker: string | null; year: number | null }) {
  const { t } = await vertaal();
  const kind = KIND[info?.display ?? ""] ?? KIND[info?.kind ?? ""];
  return (
    <p className="mt-5 flex flex-wrap gap-2">
      {maker && <Fact icon="kast">{maker}</Fact>}
      {year && <Fact icon="kalender">{year}</Fact>}
      {info?.players && <Fact icon="spelers" label={t("Spelers")}>{info.players}</Fact>}
      {kind && <Fact icon="tv">{t(kind)}</Fact>}
      {info?.designer && <Fact icon="potlood" label={t("Ontwerp")}>{info.designer}</Fact>}
    </p>
  );
}

export async function MachineLinks({ info }: { info: Catalog | null }) {
  const links = (info?.links ?? {}) as Record<string, string>;
  const shown = LINKS.filter(([k]) => links[k]);
  if (!shown.length) return null;
  const { t } = await vertaal();
  return (
    <div className="flex flex-wrap gap-3">
      {shown.map(([k, label, icon]) => <a key={k} className="knop knop-klein" href={links[k]} rel="noreferrer"><Icon name={icon} />{t(label)}</a>)}
    </div>
  );
}

export async function Tips({ tips }: { tips: { id: number; text: string }[] }) {
  if (!tips.length) return null;
  const { t } = await vertaal();
  return (
    <section>
      <Kop icon="lamp">{t("Tips van spelers")}</Kop>
      <ul className="plaat grid gap-3 p-5" lang="en">
        {tips.map((x) => <li key={x.id} className="flex gap-3"><Icon name="bal" className="mt-0.5 size-5 text-vlam" /><span className="min-w-0 [overflow-wrap:anywhere]">{x.text}</span></li>)}
      </ul>
      <Bronnen label={t("Bronnen")} items={[["PinTips", "https://pintips.net"]]} />
    </section>
  );
}

// Voor kasten zonder eigen verhaal: wat voor soort kast is het, en waar let je dan op?
const HOW: Record<string, string> = {
  me: "Helemaal mechanisch, zonder computer. Het draait om een goed schot.",
  em: "Vol relais en belletjes, zonder computer. Raak wat brandt, daar zitten de punten.",
  ss: "Met een computer erin. Maak een rij lampen vol, dan gaat er vaak een vak open voor een extra bal of een multiball.",
  dmd: "Met een puntjesscherm dat vertelt wat je moet doen. Kijk na elk schot even omhoog.",
  lcd: "Een moderne kast. Het scherm vertelt een verhaal en laat zien welk schot je nodig hebt.",
};

/** Hoe de kast tot stand kwam en wat je erop moet doen. */
export async function Story({ info, name }: { info: Catalog | null; name: string }) {
  if (!info) return null;
  const { t, taal } = await vertaal();
  const own = verhaalVan(info.opdb_id), how = HOW[info.display ?? ""] ?? HOW[info.kind ?? ""];
  if (!own && !how) return null;
  const born = info.year && info.maker ? (info.designer ? t("{kast} kwam in {jaar} uit bij {maker} en is ontworpen door {wie}.", { kast: name, jaar: info.year, maker: info.maker, wie: info.designer }) : t("{kast} kwam in {jaar} uit bij {maker}.", { kast: name, jaar: info.year, maker: info.maker })) : "";
  const text = own ? own[taal].split("\n\n") : [born, t(how)].filter(Boolean);
  return (
    <section>
      <Kop icon="boek">{t("Het verhaal")}</Kop>
      <div className="plaat grid gap-4 p-5 text-lg leading-relaxed sm:p-7">{text.map((p) => <p key={p}>{p}</p>)}</div>
      {own && <Bronnen label={t("Bronnen")} items={[own.bron, ...(info.opdb_id.startsWith("G43oq") ? [["PinTips", "https://pintips.net"] as [string, string]] : [])]} />}
    </section>
  );
}
