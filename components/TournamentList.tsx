import Link from "next/link";
import { Fact, Icon } from "./Icon";
import { FORMAT_ICON } from "./Rules";
import type { TournamentCard } from "@/lib/data";
import { clock, FORMATS, longDate, shortDate } from "@/lib/format";

const day = new Intl.DateTimeFormat("nl-NL", { timeZone: "Europe/Amsterdam", day: "numeric" });
const month = new Intl.DateTimeFormat("nl-NL", { timeZone: "Europe/Amsterdam", month: "short" });

export function TournamentList({ items, base = "/toernooien" }: { items: TournamentCard[]; base?: string }) {
  return (
    <ul className="grid gap-3">
      {items.map((t) => (
        <li key={t.id}>
          <Link href={base === "/toernooien" ? `${base}/${t.slug}` : `${base}/${t.id}`}
            className="plaat group flex items-center gap-4 p-4 transition-transform hover:-translate-y-0.5 sm:gap-6 sm:p-5"
            style={t.status === "bezig" ? ({ "--lijn": "#ff6a00" } as React.CSSProperties) : undefined}>
            <time dateTime={t.starts_at} className="w-14 shrink-0 text-center leading-none" title={longDate(t.starts_at)}>
              <span className="block text-4xl font-extrabold text-goud [font-stretch:75%]">{day.format(new Date(t.starts_at))}</span>
              <span className="text-as">{month.format(new Date(t.starts_at))}</span>
            </time>
            <div className="min-w-0 flex-1">
              <h3 className="text-2xl group-hover:text-goud sm:text-3xl [overflow-wrap:anywhere]">{t.name}</h3>
              <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-as">
                {t.status === "bezig" && <strong className="inline-flex items-center gap-2 text-vlam"><Icon name="vuur" />Live</strong>}
                {t.status === "afgelopen" ? <Fact icon="kalender">{shortDate(t.starts_at)}</Fact> : <Fact icon="klok">{clock(t.starts_at)}</Fact>}
                {t.matchplay_id && !t.players ? <Fact icon="link">Match Play</Fact> : <Fact icon={FORMAT_ICON[t.format]}>{FORMATS[t.format].name}</Fact>}
                {t.players > 0 && <Fact icon="spelers" label="Spelers">{t.players}{t.max_players && ` / ${t.max_players}`}</Fact>}
                {t.club.slug !== "del-fuego" && <Fact icon="pin">{t.club.name}</Fact>}
                {!t.visible && <strong className="text-goud"><Fact icon="slot">Verborgen</Fact></strong>}
              </p>
            </div>
            <Icon name="pijl" className="size-6 text-as transition-transform group-hover:translate-x-1 group-hover:text-goud" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
