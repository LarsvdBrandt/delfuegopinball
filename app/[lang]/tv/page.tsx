import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Awake } from "@/components/Awake";
import { Backglass } from "@/components/Backglass";
import { Dmd } from "@/components/Dmd";
import { Fact, Icon, type IconName } from "@/components/Icon";
import { Live } from "@/components/Live";
import { Qr } from "@/components/Qr";
import { FORMAT_ICON } from "@/lib/formaticon";
import { Slides } from "@/components/Slides";
import { type Best, bestScores, clubRanking, getClub, homeClub, listMachines, listTournaments, type MachineView, topScores } from "@/lib/data";
import { FORMATS } from "@/lib/format";
import { vertaal } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import { pad } from "@/lib/taal";
import logo from "@/public/brand/logo-klein.webp";

export const dynamic = "force-dynamic";
export const generateMetadata = async (): Promise<Metadata> => ({ title: (await vertaal()).t("Scherm in de hal"), robots: { index: false } });

/** Het scherm dat altijd aan kan staan. Begint er een toernooi, dan springt het daar vanzelf naartoe. */
export default async function HallScreen({ searchParams }: PageProps<"/[lang]/tv">) {
  const asked = (await searchParams).club;
  const club = (typeof asked === "string" ? await getClub(asked) : null) ?? (await homeClub());
  const { t, taal, clock, longDate, number } = await vertaal(), to = (path: string) => `${site}${pad(taal, path)}`;
  const [tournaments, machines, ranking, online, site] = await Promise.all([
    listTournaments({ club: club.id }), listMachines(club.id), clubRanking(new Date().getFullYear(), club.id), topScores(8, "blus"), siteUrl(),
  ]);
  const busy = tournaments.find((x) => x.status === "bezig");
  if (busy) redirect(pad(taal, `/toernooien/${busy.slug}/tv?hal=${club.slug}`));

  const next = tournaments.filter((x) => x.status === "gepland" && new Date(x.starts_at).getTime() > Date.now() - 6 * 3600e3).at(-1);
  const active = machines.filter((m) => m.active);
  const best = await bestScores({ machines: active.map((m) => m.id) });
  const no1 = new Map<string, Best[]>();
  for (const b of best) no1.set(b.machineId, [...(no1.get(b.machineId) ?? []), b]);
  const crowns = active.filter((m) => no1.has(m.id)).sort((a, b) => no1.get(b.id)![0].at.localeCompare(no1.get(a.id)![0].at));
  // Elke tien minuten een andere kast in de schijnwerpers
  const spot = active.length ? active[Math.floor(Date.now() / 600e3) % active.length] : null;
  const lines = [club.name, ...(next ? [`${t("VOLGEND TOERNOOI")}: ${longDate(next.starts_at)}`] : [t("WELKOM")]), ...(crowns[0] ? [`${crowns[0].name}: ${no1.get(crowns[0].id)![0].name} ${number(no1.get(crowns[0].id)![0].score)}`] : [])];

  return (
    <div className="flex h-dvh flex-col gap-[3vh] overflow-hidden p-[2.5vw]">
      <Live seconds={60} /><Awake />
      <header className="grid grid-cols-[auto_1fr] items-center gap-[2vw]">
        <Image src={logo} alt="Del Fuego Pinball" className="h-[14vh] w-auto" loading="eager" />
        <div><h1 className="sr-only">{club.name}</h1><Dmd lines={lines} className="mx-auto w-full max-w-[86vh]" /></div>
      </header>
      <Slides>
        {next && (
          <Slide icon="kalender" title={next.name} url={to(`/toernooien/${next.slug}`)} scan={t("Meld je aan")}>
            <div className="flex flex-wrap gap-[1.6vh] text-[4.4vh]">
              <Fact icon="klok" className="pil-goud text-[1em]!">{longDate(next.starts_at)}, {clock(next.starts_at)}</Fact>
              <Fact icon={FORMAT_ICON[next.format]} className="text-[1em]!">{t(FORMATS[next.format].name)}</Fact>
              <Fact icon="spelers" className="text-[1em]!">{next.players}{next.max_players && ` / ${next.max_players}`} {t(next.players === 1 ? "speler" : "spelers")}</Fact>
              {next.fee && <Fact icon="munt" className="text-[1em]!">{next.fee}</Fact>}
            </div>
          </Slide>
        )}
        {crowns.length > 0 && (
          <Slide icon="kroon" title={t("Records")} url={to("/kasten")} scan={t("Alle kasten")}>
            <Rows rows={crowns.slice(0, 7).map((m) => ({ key: m.id, label: m.name, name: no1.get(m.id)![0].name, value: number(no1.get(m.id)![0].score) }))} />
          </Slide>
        )}
        {ranking.length > 0 && (
          <Slide icon="beker" title={t("Ranglijst {jaar}", { jaar: new Date().getFullYear() })} url={to("/ranglijst?lijst=club")} scan={t("Hele ranglijst")}>
            <Rows rows={ranking.slice(0, 7).map((r, i) => ({ key: r.id, label: String(1 + ranking.filter((o) => o.points > r.points).length), name: r.name, value: number(r.points), top: i === 0 }))} place />
          </Slide>
        )}
        {spot && <Spot m={spot} best={no1.get(spot.id) ?? []} url={to(`/kasten/${spot.slug}`)} />}
        <Slide icon="flipper" title="Blus het vuur" url={to("/spelen")} scan={t("Speel op je telefoon")}>
          {online.length ? <Rows rows={online.slice(0, 7).map((s, i) => ({ key: s.id, label: String(i + 1), name: s.name, value: number(s.score), top: i === 0 }))} place />
            : <p className="text-[5vh] font-bold">{t("Wie wordt nummer 1?")}</p>}
        </Slide>
      </Slides>
    </div>
  );
}

function Slide({ icon, title, url, scan, children }: { icon: IconName; title: string; url: string; scan: string; children: React.ReactNode }) {
  return (
    <section className="grid h-full grid-cols-[1fr_auto] items-center gap-[4vw]">
      <div className="min-w-0">
        <h2 className="mb-[4vh] flex items-center gap-[1.5vw] text-[8vh] leading-none"><span className="vakje size-[11vh] rounded-[2.6vh]"><Icon name={icon} className="size-[5.4vh]" /></span><span className="min-w-0 [overflow-wrap:anywhere]">{title}</span></h2>
        {children}
      </div>
      <Scan url={url} text={scan} />
    </section>
  );
}

const Scan = ({ url, text }: { url: string; text: string }) => (
  <figure className="text-center"><Qr url={url} label={text} className="w-[34vh]" /><figcaption className="mt-[1.5vh] text-[3vh] font-extrabold"><Icon name="telefoon" /> {text}</figcaption></figure>
);

function Rows({ rows, place = false }: { rows: { key: string; label: string; name: string; value: string; top?: boolean }[]; place?: boolean }) {
  return (
    <ol className="text-[3.6vh] font-bold">
      {rows.map((r) => (
        <li key={r.key} className={`flex items-baseline gap-[1.5vw] border-b border-rand py-[1vh] ${r.top ? "text-goud" : ""}`}>
          <span className={place ? "cijfers w-[3vw] shrink-0 font-extrabold" : "min-w-0 flex-1 truncate"}>{r.label}</span>
          <span className={`truncate ${place ? "min-w-0 flex-1" : "max-w-[18vw] text-as"}`}>{r.name}</span>
          <span className="cijfers font-extrabold">{r.value}</span>
        </li>
      ))}
    </ol>
  );
}

async function Spot({ m, best, url }: { m: MachineView; best: Best[]; url: string }) {
  const { t, number } = await vertaal();
  return (
    <section className="grid h-full grid-cols-[auto_1fr_auto] items-center gap-[3vw]">
      <Backglass image={m.info?.image} size="medium" className="h-[52vh] w-[52vh] rounded-[2vh]" />
      <div className="min-w-0">
        <h2 className="text-[8vh] leading-none [overflow-wrap:anywhere]">{m.name}</h2>
        <p className="mb-[3vh] mt-[1.5vh] text-[3vh] text-as">{[m.manufacturer, m.year].filter(Boolean).join(" ")}</p>
        {best.length ? <Rows rows={best.slice(0, 3).map((b, i) => ({ key: b.name + i, label: String(i + 1), name: b.name, value: number(b.score), top: i === 0 }))} place /> : <p className="text-[4vh] font-bold">{t("Nog geen record")}</p>}
      </div>
      <Scan url={url} text={t("Stuur je score in")} />
    </section>
  );
}
