// Maakt al het beeld van de kast: SVG uit eigen code, met sharp omgezet naar WebP.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { speelveldSvg } from "./beeld/speelveld.mjs";
import * as D from "./beeld/decor.mjs";
import { vuurbeelden } from "./beeld/vuurfilm.mjs";

/** Teken één SVG op maat. */
export const teken = (svg, b, h) => sharp(Buffer.from(svg.replace("<svg ", `<svg width="${b}" height="${h}" `)), { limitInputPixels: false });

export async function maakBeeld(map, repo, alleen = null) {
  const logo = `data:image/png;base64,${(await sharp(readFileSync(join(repo, "public/brand/logo.webp"))).resize(900).png().toBuffer()).toString("base64")}`;
  const [, , sb, sh] = D.SCHORTVAK;
  const taken = [
    ["speelveld", speelveldSvg, 1804, 4096, { quality: 90 }], ["platen", D.platenSvg, 1804, 4096, { quality: 88 }], ["schort", D.schortSvg, 2508, Math.round((2508 * sh) / sb), { quality: 90 }],
    ["zijkant", D.zijkantSvg, 2200, 420], ["achterwand", D.achterwandSvg, 1400, 560], ["achterglas", () => D.achterglasSvg(logo), D.GLAS.b, D.GLAS.h, { quality: 90 }], ["achtergrond", D.achtergrondSvg, 1920, 1080],
    ["doelen", D.doelenSvg, 1024, 96], ["dop", D.dopSvg, 512, 512], ["borden", D.bordenSvg, 512, 512], ["spinner", D.spinnerSvg, 512, 256], ["flipper", D.flipperSvg, 64, 64], ["omgeving", D.omgevingSvg, 1024, 512], ["helling", D.hellingSvg, 256, 1024, { lossless: true }],
    ["hout", D.houtSvg, 512, 256], ["staal", D.staalSvg, 512, 128], ["hal", D.halSvg, 1024, 1024], ["wagen", D.wagenSvg, 1024, 512], ["gloed", D.gloedSvg, 256, 256, { lossless: true }],
  ].filter(([n]) => !alleen || alleen.includes(n));
  await Promise.all(taken.map(async ([naam, maak, b, h, webp = {}]) => teken(maak(), b, h).webp({ quality: 88, effort: 5, ...webp }).toFile(join(map, `${naam}.webp`))));
  const film = !alleen || alleen.includes("vuur") ? await vuurbeelden(map) : 0;
  return `${taken.length + film} plaatjes`;
}
