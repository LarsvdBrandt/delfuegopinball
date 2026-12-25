import { BEHEER } from "./beheer";
import { PUBLIEK } from "./publiek";
import { SPEL } from "./spel";

/** Alle Engelse teksten, op de Nederlandse tekst. */
export const EN: Record<string, string> = { ...BEHEER, ...SPEL, ...PUBLIEK };
