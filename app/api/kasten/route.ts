import { getStaff } from "@/lib/auth";
import { searchCatalog } from "@/lib/data";

/** Zoekt in het kastenregister, voor het beheer. */
export async function GET(request: Request) {
  if (!(await getStaff())) return new Response("Geen toegang", { status: 401 });
  const q = new URL(request.url).searchParams.get("q") ?? "";
  if (q.trim().length < 2) return Response.json([]);
  return Response.json((await searchCatalog(q, 30)).map((c) => ({ id: c.opdb_id, name: c.name, maker: c.maker, year: c.year, image: c.image })));
}
