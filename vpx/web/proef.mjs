// Speelt een echte kast honderd keer en speelt alle voorbeelden uit de uitleg af: node vpx/web/proef.mjs <kast ...>
// Meldt wat vastloopt, wat nooit geraakt wordt, welke tekst niet past en welk voorbeeld mist. Niets gemeld is goed.
import { mkdirSync, rmSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { esbuild, KIST, REPO } from "./gereedschap.mjs";

const WERK = `${REPO}vpx/.bouw/web/`, echt = `${REPO}components/game/echt/`;
mkdirSync(WERK, { recursive: true });
for (const slug of process.argv.slice(2)) {
  const uit = `${WERK}proef-${slug}-${process.pid}.mjs`;
  await esbuild.build({ stdin: { contents: `export { kast } from "./${slug}/tafel"; export { maakTafel } from "./tafel"; export { keur, speel } from "./keur";`, resolveDir: echt, loader: "ts" }, bundle: true, format: "esm", outfile: uit, nodePaths: [`${KIST}web/node_modules`], alias: { "@": REPO.slice(0, -1) }, logLevel: "error" });
  const { kast, maakTafel, keur, speel } = await import(pathToFileURL(uit).href).finally(() => rmSync(uit)), t = maakTafel(kast);
  const { fouten, cijfers } = keur(t, [[0, 60, 0.65], [100, 25, 0.95], [200, 15, 0.2]]);
  fouten.push(...speel(t));
  console.log(`${slug}: ${fouten.length ? `\n  - ${fouten.join("\n  - ")}` : "goed"}\n  ${cijfers.join("\n  ")}`);
}
