import { getStaff } from "@/lib/auth";

type Entry = { opdbId: string; name: string; shortName: string | null; year: number | null; entryType: string; manufacturerName?: string };
let cache: { at: number; list: Entry[] } | null = null;

/** Zoekt in de open flipperkastdatabase (OPDB), via de dagelijkse export van Match Play. */
export async function GET(request: Request) {
  if (!(await getStaff())) return new Response("Geen toegang", { status: 401 });
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim().toLowerCase();
  if (q.length < 2) return Response.json([]);
  if (!cache || Date.now() - cache.at > 864e5) {
    const res = await fetch("https://mp-data.sfo3.cdn.digitaloceanspaces.com/opdb-slim.json", { cache: "no-store", signal: AbortSignal.timeout(15000) });
    if (!res.ok) return Response.json([]);
    const data = (await res.json()) as { entries: Entry[] };
    cache = { at: Date.now(), list: data.entries.filter((e) => e.entryType === "machine") };
  }
  const rank = (e: Entry) => {
    const n = e.name.toLowerCase();
    return e.shortName?.toLowerCase() === q || n === q ? 0 : n.startsWith(q) ? 1 : n.includes(q) ? 2 : 9;
  };
  return Response.json(
    cache.list.filter((e) => rank(e) < 9).sort((a, b) => rank(a) - rank(b) || a.name.length - b.name.length || (b.year ?? 0) - (a.year ?? 0)).slice(0, 8)
      .map((e) => ({ id: e.opdbId, name: e.name, maker: e.manufacturerName ?? "", year: e.year })),
  );
}
