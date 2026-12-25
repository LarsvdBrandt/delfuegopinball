import { lang } from "next/root-params";
import { EN } from "./en";
import { notatie } from "./format";
import { type Taal, vertaler } from "./taal";

const maak = (taal: Taal) => ({ taal, t: vertaler(taal === "en" ? EN : null), ...notatie(taal) });
const both = { nl: maak("nl"), en: maak("en") };

/** De taal van deze pagina, met alles om hem te schrijven. Alleen in servercomponenten; in de browser is het useTaal(). */
export const vertaal = async () => both[(await lang()) === "en" ? "en" : "nl"];
