import type { Metadata } from "next";
import { type Slug, TABLES } from "@/components/game/tables/catalog";
import { topScores } from "@/lib/data";
import { Speelhal } from "./Speelhal";

export const metadata: Metadata = { title: "Speel online", description: "Speel de online flipperkasten van Del Fuego Pinball en zet je naam op de ranglijst." };
export const revalidate = 300;

export default async function Play() {
  const lists = await Promise.all(TABLES.map((t) => topScores(10, t.slug)));
  return <Speelhal scores={Object.fromEntries(TABLES.map((t, i) => [t.slug, lists[i]])) as Record<Slug, Awaited<ReturnType<typeof topScores>>>} />;
}
