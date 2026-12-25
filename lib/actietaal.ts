import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { pad, type Taal, taalVan } from "./taal";

/** Welke taal had de pagina waar deze actie vandaan komt? Een serveractie weet dat zelf niet. */
export async function actieTaal(): Promise<Taal> {
  const from = (await headers()).get("referer");
  return from && URL.canParse(from) ? taalVan(new URL(from).pathname) : "nl";
}

/** redirect() die in de taal van de bezoeker blijft. */
export const ga = async (path: string): Promise<never> => redirect(pad(await actieTaal(), path));
