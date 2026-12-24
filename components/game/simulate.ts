import { BALL_R, Pinball } from "./engine";

export const DT = 1 / 60;
export const rngFrom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Laat de automatische speler een heel potje spelen en controleert elk beeld of de ballen binnen de kast blijven. */
export function simulate(seed: number) {
  const g = new Pinball(rngFrom(seed));
  const stuck: string[] = [], count: Record<string, number> = {};
  let escaped = "", seconds = 0, rescues = 0;
  g.start();
  for (; g.phase === "playing" && seconds < 1200; seconds += DT) {
    (g as unknown as { play(dt: number): void }).play(DT);
    g.update(DT);
    for (const b of g.balls)
      if (!(b.x > BALL_R && b.x < 530 && b.y > 20 && Number.isFinite(b.vx + b.vy + b.y))) escaped ||= `${b.x},${b.y} na ${seconds}s`;
    if (g.rescues > rescues) stuck.push(g.balls.map((b) => `${Math.round(b.restX)},${Math.round(b.restY)}`).join(" "));
    rescues = g.rescues;
    for (const e of g.events.splice(0)) {
      const key = e.type === "hit" ? e.what : e.type;
      count[key] = (count[key] ?? 0) + 1;
    }
  }
  return { score: g.score, seconds, over: g.phase === "over", escaped, stuck, count };
}
