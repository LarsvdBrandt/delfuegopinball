import type { Play } from "./data";
import type { Match } from "./engine";
import type { MatchView } from "@/components/MatchCard";

export const lastRound = (matches: Match[]) => Math.max(0, ...matches.map((m) => m.round));

export function matchViews(play: Play, round: number): MatchView[] {
  const names = new Map(play.entries.map((e) => [e.id, e.name]));
  const machines = new Map(play.machines.map((m) => [m.id, m.name]));
  return play.matches.filter((m) => m.round === round).map((m) => ({
    id: m.id, position: m.position, done: m.done, machine: m.machineId ? (machines.get(m.machineId) ?? null) : null,
    players: m.players.map((p) => ({ id: p.entryId, name: names.get(p.entryId) ?? "?", place: p.place })),
  }));
}
