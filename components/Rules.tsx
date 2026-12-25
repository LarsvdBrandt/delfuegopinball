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
    <article className="kaart p-5">
      <Title className="flex items-center gap-3 text-3xl"><Icon name={FORMAT_ICON[format]} className="size-9 text-gloed" />{FORMATS[format].name}</Title>
      <p className="mt-2 font-semibold">{FORMATS[format].text}</p>
    </article>
  );
}

/** De drie meest gespeelde spelvormen als instructiekaarten. */
export function RuleCards() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {SHOWN.map((key) => (
        <article key={key} className="kaart p-5">
          <h3 className="flex items-center gap-3 text-3xl"><Icon name={FORMAT_ICON[key]} className="size-9 text-gloed" />{FORMATS[key].name}</h3>
          <p className="mt-2 font-semibold">{FORMATS[key].short}</p>
          <ol className="mt-4 grid grid-cols-4 border-2 border-[#1c0d07] text-center">
            {RESULT[key].map((r, i) => (
              <li key={i} className={`border-[#1c0d07] py-1.5 not-last:border-r-2 ${i === 0 ? "bg-goud" : ""}`}>
                <span className="block text-sm font-semibold">{i + 1}e</span>
                <span className="cijfers grid h-8 place-items-center text-2xl font-extrabold leading-none [font-stretch:80%]">
                  {r === "ok" ? <><Icon name="ok" className="size-6" /><span className="sr-only">veilig</span></>
                    : r === "kruis" ? <><Icon name="kruis" className="size-6 text-gloed" /><span className="sr-only">strike</span></> : r}
                </span>
              </li>
            ))}
          </ol>
        </article>
      ))}
    </div>
  );
}
