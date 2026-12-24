import { UserError } from "./errors";

export function str(value: unknown, label: string, min: number, max: number): string {
  const s = typeof value === "string" ? value.normalize("NFC").replace(/\s+/g, " ").trim() : "";
  if (s.length < min) throw new UserError(min === 1 ? `Vul ${label} in.` : `Vul ${label} in, minimaal ${min} tekens.`);
  if (s.length > max) throw new UserError(`Maak ${label} korter, maximaal ${max} tekens.`);
  return s;
}

export function multiline(value: unknown, max: number): string {
  return (typeof value === "string" ? value.replace(/\r/g, "").trim() : "").slice(0, max);
}

export function int(value: unknown, label: string, min: number, max: number): number {
  const n = Number(typeof value === "string" ? value.replace(/[.\s]/g, "") : value);
  if (value === "" || value === null || !Number.isInteger(n) || n < min || n > max)
    throw new UserError(`Vul bij ${label} een getal in van ${min.toLocaleString("nl-NL")} tot ${max.toLocaleString("nl-NL")}.`);
  return n;
}

export const optionalInt = (value: unknown, label: string, min: number, max: number) =>
  value === "" || value === null || value === undefined ? null : int(value, label, min, max);

export function uuid(value: unknown): string {
  if (typeof value !== "string" || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value))
    throw new UserError("Er ging iets mis. Ververs de pagina en probeer het opnieuw.");
  return value;
}

export const playerName = (value: unknown) => {
  const name = str(value, "je naam", 2, 40);
  if (/[<>{}\\|]|https?:|www\./i.test(name)) throw new UserError("Gebruik in je naam alleen letters en cijfers.");
  return name;
};
