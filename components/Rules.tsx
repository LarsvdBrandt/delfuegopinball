import type { Format } from "@/lib/engine";
import { FORMATS } from "@/lib/format";
import { Icon, type IconName } from "./Icon";

export const FORMAT_ICON: Record<Format, IconName> = { matchplay: "schud", strikes: "vuur", highscore: "doel", pingolf: "golf", afval: "schema", frenzy: "opnieuw" };
const RESULT: Record<Format, (string | "ok" | "kruis")[]> = {
  matchplay: ["7", "5", "3", "1"], strikes: ["ok", "ok", "kruis", "kruis"], highscore: ["100", "90", "85", "84"], pingolf: ["1", "2", "3", "4"], afval: ["ok", "kruis"], frenzy: ["ok", "kruis"],
};
const SHOWN: Format[] = ["matchplay", "strikes", "highscore"];

/** Uitleg van een spelvorm in een of twee zinnen. */
export function RuleCard({ format, level = 3 }: { format: Format; level?: 2 | 3 }) {
  const Title = level === 2 ? "h2" : "h3";
  return (
    <article className="plaat p-5">
      <Title className="flex items-center gap-2.5 text-xl"><Icon name={FORMAT_ICON[format]} className="size-6 text-vlam" />{FORMATS[format].name}</Title>
      <p className="mt-2 text-as">{FORMATS[format].text}</p>
    </article>
  );
}

/** De drie meest gespeelde spelvormen als instructiekaarten. */
export function RuleCards() {
  return (
    <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
      {SHOWN.map((key) => (
        <article key={key} className="plaat p-5">
          <h3 className="flex items-center gap-2.5 text-xl"><Icon name={FORMAT_ICON[key]} className="size-6 text-vlam" />{FORMATS[key].name}</h3>
          <p className="mt-1.5 text-as">{FORMATS[key].short}</p>
          <ol className="mt-4 grid grid-cols-4 gap-1.5 text-center">
            {RESULT[key].map((r, i) => (
              <li key={i} className={`rounded-lg py-2 ${i === 0 ? "bg-vlam/15 text-goud" : "bg-sintel"}`}>
                <span className="block text-xs text-as">{i + 1}e</span>
                <span className="cijfers grid h-7 place-items-center text-lg font-bold leading-none">
                  {r === "ok" ? <><Icon name="ok" className="size-5" /><span className="sr-only">veilig</span></>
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
