import type { Metadata } from "next";
import { PinballGame } from "@/components/game/PinballGame";
import { HighScores } from "@/components/HighScores";
import { Fact, Icon, type IconName } from "@/components/Icon";
import { topScores } from "@/lib/data";

export const metadata: Metadata = { title: "Speel online", description: "Speel de online flipperkast van Del Fuego Pinball en zet je naam op de ranglijst." };
export const revalidate = 300;

const GOALS: [IconName, string, string][] = [
  ["vuur", "F-U-E-G-O", "Maak bovenin alle letters aan"],
  ["bal", "Inferno", "Schiet in het gat: 3 ballen"],
  ["kroon", "Jackpot", "Weer in het gat"],
];
const KEYS: [string, IconName, string][] = [["← →", "flipper", "Flippers"], ["Spatie", "bal", "Hou vast, laat los"], ["↑", "schud", "Duwen"], ["Esc", "kruis", "Stop"]];

export default async function Play() {
  const scores = await topScores(10);
  return (
    <div className="mx-auto grid max-w-7xl gap-12 px-4 pt-10 sm:px-6 lg:grid-cols-[1fr_24rem] lg:items-start">
      <PinballGame champion={scores[0]} className="w-full" />
      <div className="space-y-12 lg:pt-10">
        <section>
          <h1 className="flex items-center gap-3 text-5xl"><Icon name="kroon" className="size-11 text-vlam" />Topscores</h1>
          <div className="mt-5"><HighScores rows={scores} /></div>
        </section>
        <section>
          <div className="kaart p-5">
            <ul className="grid gap-4">
              {GOALS.map(([icon, name, text]) => (
                <li key={name} className="flex items-center gap-4">
                  <Icon name={icon} className="size-9 text-gloed" />
                  <span><strong className="block text-xl font-extrabold italic leading-tight">{name}</strong>{text}</span>
                </li>
              ))}
            </ul>
          </div>
          <dl className="mt-8 grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-3 max-lg:hidden">
            {KEYS.map(([k, icon, v]) => (
              <div key={k} className="contents">
                <dt className="min-w-16 border-2 border-b-4 border-staal px-2.5 py-0.5 text-center font-extrabold">{k}</dt><dd><Fact icon={icon}>{v}</Fact></dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 grid grid-cols-2 gap-3 text-center font-bold lg:hidden">
            <span className="border-2 border-rand p-4"><Icon name="flipper" className="mx-auto mb-2 block size-9 text-vlam" />Tik links</span>
            <span className="border-2 border-rand p-4"><Icon name="flipper" className="mx-auto mb-2 block size-9 -scale-x-100 text-vlam" />Tik rechts</span>
          </p>
        </section>
      </div>
    </div>
  );
}
