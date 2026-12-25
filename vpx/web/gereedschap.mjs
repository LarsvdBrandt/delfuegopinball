// Wat het bakken nodig heeft en de site niet. Eenmalig klaarzetten:
//   npm i --prefix vpx/.gereedschap/web esbuild playwright-core sharp three@0.170 three-gpu-pathtracer@0.0.23 three-mesh-bvh@0.7.8
//   npx playwright-core install chromium-headless-shell
// en voor bak.mjs ook Open Image Denoise (Apache 2.0, github.com/RenderKit/oidn/releases), uitgepakt in vpx/.gereedschap/oidn.
import { existsSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

export const REPO = fileURLToPath(new URL("../../", import.meta.url)), KIST = `${REPO}vpx/.gereedschap/`;
const haal = createRequire(`${KIST}web/package.json`);
export const sharp = haal("sharp"), esbuild = haal("esbuild"), { chromium } = haal("playwright-core");
/** Een browser zonder venster, met de videokaart aan. */
export const browser = () => chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
export const oidn = () => {
  const map = existsSync(`${KIST}oidn`) && readdirSync(`${KIST}oidn`).find((m) => m.startsWith("oidn-"));
  if (!map) throw new Error("Open Image Denoise ontbreekt, zie gereedschap.mjs");
  return `${KIST}oidn/${map}/bin/oidnDenoise`;
};
