import { getStaff } from "@/lib/auth";
import { makeBackup, readBackup } from "@/lib/backup";

export const maxDuration = 60;

/** Alles van de club in een bestand: van nu, of van een eerdere dag. */
export async function GET(request: Request) {
  const me = await getStaff();
  if (me?.role !== "eigenaar") return new Response("Geen toegang", { status: me ? 403 : 401 });
  const day = new URL(request.url).searchParams.get("dag");
  if (day && !/^\d{4}-\d\d-\d\d$/.test(day)) return new Response("Niet gevonden", { status: 404 });
  const copy = day ? await readBackup(day) : JSON.stringify(await makeBackup());
  if (!copy) return new Response("Niet gevonden", { status: 404 });
  return new Response(copy, { headers: {
    "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store",
    "Content-Disposition": `attachment; filename="del-fuego-${day ?? new Date().toISOString().slice(0, 10)}.json"`,
  } });
}
