import { expect, it } from "vitest";
import { begin, into, put, until } from "../../proef";
import { table } from "./index";
import type { VuurvreterRules } from "./rules";

const play = (seed?: number) => begin<VuurvreterRules>(table, seed);

it("elke fakkel maakt de Muil meer waard, met alle vijf een vrije bal", () => {
  const { g, rules } = play(), worth: number[] = [];
  for (let n = 0; n <= 5; n++) {
    rules.torches = [0, 1, 2, 3, 4].map((i) => i < n);
    const before = g.score;
    rules.hole("muil");
    worth.push(g.score - before);
  }
  expect(worth).toEqual([50, 100, 200, 300, 500, 1000]);
  expect([g.extraBalls, rules.count]).toEqual([1, 0]);
  rules.torches.fill(true);
  rules.hole("muil");
  expect(g.extraBalls, "een vrije bal per bal").toBe(1);
});

it("bovenbanen en doelen steken elk hun eigen fakkel aan", () => {
  const { g, rules } = play();
  for (const id of ["boven-a", "boven-b", "boven-c"]) rules.hit("lane", id, g.balls[0], 1);
  expect(rules.hit("target", "doel-d", g.balls[0], 1)).toBe(100);
  expect(rules.hit("target", "doel-d", g.balls[0], 1)).toBe(50);
  rules.hit("target", "doel-e", g.balls[0], 1);
  expect(rules.count).toBe(5);
});

it("een kuil opent de poort, en die brengt de bal terug naar de plunjer", () => {
  const { g, rules } = play();
  into(g, "kuil-r");
  expect(rules.gate).toBe(true);
  until(g, () => !g.balls[0].held, 3);
  put(g, table.layout.plunger.x, 940);
  until(g, () => g.waiting, 6);
  expect([rules.gate, g.ballNr]).toEqual([false, 1]);
});

it("de lampen van de bumpers wisselen van kant", () => {
  const { g, rules } = play();
  const lit = () => ["b1", "b2", "b4", "b5"].filter((b) => rules.lamp(`bumper-${b}`)), first = lit();
  rules.hit("sling", "sling-l", g.balls[0], 1);
  expect(lit()).toHaveLength(2);
  expect(lit()).not.toEqual(first);
});

it("heeft vijf ballen en telt aan het eind honderd per fakkel", () => {
  const { rules } = play();
  rules.torches = [true, true, false, true, false];
  expect([table.balls, rules.bonus()]).toEqual([5, 300]);
});
