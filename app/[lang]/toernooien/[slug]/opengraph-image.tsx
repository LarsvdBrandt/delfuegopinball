import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getTournament } from "@/lib/data";
import { db } from "@/lib/db";
import { EN } from "@/lib/en";
import { FORMATS, notatie } from "@/lib/format";
import { vertaler } from "@/lib/taal";

// Het plaatje dat je ziet als iemand een toernooi deelt, bijvoorbeeld in WhatsApp.
export const alt = "Flippertoernooi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";
export const dynamic = "force-dynamic";

// Volledige paden, zodat de bestanden meekomen naar de server.
const files = () => Promise.all([
  readFile(join(process.cwd(), "assets/OpenSans-smal-800.ttf")), readFile(join(process.cwd(), "assets/OpenSans-700.ttf")), readFile(join(process.cwd(), "assets/deel-logo.jpg")),
]);

export default async function Image({ params }: { params: Promise<{ slug: string; lang: string }> }) {
  const { slug, lang } = await params, taal = lang === "en" ? "en" : "nl"; // vertaal() werkt niet in een plaatje
  const t = vertaler(taal === "en" ? EN : null), { clock, longDate } = notatie(taal);
  const [found, [small, plain, logo]] = await Promise.all([getTournament({ slug }), files()]);
  const shown = found?.visible ? found : null;
  const [club, best] = shown ? await Promise.all([
    db().from("clubs").select("name, city").eq("id", shown.club_id).maybeSingle(),
    shown.status === "afgelopen" ? db().from("entries").select("name, final_position").eq("tournament_id", shown.id).lte("final_position", 3).order("final_position").limit(3) : null,
  ]) : [];
  const name = shown?.name ?? "Del Fuego Pinball";
  const top = best?.data ?? [];
  const lines = top.length ? [] : shown ? [`${longDate(shown.starts_at)}, ${clock(shown.starts_at)}`, t(FORMATS[shown.format].name), [club?.data?.name, club?.data?.city].filter(Boolean).join(", ")] : [t("Flipperen in Weert")];
  const png = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: "#000", color: "#fff", fontFamily: "Open Sans", borderBottom: "14px solid #ff6a00" }}>
        <img src={`data:image/jpeg;base64,${logo.toString("base64")}`} width={470} height={470} alt="" style={{ marginLeft: 30 }} />
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "0 56px 0 36px" }}>
          <div style={{ display: "flex", fontFamily: "Smal", fontSize: name.length > 34 ? 60 : name.length > 18 ? 76 : 96, lineHeight: 1.05, marginBottom: 30 }}>{name}</div>
          {lines.map((l, i) => <div key={l} style={{ display: "flex", fontSize: 36, lineHeight: 1.45, color: i ? "#d9cfc9" : "#ffb81c" }}>{l}</div>)}
          {top.map((e) => (
            <div key={e.name} style={{ display: "flex", alignItems: "center", fontSize: e.final_position === 1 ? 54 : 40, lineHeight: 1.45, color: e.final_position === 1 ? "#ffb81c" : "#d9cfc9" }}>
              <div style={{ display: "flex", width: 62, fontFamily: "Smal" }}>{String(e.final_position)}</div>
              <div style={{ display: "flex" }}>{e.name}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Smal", data: small, weight: 800 }, { name: "Open Sans", data: plain, weight: 700 }] },
  );
  // Als foto is hij een stuk lichter; WhatsApp laat zware plaatjes weg.
  const { default: sharp } = await import("sharp"); // niet bovenaan: dan ziet Next de standaardexport niet
  const body = await sharp(await png.arrayBuffer()).jpeg({ quality: 82 }).toBuffer();
  return new Response(new Uint8Array(body), { headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=300, s-maxage=300" } });
}
