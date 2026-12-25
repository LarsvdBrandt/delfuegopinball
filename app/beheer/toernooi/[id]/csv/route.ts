import { getStaff } from "@/lib/auth";
import { getPlay, getTournament } from "@/lib/data";
import { standings } from "@/lib/engine";

const cell = (v: string | number) => {
  const s = String(v);
  const safe = /^[=+\-@\t]/.test(s) ? `'${s}` : s; // voorkomt dat Excel een naam als formule leest
  return /[",\n;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export async function GET(_: Request, { params }: RouteContext<"/beheer/toernooi/[id]/csv">) {
  const me = await getStaff();
  if (!me) return new Response("Geen toegang", { status: 401 });
  const t = await getTournament({ id: (await params).id });
  if (!t || (me.role !== "eigenaar" && t.club_id !== me.club_id)) return new Response("Niet gevonden", { status: 404 });
  const play = await getPlay(t);
  const ifpa = new Map(play.entries.map((e) => [e.id, e.ifpaId]));
  const rows = standings(play.config, play.entries, play.matches, play.scores)
    .map((s) => [s.position, s.name, ifpa.get(s.entryId) ?? ""].map(cell).join(","));
  return new Response(`\uFEFFPosition,Name,IFPA Number\r\n${rows.join("\r\n")}\r\n`, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${t.slug}.csv"` },
  });
}
