import { describe, expect, it } from "vitest";
import {
  activeEntries, clubPoints, type Config, DEFAULTS, type Entry, finaleDone, finalists, frenzyQueue, groupSizes, type Match, nextFinale, nextFrenzy, nextRound,
  type Options, placePoints, placeStrikes, POINTS, qualifying, readOptions, standings,
} from "./engine";

const rngFrom = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const players = (n: number): Entry[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `Speler ${i}`, status: "aangemeld", droppedRound: null }));
const config = ({ options, ...over }: Partial<Omit<Config, "options">> & { options?: Partial<Options> } = {}): Config => ({
  format: "matchplay", groupSize: 4, strikes: 3, machineIds: ["a", "b", "c", "d", "e"], ...over, options: { ...DEFAULTS, ...options },
});

function play(cfg: Config, entries: Entry[], history: Match[], rng: () => number): Match[] {
  const round = Math.max(0, ...history.map((m) => m.round)) + 1;
  return nextRound(cfg, entries, history, rng).map((m, i) => ({
    id: `${round}-${i}`, round, phase: "voorronde" as const, position: i + 1, machineId: m.machine, done: true,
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

/** Speelt een finale uit waarin de loting bepaalt wie wint. */
function playFinale(cfg: Config, seeds: string[], history: Match[], rng: () => number): Match[] {
  const all = [...history];
  for (let guard = 0; guard < 12; guard++) {
    const next = nextFinale(cfg, seeds, all, rng);
    if (!next.length) return all;
    const round = Math.max(0, ...all.map((m) => m.round)) + 1;
    all.push(...next.map((m, i) => {
      const places = m.entries.map((_, k) => k + 1).sort(() => rng() - 0.5);
      return {
        id: `f${round}-${i}`, round, phase: "finale" as const, position: i + 1, machineId: m.machine, done: true,
        players: m.entries.map((entryId, seat) => ({ entryId, seat, place: places[seat] })),
      };
    }));
  }
  throw new Error("de finale komt niet tot een einde");
}

describe("finale", () => {
  it("loopt als afvalschema met elk aantal spelers uit op een winnaar", () => {
    for (let n = 2; n <= 40; n++) {
      const cfg = config({ format: "afval" }), entries = players(n), rng = rngFrom(n * 7);
      const all = playFinale(cfg, entries.map((e) => e.id), [], rng);
      expect(finaleDone(all)).toBe(true);
      const table = standings(cfg, entries, all, []);
      expect(table.length).toBe(n);
      expect(new Set(table.map((s) => s.entryId)).size).toBe(n);
      expect(table.filter((s) => s.position === 1).length).toBe(1);
      expect(table.filter((s) => s.position === 2).length).toBe(1);
      const final = all.filter((m) => m.round === Math.max(...all.map((x) => x.round))).find((m) => m.position === 1)!;
      expect(table[0].entryId).toBe(final.players.find((p) => p.place === 1)!.entryId);
      // Niemand speelt verder na een verloren potje, behalve om de derde plek.
      for (const e of entries) expect(all.filter((m) => m.players.length > 1 && m.players.some((p) => p.entryId === e.id && p.place === 2)).length).toBeLessThanOrEqual(2);
    }
  });
  it("zet de sterkste twee pas in de finale tegen elkaar", () => {
    const first = nextFinale(config({ options: { finalists: 8 } }), players(8).map((e) => e.id), [], rngFrom(1)).map((m) => m.entries);
    expect(first).toEqual([["p0", "p7"], ["p3", "p4"], ["p1", "p6"], ["p2", "p5"]]);
  });
  it("neemt de beste spelers mee na de voorronde en laat de rest op hun plek", () => {
    for (const finalForm of ["duel", "groep"] as const)
      for (const n of [4, 5, 7, 10, 16, 23])
        for (const size of [4, 8, 16] as const) {
          const cfg = config({ options: { finalists: size, finalForm } });
          const entries = players(n), rng = rngFrom(n + size);
          const history: Match[] = [];
          for (let r = 0; r < 3; r++) history.push(...play(cfg, entries, history, rng));
          const seeds = finalists(cfg, entries, history, []);
          expect(seeds.length).toBe(Math.min(n, size));
          const all = playFinale(cfg, seeds, history, rng);
          const table = standings(cfg, entries, all, []), before = qualifying(cfg, entries, all, []);
          expect(table.length).toBe(n);
          expect(table.filter((s) => s.position === 1).length).toBe(1);
          const played = new Set(all.filter((m) => m.phase === "finale").flatMap((m) => m.players.map((p) => p.entryId)));
          const rest = table.filter((s) => !played.has(s.entryId));
          expect(rest.map((s) => s.entryId)).toEqual(before.filter((s) => !played.has(s.entryId)).map((s) => s.entryId));
          expect(Math.min(...rest.map((s) => s.position), n + 1)).toBeGreaterThan(played.size);
          // De finale verandert niets aan de punten uit de voorronde.
          expect(before).toEqual(qualifying(cfg, entries, history, []));
        }
  });
});

describe("puntentellingen", () => {
  it("geven de winnaar altijd het meest en lopen nooit op", () => {
    for (const points of Object.keys(POINTS) as (keyof typeof POINTS)[])
      for (const n of [2, 3, 4]) {
        const row = Array.from({ length: n }, (_, i) => placePoints(config({ options: { points } }), n, i + 1));
        expect(row[0]).toBeGreaterThan(row[n - 1]);
        expect([...row].sort((a, b) => b - a)).toEqual(row);
      }
  });
  it("strikes volgen de gekozen regel", () => {
    const give = (strikeRule: Options["strikeRule"], n: number) => Array.from({ length: n }, (_, i) => placeStrikes(config({ options: { strikeRule } }), n, i + 1));
    expect(give("onderste2", 4)).toEqual([0, 0, 1, 1]);
    expect(give("laatste", 4)).toEqual([0, 0, 0, 1]);
    expect(give("nietwinnaar", 4)).toEqual([0, 1, 1, 1]);
    expect(give("oplopend", 4)).toEqual([0, 1, 2, 3]);
    for (const rule of ["onderste2", "laatste", "nietwinnaar", "oplopend"] as const) expect(give(rule, 2)).toEqual([0, 1]);
  });
  it("pingolf: minste slagen wint, een gemiste kast kost je de kop", () => {
    const s = (entryId: string, machineId: string, score: number) => ({ entryId, machineId, score });
    const table = standings(config({ format: "pingolf" }), players(3), [], [
      s("p0", "a", 3), s("p0", "b", 2), s("p1", "a", 1), s("p1", "b", 3), s("p1", "b", 2), s("p2", "a", 1),
    ]);
    expect(table.map((r) => [r.entryId, r.points, r.played])).toEqual([["p1", 3, 2], ["p0", 5, 2], ["p2", 1, 1]]);
  });
  it("highscore telt alleen de beste kasten als dat is ingesteld", () => {
    const scores = ["a", "b", "c"].map((machineId) => ({ entryId: "p0", machineId, score: 5 }));
    expect(standings(config({ format: "highscore", options: { best: 2 } }), players(1), [], scores)[0].points).toBe(200);
  });
  it("maakt van rommel geldige opties", () => {
    expect(readOptions(null)).toEqual(DEFAULTS);
    expect(readOptions({ points: "constructor", finalists: "8", best: "3", finalForm: "x" })).toEqual({ ...DEFAULTS, finalists: 8, best: 3 });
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
      id: `m${position}`, round: 1, phase: "voorronde", position, machineId: "a", done: true,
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

describe("flip frenzy", () => {
  /** Speelt een avond na: potjes duren wisselend lang en na elk potje wordt er bijgeloot. */
  function evening(n: number, machines: number, minutes: number, seed: number) {
    const rng = rngFrom(seed), cfg = config({ format: "frenzy", groupSize: 2, machineIds: Array.from({ length: machines }, (_, i) => `k${i}`) });
    const entries = players(n).map((e) => ({ ...e, joined: "0000" })), matches: Match[] = [], ends = new Map<string, number>();
    const stamp = (t: number) => String(Math.round(t * 1000)).padStart(9, "0");
    const draw = (now: number) => { for (const m of nextFrenzy(cfg, entries, matches, rng)) {
      const id = `m${matches.length}`;
      matches.push({ id, round: 1, phase: "voorronde", position: matches.length + 1, machineId: m.machine, done: false, finished: null, players: m.entries.map((entryId, seat) => ({ entryId, seat, place: null })) });
      ends.set(id, now + 5 + rng() * 10);
    } };
    let now = 0;
    draw(0);
    for (;;) {
      const open = matches.filter((m) => !m.done);
      const busy = open.flatMap((m) => m.players.map((p) => p.entryId)), on = open.map((m) => m.machineId);
      expect(new Set(busy).size).toBe(busy.length); // niemand speelt twee potjes tegelijk
      expect(new Set(on).size).toBe(on.length); // geen kast is dubbel bezet
      if (!open.length) break;
      const m = open.sort((a, b) => ends.get(a.id)! - ends.get(b.id)!)[0];
      now = ends.get(m.id)!;
      m.done = true; m.finished = stamp(now);
      const first = rng() < 0.5 ? 0 : 1;
      m.players.forEach((p, i) => { p.place = i === first ? 1 : 2; });
      if (now < minutes) draw(now);
    }
    return { cfg, entries, matches };
  }
  it("houdt iedereen ongeveer even vaak aan het spelen", () => {
    for (const [n, k] of [[8, 3], [9, 4], [20, 8], [21, 30], [40, 12]]) for (let seed = 1; seed <= 4; seed++) {
      const { entries, matches } = evening(n, k, 180, seed);
      const count = entries.map((e) => matches.filter((m) => m.players.some((p) => p.entryId === e.id)).length);
      expect(Math.max(...count) - Math.min(...count), `${n} spelers, ${k} kasten: ${count}`).toBeLessThanOrEqual(5);
      expect(Math.min(...count)).toBeGreaterThan(3);
    }
  });
  it("laat niemand twee keer achter elkaar tegen dezelfde spelen", () => {
    const { entries, matches } = evening(20, 8, 180, 7);
    for (const e of entries) {
      const rivals = matches.filter((m) => m.players.some((p) => p.entryId === e.id)).map((m) => m.players.find((p) => p.entryId !== e.id)!.entryId);
      rivals.slice(1).forEach((r, i) => expect(r).not.toBe(rivals[i]));
    }
  });
  it("speelt met zijn tweeen gewoon door", () => {
    expect(evening(2, 3, 60, 1).matches.length).toBeGreaterThan(3);
  });
  it("rekent op saldo, daarna op gewonnen potjes", () => {
    const { cfg, entries, matches } = evening(9, 4, 120, 3);
    const table = standings(cfg, entries, matches, []);
    expect(table.reduce((s, r) => s + r.points, 0)).toBe(0);
    for (const r of table) expect(r.points).toBe(2 * r.wins - r.played);
    table.slice(1).forEach((r, i) => expect(r.points < table[i].points || (r.points === table[i].points && r.wins <= table[i].wins)).toBe(true));
  });
  it("zet wie later binnenkomt achteraan en wie stopt uit de rij", () => {
    const at = (id: string, joined: string, status: Entry["status"] = "aangemeld"): Entry => ({ id, name: id, status, droppedRound: null, joined });
    const m = (position: number, a: string, b: string, finished: string | null): Match => ({ id: String(position), round: 1, phase: "voorronde", position, machineId: "a", done: Boolean(finished), finished, players: [{ entryId: a, seat: 1, place: finished ? 1 : null }, { entryId: b, seat: 2, place: finished ? 2 : null }] });
    const list = [at("a", "10"), at("b", "10"), at("c", "10"), at("laat", "25"), at("weg", "10", "gestopt"), at("d", "10"), at("e", "10")];
    expect(frenzyQueue(list, [m(1, "a", "b", "20"), m(2, "d", "e", null)])).toEqual(["c", "a", "b", "laat"]);
  });
  it("loot een potje dat niet doorging niet meteen opnieuw", () => {
    const cfg = config({ format: "frenzy", groupSize: 2, machineIds: ["a", "b"] });
    const list = players(6).map((e) => ({ ...e, joined: "10" })), [p, q] = list.map((e) => e.id);
    for (let seed = 1; seed <= 50; seed++) {
      const [m] = nextFrenzy(cfg, list, [{ id: "x", round: 1, phase: "voorronde", position: 1, machineId: "c", done: true, finished: "20", players: list.slice(4).map((e, seat) => ({ entryId: e.id, seat, place: seat + 1 })) }], rngFrom(seed), { players: [p, q], machine: "a" });
      expect(m.entries).toContain(p);
      expect(m.entries).not.toContain(q);
      expect(m.machine).toBe("b");
    }
    const two = list.slice(0, 2); // met zijn tweeen is er geen keus
    expect(nextFrenzy(cfg, two, [], rngFrom(1), { players: [p, q], machine: "a" })).toHaveLength(1);
  });
  it("zet wie niet speelde onderaan en nooit in de finale", () => {
    const cfg = config({ format: "frenzy", groupSize: 2, machineIds: ["a"], options: { ...DEFAULTS, finalists: 4 } });
    const list = players(5), [a, b, c, d, e] = list.map((x) => x.id);
    const m = (position: number, win: string, lose: string): Match => ({ id: String(position), round: 1, phase: "voorronde", position, machineId: "a", done: true, players: [{ entryId: win, seat: 1, place: 1 }, { entryId: lose, seat: 2, place: 2 }] });
    const matches = [m(1, a, b), m(2, a, c), m(3, a, d)];
    const table = standings(cfg, list, matches, []);
    expect(table.at(-1)).toMatchObject({ entryId: e, position: 5, points: 0 });
    expect(finalists(cfg, list, matches, [])).not.toContain(e);
  });
});
