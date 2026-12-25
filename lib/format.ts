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

/** Zelfde dag en tijd in een volgende week, ook over de klokwissel heen. Slaat weken over die al voorbij zijn. */
export function weekLater(iso: string, now = Date.now()): string {
  const d = new Date(`${toLocalInput(iso)}:00Z`);
  for (;;) {
    d.setUTCDate(d.getUTCDate() + 7);
    const next = fromLocalInput(d.toISOString().slice(0, 16))!;
    if (new Date(next).getTime() > now) return next;
  }
}

/** Hoelang geleden, kort. */
export function ago(iso: string | Date): string {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 2) return "zojuist";
  if (min < 60) return `${min} min geleden`;
  if (min < 60 * 36) return `${Math.round(min / 60)} uur geleden`;
  return `${Math.round(min / 1440)} dagen geleden`;
}

const countries = new Intl.DisplayNames(["nl"], { type: "region" });
export const countryName = (code: string) => { try { return countries.of(code) ?? code; } catch { return code; } };

/** Speeltijd: 45 minuten, 1,5 uur. */
export const duration = (minutes: number) => (minutes < 60 ? `${minutes} minuten` : `${(minutes / 60).toLocaleString("nl-NL", { maximumFractionDigits: 1 })} uur`);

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
  pingolf: {
    name: "Pingolf",
    short: "Haal het doel met zo min mogelijk ballen",
    text: "Elke kast is een hole met een doelscore. Haal je hem met bal 2, dan is dat 2 slagen. De minste slagen wint.",
  },
  frenzy: {
    name: "Flip Frenzy",
    short: "Doorspelen tot de tijd om is",
    text: "Een tegen een, en na elk potje sluit je achteraan in de rij. Wie de meeste potjes meer wint dan verliest, staat bovenaan.",
  },
  afval: {
    name: "Afvalschema",
    short: "Verliezen is eruit",
    text: "Een tegen een. Wie wint gaat door, tot er een winnaar over is.",
  },
} as const;

export const STATUS = { gepland: "Gepland", bezig: "Nu bezig", afgelopen: "Afgelopen" } as Record<string, string>;

/** Wat er stuk kan zijn aan een echte kast. */
export const FAULTS = { bal: "Bal zit vast", flipper: "Flipper hapert", telt: "Telt niet goed", aan: "Gaat niet aan", anders: "Iets anders" } as const;
export type FaultKind = keyof typeof FAULTS;
