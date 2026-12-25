// Maakt het stilstaande plaatje van elke kast, met het beeld van de site zelf: node vpx/web/stil.mjs [adres] [kast ...]
// Draai eerst `npx next dev -p 3222`. Er gaat niets naar de database: elke POST wordt tegengehouden.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { browser, REPO, sharp } from "./gereedschap.mjs";

const [adres = "http://localhost:3222", ...wens] = process.argv.slice(2), KASTEN = wens.length ? wens : ["blus", "vuurtoren", "smederij", "vuurvreter"];
// De echte kasten staan op hun eigen pagina in het register
const ECHT = Object.fromEntries([...readFileSync(`${REPO}components/game/echt/lijst.ts`, "utf8").matchAll(/slug: "([\w-]+)", name: [^\n]*? id: "([\w-]+)"/g)].map((m) => [m[1], m[2]]));
const b = await browser();
for (const kast of KASTEN) {
  const p = await b.newPage({ viewport: { width: 1600, height: 2200 }, deviceScaleFactor: 1.5 });
  await p.route("**/*", (r) => (r.request().method() === "POST" ? r.abort() : r.continue()));
  await p.goto(`${adres}/${ECHT[kast] ? `register/${ECHT[kast]}` : `spelen#${kast}`}`, { waitUntil: "load" });
  await p.waitForFunction(() => window.__toon);
  await p.waitForTimeout(800);
  await p.evaluate((k) => window.__toon(k), ECHT[kast] ? await p.evaluate(() => window.__regels[0]) : "afschieten");
  await p.waitForFunction((k) => window.__speler?.draait && window.__speler.g.table.slug === k, kast, { timeout: 90_000 });
  const png = await p.evaluate(async () => {
    const s = window.__speler, { g, beeld } = s, r = g.rules;
    s.pauze();
    // Losse figuren (een schip, een hert) laden pas bij het eerste beeld, dus even wachten
    beeld.draw(1 / 60);
    await new Promise((klaar) => setTimeout(klaar, 1200));
    g.attract();
    g.balls.length = 1;
    beeld.spot = beeld.wijs = null;
    // Een vrolijke stand: ongeveer de helft van de lampjes aan, en vuur op de tafel
    const uit = (id) => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 5 < 2; };
    r.lamp = (id) => (id.startsWith("bumper-") ? +(g.table.slug !== "smederij") : +!uit(id));
    if (r.flames) r.flames.fill(1);
    for (let i = 0; i < 90; i++) beeld.draw(1 / 60);
    return beeld.canvas.toDataURL("image/png");
  });
  const uit = ECHT[kast] ? `${REPO}public/spel/${kast}/stil.webp` : `${REPO}components/game/tables/${kast}/stil.webp`;
  const { width, height } = await sharp(Buffer.from(png.split(",")[1], "base64")).webp({ quality: 84, effort: 6, smartSubsample: true }).toFile(uit);
  console.log(kast, `${width}x${height}`, `${(statSync(uit).size / 1024).toFixed(0)} KB`);
  await p.close();
}
await b.close();
// Een nieuw nummer zodra er een plaatje verandert, zodat niemand een oud plaatje uit de cache krijgt
const som = createHash("md5"), map = `${REPO}public/spel/`;
for (const k of readdirSync(map).sort()) if (existsSync(`${map}${k}/stil.webp`)) som.update(readFileSync(`${map}${k}/stil.webp`));
writeFileSync(`${REPO}components/game/echt/versie.ts`, `// Gemaakt door vpx/web/stil.mjs: verandert mee met de plaatjes in public/spel.\nexport const VERSIE = "${som.digest("hex").slice(0, 8)}";\n`);
