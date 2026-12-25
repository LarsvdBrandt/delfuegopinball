import type { T } from "@/lib/taal";

/** Getallen in een tekst voor het scherm van de kast, zoals 1.000.000 of 45. */
const GETAL = /\d[\d.]*/g, NAAM = ["n", "m", "k", "j"];

/** Houdt woorden als F-U-E-G-O bij elkaar: een gewoon streepje mag aan het eind van een regel, dit niet. */
export const heel = (tekst: string) => tekst.replace(/(?<=\b[A-Z])-(?=[A-Z]\b)/g, "\u2011");

/** De tekst met {n} op de plek van elk getal: zo staat hij in lib/en/spel.ts. */
export const sleutel = (tekst: string) => { let i = 0; return tekst.replace(GETAL, () => `{${NAAM[i++]}}`); };

/** Vertaalt wat er op het scherm van de kast komt. De spelregels praten Nederlands, met punten in grote getallen. */
export const maakZeg = (taal: string, t: T, getal: (n: number) => string) => (tekst: string) => {
  const getallen = tekst.match(GETAL) ?? [];
  if (taal === "nl" || !/[A-Z]/i.test(tekst)) return taal === "nl" ? tekst : tekst.replace(GETAL, (x) => (x.includes(".") ? getal(+x.replaceAll(".", "")) : x));
  return t(sleutel(tekst), Object.fromEntries(getallen.map((x, i) => [NAAM[i], x.includes(".") ? getal(+x.replaceAll(".", "")) : x])));
};

/** Op de echte kasten staat het scherm altijd in het Engels, net als in de zaal. De spelregels doen dat zelf, alleen deze komen van de motor. */
const MOTOR: Record<string, string> = { "PAS OP": "DANGER", GERED: "BALL SAVED", "NOG EEN BAL": "SHOOT AGAIN", "HOU VAST, LAAT LOS": "HOLD AND RELEASE" };
export const zegEcht = (getal: (n: number) => string) => (tekst: string) => (MOTOR[tekst] ?? tekst.replace(/^BAL (?=\d+$)/, "BALL ")).replace(/\d+(\.\d{3})+/g, (x) => getal(+x.replaceAll(".", "")));
