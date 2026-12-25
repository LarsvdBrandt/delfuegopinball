import type { Taal } from "./taal";

const TZ = "Europe/Amsterdam";

/** Datums, tijden en getallen zoals je ze in deze taal schrijft. */
export function notatie(taal: Taal) {
  const en = taal === "en", locale = en ? "en-GB" : "nl-NL";
  const fmt = (o: Intl.DateTimeFormatOptions) => { const f = new Intl.DateTimeFormat(locale, { timeZone: TZ, ...o }); return (iso: string | Date) => f.format(new Date(iso)); };
  const countries = new Intl.DisplayNames([locale], { type: "region" });
  const number = (n: number, digits = 3) => n.toLocaleString(locale, { maximumFractionDigits: digits });
  return {
    longDate: fmt({ weekday: "long", day: "numeric", month: "long" }),
    shortDate: fmt({ day: "numeric", month: "short", year: "numeric" }),
    day: fmt({ day: "numeric" }), month: fmt({ month: "short" }),
    clock: fmt({ hour: "2-digit", minute: "2-digit" }),
    number,
    /** Plek 1 is 1e, in het Engels 1st. */
    rank: (n: number) => (en ? `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}` : `${n}e`),
    /** Hoelang geleden, kort. */
    ago(iso: string | Date): string {
      const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000), hours = Math.round(min / 60), days = Math.round(min / 1440);
      if (min < 2) return en ? "just now" : "zojuist";
      if (min < 60) return en ? `${min} min ago` : `${min} min geleden`;
      if (min < 60 * 36) return en ? `${hours} ${hours === 1 ? "hour" : "hours"} ago` : `${hours} uur geleden`;
      return en ? `${days} days ago` : `${days} dagen geleden`;
    },
    countryName: (code: string) => { try { return countries.of(code) ?? code; } catch { return code; } },
    /** Speeltijd: 45 minuten, 1,5 uur. */
    duration: (minutes: number) => (minutes < 60 ? `${minutes} ${en ? "minutes" : "minuten"}` : `${number(minutes / 60, 1)} ${en ? (minutes === 60 ? "hour" : "hours") : "uur"}`),
  };
}
// Nederlands is de standaard, voor wat buiten een pagina om gaat.
export const { longDate, shortDate, clock, number, ago, countryName, duration } = notatie("nl");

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
    text: "Eén tegen één, tot de tijd om is. Na elk potje sluit je achteraan in de rij. Winst is plus één, verlies min één.",
  },
  afval: {
    name: "Afvalschema",
    short: "Verliezen is eruit",
    text: "Eén tegen één. Wie wint gaat door, tot er één winnaar over is.",
  },
} as const;

export const STATUS = { gepland: "Gepland", bezig: "Nu bezig", afgelopen: "Afgelopen" } as Record<string, string>;

/** Wat er stuk kan zijn aan een echte kast. */
export const FAULTS = { bal: "Bal zit vast", flipper: "Flipper hapert", telt: "Telt niet goed", aan: "Gaat niet aan", anders: "Iets anders" } as const;
export type FaultKind = keyof typeof FAULTS;
