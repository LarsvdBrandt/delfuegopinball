import type { MetadataRoute } from "next";
import { homeClub, listClubs, listMachines, listTournaments } from "@/lib/data";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000";
  const [tournaments, machines, clubs] = await Promise.all([listTournaments(), listMachines((await homeClub()).id), listClubs()]);
  return [
    ...["", "/toernooien", "/kasten", "/ranglijst", "/spelen", "/clubs"].map((p) => ({ url: base + p })),
    ...tournaments.map((t) => ({ url: `${base}/toernooien/${t.slug}` })),
    ...machines.filter((m) => m.active).map((m) => ({ url: `${base}/kasten/${m.slug}` })),
    ...clubs.slice(1).map((c) => ({ url: `${base}/clubs/${c.slug}` })),
  ];
}
