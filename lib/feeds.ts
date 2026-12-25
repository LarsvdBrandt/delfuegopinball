import "server-only";
import { nightlyBackup } from "./backup";
import { parseCsv } from "./csv";
import { db, must } from "./db";
import { UserError } from "./errors";
import { ifpaAgenda, ifpaCountry, ifpaPlayers, ifpaWorld } from "./ifpa";
import { importOwnMatchplay } from "./matchplay";
import { mapScores } from "./pinballmap";
import { readSecret, type SecretName } from "./secrets";
import { vertaler } from "./taal";
import type { Json } from "./database.types";

// Alles wat we van buiten halen, een keer per dag. Elke bron staat los: valt er een weg, dan blijft de vorige stand staan.

type Outcome = { count: number; value?: unknown };
export type Feed = { key: string; label: string; source: string; needs?: SecretName; file?: string; run: () => Promise<Outcome> };

const CDN = "https://mp-data.sfo3.cdn.digitaloceanspaces.com";
const FILES = {
  kasten: `${CDN}/opdb-v2.json`, tips: `${CDN}/latest-pintips.json`,
  wereld: "https://mp-ratings.sfo3.cdn.digitaloceanspaces.com/latest-ratings.csv",
};

/** Kenmerk van een bestand. Is het hetzelfde als de vorige keer, dan hoeven we het niet opnieuw in te lezen. */
async function markOf(url: string): Promise<string | null> {
  const res = await fetch(url, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(15_000) }).catch(() => null);
  return res?.ok ? (res.headers.get("etag") ?? res.headers.get("last-modified")) : null;
}

async function download(url: string): Promise<Response> {
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`${new URL(url).host} geeft fout ${res.status}`);
  return res;
}

async function inBatches<T>(rows: T[], size: number, parallel: number, work: (batch: T[]) => Promise<void>) {
  const batches: T[][] = [];
  for (let i = 0; i < rows.length; i += size) batches.push(rows.slice(i, i + size));
  await Promise.all(Array.from({ length: parallel }, async () => {
    for (let batch = batches.shift(); batch; batch = batches.shift()) await work(batch);
  }));
}

type OpdbEntry = {
  opdbId: string; opdbGroup?: string; name: string; shortName: string | null; commonName: string | null; year: number | null;
  type?: string; display?: string; playerCount?: number; ipdbId?: number; physicalMachine: boolean; entryType: string;
  manufacturer?: { name?: string }; people?: { name: string; role: string }[];
  images?: { primary: boolean; type: string; urls?: { small?: string } }[];
  pinballPrimerUrl?: string | null; pinballRulesUrl?: string | null; pinballCardsUrl?: string | null; bobsGuideUrl?: string | null;
};
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const http = (u?: string | null) => (u?.startsWith("https://") ? u : undefined);

async function loadCatalog(): Promise<Outcome> {
  const { entries } = (await (await download(FILES.kasten)).json()) as { entries: OpdbEntry[] };
  const real = entries.filter((e) => e.physicalMachine && e.name);
  if (real.length < 1500) throw new Error("het register is onvolledig");
  const machines = new Map(entries.map((e) => [e.opdbId, e]));
  const rows = real.map((e) => {
    const parent = machines.get(e.opdbId.split("-").slice(0, 2).join("-")); // een uitvoering erft wat hij zelf mist
    const pick = <K extends keyof OpdbEntry>(k: K) => e[k] ?? parent?.[k];
    const art = (list?: OpdbEntry["images"]) => list?.find((i) => i.type === "backglass" && i.primary)?.urls?.small ?? list?.find((i) => i.type === "backglass")?.urls?.small;
    const image = art(e.images) ?? art(parent?.images);
    const maker = pick("manufacturer")?.name ?? null;
    const people = e.people?.length ? e.people : parent?.people;
    return {
      opdb_id: e.opdbId, group_id: e.opdbId.split("-")[0], name: e.name, short_name: e.shortName, maker, year: e.year || null,
      kind: pick("type") ?? null, display: pick("display") ?? null, players: pick("playerCount") ?? null,
      designer: people?.filter((p) => p.role === "design").map((p) => p.name).slice(0, 2).join(", ") || null,
      image: image?.startsWith("https://img.opdb.org/") ? image.replace(/-small\.\w+$/, "") : null,
      ipdb_id: pick("ipdbId") ?? null,
      links: Object.fromEntries(Object.entries({
        uitleg: http(pick("pinballPrimerUrl")) ?? http(pick("bobsGuideUrl")), regels: http(pick("pinballRulesUrl")), kaart: http(pick("pinballCardsUrl")),
      }).filter(([, v]) => v)) as Record<string, string>,
      search: plain([e.name, e.commonName, e.shortName, maker, e.year].filter(Boolean).join(" ")),
    };
  });
  await inBatches(rows, 400, 3, async (batch) => void must(await db().from("catalog").upsert(batch).select("opdb_id")));
  return { count: rows.length };
}

async function loadTips(): Promise<Outcome> {
  type Tip = { tipId: number; opdbId: string; voteTotal: number; text: string };
  const tips = ((await (await download(FILES.tips)).json()) as Tip[]).filter((t) => t.text && t.voteTotal >= 0);
  if (tips.length < 1000) throw new Error("de tips zijn onvolledig");
  const rows = tips.map((t) => ({ id: t.tipId, opdb_id: t.opdbId, text: t.text.trim().slice(0, 600), votes: t.voteTotal }));
  await inBatches(rows, 600, 2, async (batch) => void must(await db().from("tips").upsert(batch).select("id")));
  return { count: rows.length };
}

async function loadWorld(): Promise<Outcome> {
  const [head, ...rows] = parseCsv(await (await download(FILES.wereld)).text());
  const at = (name: string) => {
    const i = head.findIndex((h) => h.startsWith(name));
    if (i < 0) throw new Error(`de kolom ${name} ontbreekt in de ratings`);
    return i;
  };
  const [name, mp, ifpa, rating, low, last] = ["Name", "User ID", "IFPA ID", "Rating", "Lower Bound", "Last Rating Period"].map(at);
  const all = rows.filter((r) => r.length >= head.length && r[name].trim() && Number(r[low]) > 0);
  if (all.length < 50_000) throw new Error("de wereldlijst is onvolledig");
  // De plek telt iedereen mee, maar we bewaren alleen spelers met een nummer.
  const id = (v: string) => (/^\d{1,9}$/.test(v) ? v : "");
  let rank = 0;
  const seen = new Set<unknown>();
  const list = all.sort((a, b) => Number(b[low]) - Number(a[low])).map((r, i) => {
    if (i === 0 || r[low] !== all[i - 1][low]) rank = i + 1;
    return [id(r[mp]) ? `m${r[mp]}` : id(r[ifpa]) ? `i${r[ifpa]}` : "", id(r[mp]), id(r[ifpa]), r[name].trim().slice(0, 80), rank, r[rating], r[low], r[last].trim()];
  }).filter((r) => r[0] && !seen.has(r[0]) && seen.add(r[0]));
  const check = ({ error }: { error: { message: string } | null }) => { if (error) throw new Error(error.message); };
  check(await db().rpc("world_begin"));
  await inBatches(list, 4000, 2, async (batch) => check(await db().rpc("world_add", { p_rows: batch as unknown as Json })));
  check(await db().rpc("world_swap"));
  return { count: all.length };
}

export const FEEDS: Feed[] = [
  { key: "reserve", label: "Reservekopie", source: "Onze eigen gegevens", run: nightlyBackup },
  { key: "kasten", label: "Kastenregister", source: "OPDB", file: FILES.kasten, run: loadCatalog },
  { key: "tips", label: "Speeltips", source: "PinTips", file: FILES.tips, run: loadTips },
  { key: "wereld", label: "Wereldranglijst", source: "Match Play Ratings", file: FILES.wereld, run: loadWorld },
  { key: "matchplay", label: "Onze toernooien", source: "Match Play", needs: "matchplay", run: importOwnMatchplay },
  { key: "ifpa_spelers", label: "Onze spelers", source: "IFPA", needs: "ifpa", run: ifpaPlayers },
  { key: "ifpa_wereld", label: "WPPR wereld", source: "IFPA", needs: "ifpa", run: ifpaWorld },
  { key: "ifpa_nl", label: "WPPR Nederland", source: "IFPA", needs: "ifpa", run: ifpaCountry },
  { key: "ifpa_agenda", label: "Toernooiagenda", source: "IFPA", needs: "ifpa", run: ifpaAgenda },
  { key: "records", label: "Hoogste scores", source: "Pinball Map", needs: "pinballmap", run: mapScores },
];

export type FeedState = { key: string; label: string; source: string; needs?: SecretName; count: number; okAt: string | null; error: string | null };

export async function feedStates(): Promise<FeedState[]> {
  const rows = must(await db().from("feeds").select("key, count, ok_at, error"));
  return FEEDS.map(({ key, label, source, needs }) => {
    const row = rows.find((r) => r.key === key);
    return { key, label, source, needs, count: row?.count ?? 0, okAt: row?.ok_at ?? null, error: row?.error ?? null };
  });
}

/** Haalt een bron op en onthoudt hoe het ging. Een bestand dat niet is veranderd slaan we over, tenzij je het afdwingt. */
export async function runFeed(feed: Feed, force = false): Promise<{ ok: boolean; count: number; error?: string }> {
  const tried_at = new Date().toISOString();
  try {
    if (feed.needs && !(await readSecret(feed.needs))) return { ok: false, count: 0, error: "geen sleutel" };
    const mark = feed.file ? await markOf(feed.file) : null;
    if (mark && !force) {
      const { data: last } = await db().from("feeds").select("count, mark, error").eq("key", feed.key).maybeSingle();
      if (last?.mark === mark && !last.error) {
        await db().from("feeds").update({ tried_at, ok_at: tried_at }).eq("key", feed.key);
        return { ok: true, count: last.count };
      }
    }
    const { count, value } = await feed.run();
    must(await db().from("feeds").upsert({
      key: feed.key, count, tried_at, ok_at: new Date().toISOString(), error: null, mark, ...(value === undefined ? {} : { value: value as NonNullable<Json> }),
    }).select("key"));
    return { ok: true, count };
  } catch (e) {
    const error = (e instanceof UserError ? vertaler(null)(e.message, e.vars) : e instanceof Error ? e.message : String(e)).slice(0, 200);
    if (!(e instanceof UserError)) console.error(feed.key, e);
    await db().from("feeds").upsert({ key: feed.key, tried_at, error }).select("key");
    return { ok: false, count: 0, error };
  }
}
