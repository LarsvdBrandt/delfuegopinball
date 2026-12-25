import { getStamp } from "@/lib/data";

/** Is er iets veranderd? Alle telefoons delen hetzelfde antwoord, dus een volle zaal kost bijna niets. */
export async function GET(_: Request, { params }: RouteContext<"/api/stand/[id]">) {
  const stamp = await getStamp((await params).id);
  return new Response(stamp ?? "", { status: stamp ? 200 : 404, headers: { "Content-Type": "text/plain", "Cache-Control": `public, max-age=0, s-maxage=${stamp ? 2 : 60}` } });
}
