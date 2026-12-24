import type { Metadata } from "next";
import { PinballGame } from "@/components/game/PinballGame";
import { HighScores } from "@/components/HighScores";
import { topScores } from "@/lib/data";

export const metadata: Metadata = { title: "Speel online", description: "Speel de online flipperkast van Del Fuego Pinball en zet je naam op de ranglijst." };
export const revalidate = 300;

const KEYS = [["← en →", "Flippers"], ["Spatie", "Hou vast en laat los om te schieten"], ["↑", "Geef de kast een zet"], ["Esc", "Stoppen"]];

export default async function Play() {
  const scores = await topScores(20);
  return (
    <div className="mx-auto grid max-w-7xl gap-12 px-4 pt-10 sm:px-6 lg:grid-cols-[1fr_24rem] lg:items-start">
      <PinballGame champion={scores[0]} className="w-full" />
      <div className="space-y-12 lg:pt-10">
        <section>
          <h1 className="chroom w-fit text-5xl">Ranglijst</h1>
          <div className="mt-5"><HighScores rows={scores} /></div>
        </section>
        <section>
          <h2 className="text-3xl">Zo scoor je</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-as marker:text-vlam">
            <li>Laat bovenin alle letters van <strong className="text-chroom">FUEGO</strong> branden. Met de flippers schuif je de lampjes door.</li>
            <li>Schiet daarna in <strong className="text-chroom">het gat rechts</strong> voor Inferno: drie ballen tegelijk.</li>
            <li>Raak tijdens Inferno weer het gat voor de jackpot.</li>
            <li>Gooi een rij gele doelen om en je bal is even beschermd.</li>
          </ul>
          <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 max-lg:hidden">
            {KEYS.map(([k, v]) => <div key={k} className="contents"><dt className="font-extrabold text-goud">{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <p className="mt-6 text-as lg:hidden">Tik links of rechts op het scherm voor de flippers. Ligt de bal klaar? Hou dan vast en laat los.</p>
        </section>
      </div>
    </div>
  );
}
