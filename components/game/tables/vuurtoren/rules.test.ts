import { describe, expect, it } from "vitest";
import type { Machine } from "../../engine";
import { begin, into, put, until, up } from "../../proef";
import { table } from "./index";
import { type Shot, SHOTS } from "./layout";
import type { VuurtorenRules } from "./rules";

const play = (seed?: number) => begin<VuurtorenRules>(table, seed);
const shoot = (g: Machine, name: Shot) => {
  if (name === "haven" || name === "draaikolk") return void g.rules.hole(name, g.balls[0]);
  g.add(g.rules.hit(name === "wenteltrap" || name === "golfbreker" ? "ramp" : "lane", name, g.balls[0], 1));
};
/** Alleen de klok laten lopen: alle ballen hangen stil in het midden. */
const hang = (g: Machine) => g.balls.forEach((b, i) => { if (!b.held) put(g, 180 + i * 60, 640, 0, 0, 0, b); });

describe("het licht", () => {
  it("draait vanzelf langs alle zes schoten en terug", () => {
    const { g, rules } = play(), seen = new Set<number>();
    until(g, () => { hang(g); seen.add(rules.beam); return seen.size === 6 && rules.beam < 5; }, 40);
    expect([...seen]).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("brengt een schip binnen als je raakt waar het schijnt, en draait dan door", () => {
    const { g, rules } = play();
    rules.beam = 1;
    const before = g.score;
    shoot(g, "wenteltrap");
    expect([rules.ships, rules.fleet[1], rules.beam]).toEqual([1, true, 2]);
    expect(g.score - before).toBe(600_000 + 200_000);
    shoot(g, "vaargeul");
    expect(rules.ships).toBe(1);
  });

  it("betaalt voor de hele vloot en geeft bij acht schepen een extra bal", () => {
    const { g, rules } = play();
    rules.lockLit = false;
    const before = g.score;
    for (const s of SHOTS) { rules.beam = SHOTS.indexOf(s); shoot(g, s); }
    expect(rules.fleet.some(Boolean)).toBe(false);
    expect(g.score - before).toBeGreaterThan(5e6);
    for (let i = 0; i < 2; i++) { rules.beam = 0; shoot(g, "vaargeul"); }
    expect(g.extraBalls).toBe(1);
  });

  it("schijnt 45 seconden breed na L-I-C-H-T, en de doelen komen terug", () => {
    const { g, rules } = play();
    const ids = ["l", "i", "c", "h", "t"].map((x) => `licht-${x}`);
    for (const id of ids) { g.drop(id); g.rules.hit("target", id, g.balls[0], 1); }
    rules.beam = 3;
    expect(SHOTS.map((_, i) => rules.lit(i))).toEqual([false, false, true, true, true, false]);
    until(g, () => { hang(g); return !ids.some((id) => g.isDown(id)); }, 5);
    until(g, () => { hang(g); return !rules.wide; }, 46);
  });
});

describe("lichtkamer", () => {
  it("de Wenteltrap brengt de bal naar boven en het gat laat hem weer zakken", () => {
    const { g } = play();
    up(g, "wenteltrap", 1500);
    until(g, () => g.balls[0].layer === 1 && g.balls[0].ramp < 0, 3);
    until(g, () => g.balls[0].layer === 0, 25);
    expect(g.balls[0].y).toBeLessThan(420);
  });
});

describe("multiballs", () => {
  it("Storm: windkracht 12 en dan de Draaikolk in", () => {
    const { g, rules } = play();
    for (let i = 0; i < 20; i++) g.rules.hit("bumper", "b1", g.balls[0], 1);
    expect(rules.force).toBe(12);
    into(g, "draaikolk");
    expect(rules.multi).toBe("storm");
    until(g, () => g.balls.length === 3, 12);
    rules.beam = 0;
    const before = g.score;
    shoot(g, "vaargeul");
    expect(g.score - before).toBeGreaterThanOrEqual(1_500_000);
    until(g, () => !rules.multi, 240, 0.3);
    expect(rules.goals.storm).toBe(true);
    expect(rules.force).toBeLessThan(12);
  });

  it("Draaikolk: drie ballen vast, en daarna pas weer open met N-O-Z-W", () => {
    const { g, rules } = play();
    for (const n of [1, 2]) {
      until(g, () => g.balls.some((b) => !b.held && !b.onPlunger) && rules.open("draaikolk"), 10);
      into(g, "draaikolk");
      until(g, () => g.locked.draaikolk === n, 4);
    }
    until(g, () => g.balls.some((b) => !b.held && !b.onPlunger) && rules.open("draaikolk"), 10);
    into(g, "draaikolk");
    expect(rules.multi).toBe("kolk");
    until(g, () => g.balls.length === 3, 10);
    until(g, () => !rules.multi, 240, 0.3);
    expect(rules.lockLit).toBe(false);
    for (const x of "nozw") g.rules.hit("lane", `wind-${x}`, g.balls[0], 1);
    expect(rules.lockLit).toBe(true);
  });

  const tide = () => {
    const x = play();
    Object.assign(x.rules.goals, { storm: true, kolk: true, licht: true, sos: true });
    into(x.g, "haven");
    expect(x.rules.multi).toBe("springtij");
    until(x.g, () => x.g.balls.length === 4, 14);
    return x;
  };
  it("Springtij gewonnen: 20 golven, 40 miljoen", () => {
    const { g, rules } = tide(), before = g.score;
    for (let k = 0; k < 20 && rules.multi; k++) shoot(g, SHOTS[(k % 2) * 5]);
    expect(rules.multi).toBe("");
    expect(g.score - before).toBeGreaterThanOrEqual(40e6);
    expect(rules.allGoals).toBe(false);
  });
  it("Springtij verloren: het wordt eb", () => {
    const { g, rules } = tide();
    expect(until(g, () => { hang(g); return !rules.multi; }, 80)).toContain("EB");
    expect(Object.values(rules.goals).some(Boolean)).toBe(false);
  });
});

describe("reddingsboot", () => {
  const call = () => { const x = play(); for (const s of ["s1", "o2", "s3"]) x.g.rules.hit("target", `sos-${s}`, x.g.balls[0], 1); return x; };
  it("betaalt minder naarmate je later in de Haven bent", () => {
    const { g, rules } = call();
    expect([rules.rescue, rules.boei]).toEqual([4e6, true]);
    until(g, () => { hang(g); return rules.rescue < 3e6; }, 10);
    const before = g.score;
    into(g, "haven");
    expect(g.score - before).toBeGreaterThan(2_900_000);
    expect(g.score - before).toBeLessThan(4e6);
    expect(rules.goals.sos).toBe(true);
  });
  it("is na ruim twintig seconden te laat", () => {
    const { g, rules } = call();
    expect(until(g, () => { hang(g); return !rules.rescue; }, 30)).toContain("TE LAAT");
    expect(rules.goals.sos).toBe(false);
  });
  it("de boei brengt een bal uit de buitenbaan terug", () => {
    const { g, rules } = call();
    until(g, () => { hang(g); return !g.saveLeft; }, 20);
    g.rules.hit("lane", "uit-l", g.balls[0], 1);
    put(g, 40, 900);
    until(g, () => g.waiting || g.balls.some((b) => b.x > 640), 12);
    expect([g.ballNr, rules.boei]).toEqual([1, false]);
  });
});

it("skill shot is de brandende windstreek", () => {
  const { g, rules } = play(), i = rules.skill, before = g.score;
  g.add(g.rules.hit("lane", `wind-${"nozw"[i]}`, g.balls[0], 1));
  expect(g.score - before).toBe(1_010_000);
});
