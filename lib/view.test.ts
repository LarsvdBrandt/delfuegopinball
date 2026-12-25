import { expect, it } from "vitest";
import type { Play } from "./data";
import { DEFAULTS } from "./engine";
import { boards, ranking } from "./view";

const entry = (id: string, finalPosition: number | null = null) =>
  ({ id, name: id, status: "aangemeld", droppedRound: null, playerId: id, slug: null, ifpaId: null, here: false, paid: false, finalPosition, clubPoints: null, claim: null }) as const;
const play = (over: Partial<Play>): Play =>
  ({ config: { format: "matchplay", groupSize: 4, strikes: 3, machineIds: ["a"], options: DEFAULTS }, entries: [], matches: [], scores: [], machines: [], ...over });

it("neemt de plekken van Match Play over als er hier niet is gespeeld", () => {
  const rows = ranking(play({ entries: [entry("c", 2), entry("b", 2), entry("a", 1), entry("niet geweest")] }));
  expect(rows.map((r) => [r.name, r.position])).toEqual([["a", 1], ["b", 2], ["c", 2]]);
});

it("rekent zelf zodra hier scores zijn ingevuld", () => {
  const config = { ...play({}).config, format: "highscore" as const };
  const rows = ranking(play({ config, entries: [entry("a", 1), entry("b", 2)], scores: [{ id: "1", entryId: "b", machineId: "a", score: 10 }] }));
  expect(rows[0].name).toBe("b");
});

it("toont een kast die uit staat zolang zijn scores meetellen", () => {
  const machines = [{ id: "a", name: "A" }, { id: "uit", name: "Uit" }] as Play["machines"];
  const scores = [{ id: "1", entryId: "a", machineId: "uit", score: 10 }];
  expect(boards(play({ entries: [entry("a")], machines, scores })).map((b) => b.name)).toEqual(["A", "Uit"]);
});
