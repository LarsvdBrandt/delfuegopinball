import type { Table } from "../../engine";
import { layout } from "./layout";
import { VuurtorenRules } from "./rules";

export const table: Table = { slug: "vuurtoren", name: "De Vuurtoren", balls: 3, layout, save: 12, warnings: 2, rules: (g) => new VuurtorenRules(g) };
