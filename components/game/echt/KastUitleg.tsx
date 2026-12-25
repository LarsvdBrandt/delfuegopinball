import { type Catalog, topScores } from "@/lib/data";
import type { Taal } from "@/lib/taal";
import { EchteKast } from "../EchteKast";
import { haalKast } from "./laad";
import { echtVan } from "./lijst";
import { uitlegVan } from "./tafel";

const NAAM: Record<string, string> = { "pinballprimer.org": "Pinball Primer", "pinballrulesheets.com": "Pinball Rulesheets" };

/** De speelbare uitleg van een kast uit de zaal, met de online ranglijst. Leeg als wij die kast niet hebben. */
export async function KastUitleg({ info, taal }: { info: Catalog | null; taal: Taal }) {
  const echt = echtVan(info?.opdb_id);
  if (!echt) return null;
  const [kast, scores] = await Promise.all([haalKast(echt.slug), topScores(10, echt.slug)]);
  const bronnen = echt.bron ? [[...echt.bron] as [string, string]] : Object.values((info!.links ?? {}) as Record<string, string>).flatMap((adres): [string, string][] => { const naam = NAAM[new URL(adres).hostname.replace(/^www\./, "")]; return naam ? [[naam, adres]] : []; });
  return <EchteKast kast={echt.slug} regels={uitlegVan(kast, taal)} scores={scores} bronnen={bronnen} />;
}
