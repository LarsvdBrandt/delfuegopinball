import { describe, expect, it } from "vitest";
import { H, Pinball } from "./engine";
import { DT, rngFrom } from "./simulate";

describe("afschieten", () => {
  it("komt vanaf halve kracht altijd in het veld en rolt bij een tikje terug", () => {
    for (const power of [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]) {
      const g = new Pinball(rngFrom(1));
      g.start();
      g.launch(power);
      let entered = false;
      for (let i = 0; i < 60 * 4 && !entered; i++) {
        g.update(DT);
        entered = g.balls.some((b) => !b.onPlunger && b.x < 480);
      }
      expect(entered, `kracht ${power}`).toBe(true);
    }
    const g = new Pinball(rngFrom(1));
    g.start();
    g.launch(0);
    for (let i = 0; i < 60 * 4; i++) g.update(DT);
    expect(g.waiting).toBe(true);
    expect(g.ballNr).toBe(1);
  });
});

describe("flippers", () => {
  it("kan de bal vanaf de flipper tot boven in de kast schieten", () => {
    let best = H;
    for (let wait = 0; wait < 40; wait++) {
      const g = new Pinball(rngFrom(2));
      g.start();
      const b = g.balls[0];
      Object.assign(b, { onPlunger: false, x: 196, y: 840, vx: 0, vy: 0 });
      for (let i = 0; i < wait; i++) g.update(DT);
      g.flip(0, true);
      for (let i = 0; i < 90; i++) {
        g.update(DT);
        best = Math.min(best, b.y);
      }
    }
    expect(best).toBeLessThan(200);
  });
});

describe("bal gered", () => {
  it("beschermt een bal maar een keer, dus zonder flippers is het snel voorbij", () => {
    for (let seed = 0; seed < 8; seed++) {
      const g = new Pinball(rngFrom(seed));
      g.start();
      let t = 0;
      for (; g.phase === "playing" && t < 400; t += DT) {
        if (g.waiting) g.launch(0.7);
        g.update(DT);
      }
      expect(g.phase, `potje ${seed} na ${Math.round(t)}s`).toBe("over");
    }
  });
});
