// De lijst met kasten. Zonder beeld of regels, zodat ook de server hem licht kan laden.
import { info as blus } from "./blus/info";
import { info as smederij } from "./smederij/info";
import { info as vuurtoren } from "./vuurtoren/info";
import { info as vuurvreter } from "./vuurvreter/info";
import { type EchtInfo, type EchtSlug, vindEcht } from "../echt/lijst";

export const TABLES = [blus, vuurtoren, smederij, vuurvreter] as const;
/** De vier die we zelf bedacht hebben. */
export type Eigen = (typeof TABLES)[number]["slug"];
export type Slug = Eigen | EchtSlug;
export type TableInfo = (typeof TABLES)[number] | EchtInfo;
/** Een eigen kast, of de speelversie van een kast uit de zaal. */
export const findTable = (slug: unknown): TableInfo | undefined => TABLES.find((t) => t.slug === slug) ?? vindEcht(slug);
