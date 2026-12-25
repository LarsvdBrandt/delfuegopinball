// Twee talen. De Nederlandse tekst is zelf de sleutel; lib/en vertaalt hem. Ontbreekt er een vertaling, dan zie je Nederlands en faalt taal.test.ts.
export type Taal = "nl" | "en";
export type Vars = Record<string, string | number>;
export type T = (text: string, vars?: Vars) => string;

/** Maakt de vertaalfunctie. Gebruik {naam} in de tekst voor iets wat je invult. */
export const vertaler = (words: Record<string, string> | null): T => (text, vars) => {
  const found = words?.[text] ?? text;
  return vars ? found.replace(/\{(\w+)\}/g, (all, k: string) => String(vars[k] ?? all)) : found;
};

/** Nederlands staat op /, Engels op /en. */
export const pad = (taal: Taal, href: string) =>
  taal === "en" && /^\/(?!\/)/.test(href) && !/^\/en(?=$|[/?#])/.test(href) ? `/en${href.replace(/^\/(?=$|[?#])/, "")}` : href;

/** Een adres zonder taal ervoor, zodat je het kunt vergelijken. */
export const zonderTaal = (path: string) => path.replace(/^\/(nl|en)(?=\/|$)/, "") || "/";
export const taalVan = (path: string): Taal => (/^\/en(\/|$)/.test(path) ? "en" : "nl");
