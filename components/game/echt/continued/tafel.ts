// Cactus Canyon Continued (Eric Priepke, 2012): de kast van Bally, afgemaakt met nieuwe software. Het veld is hetzelfde, met een paar lampjes extra.
import { lampen, stukken } from "../cactus/indeling";
import { maakSpel, namen, punten, vrij } from "../cactus/tafel";
import { indeling, lamp, rij } from "../stukken";
import { maakKast } from "../tafel";
import mik from "./mik.json";
import { uitleg } from "./uitleg";

const GEEL = "#ffce3a", GROEN = "#7dff5a";
/** De pul telt mee op de ton in het midden, met ernaast wat er klaarstaat. */
const extra = [...rij("pul", "     ", [268, 642], [332, 642], { size: 6.5, color: GEEL }), lamp("kroes", 374, 594, { size: 13, color: GEEL }), lamp("schotel", 374, 560, { size: 13, color: GROEN })];

const spel = maakSpel(true);
export type Staat = ReturnType<typeof spel> & { meer: NonNullable<ReturnType<typeof spel>["meer"]> };
export const kast = maakKast<Staat>({ slug: "continued", indeling: indeling(stukken, [...lampen, ...extra], mik), mik, punten, namen: { ...namen, bart: ["DE SALOON", "THE SALOON"], kroes: ["DE BIERPUL", "BEER MUG"] }, spel: (k) => spel(k) as Staat, uitleg, vrij });
