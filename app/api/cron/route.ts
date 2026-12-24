import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { syncIfpa } from "@/lib/ifpa";
import { readSecret } from "@/lib/secrets";

export const maxDuration = 60;

/** Draait elke ochtend. Haalt IFPA-gegevens op, ruimt op en houdt de gratis database wakker. */
export async function GET(request: Request) {
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${process.env.CRON_SECRET}`);
  if (!process.env.CRON_SECRET || given.length !== wanted.length || !timingSafeEqual(given, wanted))
    return new Response("Geen toegang", { status: 401 });

  const old = new Date(Date.now() - 2 * 864e5).toISOString();
  await db().from("game_sessions").delete().is("used_at", null).lt("started_at", old);
  let ifpa = "geen sleutel";
  if (await readSecret("ifpa")) ifpa = await syncIfpa().catch((e: Error) => `mislukt: ${e.message}`);
  revalidatePath("/", "layout");
  return Response.json({ ok: true, ifpa });
}
