import { describe, expect, it } from "vitest";
import type { Machine } from "../../engine";
import { begin, into, put, until } from "../../proef";
import { table } from "./index";
import type { SmederijRules } from "./rules";

const play = (seed?: number) => begin<SmederijRules>(table, seed);
const BLOKKEN = ["blok-1", "blok-2", "blok-3"], IJZER = ["i", "j", "z", "e", "r"].map((x) => `ijzer-${x}`);
const knock = (g: Machine, ids: string[]) => { for (const id of ids) { g.drop(id); g.add(g.rules.hit("target", id, g.balls[0], 1)); } };
const hang = (g: Machine) => g.balls.forEach((b, i) => { if (!b.held) put(g, 200 + i * 60, 700, 0, 0, 0, b); });

describe("de Oven", () => {
  it("ligt achter drie blokken die bij de volgende bal gewoon om blijven", () => {
    const { g, rules } = play();
    knock(g, BLOKKEN);
    expect(rules.ovenOpen).toBe(true);
    until(g, () => !g.saveLeft, 60);
    until(g, () => { if (g.ballNr === 1 && g.balls.length && !g.waiting) put(g, 284, 1110, 0, 2000); return g.ballNr === 2; }, 30);
    expect(rules.ovenOpen).toBe(true);
  });

  it("houdt een of twee ballen vast, het Aambeeld start Smeden met alles dubbel of driedubbel", () => {
    for (const locks of [1, 2]) {
      const { g, rules } = play();
      for (let n = 1; n <= locks; n++) {
        until(g, () => g.balls.some((b) => !b.held && !b.onPlunger), 10);
        into(g, "oven");
        expect(rules.hot).toBe(true);
        until(g, () => g.locked.oven === n, 4);
      }
      until(g, () => g.balls.some((b) => !b.held && !b.onPlunger), 10);
      into(g, "aambeeld");
      expect(rules.times).toBe(locks + 1);
      until(g, () => g.balls.length === locks + 1, 10);
      expect(g.rules.hit("bumper", "b1", g.balls[0], 1)).toBe(300 * (locks + 1));
      until(g, () => rules.times === 1, 240, 0.3);
    }
  });

  it("maakt het ijzer twintig seconden heet: driedubbel", () => {
    const { g, rules } = play();
    expect(g.rules.hit("target", IJZER[1], g.balls[0], 1)).toBe(1_000);
    into(g, "oven");
    expect(g.rules.hit("target", IJZER[1], g.balls[0], 1)).toBe(3_000);
    until(g, () => { hang(g); return !rules.hot; }, 21);
  });
});

describe("I-J-Z-E-R", () => {
  it("twee keer om laat de extra bal branden, die ligt in de buitenbaan", () => {
    const { g, rules } = play();
    for (let k = 0; k < 2; k++) {
      knock(g, IJZER);
      until(g, () => { hang(g); return !IJZER.some((id) => g.isDown(id)); }, 4);
    }
    expect([rules.bars, rules.extraLit]).toEqual([2, true]);
    g.rules.hit("lane", rules.swap ? "uit-l" : "uit-r", g.balls[0], 1);
    g.rules.hit("lane", rules.swap ? "uit-r" : "uit-l", g.balls[0], 1);
    expect([g.extraBalls, rules.extraLit]).toEqual([1, false]);
  });

  it("een slag op het Aambeeld gooit de letter om die brandt", () => {
    const { g } = play();
    into(g, "aambeeld");
    expect(g.isDown("ijzer-i")).toBe(true);
    expect(g.isDown("ijzer-j")).toBe(false);
  });

  it("vier keer om geeft Speciaal", () => {
    const { g, rules } = play();
    for (let k = 0; k < 4; k++) { knock(g, IJZER); until(g, () => { hang(g); return !IJZER.some((id) => g.isDown(id)); }, 4); }
    expect(rules.special).toBe(true);
    const before = g.score;
    g.rules.hit("lane", rules.swap ? "uit-r" : "uit-l", g.balls[0], 1);
    g.rules.hit("lane", rules.swap ? "uit-l" : "uit-r", g.balls[0], 1);
    expect(g.score - before).toBe(100_000);
  });
});

it("de brandende baan zet de bonus op 2, 3 en 5 keer", () => {
  const { g, rules } = play();
  const start = rules.bonus();
  for (const i of [0, 1, 2]) g.rules.hit("lane", `baan-${i}`, g.balls[0], 1);
  expect(rules.bonus()).toBe(start * 5);
});
