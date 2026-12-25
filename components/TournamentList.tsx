import type { TournamentCard } from "@/lib/data";
import { FORMATS } from "@/lib/format";
import { vertaal } from "@/lib/i18n";
import { Fact, Icon } from "./Icon";
import { FORMAT_ICON } from "@/lib/formaticon";
import { Link } from "./Taal";

export async function TournamentList({ items, base = "/toernooien" }: { items: TournamentCard[]; base?: string }) {
  const { t, clock, day, month, longDate, shortDate } = await vertaal();
  const year = new Date().getFullYear();
  return (
    <ul className="grid gap-3">
      {items.map((x) => (
        <li key={x.id} className="op">
          <Link href={base === "/toernooien" ? `${base}/${x.slug}` : `${base}/${x.id}`}
            className="plaat group flex items-center gap-4 p-4 sm:gap-6 sm:px-5"
            style={x.status === "bezig" ? ({ "--lijn": "#ff6a00" } as React.CSSProperties) : undefined}>
            <time dateTime={x.starts_at} className="grid w-14 shrink-0 rounded-2xl bg-white/6 py-2.5 text-center leading-none" title={longDate(x.starts_at)}>
              <span className="text-2xl font-bold text-goud">{day(x.starts_at)}</span>
              <span className="mt-1 text-sm text-as">{month(x.starts_at)}</span>
            </time>
            <div className="min-w-0 flex-1">
              <h3 className="text-lg sm:text-xl [overflow-wrap:anywhere]">{x.name}</h3>
              <p className="mt-2 flex flex-wrap gap-1.5">
                {x.status === "bezig" && <Fact icon="vuur" className="pil-vuur">Live</Fact>}
                {x.status === "afgelopen" ? new Date(x.starts_at).getFullYear() < year && <Fact icon="kalender">{shortDate(x.starts_at)}</Fact> : <Fact icon="klok">{clock(x.starts_at)}</Fact>}
                {x.matchplay_id && !x.players ? <Fact icon="link">Match Play</Fact> : <Fact icon={FORMAT_ICON[x.format]}>{t(FORMATS[x.format].name)}</Fact>}
                {x.players > 0 && <Fact icon="spelers" label={t("Spelers")}>{x.players}{x.max_players && ` / ${x.max_players}`}</Fact>}
                {x.club.slug !== "del-fuego" && <Fact icon="pin">{x.club.name}</Fact>}
                {!x.visible && <Fact icon="oog" className="pil-goud">{t("Niet op de site")}</Fact>}
              </p>
            </div>
            <Icon name="pijl" className="size-5 text-as transition-transform group-hover:translate-x-0.5 group-hover:text-chroom" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
