import type { MachineView } from "./data";

/** Het deel van een kast dat de browser nodig heeft om hem te kiezen. */
export type Pick = { id: string; name: string; maker: string | null; year: number | null; image: string | null; opdbId: string | null };
export const toPick = (m: MachineView): Pick => ({ id: m.id, name: m.name, maker: m.manufacturer, year: m.year, image: m.info?.image ?? null, opdbId: m.opdb_id });
