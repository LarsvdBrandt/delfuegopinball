import type { MetadataRoute } from "next";

const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export default function robots(): MetadataRoute.Robots {
  const shut = ["/beheer", "/scoor", "/register", "/spelers", "/tv"];
  return { rules: { userAgent: "*", disallow: ["/api", ...shut, ...shut.map((p) => `/en${p}`)] }, ...(site ? { sitemap: `https://${site}/sitemap.xml` } : {}) };
}
