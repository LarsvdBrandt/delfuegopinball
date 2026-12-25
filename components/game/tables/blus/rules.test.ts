import { describe, expect, it } from "vitest";
import { begin, DT, into, put, until, up, wait } from "../../proef";
import { rngFrom } from "../../simulate";
import { Machine } from "../../engine";
import { SHOTS } from "./layout";
import { BRANDS, type BlusRules } from "./rules";
import { table } from "./index";

const play = (seed?: number) => begin<BlusRules>(table, seed);
/** Raakt een hoofdschot via dezelfde weg als de motor. */
const shoot = (g: Machine, name: string) => {
  const b = g.balls[0];
  if (name === "haard") { b.held = 0; g.add(0); return g.rules.hole("haard", b); }
  return g.add(g.rules.hit(name === "slang" || name === "hydrant" ? "ramp" : "lane", name, b, 1));
};

describe("tank en vlammen", () => {
  it("vult de tank met vijf hellingen en start daarna Blussen in de Vuurhaard", () => {
    const { g, rules } = play();
    rules.lit = false;
    for (let i = 0; i < 5; i++) shoot(g, i % 2 ? "slang" : "hydrant");
    expect(rules.tank).toBe(100);
    into(g, "haard");
    until(g, () => rules.multi === "blussen", 2);
    until(g, () => g.balls.length === 3, 12);
    expect(rules.flames).toEqual([2, 2, 2, 2, 2]);
  });

  it("de spinner geeft 1 procent per slag", () => {
    const { g, rules } = play();
    for (let i = 0; i < 7; i++) g.rules.hit("spin", "spinner", g.balls[0], 1);
    expect(rules.tank).toBe(7);
  });

  it("een vlam gaat per raak schot een stand omlaag en verspreidt zich naar de buren", () => {
    const { g, rules } = play();
    rules.startBrand(4);
    rules.flames = [0, 0, 2, 0, 0];
    wait(g, 9, 300, 560);
    expect(rules.flames.reduce((a, b) => a + b)).toBeGreaterThan(2);
    expect(rules.flames[0] + rules.flames[4]).toBe(0);
    rules.flames = [2, 0, 0, 0, 0];
    shoot(g, "ladder");
    expect(rules.flames[0]).toBe(1);
  });

  it("alles op stand 3 is een verloren brand", () => {
    const { g, rules } = play();
    rules.startBrand(3);
    rules.flames = [3, 3, 3, 3, 2];
    until(g, () => { put(g, 300, 560); return !rules.brand; }, 20);
    expect(rules.done[3]).toBe(false);
  });
});

describe("branden", () => {
  it.each(BRANDS.map((name, i) => [name, i] as const))("%s kan starten, gewonnen en verloren worden", (name, i) => {
    const { g, rules } = play();
    rules.next = i;
    into(g, "haard");
    expect(rules.brand?.name).toBe(name);
    // Verliezen door de tijd
    let texts: string[] = [];
    texts = until(g, () => { for (const b of g.balls) if (!b.held) { put(g, 300, 560); } rules.flames.fill(0); return !rules.brand; }, 60);
    expect(texts).toContain("VERLOREN");
    expect(rules.done[i]).toBe(false);
    // Winnen met de echte schoten
    rules.startBrand(i);
    const before = g.score;
    for (let k = 0; k < 60 && rules.brand; k++) {
      if (name === "keuken") shoot(g, SHOTS[k % 5]);
      else if (name === "zolder") shoot(g, k % 2 ? "hydrant" : "slang");
      else if (name === "werkplaats") g.rules.hit(k % 2 ? "bumper" : "spin", "b1", g.balls[0], 1);
      else if (name === "kelder") {
        for (const id of ["del-d", "del-e", "del-l"]) { g.update(DT); g.drop(id); g.rules.hit("target", id, g.balls[0], 1); }
        g.rules.hole("kelder", g.balls[0]);
      } else shoot(g, SHOTS[rules.brand.at]);
    }
    expect(rules.done[i]).toBe(true);
    expect(g.score - before).toBeGreaterThanOrEqual([5e6, 6e6, 6e6, 7e6, 8e6][i]);
  });

  it("geeft na twee gebluste branden een extra bal, en bij 30 miljoen ook", () => {
    const { g, rules } = play();
    for (const i of [0, 1]) { rules.startBrand(i); while (rules.brand) shoot(g, i ? (rules.brand.got % 2 ? "hydrant" : "slang") : SHOTS[rules.brand.got]); }
    expect(g.extraBalls).toBe(1);
    g.add(30e6);
    g.update(DT);
    expect(g.extraBalls).toBe(2);
  });
});

describe("multiballs", () => {
  it("Blussen: jackpots, superjackpot en dan dubbel, tot er een bal over is", () => {
    const { g, rules } = play();
    rules.tank = 100;
    into(g, "haard");
    expect(rules.multi).toBe("blussen");
    for (const s of SHOTS) for (let k = 0; k < 2; k++) shoot(g, s);
    expect(rules.superReady).toBe(true);
    const before = g.score;
    shoot(g, "haard");
    expect(g.score - before).toBeGreaterThanOrEqual(5e6);
    expect(rules.times).toBe(2);
    expect(rules.flames).toEqual([2, 2, 2, 2, 2]);
    until(g, () => !rules.multi, 240, 0.3);
    expect(rules.flames).toEqual([0, 0, 0, 0, 0]);
  });

  it("Uitslaande brand: drie ballen vast in de Kelder komen samen vrij", () => {
    const { g, rules } = play();
    for (const n of [1, 2]) {
      until(g, () => !g.waiting && g.balls.some((b) => !b.held), 10);
      into(g, "kelder");
      until(g, () => (g.locked.kelder ?? 0) === n, 4);
    }
    until(g, () => g.balls.some((b) => !b.held && !b.onPlunger), 10);
    into(g, "kelder");
    expect(rules.multi).toBe("uitslaand");
    until(g, () => g.balls.length === 3, 10);
    const before = g.score;
    shoot(g, "slang");
    expect(g.score - before).toBeGreaterThanOrEqual(1e6);
    g.rules.hole("kelder", g.balls[0]);
    expect(rules.times).toBe(2);
    until(g, () => !rules.multi, 240, 0.3);
    expect(g.locked.kelder ?? 0).toBe(0);
  });

  const inferno = () => {
    const x = play();
    x.rules.done.fill(true);
    x.rules.lit = true;
    into(x.g, "haard");
    expect(x.rules.multi).toBe("inferno");
    return x;
  };
  it("Inferno gewonnen: Del Fuego gered, 50 miljoen, en opnieuw beginnen", () => {
    const { g, rules } = inferno(), before = g.score;
    until(g, () => g.balls.length === 4, 14);
    for (const s of SHOTS) for (let k = 0; k < 4; k++) if (rules.multi) shoot(g, s);
    expect(rules.multi).toBe("");
    expect(g.score - before).toBeGreaterThanOrEqual(50e6);
    expect(rules.done.some(Boolean)).toBe(false);
    expect([rules.round, rules.saved]).toEqual([1, 10]);
  });
  it("Inferno verloren: na 90 seconden is het te laat", () => {
    const { g, rules } = inferno();
    until(g, () => g.balls.length === 4, 14);
    const texts = until(g, () => { g.balls.forEach((b, i) => { if (!b.held) put(g, 180 + i * 60, 560, 0, 0, 0, b); }); return !rules.multi; }, 95);
    expect(texts).toContain("TE LAAT");
    expect(rules.flames).toEqual([0, 0, 0, 0, 0]);
  });
});

describe("kleinere regels", () => {
  it("skill shot is de brandende baan", () => {
    const { g, rules } = play();
    const i = rules.skill, before = g.score;
    g.add(g.rules.hit("lane", `blus-${"BLUS"[i]}`, g.balls[0], 1));
    expect(g.score - before).toBe(1_010_000);
    expect(rules.skill).toBe(-1);
  });

  it("super skill shot: linker flipper vast tijdens het afschieten, dan de Slang", () => {
    const g = new Machine(table, rngFrom(3)), rules = g.rules as BlusRules;
    g.start();
    g.flip(0, true);
    g.launch(0.8);
    expect(rules.superSkill).toBeGreaterThan(0);
    const before = g.score;
    shoot(g, "slang");
    expect(g.score - before).toBeGreaterThanOrEqual(2_500_000);
  });

  it("combo's lopen op met 250.000", () => {
    const { g, rules } = play(), gain: number[] = [];
    rules.lit = false;
    for (let i = 0; i < 4; i++) { const before = g.score; shoot(g, i % 2 ? "hydrant" : "slang"); gain.push(g.score - before); }
    expect(gain).toEqual([150_000, 650_000, 900_000, 1_150_000]);
  });

  it("F-U-E-G-O zet de Nooduitgang open, en die redt de bal", () => {
    const { g, rules } = play();
    rules.kick = false;
    for (const l of "fuego") g.rules.hit("target", `fuego-${l}`, g.balls[0], 1);
    expect(rules.kick).toBe(true);
    into(g, "nooduitgang");
    const h = g.holeAt("nooduitgang");
    until(g, () => g.balls[0].y < h.y - 250, 4);
    expect(rules.kick).toBe(false);
  });

  it("B-L-U-S verhoogt de bonus tot 6x en de flippers schuiven de lampjes door", () => {
    const { g, rules } = play();
    rules.skill = -1;
    for (let k = 0; k < 7; k++) for (const l of "BLUS") g.rules.hit("lane", `blus-${l}`, g.balls[0], 1);
    expect(rules.bonusX).toBe(6);
    g.rules.hit("lane", "blus-B", g.balls[0], 1);
    g.flip(1, true);
    expect(rules.lanes).toEqual([false, true, false, false]);
    rules.stats = { flames: 2, ramps: 3, bumps: 4 };
    expect(rules.bonus()).toBe((100_000 + 75_000 + 20_000) * 6);
  });

  it("een echt schot op de helling telt water en punten", () => {
    const { g, rules } = play();
    up(g, "hydrant", 1500);
    until(g, () => rules.tank === 20, 4);
    expect(g.score).toBeGreaterThanOrEqual(150_000);
  });
});
