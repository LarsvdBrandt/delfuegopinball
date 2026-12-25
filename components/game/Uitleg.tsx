import { Icon, type IconName } from "@/components/Icon";
import type { Slug } from "./tables/catalog";

// Kort en in gewone taal. Verandert er iets in rules.ts van een kast, pas het dan hier ook aan.
const STEPS: Record<Slug, [IconName, string, string][]> = {
  blus: [
    ["vuur", "Brand", "Schiet in de Vuurhaard, midden op de tafel. Het scherm zegt wat je moet raken. Je hebt 45 seconden."],
    ["bal", "Blussen", "Ramps en spinner vullen de tank. Vol? Schiet in de Vuurhaard en je speelt met 3 ballen."],
    ["slot", "Kelder", "Gooi D-E-L om en schiet de bal in de Kelder. Bij de derde bal komen ze alle 3 los."],
    ["uit", "Nooduitgang", "Redt links één keer je bal. Met F-U-E-G-O gaat hij weer open."],
    ["kroon", "Inferno", "Alle 5 branden geblust? Schiet in de Vuurhaard: 4 ballen en 90 seconden om alles te blussen. Goed voor 50 miljoen."],
  ],
  vuurtoren: [
    ["oog", "Volg het licht", "Het licht draait langs 6 schoten. Raak het schot waar het op schijnt en er komt een schip binnen."],
    ["slot", "Draaikolk", "Schiet 3 keer in de Draaikolk en je speelt met 3 ballen. Met N-O-Z-W gaat hij daarna weer open."],
    ["schud", "Storm", "Bumpers en spinner maken wind. Bij windkracht 12 in de Draaikolk: weer 3 ballen."],
    ["lamp", "Vol licht", "Ga via de Wenteltrap naar boven en gooi L-I-C-H-T om."],
    ["bericht", "SOS", "Raak S-O-S en schiet snel in de Haven. Het bedrag loopt terug."],
    ["kroon", "Springtij", "Draaikolk, Storm, Vol licht en SOS gedaan? Schiet in de Haven: 4 ballen, 75 seconden. Bij 20 treffers krijg je 40 miljoen."],
  ],
  smederij: [
    ["doel", "I-J-Z-E-R", "Raak steeds de letter die brandt. Twee keer alles om? Dan brandt in een van de buitenbanen de extra bal."],
    ["slot", "Oven", "Gooi de 3 blokken om en schiet in de Oven. Het ijzer is 20 seconden heet: I-J-Z-E-R telt dan driedubbel."],
    ["vuur", "Aambeeld", "De Oven houdt je bal vast, tot 2 ballen. Schiet in het Aambeeld en ze komen los: alles telt dubbel of driedubbel."],
    ["plus", "Bonus", "Rol bovenin door de baan die brandt. Je bonus gaat naar 2x, 3x en 5x."],
  ],
  vuurvreter: [
    ["vuur", "Fakkels", "Rol bovenin door A, B en C en raak D en E aan de zijkant."],
    ["bal", "De muil", "Schiet in de muil. Hoe meer fakkels er branden, hoe meer punten. Alle 5 aan: 1.000 punten en een vrije bal."],
    ["opnieuw", "Kuilen", "De kuil die brandt steekt een fakkel aan. Allebei openen ze de poort rechts: rolt je bal daar weg, dan mag je opnieuw afschieten."],
    ["finish", "Einde van je bal", "Elke fakkel die brandt is 100 punten."],
  ],
};

/** Uitleg van een kast. Dichtgeklapt, zodat de pagina rustig blijft. */
export function Uitleg({ kast }: { kast: Slug }) {
  return (
    <details className="plaat group">
      <summary className="flex min-h-12 items-center gap-2.5 px-4 py-2.5 text-lg font-bold marker:content-none [&::-webkit-details-marker]:hidden">
        <Icon name="boek" className="size-6 text-vlam" />Speluitleg
        <Icon name="pijl" className="ml-auto size-5 rotate-90 text-as transition-transform group-open:-rotate-90" />
      </summary>
      <ul className="grid gap-4 border-t border-rand p-4">
        {STEPS[kast].map(([icon, title, text]) => (
          <li key={title} className="flex gap-3">
            <Icon name={icon} className="mt-0.5 size-5 text-vlam" />
            <p className="min-w-0"><strong className="block">{title}</strong><span className="text-as">{text}</span></p>
          </li>
        ))}
      </ul>
    </details>
  );
}
