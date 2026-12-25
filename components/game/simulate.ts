import { BALL_R, Machine, type Table } from "./engine";

export const DT = 1 / 60;
export const rngFrom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export type Report = {
  score: number; seconds: number; over: boolean; escaped: string; stuck: string[];
  /** Hoe vaak elk onderdeel geraakt is, en hoe vaak elke tekst op het scherm kwam. */
  hits: Record<string, number>; shows: Record<string, number>;
  /** Hoogste aantal punten per seconde, gemeten over een halve minuut. */
  peak: number;
  /** Langste regel onder de score. */
  longest: string;
};

/** Laat de automatische speler een heel potje spelen en controleert elk beeld of de ballen binnen de kast blijven. */
export function simulate(table: Table, seed: number, skill = 0.6, limit = 1500): Report {
  const g = new Machine(table, rngFrom(seed)), { w } = table.layout;
  const r: Report = { score: 0, seconds: 0, over: false, escaped: "", stuck: [], hits: {}, shows: {}, peak: 0, longest: "" };
  const marks: number[] = [];
  let rescues = 0;
  g.start();
  for (; g.phase === "playing" && r.seconds < limit; r.seconds += DT) {
    g.play(DT, skill);
    g.update(DT);
    for (const b of g.balls)
      if (!(b.x > BALL_R && b.x < w - BALL_R && b.y > BALL_R && Number.isFinite(b.vx + b.vy + b.x + b.y))) r.escaped ||= `${b.x},${b.y} na ${r.seconds}s`;
    if (g.rescues > rescues) r.stuck.push(g.balls.map((b) => `${Math.round(b.restX)},${Math.round(b.restY)}${b.ramp >= 0 ? `h${b.ramp}` : ""}`).join(" "));
    rescues = g.rescues;
    const second = Math.floor(r.seconds), line = g.rules.line();
    if (line.length > r.longest.length) r.longest = line;
    if (marks.length <= second) {
      marks.push(g.score);
      if (second >= 30) r.peak = Math.max(r.peak, (g.score - marks[second - 30]) / 30);
    }
    for (const e of g.events.splice(0)) {
      if (e.type === "hit") { const k = `${e.what}:${e.id}`; r.hits[k] = (r.hits[k] ?? 0) + 1; }
      else if (e.type === "show") { const k = e.text + (e.sub && !/^[\d.]+$/.test(e.sub) ? ` / ${e.sub}` : ""); r.shows[k] = (r.shows[k] ?? 0) + 1; }
    }
  }
  r.score = g.score;
  r.over = g.phase === "over";
  return r;
}
