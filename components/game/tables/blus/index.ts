import type { Table } from "../../engine";
import { layout } from "./layout";
import { BlusRules } from "./rules";

export const table: Table = { slug: "blus", name: "Blus het vuur", balls: 3, layout, save: 12, warnings: 2, rules: (g) => new BlusRules(g) };
