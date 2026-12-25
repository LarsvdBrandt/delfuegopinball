// De uitleg van elke kast: het lijstje op de pagina, de punten op de tafel en het verhaal. Verandert er iets in rules.ts, pas het dan hier ook aan.
import type { IconName } from "../Icon";
import type { Eigen } from "./tables/catalog";
import type { Punt } from "./toon";

export type Regel = {
  /** Hoort bij het voorbeeld in tables/<kast>/hulp.ts. */
  id: string;
  icon: IconName; naam: string; tekst: string;
  /** Waar dit op de tafel zit. */
  punt: Punt;
};

export const REGELS: Record<Eigen, readonly Regel[]> = {
  blus: [
    { id: "afschieten", icon: "speel", naam: "Afschieten", tekst: "Laat de bal los zodat hij door het baantje valt dat knippert. Dat is meteen 1 miljoen.", punt: { x: 433, y: 890, z: 10 } },
    { id: "brand", icon: "vuur", naam: "Brand", tekst: "Schiet in de Vuurhaard, het gat met het vuur. Er breekt brand uit: raak binnen 45 seconden wat er in brand staat.", punt: { x: 246, y: 322, z: 8 } },
    { id: "kring", icon: "schema", naam: "De cirkel", tekst: "Je scorekaart. Elk rondje is een brand: keuken, zolder, werkplaats, kelder en speelhal. Geblust? Dan blijft het rondje aan.", punt: { x: 213, y: 610 } },
    { id: "blussen", icon: "bal", naam: "Blussen", tekst: "Hellingen en spinner vullen de watertank. Vol? Schiet in de Vuurhaard en je speelt met 3 ballen.", punt: { x: 213, y: 550 } },
    { id: "kelder", icon: "slot", naam: "Kelder", tekst: "Gooi D-E-L om en schiet je bal de Kelder in. Hij blijft daar liggen. Bij de derde komen ze alle 3 los.", punt: { x: 178, y: 330, z: 8 } },
    { id: "fuego", icon: "doel", naam: "F-U-E-G-O", tekst: "Vijf doelen met een letter: links F, U en E, rechts G en O. Raak ze alle vijf en de nooduitgang gaat weer open.", punt: { x: 40, y: 556, z: 10 } },
    { id: "nooduitgang", icon: "uit", naam: "Nooduitgang", tekst: "Rolt je bal links weg, dan schiet de nooduitgang hem terug. Dat werkt één keer. F-U-E-G-O zet hem weer open.", punt: { x: 27, y: 800 } },
    { id: "lanen", icon: "plus", naam: "B-L-U-S", tekst: "Vier baantjes bovenin. Met de flippers schuif je de lampjes. Alle vier aan? Dan telt je bonus aan het eind meer.", punt: { x: 340, y: 118, z: 6 } },
    { id: "inferno", icon: "kroon", naam: "Inferno", tekst: "Alle vijf branden geblust? Schiet in de Vuurhaard: 4 ballen en 90 seconden om alles te blussen, voor 50 miljoen.", punt: { x: 213, y: 672 } },
  ],
  vuurtoren: [
    { id: "afschieten", icon: "speel", naam: "Afschieten", tekst: "Bovenin knippert een van de letters N-O-Z-W. Laat de bal daar doorheen vallen, dat is meteen 1 miljoen.", punt: { x: 666, y: 950, z: 10 } },
    { id: "licht", icon: "lamp", naam: "Volg het licht", tekst: "De lamp draait langs zes schoten. Raak het schot waar hij schijnt en er komt een schip veilig binnen.", punt: { x: 364, y: 378, z: 120 } },
    { id: "kolk", icon: "opnieuw", naam: "Draaikolk", tekst: "Een bal in de draaikolk blijft daar liggen. Bij de derde komen ze alle 3 los. N-O-Z-W zet de kolk weer open.", punt: { x: 275, y: 462 } },
    { id: "kompas", icon: "route", naam: "Het kompas", tekst: "Je scorekaart. De cijfers aan de rand zijn de windkracht, de vier grote rondjes zijn je opdrachten: Storm, Draaikolk, Vol licht en SOS.", punt: { x: 334, y: 640 } },
    { id: "storm", icon: "schud", naam: "Storm", tekst: "Boeien en de molen maken wind. Bij windkracht 12 schiet je in de draaikolk en speel je met 3 ballen.", punt: { x: 446, y: 268, z: 41 } },
    { id: "vollicht", icon: "huis", naam: "Vol licht", tekst: "Over de Wenteltrap kom je in de lichtkamer. Gooi daar L-I-C-H-T om en de lamp schijnt drie keer zo breed.", punt: { x: 222, y: 262, z: 46 } },
    { id: "sos", icon: "bericht", naam: "SOS", tekst: "Raak S-O-S aan de linkerkant en er is een boot in nood. Schiet in de Haven: hoe sneller, hoe meer punten.", punt: { x: 32, y: 546, z: 10 } },
    { id: "boei", icon: "uit", naam: "Reddingsboei", tekst: "Brandt de boei aan de zijkant? Dan krijg je je bal één keer terug als hij daar wegrolt. Je krijgt de boei met S-O-S, en soms in de Haven.", punt: { x: 40, y: 838 } },
    { id: "springtij", icon: "kroon", naam: "Springtij", tekst: "Alle vier de opdrachten gelukt? Schiet in de Haven: 4 ballen en 75 seconden. Twintig treffers is 40 miljoen.", punt: { x: 334, y: 738 } },
  ],
  smederij: [
    { id: "afschieten", icon: "speel", naam: "Afschieten", tekst: "Bovenin knippert een van de drie banen. Laat de bal daar doorheen vallen voor 20.000 punten en een hogere bonus.", punt: { x: 566, y: 950, z: 10 } },
    { id: "ijzer", icon: "doel", naam: "I-J-Z-E-R", tekst: "Gooi de vijf letters om, het liefst de letter die knippert. Voor de tweede keer allemaal om? Dan brandt de extra bal.", punt: { x: 512, y: 371, z: 14 } },
    { id: "oven", icon: "vuur", naam: "De oven", tekst: "Gooi de drie blokken om en schiet de bal in de oven. Nu is het ijzer 20 seconden heet en telt I-J-Z-E-R driedubbel.", punt: { x: 105, y: 313, z: 6 } },
    { id: "aambeeld", icon: "bal", naam: "Het aambeeld", tekst: "Ligt er een bal in de oven? Schiet in het aambeeld en hij komt los. Met 2 ballen telt alles dubbel, met 3 driedubbel.", punt: { x: 295, y: 418, z: 4 } },
    { id: "bonus", icon: "plus", naam: "De ladder", tekst: "De cijfers in de cirkel zijn je bonus. Elk doel is een stap erbij. Bovenin maak je er 2x, 3x of 5x van. Je krijgt hem als je bal weg is.", punt: { x: 284, y: 610 } },
    { id: "draaiers", icon: "schud", naam: "Blaasbalg en schouw", tekst: "Twee lange banen met een draaier. Elke keer dat I-J-Z-E-R om is, leveren ze meer op.", punt: { x: 424, y: 352, z: 17 } },
    { id: "extra", icon: "kroon", naam: "Extra bal", tekst: "Brandt er een ster aan de zijkant en rolt je bal precies daar weg? Dan krijg je er een bal bij.", punt: { x: 40, y: 846 } },
  ],
  vuurvreter: [
    { id: "afschieten", icon: "speel", naam: "Afschieten", tekst: "Laat de bal bovenin door A, B of C vallen. Dan brandt je eerste fakkel al.", punt: { x: 566, y: 950, z: 10 } },
    { id: "fakkels", icon: "vuur", naam: "De fakkels", tekst: "Vijf fakkels rond zijn hoofd. A, B en C steek je aan in de baantjes bovenin, D en E met de doelen aan de zijkant.", punt: { x: 284, y: 410 } },
    { id: "muil", icon: "doel", naam: "De muil", tekst: "Schiet de bal in zijn mond. Hoe meer fakkels, hoe meer punten. Alle vijf aan is 1.000 punten en een vrije bal.", punt: { x: 284, y: 594 } },
    { id: "kuilen", icon: "slot", naam: "De kuilen", tekst: "Twee gaten, links en rechts. De kuil met licht steekt een fakkel aan. Allebei zetten ze de poort open.", punt: { x: 78, y: 300 } },
    { id: "poort", icon: "uit", naam: "De poort", tekst: "Rechtsonder. Staat hij open, dan rolt je bal terug naar het begin in plaats van weg.", punt: { x: 540, y: 826, z: 12 } },
    { id: "einde", icon: "plus", naam: "Einde van je bal", tekst: "Is je bal weg, dan krijg je 100 punten voor elke fakkel die brandt.", punt: { x: 284, y: 1000 } },
  ],
};
