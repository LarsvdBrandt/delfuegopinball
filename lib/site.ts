import "server-only";
import { headers } from "next/headers";

/** Het adres waarop deze site nu draait, voor QR-codes en deellinks. */
export async function siteUrl(): Promise<string> {
  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}
