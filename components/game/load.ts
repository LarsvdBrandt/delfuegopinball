import type { Art } from "./art";
import type { Table } from "./engine";
import type { Slug } from "./tables/catalog";

/** Haalt alleen de kast op die gespeeld wordt. */
export async function loadTable(slug: Slug): Promise<{ table: Table; art: Art }> {
  switch (slug) {
    case "smederij": return { ...(await import("./tables/smederij")), ...(await import("./tables/smederij/art")) };
    case "vuurvreter": return { ...(await import("./tables/vuurvreter")), ...(await import("./tables/vuurvreter/art")) };
    case "vuurtoren": return { ...(await import("./tables/vuurtoren")), ...(await import("./tables/vuurtoren/art")) };
    default: return { ...(await import("./tables/blus")), ...(await import("./tables/blus/art")) };
  }
}
