import type { MetadataRoute } from "next";

const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: ["/beheer", "/scoor", "/api", "/register", "/spelers", "/tv"] }, ...(site ? { sitemap: `https://${site}/sitemap.xml` } : {}) };
}
