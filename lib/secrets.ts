import "server-only";
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { db, must } from "./db";
import { UserError } from "./errors";

export type SecretName = "ifpa" | "matchplay" | "pinballmap";
const key = () => createHash("sha256").update(process.env.APP_SECRET!).digest();

/** Bewaart een sleutel versleuteld. Met `keep` blijft een sleutel die er al staat gewoon staan. */
export async function saveSecret(name: SecretName | "push", plain: string, keep = false): Promise<boolean> {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const value = Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64");
  const saved = must(await db().from("secrets").upsert(
    { key: name, value, hint: name === "push" ? "" : plain.slice(-4), updated_at: new Date().toISOString() },
    { ignoreDuplicates: keep },
  ).select("key"));
  return saved.length > 0;
}

export async function readSecret(name: SecretName | "push"): Promise<string | null> {
  const { data } = await db().from("secrets").select("value").eq("key", name).maybeSingle();
  if (!data) return null;
  const raw = Buffer.from(data.value, "base64");
  const decipher = createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
  decipher.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
}

/**
 * Remt misbruik per bezoeker. Bewaart alleen een versleutelde afdruk van het IP-adres, maximaal een dag.
 * Let op: in de hal zit iedereen op dezelfde wifi en dus achter hetzelfde adres. Reken op een volle zaal.
 */
export async function limit(name: string, max: number, seconds: number, extra = ""): Promise<() => Promise<void>> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "onbekend";
  const id = createHmac("sha256", process.env.APP_SECRET!).update(`${ip}|${extra}`).digest("base64url").slice(0, 22);
  const key = `${name}:${id}`;
  const ok = must(await db().rpc("hit", { p_key: key, p_max: max, p_seconds: seconds }));
  if (!ok) throw new UserError("Even rustig aan, probeer het over een paar minuten opnieuw.");
  return async () => { await db().from("rate_hits").delete().eq("key", key); };
}
