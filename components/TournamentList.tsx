import Link from "next/link";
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
              <span className="block text-4xl font-extrabold italic text-goud [font-stretch:75%]">{day.format(new Date(t.starts_at))}</span>
              <span className="text-as">{month.format(new Date(t.starts_at))}</span>
            </time>
            <div className="min-w-0 flex-1">
              <h3 className="text-2xl group-hover:text-goud sm:text-3xl [overflow-wrap:anywhere]">{t.name}</h3>
              <p className="mt-1.5 text-as">
                {t.status === "bezig" && <strong className="text-vlam">Nu bezig. </strong>}
                {t.status === "afgelopen" ? shortDate(t.starts_at) : `${clock(t.starts_at)} uur`}, {t.matchplay_id && !t.players ? "via Match Play" : FORMATS[t.format].name.toLowerCase()}
                {t.players > 0 && `, ${t.players} ${t.players === 1 ? "speler" : "spelers"}`}
                {!t.visible && <strong className="text-goud"> (verborgen)</strong>}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
