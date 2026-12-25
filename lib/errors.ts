import { notatie } from "./format";
import { type Vars, vertaler } from "./taal";

export type Result = { ok: true; message?: string } | { ok: false; error: string };

export const TEXT: Record<string, string> = {
  TOERNOOI_ONBEKEND: "Dit toernooi bestaat niet meer.",
  AFGELOPEN: "Dit toernooi is al afgelopen.",
  INSCHRIJVING_DICHT: "De inschrijving is gesloten.",
  NIET_ACTIEF: "Dit toernooi is niet bezig.",
  RONDE_NOG_OPEN: "Vul eerst alle potjes van deze ronde in.",
  RONDE_BESTAAT_AL: "Deze ronde is net al gestart. Ververs de pagina.",
  RONDE_GESLOTEN: "De volgende ronde is al begonnen. Draai die eerst terug.",
  NET_GELOOT: "Er is net geloot. Probeer het nog een keer.",
  RONDE_GESPEELD: "Er is al een uitslag ingevuld. Wis die eerst.",
  EERSTE_RONDE: "De eerste ronde kun je alleen opnieuw loten.",
  SCHEMA_LOOPT: "Het schema loopt al. Er kan niemand meer bij.",
  AL_INGEVULD: "Deze uitslag is al ingevuld. Klopt hij niet? Vraag de organisatie.",
  ONVOLLEDIG: "Tik alle spelers aan, van winnaar tot laatste.",
  AL_BEGONNEN: "Het toernooi is al begonnen.",
  SCORE_ONBEKEND: "Deze score is al verwerkt.",
  ZELFDE_SPELER: "Kies twee verschillende spelers.",
  SPELER_ONBEKEND: "Deze speler bestaat niet meer.",
  SPEELDEN_SAMEN: "Deze twee speelden in hetzelfde toernooi, dus het zijn echt twee spelers.",
  POTJE_ONBEKEND: "Dit potje bestaat niet meer. Ververs de pagina.",
};

/** Fout met een tekst die de bezoeker mag zien. Vul iets in met {naam}, dan kan de tekst vertaald worden. */
export class UserError extends Error {
  constructor(message: string, readonly vars?: Vars) { super(message); }
}

/** Een melding in de taal van de pagina waar de bezoeker op zit. */
async function zeg(text: string, vars?: Vars) {
  const { actieTaal } = await import("./actietaal");
  const taal = await actieTaal(), t = vertaler(taal === "en" ? (await import("./en")).EN : null);
  const { number } = notatie(taal);
  return t(text, vars && Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, k === "label" ? t(String(v)) : typeof v === "number" ? number(v) : v])));
}

/** Tekst om terug te geven, eventueel met iets ingevuld: ["{n} spelers erbij", { n: 3 }]. */
export type Melding = string | [text: string, vars: Vars] | void;

export async function attempt(work: () => Promise<Melding>): Promise<Result> {
  try {
    const message = await work();
    return { ok: true, message: message ? await (typeof message === "string" ? zeg(message) : zeg(...message)) : undefined };
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err; // redirect() en notFound()
    if (err instanceof UserError) return { ok: false, error: await zeg(err.message, err.vars) };
    const raw = err instanceof Error ? err.message : String(err);
    const known = Object.keys(TEXT).find((k) => raw.includes(k));
    if (known) return { ok: false, error: await zeg(TEXT[known]) };
    console.error(err);
    return { ok: false, error: await zeg("Er ging iets mis. Probeer het nog een keer.") };
  }
}
