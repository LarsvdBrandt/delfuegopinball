import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// De telefoon onthoudt met welke aanmeldingen jij meedoet. Geen account nodig.
// De cookie is ondertekend, dus je kunt hem niet aanpassen om voor een ander in te vullen.

export type Me = { name: string; ifpa: number | null; mp: number | null; entries: string[] };
const NAME = "mij";
const EMPTY: Me = { name: "", ifpa: null, mp: null, entries: [] };
const sign = (body: string) => createHmac("sha256", process.env.APP_SECRET!).update(`mij|${body}`).digest("base64url");

export async function readMe(): Promise<Me> {
  const [body, mark] = ((await cookies()).get(NAME)?.value ?? "").split(".");
  if (!body || !mark) return EMPTY;
  const given = Buffer.from(mark), wanted = Buffer.from(sign(body));
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return EMPTY;
  try {
    return { ...EMPTY, ...(JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Partial<Me>) };
  } catch {
    return EMPTY;
  }
}

/** Alleen aanroepen vanuit een actie. */
export async function writeMe(change: Partial<Me>) {
  const me = { ...(await readMe()), ...change };
  me.entries = me.entries.slice(-25);
  const body = Buffer.from(JSON.stringify(me)).toString("base64url");
  (await cookies()).set(NAME, `${body}.${sign(body)}`, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 400 * 86400,
  });
}

export const rememberEntry = async (entry: string, who: Partial<Me> = {}) => {
  const { entries } = await readMe();
  await writeMe({ ...who, entries: [...entries.filter((e) => e !== entry), entry] });
};
