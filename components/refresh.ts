import type { useRouter } from "next/navigation";

/** Ververst de pagina, maar alleen als er verbinding is. Zonder verbinding zou de browser zijn eigen foutpagina tonen. */
export async function refresh(router: ReturnType<typeof useRouter>): Promise<boolean> {
  try { await fetch("/api/stand/0"); } catch { return false; }
  router.refresh();
  return true;
}
