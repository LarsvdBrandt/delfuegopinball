// Haalt vpxtool op (Apache-2.0, github.com/francisdb/vpxtool): dat maakt van de losse bestanden één .vpx.
import { chmodSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const VERSIE = "v0.40.7";
const SOORT = { "darwin-arm64": "macos-aarch64", "darwin-x64": "macos-x86_64", "linux-x64": "linux-x86_64", "linux-arm64": "linux-aarch64" };
const VINGERAFDRUK = { "macos-aarch64": "b30dad71e36612e566d3798eeb70d759e2fa083131c261b2d509ab2d7c57dd91" };

export async function vpxtool(map) {
  if (process.env.VPXTOOL) return process.env.VPXTOOL;
  const bin = join(map, "vpxtool");
  if (existsSync(bin)) return bin;
  const soort = SOORT[`${process.platform}-${process.arch}`];
  if (!soort) throw new Error("Geen vpxtool voor dit systeem. Zet het pad zelf in VPXTOOL.");
  const naam = `vpxtool-${soort}-${VERSIE}.tar.gz`;
  const antwoord = await fetch(`https://github.com/francisdb/vpxtool/releases/download/${VERSIE}/${naam}`);
  if (!antwoord.ok) throw new Error(`vpxtool ophalen mislukt: ${antwoord.status}`);
  const data = Buffer.from(await antwoord.arrayBuffer());
  const hash = createHash("sha256").update(data).digest("hex");
  if (VINGERAFDRUK[soort] && VINGERAFDRUK[soort] !== hash) throw new Error("vpxtool heeft een andere vingerafdruk dan verwacht, niet gebruikt.");
  mkdirSync(map, { recursive: true });
  const pak = join(map, naam);
  writeFileSync(pak, data);
  execFileSync("tar", ["xzf", pak, "-C", map]);
  chmodSync(bin, 0o755);
  return bin;
}
