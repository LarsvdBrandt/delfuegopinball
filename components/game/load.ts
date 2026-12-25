import type { Art } from "./art";
import type { Demo } from "./demo";
import type { Machine, Table } from "./engine";
import type { Slug } from "./tables/catalog";
import type { Punt } from "./toon";

/** Waar de bal nu het beste heen kan: de pijl op de tafel en de regel op het scherm. */
export type Wijs = Punt & { tekst: string };
export type Hulp = { wijs(g: Machine): Wijs | null; demos: Record<string, Demo> };

/** Haalt alleen de kast op die gespeeld wordt. */
export async function loadTable(slug: Slug): Promise<{ table: Table; art: Art } & Hulp> {
  switch (slug) {
    case "smederij": return { ...(await import("./tables/smederij")), ...(await import("./tables/smederij/art")), ...(await import("./tables/smederij/hulp")) };
    case "vuurvreter": return { ...(await import("./tables/vuurvreter")), ...(await import("./tables/vuurvreter/art")), ...(await import("./tables/vuurvreter/hulp")) };
    case "vuurtoren": return { ...(await import("./tables/vuurtoren")), ...(await import("./tables/vuurtoren/art")), ...(await import("./tables/vuurtoren/hulp")) };
    default: return { ...(await import("./tables/blus")), ...(await import("./tables/blus/art")), ...(await import("./tables/blus/hulp")) };
  }
}
