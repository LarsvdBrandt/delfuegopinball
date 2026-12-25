// Cactus Canyon Continued (Eric Priepke, 2012): de kast van Bally, afgemaakt met nieuwe software.
import { lampen, stukken } from "../cactus/indeling";
import { maakSpel, namen, punten, vrij } from "../cactus/tafel";
import { doel, indeling, lamp, pijl, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const GEEL = "#ffce3a", GROEN = "#7dff5a", kroes: Stuk = doel("kroes", 452, 456, { breed: 24 }), alle = [...stukken, kroes];
const extra = [pijl(alle, "kroes", { color: GEEL, size: 8, terug: 24 }), ...[1, 2, 3, 4, 5].map((i) => lamp(`pul-${i}`, 176 + i * 36, 836 + [0, 8, 11, 8, 0][i - 1], { size: 6, color: GEEL })), lamp("kroes", 400, 600, { size: 12, color: GEEL, shape: "ruit" }), lamp("schotel", 168, 600, { size: 12, color: GROEN, shape: "ruit" })];

const spel = maakSpel(true);
export type Staat = ReturnType<typeof spel> & { meer: NonNullable<ReturnType<typeof spel>["meer"]> };
export const kast = maakKast<Staat>({ slug: "continued", indeling: indeling(alle, [...lampen, ...extra], mik), mik, punten, namen: { ...namen, bart: ["DE SALOON", "THE SALOON"], kroes: ["DE BIERPUL", "BEER MUG"] }, spel: (k) => spel(k) as Staat, uitleg, vrij });
