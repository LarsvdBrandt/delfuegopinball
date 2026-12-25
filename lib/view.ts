import type { Play } from "./data";
import { frenzyQueue, isFinalRound, type Match, type Standing, standings } from "./engine";
import type { MatchView } from "@/components/MatchCard";
import { type T, vertaler } from "./taal";

const NL = vertaler(null);

/** De stand. Kwam de uitslag van Match Play, dan zijn er geen potjes en gelden de opgeslagen plekken. */
export function ranking(play: Play): Standing[] {
  const saved = play.entries.filter((e) => e.finalPosition !== null);
  if (play.matches.length || play.scores.length || !saved.length) return standings(play.config, play.entries, play.matches, play.scores);
  return saved.map((e) => ({ entryId: e.id, name: e.name, position: e.finalPosition!, points: 0, wins: 0, played: 0, out: false }))
    .sort((a, b) => a.position - b.position || a.name.localeCompare(b.name));
}

/** Flip Frenzy zonder finale: geen rondes, er lopen steeds losse potjes. */
export const inFrenzy = (play: Play) => play.config.format === "frenzy" && !play.matches.some((m) => m.phase === "finale");

/** Hoeveel seconden er nog gespeeld wordt. */
export const secondsLeft = (t: { ends_at: string | null }) => Math.max(0, Math.round((new Date(t.ends_at ?? 0).getTime() - Date.now()) / 1000));

/** Namen in de rij, langst wachtende eerst. */
export const waiting = (play: Play) => frenzyQueue(play.entries, play.matches).map((id) => ({ id, name: play.entries.find((e) => e.id === id)?.name ?? "?" }));

export const lastRound = (matches: Match[]) => Math.max(0, ...matches.map((m) => m.round));

export const STAGE: Record<number, string> = { 1: "Finale", 2: "Halve finale", 4: "Kwartfinale", 8: "Achtste finale" };

export function roundTitle(matches: Match[], round: number, t: T = NL): string {
  const now = matches.filter((m) => m.round === round);
  if (now[0]?.phase !== "finale") return t("Ronde {n}", { n: round });
  if (isFinalRound(matches.filter((m) => m.phase === "finale"), round)) return t("Finale");
  return STAGE[now.length] ? t(STAGE[now.length]) : t("Laatste {n}", { n: now.length * 2 });
}

/** De potjes van een ronde. Bij Flip Frenzy alleen wat nu loopt, of met `done` juist wat klaar is (nieuwste eerst). */
export function matchViews(play: Play, round: number, t: T = NL, done = false): MatchView[] {
  const names = new Map(play.entries.map((e) => [e.id, e.name]));
  const machines = new Map(play.machines.map((m) => [m.id, m.name]));
  const free = inFrenzy(play);
  const now = play.matches.filter((m) => m.round === round && (!free || m.done === done));
  if (free && done) now.sort((a, b) => (a.finished! < b.finished! ? 1 : -1));
  const final = now[0]?.phase === "finale" && isFinalRound(play.matches.filter((m) => m.phase === "finale"), round);
  return now.map((m) => ({
    id: m.id, position: m.position, done: m.done, machine: m.machineId ? (machines.get(m.machineId) ?? null) : null,
    label: final ? t(m.position === 1 ? "Finale" : "Om plek 3") : t("Potje {n}", { n: m.position }), bronze: final && m.position !== 1,
    players: m.players.map((p) => ({ id: p.entryId, name: names.get(p.entryId) ?? "?", place: p.place })),
  }));
}

export type BracketRound = { round: number; title: string; matches: MatchView[] };
export const bracket = (play: Play, t: T = NL): BracketRound[] =>
  [...new Set(play.matches.filter((m) => m.phase === "finale").map((m) => m.round))].sort((a, b) => a - b)
    .map((round) => ({ round, title: roundTitle(play.matches, round, t), matches: matchViews(play, round, t) }));

/** Beste resultaat van iedere speler per kast, voor highscore en pingolf. */
export function boards(play: Play) {
  const low = play.config.format === "pingolf";
  const names = new Map(play.entries.map((e) => [e.id, e.name]));
  const scored = new Set(play.scores.map((s) => s.machineId));
  return play.machines.filter((m) => scored.has(m.id) || play.config.machineIds.includes(m.id)).map((m) => {
    const best = new Map<string, number>();
    for (const s of play.scores) if (s.machineId === m.id) {
      const old = best.get(s.entryId);
      best.set(s.entryId, old === undefined ? s.score : low ? Math.min(old, s.score) : Math.max(old, s.score));
    }
    const rows = [...best].map(([id, score]) => ({ id, name: names.get(id) ?? "?", score })).sort((a, b) => (low ? a.score - b.score : b.score - a.score));
    return { id: m.id, name: m.name, target: play.config.options.targets[m.id] ?? null, rows };
  });
}
