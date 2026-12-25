import { describe, expect, it } from "vitest";
import { Machine, type Table } from "./engine";
import { begin, DT, put, until, up } from "./proef";
import { rngFrom } from "./simulate";
import { table as blus } from "./tables/blus";
import { findTable, TABLES } from "./tables/catalog";
import { table as smederij } from "./tables/smederij";
import { table as vuurtoren } from "./tables/vuurtoren";
import { table as vuurvreter } from "./tables/vuurvreter";

const tables: Table[] = [blus, vuurtoren, smederij, vuurvreter];
const run = (g: Machine, seconds: number) => { for (let t = 0; t < seconds; t += DT) g.update(DT); };

describe("de lijst met kasten", () => {
  it("past bij de kasten zelf en bij de database", () => {
    expect(TABLES.map((t) => t.slug)).toEqual(tables.map((t) => t.slug));
    for (const t of tables) {
      const info = findTable(t.slug)!;
      expect(t.slug).toMatch(/^[a-z0-9-]{2,24}$/);
      expect([info.name, info.w, info.h]).toEqual([t.name, t.layout.w, t.layout.h]);
      expect(info.max).toBeGreaterThan(0);
    }
    for (const bad of [undefined, null, "", "BLUS", "nep", 3, "__proto__", ["blus", "x"]]) expect(findTable(bad)).toBeUndefined();
  });

  it.each(tables)("$slug heeft geen dubbele namen en mikt op echte flippers", ({ layout: l }) => {
    for (const ids of [l.lamps, l.sensors, l.holes, l.ramps, l.bumpers, l.spinners]) expect(new Set(ids.map((x) => x.id)).size).toBe(ids.length);
    for (const a of l.aims) expect(a.at).toBeLessThan(l.flippers[a.flipper].length + 10);
    for (const x of l.lamps) expect(x.x > 0 && x.x < l.w && x.y > 0 && x.y < l.h, x.id).toBe(true);
  });
});

describe.each(tables)("$slug", (table) => {
  it("schiet vanaf halve kracht altijd het veld in en laat een tikje terugrollen", () => {
    for (const power of [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]) {
      const g = new Machine(table, rngFrom(1));
      g.start();
      g.launch(power);
      let entered = false;
      for (let t = 0; t < 4 && !entered; t += DT) {
        g.update(DT);
        entered = g.balls.some((b) => !b.onPlunger && b.x < table.layout.plunger.left - 60);
      }
      expect(entered, `kracht ${power}`).toBe(true);
    }
    const g = new Machine(table, rngFrom(1));
    g.start();
    g.launch(0);
    run(g, 5);
    expect(g.waiting).toBe(true);
    expect(g.ballNr).toBe(1);
  });

  it("is zonder flippers snel voorbij, want een bal wordt maar een keer gered", () => {
    for (let seed = 0; seed < 5; seed++) {
      const g = new Machine(table, rngFrom(seed));
      g.start();
      let t = 0;
      for (; g.phase === "playing" && t < 500; t += DT) {
        if (g.waiting) g.launch(0.7);
        g.update(DT);
      }
      expect(g.phase, `potje ${seed}`).toBe("over");
    }
  });

  it("schiet een bal van elke onderste flipper tot boven in de kast", () => {
    for (const i of [0, 1]) {
      let best = 9999;
      for (let at = 0; at < 50; at++) {
        const { g } = begin(table), f = g.flippers[i], b = g.balls[0];
        put(g, f.x + f.side * 12, f.y - 26);
        for (let k = 0; k < at; k++) g.update(DT);
        g.flip(f.button, true);
        for (let t = 0; t < 1.4; t += DT) { g.update(DT); best = Math.min(best, b.y); }
      }
      expect(best, `flipper ${i}`).toBeLessThan(table.layout.h * 0.36);
    }
  });

  it("gaat na te vaak duwen op tilt: geen punten, geen flippers, daarna de volgende bal", () => {
    const { g } = begin(table);
    put(g, table.layout.flippers[0].x + 60, 500);
    for (let i = 0; i <= table.warnings; i++) g.nudge(1);
    expect(g.tilted).toBe(true);
    const score = g.score;
    g.flip(0, true);
    expect(g.flippers[0].on).toBe(false);
    until(g, () => g.ballNr === 2, 60);
    expect(g.score).toBe(score);
    expect(g.tilted).toBe(false);
  });

  it("laat ballen boven op een helling niets op het veld raken", () => {
    for (const [i, r] of table.layout.ramps.entries()) {
      const { g } = begin(table);
      up(g, r.id, 1500);
      let high = false;
      const seen: string[] = [];
      for (let t = 0; t < 3; t += DT) {
        g.events.length = 0;
        const riding = g.balls[0]?.ramp === i;
        g.update(DT);
        if (riding && g.balls[0]?.ramp === i) {
          if (g.balls[0].z > 30) high = true;
          for (const e of g.events) if (e.type === "hit" && !["chute", "ramp", "spin", "eject"].includes(e.what)) seen.push(`${e.what}:${e.id}`);
        }
      }
      expect(high, r.id).toBe(true);
      expect(seen, r.id).toEqual([]);
    }
  });
});

describe("hellingen", () => {
  it.each([["blus", blus], ["vuurtoren", vuurtoren]] as const)("%s: een zacht schot rolt terug, een hard schot komt over de top", (_, table) => {
    for (const r of table.layout.ramps) {
      for (const [speed, made] of [[380, false], [1500, true]] as const) {
        const { g } = begin(table), hits: string[] = [];
        up(g, r.id, speed);
        let back = false;
        for (let t = 0; t < 5 && !back && !hits.includes(r.id); t += DT) {
          g.update(DT);
          for (const e of g.events.splice(0)) if (e.type === "hit" && e.what === "ramp") hits.push(e.id);
          back = g.balls[0].ramp < 0 && t > 0.4;
        }
        expect(hits.includes(r.id), `${r.id} met ${speed}`).toBe(made);
      }
    }
  });

  it("zet de bal na de draadbaan op een inlane", () => {
    for (const [table, ramp, lane] of [[blus, "slang", ""], [blus, "hydrant", ""], [vuurtoren, "golfbreker", ""]] as const) {
      const { g } = begin(table), lanes: string[] = [];
      up(g, ramp, 1500);
      for (let t = 0; t < 9 && !lanes.length; t += DT) {
        g.update(DT);
        for (const e of g.events.splice(0)) if (e.type === "hit" && e.what === "lane" && /^(in|uit)-/.test(e.id)) lanes.push(e.id);
      }
      expect(lanes[0] ?? lane, `${table.slug} ${ramp}`).toMatch(/^in-/);
    }
  });
});
