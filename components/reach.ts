import { unstable_isUnrecognizedActionError, unstable_rethrow } from "next/navigation";

/** Vraagt iets aan de server. Valt de wifi weg, dan komt er een nette melding in plaats van een foutpagina. */
export async function reach<T>(ask: () => Promise<T>): Promise<T | { ok: false; error: string }> {
  try {
    return await ask();
  } catch (e) {
    unstable_rethrow(e); // doorsturen naar een andere pagina gaat ook via een fout
    if (unstable_isUnrecognizedActionError(e)) {
      location.reload(); // er staat een nieuwe versie van de site klaar
      return { ok: false, error: "De site is net vernieuwd. Probeer het nog een keer." };
    }
    if (e instanceof TypeError) return { ok: false, error: "Geen verbinding. Probeer het nog een keer." };
    console.error(e);
    return { ok: false, error: "Dat lukte niet. Probeer het nog een keer." };
  }
}
