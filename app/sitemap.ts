import type { MetadataRoute } from "next";
import { homeClub, listClubs, listMachines, listTournaments } from "@/lib/data";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000";
  const [tournaments, machines, clubs] = await Promise.all([listTournaments(), listMachines((await homeClub()).id), listClubs()]);
  const both = (path: string) => { const languages = { nl: base + path, en: `${base}/en${path}` }; return [{ url: languages.nl, alternates: { languages } }, { url: languages.en, alternates: { languages } }]; };
  return [
    ...["", "/toernooien", "/kasten", "/ranglijst", "/spelen", "/clubs"],
    ...tournaments.map((t) => `/toernooien/${t.slug}`),
    ...machines.filter((m) => m.active).map((m) => `/kasten/${m.slug}`),
    ...clubs.slice(1).map((c) => `/clubs/${c.slug}`),
  ].flatMap(both);
}
