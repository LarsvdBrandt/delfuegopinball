// Hulp voor de tests: ballen neerleggen, schieten en hele potjes laten spelen.
import { expect } from "vitest";
import { textWidth } from "@/lib/dots";
import { Machine, type Table } from "./engine";
import { DT, type Report, rngFrom, simulate } from "./simulate";
import type { Ball, Rules } from "./types";

export { DT };

/** Een lopend potje met de eerste bal al uit de afschietbaan. */
export function begin<R extends Rules>(table: Table, seed = 1) {
  const g = new Machine(table, rngFrom(seed));
  g.start();
  g.update(DT);
  g.launch(0.7);
  g.events.length = 0;
  return { g, rules: g.rules as unknown as R };
}

/** Legt een bal ergens neer, stil of met vaart. */
export function put(g: Machine, x: number, y: number, vx = 0, vy = 0, layer = 0, ball: Ball = g.balls[0]) {
  Object.assign(ball, { x, y, vx, vy, layer, z: 0, vz: 0, ramp: -1, made: false, held: 0, hole: -1, free: 0, onPlunger: false, rest: 0 });
}

/** Bal in een gat laten vallen. */
export function into(g: Machine, id: string, ball: Ball = g.balls.find((b) => !b.held)!) {
  const h = g.holeAt(id);
  put(g, h.x, h.y + 1, 0, 0, h.layer ?? 0, ball);
  g.update(DT);
}

/** Bal met deze snelheid de helling op. */
export function up(g: Machine, id: string, speed: number) {
  const t = g.tracks.find((x) => x.spec.id === id)!, b = g.balls[0];
  put(g, t.x[0] - t.tx[0] * 14, t.y[0] - t.ty[0] * 14, t.tx[0] * speed, t.ty[0] * speed);
  return b;
}

export const shown = (g: Machine) => g.events.flatMap((e) => (e.type === "show" ? [e.text] : []));

/** Speelt door tot het zover is, en geeft alle teksten van onderweg terug. Lukt het niet op tijd, dan faalt de test. */
export function until(g: Machine, done: () => boolean, limit = 60, skill = -1) {
  const texts: string[] = [];
  for (let t = 0; !done(); t += DT) {
    if (t > limit || g.phase === "over") throw new Error(`Niet gelukt na ${t.toFixed(0)} s: ${g.rules.line()}, ${texts.slice(-5).join(" | ")}`);
    if (skill >= 0) g.play(DT, skill);
    g.update(DT);
    texts.push(...shown(g));
    g.events.length = 0;
  }
  return texts;
}

/** Houdt een bal rustig vast midden op het veld, zodat alleen de tijd loopt. */
export function wait(g: Machine, seconds: number, x: number, y: number) {
  for (let t = 0; t < seconds; t += DT) {
    for (const b of g.balls) if (!b.held) put(g, x, y, 0, 0, 0, b);
    g.update(DT);
  }
}

export const middle = (list: number[]) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

/** Veel potjes met een middelmatige speler: niets loopt vast, niets ontsnapt, alles eindigt en de punten kloppen met de server. */
export function games(table: Table, max: number, from: number, count: number, skill = 0.65): Report[] {
  const list = Array.from({ length: count }, (_, i) => simulate(table, from + i, skill));
  list.forEach((r, i) => {
    const name = `${table.slug} potje ${from + i}`;
    expect(r.escaped, name).toBe("");
    expect(r.stuck, name).toEqual([]);
    expect(r.over, `${name} eindigt`).toBe(true);
    expect(r.score, name).toBeGreaterThan(0);
    expect(r.peak, `${name} punten per seconde`).toBeLessThan(max);
    expect(r.score / r.seconds, `${name} gemiddeld per seconde`).toBeLessThan(max / 4);
  });
  return list;
}

/** Elke helling, elk gat, elk doel en elke baan is in deze potjes minstens een keer geraakt. */
export function reachesAll(table: Table, list: Report[]) {
  const l = table.layout, hit = new Set(list.flatMap((r) => Object.keys(r.hits)));
  const all = [
    ...l.ramps.map((x) => `ramp:${x.id}`), ...l.holes.map((x) => `hole:${x.id}`), ...l.spinners.map((x) => `spin:${x.id}`), ...l.bumpers.map((x) => `bumper:${x.id}`),
    ...l.sensors.map((x) => `lane:${x.id}`), ...l.walls.flatMap((x) => (x.kind === "target" ? [`target:${x.id}`] : [])),
  ];
  expect(all.filter((k) => !hit.has(k))).toEqual([]);
}

/** Alles wat op het puntjesscherm komt moet erop passen. */
export function fits(list: Report[]) {
  const texts = list.flatMap((r) => [...Object.keys(r.shows).flatMap((k) => k.split(" / ")), r.longest]);
  expect([...new Set(texts)].filter((t) => textWidth(t, 1) > 128)).toEqual([]);
}
