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
            className="plaat group flex items-center gap-4 p-4 sm:gap-6 sm:px-5"
            style={t.status === "bezig" ? ({ "--lijn": "#ff6a00" } as React.CSSProperties) : undefined}>
            <time dateTime={t.starts_at} className="w-12 shrink-0 text-center leading-none" title={longDate(t.starts_at)}>
              <span className="block text-2xl font-bold text-goud">{day.format(new Date(t.starts_at))}</span>
              <span className="text-sm text-as">{month.format(new Date(t.starts_at))}</span>
            </time>
            <div className="min-w-0 flex-1">
              <h3 className="text-lg sm:text-xl [overflow-wrap:anywhere]">{t.name}</h3>
              <p className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem] text-as">
                {t.status === "bezig" && <strong className="inline-flex items-center gap-2 text-vlam"><Icon name="vuur" />Live</strong>}
                {t.status === "afgelopen" ? <Fact icon="kalender">{shortDate(t.starts_at)}</Fact> : <Fact icon="klok">{clock(t.starts_at)}</Fact>}
                {t.matchplay_id && !t.players ? <Fact icon="link">Match Play</Fact> : <Fact icon={FORMAT_ICON[t.format]}>{FORMATS[t.format].name}</Fact>}
                {t.players > 0 && <Fact icon="spelers" label="Spelers">{t.players}{t.max_players && ` / ${t.max_players}`}</Fact>}
                {t.club.slug !== "del-fuego" && <Fact icon="pin">{t.club.name}</Fact>}
                {!t.visible && <strong className="text-goud"><Fact icon="slot">Verborgen</Fact></strong>}
              </p>
            </div>
            <Icon name="pijl" className="size-5 text-as transition-transform group-hover:translate-x-0.5 group-hover:text-chroom" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
