// Toernooi-engine: puur rekenwerk, zonder database. Zie engine.test.ts.

export type Format = "matchplay" | "strikes" | "highscore";
export type Entry = { id: string; name: string; status: "aangemeld" | "wachtlijst" | "gestopt"; droppedRound: number | null };
export type Match = {
  id: string;
  round: number;
  position: number;
  machineId: string | null;
  done: boolean;
  players: { entryId: string; seat: number; place: number | null }[];
};
export type Score = { entryId: string; machineId: string; score: number };
export type Config = { format: Format; groupSize: 2 | 4; strikes: number; machineIds: string[] };
export type Standing = {
  entryId: string;
  name: string;
  position: number;
  points: number;
  wins: number;
  played: number;
  out: boolean;
};
export type NewMatch = { machine: string | null; entries: string[]; bye: boolean };

type Rng = () => number;

/** Punten per plek in een potje. */
export function placePoints(groupSize: 2 | 4, players: number, place: number): number {
  if (groupSize === 2) return place === 1 ? 1 : 0;
  const table: Record<number, number[]> = { 1: [7], 2: [7, 1], 3: [7, 4, 1], 4: [7, 5, 3, 1] };
  return table[players]?.[place - 1] ?? 0;
}

/** Strikes per plek: met 2 of 3 spelers alleen de laatste, met 4 de onderste twee. */
export function placeStrikes(players: number, place: number): number {
  if (players < 2) return 0;
  return place > (players === 4 ? 2 : players - 1) ? 1 : 0;
}

/** Punten per kast bij highscore: 100, 90, 85, 84, 83 en verder aflopend. */
export function highscorePoints(rank: number): number {
  if (rank === 1) return 100;
  if (rank === 2) return 90;
  return Math.max(0, 88 - rank);
}

/** Verdeelt n spelers in groepen. Bij groepen van 4 vullen we aan met groepen van 3. */
export function groupSizes(n: number, groupSize: 2 | 4): number[] {
  if (n < 2) return n === 1 ? [1] : [];
  if (groupSize === 2) return [...Array(Math.floor(n / 2)).fill(2), ...(n % 2 ? [1] : [])];
  if (n === 2) return [2];
  if (n === 5) return [3, 2];
  const threes = (4 - (n % 4)) % 4;
  return [...Array((n - threes * 3) / 4).fill(4), ...Array(threes).fill(3)];
}

function rank<T extends { position: number }>(rows: T[], same: (a: T, b: T) => boolean): T[] {
  rows.forEach((row, i) => {
    row.position = i > 0 && same(rows[i - 1], row) ? rows[i - 1].position : i + 1;
  });
  return rows;
}

export function strikeInfo(config: Config, entry: Entry, matches: Match[]) {
  let strikes = 0;
  let outRound: number | null = null;
  for (const m of [...matches].sort((a, b) => a.round - b.round)) {
    if (!m.done) continue;
    const me = m.players.find((p) => p.entryId === entry.id);
    if (!me?.place) continue;
    strikes += placeStrikes(m.players.length, me.place);
    if (strikes >= config.strikes && outRound === null) outRound = m.round;
  }
  if (outRound === null && entry.status === "gestopt") outRound = entry.droppedRound ?? 0;
  return { strikes, outRound };
}

export function standings(config: Config, entries: Entry[], matches: Match[], scores: Score[]): Standing[] {
  const joined = entries.filter((e) => e.status !== "wachtlijst");
  const stats = new Map(joined.map((e) => [e.id, { points: 0, wins: 0, played: 0 }]));

  if (config.format === "highscore") {
    const best = new Map<string, Map<string, number>>();
    for (const s of scores) {
      if (!stats.has(s.entryId)) continue;
      const perMachine = best.get(s.machineId) ?? new Map<string, number>();
      perMachine.set(s.entryId, Math.max(perMachine.get(s.entryId) ?? 0, s.score));
      best.set(s.machineId, perMachine);
    }
    for (const perMachine of best.values()) {
      const all = [...perMachine.values()];
      for (const [entryId, score] of perMachine) {
        const r = 1 + all.filter((x) => x > score).length;
        const st = stats.get(entryId)!;
        st.points += highscorePoints(r);
        st.played += 1;
        if (r === 1) st.wins += 1;
      }
    }
  } else {
    for (const m of matches) {
      if (!m.done) continue;
      for (const p of m.players) {
        const st = stats.get(p.entryId);
        if (!st || !p.place) continue;
        const bye = m.players.length === 1;
        if (!bye) st.played += 1;
        if (!bye && p.place === 1) st.wins += 1;
        if (config.format === "matchplay") st.points += placePoints(config.groupSize, m.players.length, p.place);
      }
    }
  }

  if (config.format === "strikes") {
    const rows = joined.map((e) => {
      const info = strikeInfo(config, e, matches);
      const st = stats.get(e.id)!;
      return {
        entryId: e.id, name: e.name, position: 0, points: info.strikes, wins: st.wins, played: st.played,
        out: info.outRound !== null, outRound: info.outRound ?? Infinity,
      };
    });
    rows.sort((a, b) => b.outRound - a.outRound || (a.out ? 0 : a.points - b.points) || a.name.localeCompare(b.name));
    return rank(rows, (a, b) => a.outRound === b.outRound && (a.out || a.points === b.points)).map(
      ({ outRound: _, ...row }) => row,
    );
  }

  const rows = joined.map((e) => ({
    entryId: e.id, name: e.name, position: 0, ...stats.get(e.id)!, out: e.status === "gestopt",
  }));
  rows.sort((a, b) => b.points - a.points || b.wins - a.wins || a.name.localeCompare(b.name));
  return rank(rows, (a, b) => a.points === b.points && a.wins === b.wins);
}

/** Spelers die in de volgende ronde meedoen. */
export function activeEntries(config: Config, entries: Entry[], matches: Match[]): Entry[] {
  return entries.filter((e) => {
    if (e.status !== "aangemeld") return false;
    return config.format !== "strikes" || strikeInfo(config, e, matches).outRound === null;
  });
}

function shuffle<T>(list: T[], rng: Rng): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const pair = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

/** Maakt de volgende ronde: gelijk niveau bij elkaar, zo min mogelijk herhalingen, kasten eerlijk verdeeld. */
export function nextRound(config: Config, entries: Entry[], matches: Match[], rng: Rng = Math.random): NewMatch[] {
  const active = activeEntries(config, entries, matches);
  if (active.length < 2) return [];

  const met = new Map<string, number>();
  const byes = new Map<string, number>();
  const playedOn = new Map<string, number>();
  for (const m of matches) {
    const ids = m.players.map((p) => p.entryId);
    if (ids.length === 1) byes.set(ids[0], (byes.get(ids[0]) ?? 0) + 1);
    ids.forEach((a, i) => {
      if (m.machineId) playedOn.set(`${a}|${m.machineId}`, (playedOn.get(`${a}|${m.machineId}`) ?? 0) + 1);
      ids.slice(i + 1).forEach((b) => met.set(pair(a, b), (met.get(pair(a, b)) ?? 0) + 1));
    });
  }

  const table = new Map(standings(config, entries, matches, []).map((s) => [s.entryId, s.position]));
  const level = (id: string) => (matches.length ? (table.get(id) ?? 0) : 0);
  let order = shuffle(active.map((e) => e.id), rng).sort((a, b) => level(a) - level(b));

  const sizes = groupSizes(order.length, config.groupSize);
  // Vrije ronde gaat naar de laagst geplaatste speler met de minste vrije rondes.
  if (sizes.at(-1) === 1) {
    const least = Math.min(...order.map((id) => byes.get(id) ?? 0));
    const free = order.findLast((id) => (byes.get(id) ?? 0) === least)!;
    order = [...order.filter((id) => id !== free), free];
  }
  const swappable = sizes.at(-1) === 1 ? order.length - 1 : order.length;

  const slot: number[] = sizes.flatMap((size, g) => Array(size).fill(g));
  const start: number[] = [];
  sizes.reduce((at, size, g) => ((start[g] = at), at + size), 0);
  const cost = (g: number) => {
    let c = 0;
    for (let i = start[g]; i < start[g] + sizes[g]; i++)
      for (let j = i + 1; j < start[g] + sizes[g]; j++) {
        c += 12 * (met.get(pair(order[i], order[j])) ?? 0) ** 2 + Math.abs(level(order[i]) - level(order[j]));
      }
    return c;
  };
  for (let n = 0; n < 4000 && sizes.length > 1; n++) {
    const i = Math.floor(rng() * swappable), j = Math.floor(rng() * swappable);
    if (slot[i] === slot[j]) continue;
    const before = cost(slot[i]) + cost(slot[j]);
    [order[i], order[j]] = [order[j], order[i]];
    if (cost(slot[i]) + cost(slot[j]) > before) [order[i], order[j]] = [order[j], order[i]];
  }

  const used = new Map<string, number>();
  return sizes.map((size, g) => {
    const ids = order.slice(start[g], start[g] + size);
    if (size === 1) return { machine: null, entries: ids, bye: true };
    const machine =
      shuffle(config.machineIds, rng)
        .map((id) => ({
          id,
          c: 100 * (used.get(id) ?? 0) + ids.reduce((s, e) => s + (playedOn.get(`${e}|${id}`) ?? 0), 0),
        }))
        .sort((a, b) => a.c - b.c)[0]?.id ?? null;
    if (machine) used.set(machine, (used.get(machine) ?? 0) + 1);
    return { machine, entries: shuffle(ids, rng), bye: false };
  });
}

/** Clubpunten: 1 voor meedoen en 1 voor iedere speler die onder je eindigt. */
export function clubPoints(table: Standing[]): { entry: string; position: number; points: number }[] {
  return table.map((s) => ({
    entry: s.entryId,
    position: s.position,
    points: 1 + table.filter((o) => o.position > s.position).length,
  }));
}
