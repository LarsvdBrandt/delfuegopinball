// Maakt alle geluiden en muziek van de kast als WAV. Alles berekend uit eigen code, geen opnames.
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { wav } from "./geluid/klank.mjs";
import { kopKlanken } from "./geluid/kopklank.mjs";
import { muziek, RM } from "./geluid/muziek.mjs";
import { stemKlanken } from "./geluid/stem.mjs";
import { tafelKlanken } from "./geluid/tafelklank.mjs";
import { mkdirSync } from "node:fs";

export function maakGeluid(map) {
  rmSync(map, { recursive: true, force: true }); mkdirSync(map, { recursive: true });
  let n = 0, groot = 0; const schrijf = (naam, b) => { writeFileSync(join(map, `${naam}.wav`), b); n++; groot += b.length; };
  for (const [naam, b] of Object.entries(tafelKlanken())) schrijf(naam, wav(b, naam.startsWith("rol") && naam !== "rollover" ? { rt: 22050, piek: 0.7, lus: true } : { piek: 0.85 }));
  const zacht = { fx_laan: 0.4, fx_tel: 0.3, fx_uitworp: 0.35, fx_letter: 0.5, fx_bonus: 0.5, fx_pasop: 0.6, fx_uitlaan: 0.55, fx_vuur: 0.5, fx_sis: 0.6, fx_water: 0.65 };
  for (const [naam, b] of Object.entries(kopKlanken())) schrijf(naam, wav(b, { piek: zacht[naam] ?? 0.8 }));
  for (const [naam, b] of Object.entries(stemKlanken())) schrijf(naam, wav(b, { piek: 0.9 }));
  for (const [naam, b] of Object.entries(muziek())) schrijf(naam, wav(b, { rt: RM, piek: 0.72, lus: true }));
  return `${n} geluiden, ${(groot / 1e6).toFixed(1)} MB`;
}
