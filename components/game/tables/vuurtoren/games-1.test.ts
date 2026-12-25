import { expect, it } from "vitest";
import { fits, games, middle, reachesAll } from "../../proef";
import { table } from "./index";
import { MAX_POINTS_PER_SECOND } from "./info";

it("speelt eerlijk en raakt alles", () => {
  const list = games(table, MAX_POINTS_PER_SECOND, 0, 20);
  reachesAll(table, list);
  fits(list);
  const scores = list.map((r) => r.score);
  expect(middle(scores)).toBeGreaterThan(3e6);
  expect(middle(scores)).toBeLessThan(30e6);
}, 60_000);
