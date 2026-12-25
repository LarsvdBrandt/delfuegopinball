import { getStaff } from "@/lib/auth";
import { getPlay, getTournament } from "@/lib/data";
import { EN } from "@/lib/en";
import { taalVan, vertaler } from "@/lib/taal";
import { ranking } from "@/lib/view";

const cell = (v: string | number) => {
  const s = String(v);
  const safe = /^[=+\-@\t]/.test(s) ? `'${s}` : s; // voorkomt dat Excel een naam als formule leest
  return /[",\n;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export async function GET(request: Request, { params }: RouteContext<"/[lang]/beheer/toernooi/[id]/csv">) {
  const t = vertaler(taalVan(new URL(request.url).pathname) === "en" ? EN : null); // vertaal() werkt niet in een route
  const me = await getStaff();
  if (!me) return new Response(t("Geen toegang"), { status: 401 });
  const found = await getTournament({ id: (await params).id });
  if (!found || (me.role !== "eigenaar" && found.club_id !== me.club_id)) return new Response(t("Niet gevonden"), { status: 404 });
  const play = await getPlay(found);
  const ifpa = new Map(play.entries.map((e) => [e.id, e.ifpaId]));
  const rows = ranking(play)
    .map((s) => [s.position, s.name, ifpa.get(s.entryId) ?? ""].map(cell).join(","));
  return new Response(`\uFEFFPosition,Name,IFPA Number\r\n${rows.join("\r\n")}\r\n`, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${found.slug}.csv"` },
  });
}
