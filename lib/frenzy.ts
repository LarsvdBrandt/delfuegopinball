import "server-only";
import { getPlay, getTournament } from "./data";
import { db } from "./db";
import { type Dropped, nextFrenzy } from "./engine";
import { UserError } from "./errors";
import { announceRound } from "./push";
import type { Json } from "./database.types";

/** Is dit Flip Frenzy en loopt de tijd nog? */
export const frenzyOpen = (t: { format: string; status: string; ends_at: string | null }) =>
  t.format === "frenzy" && t.status === "bezig" && Boolean(t.ends_at && new Date(t.ends_at).getTime() > Date.now());

/**
 * Zet op elke vrije kast het volgende potje klaar. Vullen twee mensen tegelijk iets in, dan wint er een
 * en kijkt de ander opnieuw. `avoid` is het potje dat net verviel. Geeft een functie terug die de spelers een seintje stuurt.
 */
export async function refill(id: string, start = false, avoid?: Dropped): Promise<() => Promise<void>> {
  for (let i = 0; i < 6; i++) {
    const t = await getTournament({ id });
    if (!t || t.format !== "frenzy" || (start ? t.status !== "gepland" : !frenzyOpen(t))) return async () => {};
    const play = await getPlay(t);
    if (play.matches.some((m) => m.phase === "finale")) return async () => {};
    const next = nextFrenzy(play.config, play.entries, play.matches, Math.random, avoid);
    if (!next.length) {
      if (start) throw new UserError(play.config.machineIds.length ? "Er zijn minstens 2 spelers nodig." : "Kies eerst minstens een kast.");
      return async () => {};
    }
    const last = Math.max(0, ...play.matches.map((m) => m.position));
    const { error } = await db().rpc("frenzy_add", {
      p_tournament: id, p_last: last, p_matches: next as unknown as Json,
      ...(start ? { p_ends: new Date(Date.now() + t.options.minutes * 60e3).toISOString() } : {}),
    });
    if (!error) return () => announceRound(t, (m) => m.position > last);
    if (error.message.includes("TIJD_OM")) return async () => {};
    if (!error.message.includes("NET_GELOOT")) throw new Error(error.message);
    await new Promise((r) => setTimeout(r, 60 + Math.random() * 200)); // een ander was net eerder
  }
  return async () => {};
}
