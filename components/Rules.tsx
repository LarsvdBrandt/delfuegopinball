import type { Format } from "@/lib/engine";
import { FORMATS } from "@/lib/format";
import { FORMAT_ICON } from "@/lib/formaticon";
import { vertaal } from "@/lib/i18n";
import { Icon } from "./Icon";

const RESULT: Record<Format, (string | "ok" | "kruis")[]> = {
  matchplay: ["7", "5", "3", "1"], strikes: ["ok", "ok", "kruis", "kruis"], highscore: ["100", "90", "85", "84"], pingolf: ["1", "2", "3", "4"], afval: ["ok", "kruis"], frenzy: ["ok", "kruis"],
};
const SHOWN: Format[] = ["matchplay", "strikes", "highscore"];

const Title = ({ as: Tag = "h3", format, children }: { as?: "h2" | "h3"; format: Format; children: React.ReactNode }) => (
  <Tag className="flex items-center gap-3 text-xl"><span className="vakje"><Icon name={FORMAT_ICON[format]} className="size-[1.125rem]" /></span>{children}</Tag>
);

/** Uitleg van een spelvorm in een of twee zinnen. */
export async function RuleCard({ format, level = 3 }: { format: Format; level?: 2 | 3 }) {
  const { t } = await vertaal();
  return (
    <article className="plaat p-5 sm:p-6">
      <Title as={level === 2 ? "h2" : "h3"} format={format}>{t(FORMATS[format].name)}</Title>
      <p className="mt-3 text-as">{t(FORMATS[format].text)}</p>
    </article>
  );
}

/** De drie meest gespeelde spelvormen als instructiekaarten. */
export async function RuleCards() {
  const { t, rank } = await vertaal();
  return (
    <div className="grid gap-3 sm:gap-5 md:grid-cols-3">
      {SHOWN.map((key) => (
        <article key={key} className="plaat p-5 sm:p-6">
          <Title format={key}>{t(FORMATS[key].name)}</Title>
          <p className="mt-3 text-as">{t(FORMATS[key].short)}</p>
          <ol className="mt-5 grid grid-cols-4 gap-1.5 text-center">
            {RESULT[key].map((r, i) => (
              <li key={i} className={`rounded-xl py-2 ${i === 0 ? "bg-vlam/15 text-goud" : "bg-white/6"}`}>
                <span className="block text-xs text-as">{rank(i + 1)}</span>
                <span className="cijfers grid h-7 place-items-center text-lg font-bold leading-none">
                  {r === "ok" ? <><Icon name="ok" className="size-5" /><span className="sr-only">{t("veilig")}</span></>
                    : r === "kruis" ? <><Icon name="kruis" className="size-5 text-[#ff5c47]" /><span className="sr-only">strike</span></> : r}
                </span>
              </li>
            ))}
          </ol>
        </article>
      ))}
    </div>
  );
}
