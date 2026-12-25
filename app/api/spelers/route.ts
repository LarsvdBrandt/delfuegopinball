import { getStaff } from "@/lib/auth";
import { searchWorld } from "@/lib/data";
import { db } from "@/lib/db";
import type { World } from "@/lib/pick";
import { limit } from "@/lib/secrets";

/** Vult namen aan. Een host ziet ook spelers die hier eerder meededen. */
export async function GET(request: Request) {
  const ask = new URL(request.url).searchParams, q = (ask.get("q") ?? "").trim().slice(0, 40);
  if (q.length < 2) return Response.json([]);
  const staff = await getStaff();
  if (!staff) {
    if (q.length < 4) return Response.json([]);
    try { await limit("zoeken", 1000, 600); } catch { return Response.json([]); }
  }
  if (staff && ask.has("wereld")) return Response.json((await searchWorld(q, 8)).map((w): World => ({ name: w.name, rank: w.rank, mp: w.mp_id, ifpa: w.ifpa_id })));
  const [world, own] = await Promise.all([
    searchWorld(q, staff ? 5 : 4),
    staff ? db().from("players").select("name, ifpa_id, mp_id").ilike("name", `%${q.replace(/[%_\\]/g, "")}%`).order("name").limit(6) : { data: [] },
  ]);
  const mine = (own.data ?? []).map((p) => ({ name: p.name, ifpa: p.ifpa_id, mp: p.mp_id, rank: null as number | null, own: true }));
  const known = new Set(mine.flatMap((p) => [p.mp && `m${p.mp}`, p.ifpa && `i${p.ifpa}`]));
  return Response.json([
    ...mine,
    ...world.filter((w) => !known.has(`m${w.mp_id}`) && !known.has(`i${w.ifpa_id}`)).map((w) => ({ name: w.name.slice(0, 40), ifpa: w.ifpa_id, mp: w.mp_id, rank: w.rank, own: false })),
  ]);
}
