import type { Eigen, Slug } from "../tables/catalog";
import type { Kijk } from "./kijk";

/** Hoe elke kast in beeld staat. Verander je dit, reken het beeld dan opnieuw uit met vpx/web/bak.mjs. */
export const KIJK: Record<Eigen, Kijk> = {
  blus: { x0: -10, x1: 467, voor: 1037, ratio: 1.74, schuin: 36, ver: 4500 },
  vuurtoren: { x0: -10, x1: 710, voor: 1099, ratio: 1.28, schuin: 30, ver: 5200 },
  smederij: { x0: -10, x1: 610, voor: 1099, ratio: 1.488, schuin: 30, ver: 5200 },
  vuurvreter: { x0: -10, x1: 610, voor: 1099, ratio: 1.488, schuin: 30, ver: 5200 },
};
/** De echte kasten staan allemaal in dezelfde bak, zo groot als De Smederij. */
export const kijkVan = (slug: Slug): Kijk => (slug in KIJK ? KIJK[slug as Eigen] : KIJK.smederij);
