import "server-only";
import { db, must } from "./db";
import { UserError } from "./errors";
import { feedValueRaw } from "./feedstore";
import { readSecret } from "./secrets";

// Pinball Map, alleen lezen: https://www.pinballmap.com/api/v1/docs
// Gegevens vallen onder CC BY-SA 4.0, met verplichte bronvermelding en een link terug.

type Obj = Record<string, unknown>;
const obj = (x: unknown): Obj => (x && typeof x === "object" && !Array.isArray(x) ? (x as Obj) : {});

async function get(path: string, params: Record<string, string>, key?: string): Promise<Obj> {
  const token = key ?? (await readSecret("pinballmap"));
  if (!token) throw new UserError("Vul eerst een Pinball Map-token in bij Instellingen.");
  const res = await fetch(`https://pinballmap.com/api/v1/${path}?${new URLSearchParams(params)}`, {
    headers: { "X-Api-Token": token, Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(20_000),
  });
  if (res.status === 401 || res.status === 403) throw new UserError("Pinball Map weigert deze token.");
  if (!res.ok) throw new UserError("Pinball Map geeft nu een fout ({status}). Probeer het later opnieuw.", { status: res.status });
  const data = obj(await res.json());
  if (typeof data.error === "string") throw /token|key/i.test(data.error) ? new UserError("Pinball Map weigert deze token.") : new UserError("Pinball Map: {fout}", { fout: data.error.slice(0, 120) });
  return data;
}

export async function testPinballmap(key: string) {
  await get("machines.json", { no_details: "1", id: "1" }, key);
}

export type MapScore = { score: number; name: string; date: string; checked: string };

/** Zoekt in het antwoord naar de hoogste score. De vorm staat niet in hun documentatie, dus we lezen voorzichtig. */
export function parseHighest(data: unknown): Omit<MapScore, "checked"> | null {
  const found: Omit<MapScore, "checked">[] = [];
  const walk = (x: unknown, depth: number) => {
    if (depth > 4 || !x || typeof x !== "object") return;
    if (Array.isArray(x)) return x.slice(0, 50).forEach((y) => walk(y, depth + 1));
    const o = x as Obj;
    const score = Number(o.score);
    if (Number.isSafeInteger(score) && score > 0)
      found.push({ score, name: String(o.username ?? o.user_name ?? obj(o.user).username ?? "").slice(0, 40), date: String(o.created_at ?? "").slice(0, 10) });
    Object.values(o).forEach((y) => walk(y, depth + 1));
  };
  walk(data, 0);
  return found.sort((a, b) => b.score - a.score)[0] ?? null;
}

/** Hoogst gemelde score wereldwijd voor de kasten die bij ons in de zaal staan. Per dag hooguit 40, de oudste eerst. */
export async function mapScores() {
  const ours = [...new Set(must(await db().from("machines").select("opdb_id").not("opdb_id", "is", null)).map((m) => m.opdb_id!))];
  const known = (await feedValueRaw<Record<string, MapScore | { checked: string }>>("records")) ?? {};
  const todo = ours.sort((a, b) => (known[a]?.checked ?? "").localeCompare(known[b]?.checked ?? "")).slice(0, 40);
  const list = todo.length ? await get("machines.json", { no_details: "1" }) : {};
  const ids = new Map((Array.isArray(list.machines) ? list.machines : []).map((m) => [String(obj(m).opdb_id ?? ""), Number(obj(m).id)]));
  for (const opdb of todo) {
    const id = ids.get(opdb) ?? ids.get(opdb.split("-").slice(0, 2).join("-"));
    const best = id ? parseHighest(await get("machine_score_xrefs/highest.json", { by_machine_id: String(id) })) : null;
    known[opdb] = { ...(best ?? {}), checked: new Date().toISOString() };
  }
  const value = Object.fromEntries(Object.entries(known).filter(([k]) => ours.includes(k)));
  return { count: Object.values(value).filter((v) => "score" in v).length, value };
}
