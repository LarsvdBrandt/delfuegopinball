import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { FEEDS, runFeed } from "@/lib/feeds";

export const maxDuration = 300;

/** Draait elke ochtend. Haalt alle bronnen op, ruimt op en houdt de gratis database wakker. */
export async function GET(request: Request) {
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${process.env.CRON_SECRET}`);
  if (!process.env.CRON_SECRET || given.length !== wanted.length || !timingSafeEqual(given, wanted))
    return new Response("Geen toegang", { status: 401 });

  const old = new Date(Date.now() - 2 * 864e5).toISOString();
  await db().from("game_sessions").delete().is("used_at", null).lt("started_at", old);
  const result: Record<string, string> = {};
  for (const feed of FEEDS) {
    const { ok, count, error } = await runFeed(feed);
    result[feed.key] = ok ? `${count}` : `overgeslagen: ${error}`;
  }
  revalidatePath("/", "layout");
  return Response.json({ ok: true, ...result });
}
