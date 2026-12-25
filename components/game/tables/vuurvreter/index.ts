import type { Table } from "../../engine";
import { layout } from "./layout";
import { VuurvreterRules } from "./rules";

export const table: Table = { slug: "vuurvreter", name: "Vuurvreter", balls: 5, layout, save: 0, warnings: 1, rules: (g) => new VuurvreterRules(g) };
