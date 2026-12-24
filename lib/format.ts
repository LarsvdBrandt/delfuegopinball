const TZ = "Europe/Amsterdam";
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("nl-NL", { timeZone: TZ, ...o });

const long = fmt({ weekday: "long", day: "numeric", month: "long" });
const short = fmt({ day: "numeric", month: "short", year: "numeric" });
const time = fmt({ hour: "2-digit", minute: "2-digit" });

export const longDate = (iso: string | Date) => long.format(new Date(iso));
export const shortDate = (iso: string | Date) => short.format(new Date(iso));
export const clock = (iso: string | Date) => time.format(new Date(iso));
export const number = (n: number) => n.toLocaleString("nl-NL");

const parts = new Intl.DateTimeFormat("sv-SE", { timeZone: TZ, dateStyle: "short", timeStyle: "short" });

/** UTC naar de waarde van een datetime-local veld in Nederlandse tijd. */
export const toLocalInput = (iso: string | Date) => parts.format(new Date(iso)).replace(" ", "T");

/** Waarde van een datetime-local veld (Nederlandse tijd) naar UTC. */
export function fromLocalInput(local: string): string | null {
  const guess = new Date(`${local}:00Z`);
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(local) || Number.isNaN(guess.getTime())) return null;
  const offset = new Date(`${toLocalInput(guess)}:00Z`).getTime() - guess.getTime();
  const result = new Date(guess.getTime() - offset);
  // Rond de klokwissel kan de eerste gok een uur mis zitten.
  const drift = new Date(`${toLocalInput(result)}:00Z`).getTime() - guess.getTime();
  return new Date(result.getTime() - drift).toISOString();
}

export const FORMATS = {
  matchplay: {
    name: "Matchplay",
    short: "Iedereen speelt elke ronde",
    text: "Elke ronde speel je in een groepje op één kast. Hoe hoger je eindigt, hoe meer punten.",
  },
  strikes: {
    name: "Knock-out",
    short: "Te veel strikes is eruit",
    text: "Verlies je een potje, dan krijg je een strike. De laatste speler die overblijft wint.",
  },
  highscore: {
    name: "Highscore",
    short: "Jaag op de hoogste score",
    text: "Speel zo vaak je wilt. Je beste score per kast telt en levert punten op.",
  },
} as const;

export const STATUS = { gepland: "Gepland", bezig: "Nu bezig", afgelopen: "Afgelopen" } as Record<string, string>;
