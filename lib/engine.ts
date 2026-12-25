// Toernooi-engine: puur rekenwerk, zonder database. Zie engine.test.ts.

export type Format = "matchplay" | "strikes" | "highscore" | "pingolf" | "afval" | "frenzy";
export type Phase = "voorronde" | "finale";
export type Entry = { id: string; name: string; status: "aangemeld" | "wachtlijst" | "gestopt"; droppedRound: number | null; joined?: string };
export type Match = {
  id: string;
  round: number;
  phase: Phase;
  position: number;
  machineId: string | null;
  done: boolean;
  finished?: string | null;
  players: { entryId: string; seat: number; place: number | null }[];
};
export type Score = { entryId: string; machineId: string; score: number };
export type Options = {
  points: keyof typeof POINTS;
  strikeRule: keyof typeof STRIKES;
  scoring: keyof typeof SCORING;
  best: number | null; // alleen de beste zoveel kasten tellen
  pairing: "niveau" | "willekeurig";
  finalists: 0 | 4 | 8 | 16;
  finalForm: "duel" | "groep";
  targets: Record<string, number>; // pingolf: doelscore per kast
  minutes: number; // flip frenzy: speeltijd
};
export type Config = { format: Format; groupSize: 2 | 4; strikes: number; machineIds: string[]; options: Options };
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

/** Puntentelling per plek, voor 4 en voor 3 spelers. */
export const POINTS = {
  ifpa: { name: "7 5 3 1", 4: [7, 5, 3, 1], 3: [7, 4, 1] },
  papa: { name: "4 2 1 0", 4: [4, 2, 1, 0], 3: [4, 2, 1] },
  pinburgh: { name: "3 2 1 0", 4: [3, 2, 1, 0], 3: [3, 1.5, 0] },
  bonus: { name: "5 3 2 1", 4: [5, 3, 2, 1], 3: [5, 3, 1] },
  marburg: { name: "7 4 2 0", 4: [7, 4, 2, 0], 3: [7, 3, 0] },
  bapa: { name: "8 6 4 2", 4: [8, 6, 4, 2], 3: [8, 5, 2] },
  nepl: { name: "10 6 4 2", 4: [10, 6, 4, 2], 3: [10, 5, 2] },
  competitie: { name: "4 3 2 1", 4: [4, 3, 2, 1], 3: [4, 2.5, 1] },
  top2: { name: "1 1 0 0", 4: [1, 1, 0, 0], 3: [1, 0, 0] },
  winnaar: { name: "1 0 0 0", 4: [1, 0, 0, 0], 3: [1, 0, 0] },
} as const;

/** Wie krijgt een strike? In groepen van 4; bij 2 spelers altijd alleen de verliezer. */
export const STRIKES = {
  onderste2: { name: "Onderste helft", give: (n: number, place: number) => (place > (n === 4 ? 2 : n - 1) ? 1 : 0) },
  laatste: { name: "Alleen de laatste", give: (n: number, place: number) => (place === n ? 1 : 0) },
  nietwinnaar: { name: "Iedereen behalve de winnaar", give: (_: number, place: number) => (place > 1 ? 1 : 0) },
  oplopend: { name: "Oplopend 0 1 2 3", give: (_: number, place: number) => place - 1 },
} as const;

/** Punten per kast bij highscore. */
export const SCORING = {
  papa: { name: "100 90 85 84", at: (r: number) => (r === 1 ? 100 : r === 2 ? 90 : Math.max(0, 88 - r)) },
  lineair: { name: "100 99 98 97", at: (r: number) => Math.max(0, 101 - r) },
  circuit: { name: "100 75 60 50", at: (r: number) => [100, 75, 60, 50, 45, 40, 36, 33, 30, 28][r - 1] ?? Math.max(0, 38 - r) },
} as const;

export const DEFAULTS: Options = {
  points: "ifpa", strikeRule: "onderste2", scoring: "papa", best: null, pairing: "niveau", finalists: 0, finalForm: "duel", targets: {}, minutes: 120,
};

/** Maakt van opgeslagen opties altijd een geldige set. */
export function readOptions(raw: unknown): Options {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const pick = <T extends string>(value: unknown, allowed: object, fallback: T): T =>
    (typeof value === "string" && Object.hasOwn(allowed, value) ? (value as T) : fallback);
  const best = Number(o.best), minutes = Number(o.minutes);
  return {
    minutes: Number.isInteger(minutes) && minutes >= 10 && minutes <= 600 ? minutes : DEFAULTS.minutes,
    points: pick(o.points, POINTS, DEFAULTS.points),
    strikeRule: pick(o.strikeRule, STRIKES, DEFAULTS.strikeRule),
    scoring: pick(o.scoring, SCORING, DEFAULTS.scoring),
    best: Number.isInteger(best) && best >= 1 && best <= 50 ? best : null,
    pairing: o.pairing === "willekeurig" ? "willekeurig" : "niveau",
    finalists: ([4, 8, 16] as const).find((n) => n === Number(o.finalists)) ?? 0,
    finalForm: o.finalForm === "groep" ? "groep" : "duel",
    targets: Object.fromEntries(Object.entries(o.targets && typeof o.targets === "object" ? o.targets : {})
      .map(([k, v]) => [k, Number(v)] as const).filter(([, v]) => Number.isSafeInteger(v) && v > 0)),
  };
}

/** Losse scores in plaats van potjes tegen elkaar. */
export const isSolo = (format: Format) => format === "highscore" || format === "pingolf";

/** Punten per plek in een potje. */
export function placePoints(config: Pick<Config, "groupSize" | "options">, players: number, place: number): number {
  if (config.groupSize === 2) return place === 1 ? 1 : 0;
  const { 4: four, 3: three } = POINTS[config.options.points];
  if (players === 3) return three[place - 1] ?? 0;
  if (players === 2) return place === 1 ? four[0] : four[3];
  return four[place - 1] ?? 0;
}

export const placeStrikes = (config: Pick<Config, "options">, players: number, place: number) =>
  players < 2 ? 0 : players === 2 ? Number(place === 2) : STRIKES[config.options.strikeRule].give(players, place);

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
    if (!m.done || m.phase === "finale") continue;
    const me = m.players.find((p) => p.entryId === entry.id);
    if (!me?.place) continue;
    strikes += placeStrikes(config, m.players.length, me.place);
    if (strikes >= config.strikes && outRound === null) outRound = m.round;
  }
  if (outRound === null && entry.status === "gestopt") outRound = entry.droppedRound ?? 0;
  return { strikes, outRound };
}

/** Stand van de voorronde, dus zonder finale. */
export function qualifying(config: Config, entries: Entry[], matches: Match[], scores: Score[]): Standing[] {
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
    const perPlayer = new Map<string, number[]>();
    for (const perMachine of best.values()) {
      const all = [...perMachine.values()];
      for (const [entryId, score] of perMachine) {
        const r = 1 + all.filter((x) => x > score).length;
        const st = stats.get(entryId)!;
        perPlayer.set(entryId, [...(perPlayer.get(entryId) ?? []), SCORING[config.options.scoring].at(r)]);
        st.played += 1;
        if (r === 1) st.wins += 1;
      }
    }
    for (const [id, points] of perPlayer)
      stats.get(id)!.points = points.sort((a, b) => b - a).slice(0, config.options.best ?? undefined).reduce((a, b) => a + b, 0);
  } else if (config.format === "pingolf") {
    // Score is het aantal slagen op een kast. Wie een kast opnieuw speelt, houdt zijn beste.
    const best = new Map<string, number>();
    for (const s of scores) if (stats.has(s.entryId)) {
      const k = `${s.entryId}|${s.machineId}`;
      best.set(k, Math.min(best.get(k) ?? Infinity, s.score));
    }
    for (const [k, strokes] of best) {
      const st = stats.get(k.split("|")[0])!;
      st.points += strokes;
      st.played += 1;
      if (strokes === 1) st.wins += 1;
    }
    const rows = joined.map((e) => ({ entryId: e.id, name: e.name, position: 0, ...stats.get(e.id)!, out: e.status === "gestopt" }));
    rows.sort((a, b) => b.played - a.played || a.points - b.points || b.wins - a.wins || a.name.localeCompare(b.name));
    return rank(rows, (a, b) => a.played === b.played && a.points === b.points && a.wins === b.wins);
  } else {
    for (const m of matches) {
      if (!m.done || (m.phase === "finale" && config.format !== "afval")) continue;
      for (const p of m.players) {
        const st = stats.get(p.entryId);
        if (!st || !p.place) continue;
        const bye = m.players.length === 1;
        if (!bye) st.played += 1;
        if (!bye && p.place === 1) st.wins += 1;
        if (config.format === "matchplay") st.points += placePoints(config, m.players.length, p.place);
        if (config.format === "frenzy") st.points += p.place === 1 ? 1 : -1; // saldo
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
  // Bij Flip Frenzy kan je onder nul staan. Wie niet speelde, hoort daar niet boven.
  const absent = (s: Standing) => config.format === "frenzy" && !s.played;
  rows.sort((a, b) => Number(absent(a)) - Number(absent(b)) || b.points - a.points || b.wins - a.wins || a.name.localeCompare(b.name));
  return rank(rows, (a, b) => a.points === b.points && a.wins === b.wins && absent(a) === absent(b));
}

/** De stand van wie er nog is en dus de finale in kan. */
function contenders(config: Config, entries: Entry[], matches: Match[], scores: Score[]): Standing[] {
  const playing = new Set(entries.filter((e) => e.status === "aangemeld").map((e) => e.id));
  return qualifying(config, entries, matches, scores).filter((s) => playing.has(s.entryId) && (config.format !== "frenzy" || s.played));
}

/** De stand zoals iedereen hem ziet: finalisten staan op volgorde van de finale bovenaan. */
export function standings(config: Config, entries: Entry[], matches: Match[], scores: Score[]): Standing[] {
  const table = qualifying(config, entries, matches, scores);
  const finale = matches.filter((m) => m.phase === "finale");
  if (!finale.length) return table;
  const seed = new Map(table.map((s, i) => [s.entryId, i]));
  const order = finaleOrder(finale, seed);
  const inFinale = new Set(order.map((o) => o.id));
  const rows = [
    ...order.map((o) => ({ ...table[seed.get(o.id)!], position: o.position, out: o.out })),
    ...table.filter((s) => !inFinale.has(s.entryId)).map((s) => ({ ...s, position: 0 })),
  ];
  for (let i = order.length; i < rows.length; i++) {
    const before = i > order.length && table[seed.get(rows[i - 1].entryId)!].position === table[seed.get(rows[i].entryId)!].position;
    rows[i].position = before ? rows[i - 1].position : i + 1;
  }
  return rows;
}

/** Volgorde binnen de finale. Wie later uitvalt staat hoger; gelijk uitgevallen is een gedeelde plek. */
function finaleOrder(finale: Match[], seed: Map<string, number>): { id: string; position: number; out: boolean }[] {
  const last = Math.max(...finale.map((m) => m.round));
  const first = Math.min(...finale.map((m) => m.round));
  // Hogere waarde is beter: eerst de ronde waarin je uitviel, daarna je plek in dat potje.
  const reach = new Map<string, { value: number; out: boolean }>();
  for (const m of [...finale].sort((a, b) => a.round - b.round)) {
    const isLast = m.round === last && isFinalRound(finale, m.round);
    for (const p of m.players) {
      const alive = !m.done || (m.players.length === 1) || (p.place !== null && p.place <= (m.players.length > 2 ? 2 : 1));
      if (isLast) {
        // De laatste ronde: potje 1 is om de winst, potje 2 om de derde plek.
        const value = !m.done || !p.place ? (m.position === 1 ? 1e6 - 1 : 1e5) : m.position === 1 ? 1e6 - p.place : 1e5 - p.place;
        reach.set(p.entryId, { value, out: false });
      } else reach.set(p.entryId, { value: (m.round - first + 1) * 100 + (alive ? 90 : m.players.length - (p.place ?? 0)), out: !alive });
    }
  }
  const rows = [...reach].map(([id, r]) => ({ id, ...r, position: 0 }))
    .sort((a, b) => b.value - a.value || (seed.get(a.id) ?? 0) - (seed.get(b.id) ?? 0));
  return rank(rows, (a, b) => a.value === b.value);
}

const roundOf = (finale: Match[], round: number) => finale.filter((m) => m.round === round).sort((a, b) => a.position - b.position);

/** Is dit de laatste ronde van de finale? Dan is er een potje om de winst en soms een om plek 3. */
export function isFinalRound(finale: Match[], round: number): boolean {
  const now = roundOf(finale, round);
  if (now[0]?.players.length > 2 || roundOf(finale, round - 1)[0]?.players.length > 2) return now.length === 1;
  const before = roundOf(finale, round - 1);
  return now.length === 1 || (before.length === 2 && now.length === 2);
}

export function finaleDone(matches: Match[]): boolean {
  const finale = matches.filter((m) => m.phase === "finale");
  if (!finale.length) return false;
  const last = Math.max(...finale.map((m) => m.round));
  return isFinalRound(finale, last) && roundOf(finale, last).every((m) => m.done);
}

/** Wie er bij een indeling op sterkte tegen elkaar komen: 1 tegen 8, 4 tegen 5, enzovoort. */
function bracketOrder(size: number): number[] {
  let order = [1];
  while (order.length < size) order = order.flatMap((s) => [s, order.length * 2 + 1 - s]);
  return order;
}

/** De volgende ronde van de finale of het afvalschema. Geeft niets terug als de finale is gespeeld. */
export function nextFinale(config: Config, seeds: string[], matches: Match[], rng: Rng = Math.random): NewMatch[] {
  const finale = matches.filter((m) => m.phase === "finale");
  const groups = config.format !== "afval" && config.options.finalForm === "groep";
  let pairs: string[][];
  if (!finale.length) {
    if (seeds.length < 2) return [];
    if (groups && seeds.length > 2) pairs = snake(seeds);
    else {
      const size = 2 ** Math.ceil(Math.log2(seeds.length));
      const order = bracketOrder(size);
      pairs = Array.from({ length: size / 2 }, (_, i) => [seeds[order[i * 2] - 1], seeds[order[i * 2 + 1] - 1]].filter(Boolean));
    }
  } else {
    if (finaleDone(matches)) return [];
    const last = Math.max(...finale.map((m) => m.round));
    const now = roundOf(finale, last);
    const placed = (m: Match, place: number) => m.players.find((p) => p.place === place)?.entryId;
    if (now[0].players.length > 2) {
      const on = now.flatMap((m) => [placed(m, 1), placed(m, 2)]).filter((x) => x !== undefined);
      pairs = snake(on.sort((a, b) => seeds.indexOf(a) - seeds.indexOf(b)));
    } else {
      pairs = [];
      for (let i = 0; i < now.length; i += 2) pairs.push([placed(now[i], 1), placed(now[i + 1], 1)].filter((x) => x !== undefined));
      const lost = now.length === 2 ? now.map((m) => placed(m, 2)).filter((x) => x !== undefined) : [];
      if (lost.length === 2) pairs.push(lost);
    }
  }
  const used = new Map<string, number>();
  for (const m of finale) if (m.machineId) used.set(m.machineId, (used.get(m.machineId) ?? 0) + 1);
  return pairs.map((ids) => {
    if (ids.length === 1) return { machine: null, entries: ids, bye: true };
    const machine = shuffle(config.machineIds, rng).sort((a, b) => (used.get(a) ?? 0) - (used.get(b) ?? 0))[0] ?? null;
    if (machine) used.set(machine, (used.get(machine) ?? 0) + 100);
    return { machine, entries: ids, bye: false };
  });
}

/** Verdeelt op sterkte over groepen van 4: 1 8 9 16, 2 7 10 15, enzovoort. */
function snake(ids: string[]): string[][] {
  if (ids.length === 5) ids = ids.slice(0, 4); // 5 spelers passen niet in nette groepen
  const n = Math.max(1, Math.ceil(ids.length / 4));
  const out: string[][] = Array.from({ length: n }, () => []);
  ids.forEach((id, i) => { const lap = Math.floor(i / n), at = i % n; out[lap % 2 ? n - 1 - at : at].push(id); });
  return out;
}

/** De deelnemers aan de finale, sterkste eerst. */
export function finalists(config: Config, entries: Entry[], matches: Match[], scores: Score[]): string[] {
  const ids = contenders(config, entries, matches, scores).map((s) => s.entryId);
  return config.options.finalists ? ids.slice(0, config.options.finalists) : ids;
}

/** Wie er zeker in de finale zit, en wie er om de laatste plekken gelijk staan. */
export function finaleCut(config: Config, entries: Entry[], matches: Match[], scores: Score[]): { sure: string[]; tied: Standing[]; places: number } {
  const table = contenders(config, entries, matches, scores);
  const n = config.options.finalists;
  if (!n || table.length <= n || table[n - 1].position !== table[n].position) return { sure: finalists(config, entries, matches, scores), tied: [], places: 0 };
  const at = table[n].position;
  const sure = table.filter((s) => s.position < at).map((s) => s.entryId);
  return { sure, tied: table.filter((s) => s.position === at), places: n - sure.length };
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

  const table = new Map(qualifying(config, entries, matches, []).map((s) => [s.entryId, s.position]));
  const level = (id: string) => (matches.length && config.options.pairing === "niveau" ? (table.get(id) ?? 0) : 0);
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

/** Wie er bij Flip Frenzy op een potje wacht, langst wachtende eerst. */
export function frenzyQueue(entries: Entry[], matches: Match[]): string[] {
  const busy = new Set<string>(), since = new Map<string, string>();
  for (const m of matches) for (const p of m.players) {
    if (!m.done) busy.add(p.entryId);
    else if ((m.finished ?? "") > (since.get(p.entryId) ?? "")) since.set(p.entryId, m.finished!);
  }
  const wait = (e: Entry) => since.get(e.id) ?? e.joined ?? "";
  return entries.filter((e) => e.status === "aangemeld" && !busy.has(e.id)).sort((a, b) => (wait(a) < wait(b) ? -1 : wait(a) > wait(b) ? 1 : 0)).map((e) => e.id);
}

/** Een potje dat niet doorging. */
export type Dropped = { players: string[]; machine: string | null };

/** Vult bij Flip Frenzy de vrije kasten. Wie het langst wacht speelt eerst, tegen iemand uit de kop van de rij die hij het minst trof. */
export function nextFrenzy(config: Config, entries: Entry[], matches: Match[], rng: Rng = Math.random, avoid?: Dropped): NewMatch[] {
  const queue = matches.length ? frenzyQueue(entries, matches) : shuffle(activeEntries(config, entries, matches).map((e) => e.id), rng);
  const taken = new Set(matches.filter((m) => !m.done).map((m) => m.machineId));
  const free = shuffle(config.machineIds.filter((id) => !taken.has(id)), rng);
  const met = new Map<string, number>(), playedOn = new Map<string, number>(), used = new Map<string, number>();
  const last = new Map<string, { with: string; on: string | null }>(); // vorige potje van elke speler
  const add = (map: Map<string, number>, key: string) => map.set(key, (map.get(key) ?? 0) + 1);
  for (const m of [...matches].sort((a, b) => a.position - b.position)) {
    const [a, b] = m.players.map((p) => p.entryId);
    if (!a || !b) continue;
    add(met, pair(a, b));
    if (m.machineId) for (const x of [a, b]) add(playedOn, `${x}|${m.machineId}`);
    if (m.machineId) add(used, m.machineId);
    last.set(a, { with: b, on: m.machineId });
    last.set(b, { with: a, on: m.machineId });
  }
  const only = activeEntries(config, entries, matches).length === 2; // met zijn tweeen speel je gewoon nog een keer
  const out: NewMatch[] = [];
  while (queue.length > 1 && free.length) {
    const a = queue[0];
    const rival = queue.slice(1, 5).filter((b) => only || ((last.get(a)?.with !== b || last.get(b)?.with !== a) && !(avoid?.players.includes(a) && avoid.players.includes(b))))
      .map((b, i) => ({ b, c: 10 * (met.get(pair(a, b)) ?? 0) + i })).sort((x, y) => x.c - y.c)[0]?.b;
    if (!rival) break; // net tegen elkaar gespeeld: even wachten op het volgende potje dat klaar is
    const on = (id: string) => [a, rival].reduce((s, x) => s + (last.get(x)?.on === id ? 100 : 0) + 10 * (playedOn.get(`${x}|${id}`) ?? 0), (used.get(id) ?? 0) + (avoid?.machine === id ? 1000 : 0));
    const machine = free.sort((x, y) => on(x) - on(y)).shift()!;
    queue.splice(queue.indexOf(rival), 1);
    queue.shift();
    out.push({ machine, entries: rng() < 0.5 ? [a, rival] : [rival, a], bye: false });
  }
  return out;
}

/** Clubpunten: 1 voor meedoen en 1 voor iedere speler die onder je eindigt. */
export function clubPoints(table: Standing[]): { entry: string; position: number; points: number }[] {
  return table.map((s) => ({
    entry: s.entryId,
    position: s.position,
    points: 1 + table.filter((o) => o.position > s.position).length,
  }));
}
