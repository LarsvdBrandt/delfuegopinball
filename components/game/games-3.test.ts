import { expect, it } from "vitest";
import { MAX_POINTS_PER_SECOND } from "./engine";
import { simulate } from "./simulate";

// Verdeeld over vier bestanden, zodat vitest ze tegelijk draait.
it.each([22, 23, 24, 25, 26, 27])("potje %i eindigt binnen de kast met een geloofwaardige score", (seed) => {
  const game = simulate(seed);
  expect(game.escaped).toBe("");
  expect(game.over).toBe(true);
  expect(game.score).toBeGreaterThan(5_000);
  expect(game.stuck.length, game.stuck.join(" | ")).toBeLessThan(4);
  expect(game.score / game.seconds).toBeLessThan(MAX_POINTS_PER_SECOND / 2);
}, 20_000);
