import { db } from "@/lib/db";
import { getTournament } from "@/lib/data";
import { siteUrl } from "@/lib/site";
import { pad } from "@/lib/taal";

const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
const text = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
/** Regels in een agendabestand mogen niet langer zijn dan 75 bytes. */
const fold = (line: string) => {
  const out: string[] = [];
  let now = "";
  for (const ch of line) {
    if (Buffer.byteLength(now + ch) > 73) { out.push(now); now = ""; }
    now += ch;
  }
  return [...out, now].join("\r\n ");
};

export async function GET(_: Request, { params }: RouteContext<"/[lang]/toernooien/[slug]/agenda">) {
  const { slug, lang } = await params, taal = lang === "en" ? "en" : "nl";
  const t = await getTournament({ slug });
  if (!t?.visible) return new Response(taal === "en" ? "Not found" : "Niet gevonden", { status: 404 });
  const { data: club } = await db().from("clubs").select("name, address, city").eq("id", t.club_id).single();
  const start = new Date(t.starts_at), url = `${await siteUrl()}${pad(taal, `/toernooien/${t.slug}`)}`;
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Del Fuego Pinball//" + taal.toUpperCase(), "BEGIN:VEVENT", `UID:${t.id}@delfuegopinball`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(start.getTime() + 4 * 36e5))}`, `SUMMARY:${text(t.name)}`,
    `LOCATION:${text([club?.name, club?.address || club?.city].filter(Boolean).join(", "))}`, `DESCRIPTION:${text([t.description, url].filter(Boolean).join("\n\n"))}`, `URL:${url}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${text(t.name)}`, "TRIGGER:-PT3H", "END:VALARM", "END:VEVENT", "END:VCALENDAR",
  ];
  return new Response(lines.map(fold).join("\r\n") + "\r\n", {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="${t.slug}.ics"` },
  });
}
