import { expect, it } from "vitest";
import { fits, games, middle, reachesAll } from "../../proef";
import { table } from "./index";
import { MAX_POINTS_PER_SECOND } from "./info";

it("speelt eerlijk, raakt alles en scoort zoals bedoeld", () => {
  const list = games(table, MAX_POINTS_PER_SECOND, 0, 20);
  reachesAll(table, list);
  fits(list);
  // Een gewone pot komt uit tussen 5 en 40 miljoen
  const scores = list.map((r) => r.score);
  expect(middle(scores)).toBeGreaterThan(5e6);
  expect(middle(scores)).toBeLessThan(40e6);
}, 60_000);
