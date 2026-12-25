import { expect, it } from "vitest";
import { games, middle, reachesAll } from "../../proef";
import { table } from "./index";
import { MAX_POINTS_PER_SECOND } from "./info";

it("speelt eerlijk, raakt alles en scoort zoals toen", () => {
  const list = [...games(table, MAX_POINTS_PER_SECOND, 0, 20), ...games(table, MAX_POINTS_PER_SECOND, 100, 10, 0.95), ...games(table, MAX_POINTS_PER_SECOND, 200, 10, 0.2)];
  reachesAll(table, list);
  const scores = list.map((r) => r.score);
  expect(middle(scores)).toBeGreaterThan(40_000);
  expect(Math.max(...scores)).toBeLessThan(10_000_000);
}, 60_000);
