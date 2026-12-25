import type { MachineView } from "./data";

/** Het deel van een kast dat de browser nodig heeft om hem te kiezen. */
export type Pick = { id: string; name: string; maker: string | null; year: number | null; image: string | null; opdbId: string | null };
export const toPick = (m: MachineView): Pick => ({ id: m.id, name: m.name, maker: m.manufacturer, year: m.year, image: m.info?.image ?? null, opdbId: m.opdb_id });

/** Maakt van een geplakte lijst losse kastnamen: zonder streepjes, nummering en tabellen. "24" en "8 Ball Deluxe" blijven heel. */
export const cleanList = (text: string): string[] =>
  text.split(/\r?\n/).map((l) => l.replace(/[\t;|]+/g, " ").replace(/^\s*(?:[-*\u2022\u00b7\u2013]+|\d{1,3}[.)])\s+/, "").replace(/\s+/g, " ").trim().slice(0, 60)).filter((l) => l.length > 1);

/** Zonder hoofdletters en accenten, om namen te vergelijken. */
export const plat = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

/** Iemand op de wereldranglijst. */
export type World = { name: string; rank: number; mp: number | null; ifpa: number | null };
/** Een speler die we al kennen, met zijn plek in de club van dit jaar en op de wereldranglijst. */
export type Known = { id: string; name: string; slug: string | null; mp: number | null; ifpa: number | null; events: number; club: number | null; world: World | null };
