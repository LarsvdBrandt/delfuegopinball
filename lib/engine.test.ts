import { describe, expect, it } from "vitest";
import { activeEntries, clubPoints, type Config, type Entry, groupSizes, type Match, nextRound, standings } from "./engine";

const rngFrom = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const players = (n: number): Entry[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `Speler ${i}`, status: "aangemeld", droppedRound: null }));
const config = (over: Partial<Config> = {}): Config => ({
  format: "matchplay", groupSize: 4, strikes: 3, machineIds: ["a", "b", "c", "d", "e"], ...over,
});

function play(cfg: Config, entries: Entry[], history: Match[], rng: () => number): Match[] {
  const round = Math.max(0, ...history.map((m) => m.round)) + 1;
  return nextRound(cfg, entries, history, rng).map((m, i) => ({
    id: `${round}-${i}`, round, position: i + 1, machineId: m.machine, done: true,
    players: m.entries.map((entryId, seat) => ({ entryId, seat, place: seat + 1 })),
  }));
}

describe("groupSizes", () => {
  it("verdeelt iedereen precies een keer", () => {
    for (const size of [2, 4] as const)
      for (let n = 2; n <= 100; n++) expect(groupSizes(n, size).reduce((a, b) => a + b, 0)).toBe(n);
  });
  it("gebruikt alleen groepen van 3 en 4 vanaf 6 spelers", () => {
    for (let n = 6; n <= 100; n++) expect(groupSizes(n, 4).every((s) => s === 3 || s === 4)).toBe(true);
  });
});

describe("nextRound", () => {
  it("zet elke actieve speler in precies een potje", () => {
    for (const groupSize of [2, 4] as const)
      for (let n = 2; n <= 33; n++) {
        const cfg = config({ groupSize });
        const ids = nextRound(cfg, players(n), [], rngFrom(n)).flatMap((m) => m.entries);
        expect(new Set(ids).size).toBe(n);
        expect(ids.length).toBe(n);
      }
  });
  it("vermijdt herhaalde duels zolang dat kan", () => {
    const cfg = config({ groupSize: 2 });
    const entries = players(12), rng = rngFrom(7);
    const history: Match[] = [];
    for (let r = 0; r < 5; r++) history.push(...play(cfg, entries, history, rng));
    const pairs = history.map((m) => m.players.map((p) => p.entryId).sort().join("|"));
    expect(new Set(pairs).size).toBe(pairs.length);
  });
  it("geeft niemand twee keer vrij voordat iedereen vrij is geweest", () => {
    const cfg = config({ groupSize: 2 });
    const entries = players(7), rng = rngFrom(3);
    const history: Match[] = [];
    for (let r = 0; r < 7; r++) history.push(...play(cfg, entries, history, rng));
    const byes = history.filter((m) => m.players.length === 1).map((m) => m.players[0].entryId);
    expect(new Set(byes).size).toBe(7);
  });
  it("gebruikt elke kast hooguit een keer per ronde als er genoeg zijn", () => {
    const machines = nextRound(config(), players(20), [], rngFrom(1)).map((m) => m.machine);
    expect(new Set(machines).size).toBe(5);
  });
  it("slaat gestopte spelers en de wachtlijst over", () => {
    const entries = players(6);
    entries[0].status = "gestopt";
    entries[1].status = "wachtlijst";
    const ids = nextRound(config(), entries, [], rngFrom(1)).flatMap((m) => m.entries);
    expect(ids.sort()).toEqual(["p2", "p3", "p4", "p5"]);
  });
});

describe("strikes", () => {
  it("eindigt altijd met precies een winnaar", () => {
    for (const groupSize of [2, 4] as const)
      for (let n = 2; n <= 21; n++) {
        const cfg = config({ format: "strikes", groupSize, strikes: 2 });
        const entries = players(n), rng = rngFrom(n * 13);
        const history: Match[] = [];
        let rounds = 0;
        while (activeEntries(cfg, entries, history).length > 1) {
          history.push(...play(cfg, entries, history, rng));
          expect(++rounds).toBeLessThan(80);
        }
        const table = standings(cfg, entries, history, []);
        expect(activeEntries(cfg, entries, history).length).toBe(1);
        expect(table.filter((s) => s.position === 1).length).toBe(1);
        expect(table[0].out).toBe(false);
      }
  });
});

describe("standings", () => {
  it("telt 7-5-3-1 op en deelt plekken bij gelijke stand", () => {
    const entries = players(8);
    const m = (position: number, ids: string[]): Match => ({
      id: `m${position}`, round: 1, position, machineId: "a", done: true,
      players: ids.map((entryId, i) => ({ entryId, seat: i + 1, place: i + 1 })),
    });
    const table = standings(config(), entries, [m(1, ["p0", "p1", "p2", "p3"]), m(2, ["p4", "p5", "p6", "p7"])], []);
    expect(table.map((s) => s.points)).toEqual([7, 7, 5, 5, 3, 3, 1, 1]);
    expect(table.map((s) => s.position)).toEqual([1, 1, 3, 3, 5, 5, 7, 7]);
  });
  it("neemt bij highscore de beste score per kast", () => {
    const table = standings(config({ format: "highscore" }), players(3), [], [
      { entryId: "p0", machineId: "a", score: 10 },
      { entryId: "p0", machineId: "a", score: 900 },
      { entryId: "p1", machineId: "a", score: 500 },
      { entryId: "p1", machineId: "b", score: 5 },
    ]);
    expect(table.map((s) => [s.entryId, s.points])).toEqual([["p1", 190], ["p0", 100], ["p2", 0]]);
  });
  it("geeft clubpunten voor meedoen plus iedere speler onder je", () => {
    const table = standings(config({ format: "highscore" }), players(3), [], [{ entryId: "p0", machineId: "a", score: 1 }]);
    expect(clubPoints(table).map((c) => c.points)).toEqual([3, 1, 1]);
  });
});
