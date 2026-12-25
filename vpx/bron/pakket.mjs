// Pakket voor in een kast: zip met de tafel, het achterglas, een wielplaatje en een leesmij.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { crc32, deflateRawSync } from "node:zlib";
import { join } from "node:path";
import sharp from "sharp";
import { teken } from "./beeld.mjs";
import { wielSvg } from "./beeld/decor.mjs";

/** Kleine zip-schrijver, met vaste datum zodat dezelfde bron hetzelfde pakket geeft. */
function zip(bestanden) {
  const delen = [], lijst = []; let plek = 0; const datum = ((2026 - 1980) << 9) | (12 << 5) | 25;
  for (const [naam, inhoud] of bestanden) {
    const n = Buffer.from(naam, "utf8"), pers = deflateRawSync(inhoud, { level: 9 }), soort = pers.length < inhoud.length ? 8 : 0, d = soort ? pers : inhoud, kop = Buffer.alloc(26);
    kop.writeUInt16LE(20, 0); kop.writeUInt16LE(0x800, 2); kop.writeUInt16LE(soort, 4); kop.writeUInt16LE(0, 6); kop.writeUInt16LE(datum, 8); kop.writeUInt32LE(crc32(inhoud), 10); kop.writeUInt32LE(d.length, 14); kop.writeUInt32LE(inhoud.length, 18); kop.writeUInt16LE(n.length, 22);
    delen.push(Buffer.from("PK\x03\x04", "latin1"), kop, n, d);
    lijst.push([kop, n, plek]); plek += 30 + n.length + d.length;
  }
  const begin = plek;
  for (const [kop, n, p] of lijst) {
    const r = Buffer.alloc(46); r.write("PK\x01\x02", 0, "latin1"); r.writeUInt16LE(20, 4); kop.copy(r, 6, 0, 26); r.writeUInt16LE(0, 32); r.writeUInt16LE(0, 34); r.writeUInt16LE(0, 36); r.writeUInt32LE(0, 38); r.writeUInt32LE(p, 42);
    delen.push(r, n); plek += 46 + n.length;
  }
  const eind = Buffer.alloc(22); eind.write("PK\x05\x06", 0, "latin1"); eind.writeUInt16LE(lijst.length, 8); eind.writeUInt16LE(lijst.length, 10); eind.writeUInt32LE(plek - begin, 12); eind.writeUInt32LE(begin, 16); delen.push(eind);
  return Buffer.concat(delen);
}

const leesmij = (naam) => `DEL FUEGO: BLUS HET VUUR
Een eigen flipperkast van Del Fuego Pinball, Weert (2026).
Voor Visual Pinball X 10.8 en nieuwer. Geen ROM nodig.


INSTALLEREN
1. Pak de zip uit in de map met je tafels.
2. Laat deze twee bestanden naast elkaar staan, met dezelfde naam:
   ${naam}.vpx
   ${naam}.directb2s
3. Open het .vpx-bestand in Visual Pinball X en druk op Play.

De map "wiel" bevat het plaatje voor je menu (PinUP Popper, PinballY en andere).
Het .directb2s-bestand is het achterglas voor een tweede scherm. Heb je er geen,
dan speel je zonder: de punten staan ook op de kast zelf.
Een extra puntenscherm via FlexDMD gaat vanzelf aan als FlexDMD er is.


TOETSEN (standaard in Visual Pinball)
5                    munt (hoeft niet, spelen is vrij)
1                    start, nog een keer drukken: speler erbij (tot 4)
Enter                veer: vasthouden en loslaten
Shift links, rechts  flippers
Ctrl links, rechts   bal afschieten zonder veer
Z, /, spatie         kast een duw geven. Niet te hard: na twee keer PAS OP is het TILT
F12                  instellingen: 3 of 5 ballen, geluid, muziek, extra scherm


ZO SPEEL JE
Ramps en spinner       vullen de tank. Tank vol: schiet in de VUURHAARD, dan start BLUSSEN (3 ballen)
Vuurhaard              start een brand. Er zijn er vijf: Keuken, Zolder, Werkplaats, Kelder, Speelhal
Vlam op een schot      raak dat schot en het vuur wordt lager. Wacht je te lang, dan slaat het over
D-E-L en de Kelder     zet drie ballen vast voor UITSLAANDE BRAND
F-U-E-G-O              volgende brand klaar en de Nooduitgang (links) gaat open
B-L-U-S                bonus een stap hoger. Schuif de lampjes met de flippers
Alle vijf geblust      INFERNO: vier ballen, 90 seconden. Red Del Fuego voor 50 miljoen


GEMAAKT DOOR
Ontwerp, spel, script, beeld, geluid en muziek: Del Fuego Pinball, Weert.
Alles is zelf getekend, geschreven en berekend. Er zit niets in van andere tafels,
geen opnames en geen gekochte of gedownloade bestanden.

LICENTIE
(c) 2026 Del Fuego Pinball. Gratis voor eigen gebruik en om door te geven, in dit
complete pakket. Niet verkopen, en niet zonder overleg aangepast verspreiden.
Het logo en de naam zijn van Del Fuego Pinball.

Visual Pinball X is van de Visual Pinball-ontwikkelaars (vpinball, GPLv3+) en zit
niet in dit pakket. De tafel gebruikt alleen het script controller.vbs dat Visual
Pinball zelf meelevert, voor het achterglas.
`;

export async function maakPakket({ klaar, naam, uit, repo }) {
  mkdirSync(uit, { recursive: true });
  const logo = `data:image/png;base64,${(await sharp(readFileSync(join(repo, "public/brand/logo.webp"))).resize(900).png().toBuffer()).toString("base64")}`;
  const wiel = await teken(wielSvg(logo), 800, 800).png({ compressionLevel: 9, palette: true, quality: 95 }).toBuffer();
  const lees = (ext) => { const p = join(klaar, `${naam}.${ext}`); if (!existsSync(p)) throw new Error(`Eerst bouwen: ${p} ontbreekt`); return readFileSync(p); };
  const z = zip([[`${naam}.vpx`, lees("vpx")], [`${naam}.directb2s`, lees("directb2s")], [`wiel/${naam}.png`, wiel], ["LEESMIJ.txt", Buffer.from("\ufeff" + leesmij(naam).replaceAll("\n", "\r\n"), "utf8")]]);
  writeFileSync(join(uit, "del-fuego-blus-het-vuur.zip"), z);
  return `${(z.length / 1e6).toFixed(1)} MB`;
}
