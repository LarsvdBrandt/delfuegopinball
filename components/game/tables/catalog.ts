// De lijst met kasten. Zonder beeld of regels, zodat ook de server hem licht kan laden.
import { info as blus } from "./blus/info";
import { info as smederij } from "./smederij/info";
import { info as vuurtoren } from "./vuurtoren/info";
import { info as vuurvreter } from "./vuurvreter/info";

export const TABLES = [blus, vuurtoren, smederij, vuurvreter] as const;
export type TableInfo = (typeof TABLES)[number];
export type Slug = TableInfo["slug"];
export const findTable = (slug: unknown): TableInfo | undefined => TABLES.find((t) => t.slug === slug);
