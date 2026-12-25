import { getStaff } from "@/lib/auth";
import { makeBackup, readBackup } from "@/lib/backup";
import { EN } from "@/lib/en";
import { taalVan, vertaler } from "@/lib/taal";

export const maxDuration = 60;

/** Alles van de club in een bestand: van nu, of van een eerdere dag. */
export async function GET(request: Request) {
  const url = new URL(request.url), t = vertaler(taalVan(url.pathname) === "en" ? EN : null); // vertaal() werkt niet in een route
  const me = await getStaff();
  if (me?.role !== "eigenaar") return new Response(t("Geen toegang"), { status: me ? 403 : 401 });
  const day = url.searchParams.get("dag");
  if (day && !/^\d{4}-\d\d-\d\d$/.test(day)) return new Response(t("Niet gevonden"), { status: 404 });
  const copy = day ? await readBackup(day) : JSON.stringify(await makeBackup());
  if (!copy) return new Response(t("Niet gevonden"), { status: 404 });
  return new Response(copy, { headers: {
    "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store",
    "Content-Disposition": `attachment; filename="del-fuego-${day ?? new Date().toISOString().slice(0, 10)}.json"`,
  } });
}
