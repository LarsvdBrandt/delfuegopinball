import { expect, it } from "vitest";
import { fits, games, middle } from "../../proef";
import { table } from "./index";
import { MAX_POINTS_PER_SECOND } from "./info";

it("houdt het vol bij goede en slechte spelers", () => {
  const good = games(table, MAX_POINTS_PER_SECOND, 100, 12, 0.95), bad = games(table, MAX_POINTS_PER_SECOND, 200, 12, 0.2);
  fits(good);
  expect(middle(bad.map((r) => r.seconds))).toBeGreaterThan(30);
}, 60_000);
