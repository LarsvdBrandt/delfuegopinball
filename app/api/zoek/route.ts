import { limit } from "@/lib/secrets";
import { zoek } from "@/lib/zoek";

/** De zoekbalk bovenaan: een antwoord op je vraag en alles wat erop lijkt. Alleen openbare gegevens. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url), q = (searchParams.get("q") ?? "").trim().slice(0, 120);
  if (q.length < 2) return Response.json({ antwoord: null, groepen: [] });
  try { await limit("zoek", 1500, 600); } catch { return Response.json({ antwoord: null, groepen: [] }, { status: 429 }); }
  return Response.json(await zoek(q, searchParams.get("taal") === "en" ? "en" : "nl"), { headers: { "Cache-Control": "public, max-age=30, s-maxage=30" } });
}
