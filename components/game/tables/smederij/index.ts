import type { Table } from "../../engine";
import { layout } from "./layout";
import { SmederijRules } from "./rules";

export const table: Table = { slug: "smederij", name: "De Smederij", balls: 3, layout, save: 8, warnings: 1, rules: (g) => new SmederijRules(g) };
