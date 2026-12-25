// Speelt van elke kast een paar potjes en alle voorbeelden. Verdeeld over vier bestanden, zodat ze tegelijk draaien.
// Honderd potjes per kast doet vpx/web/proef.mjs, bij het bouwen.
import { expect, it } from "vitest";
import { keur, speel } from "./keur";
import { haalKast } from "./laad";
import { ECHT } from "./lijst";
import { maakTafel } from "./tafel";

export function potjes(deel: number) {
  const mijn = ECHT.map((k) => k.slug).filter((_, i) => i % 4 === deel);
  if (!mijn.length) it("heeft nog geen kast", () => {});
  it.each(mijn)("%s speelt eerlijk en laat in elk voorbeeld het schot raak zijn", async (slug) => {
    const t = maakTafel(await haalKast(slug)), { fouten } = keur(t, [[0, 8, 0.65], [100, 2, 0.95], [200, 2, 0.2]], false);
    expect([...fouten, ...speel(t)]).toEqual([]);
  }, 60_000);
}
