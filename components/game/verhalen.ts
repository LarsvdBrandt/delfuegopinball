// Een verzonnen verhaaltje bij elke kast: waarom doe je wat je doet? Geen echte jaartallen of makers.
import type { Eigen } from "./tables/catalog";

export const VERHAAL: Record<Eigen, { titel: string; tekst: string }> = {
  blus: {
    titel: "Het clubhuis dat zijn naam te letterlijk nam",
    tekst: "Een pinballclub die Del Fuego heet, vraagt erom. Op een clubavond vloog de keuken in brand door één vergeten tosti, en daarna de zolder, de werkplaats, de kelder en de speelhal. De brandweer stond vast achter een kapotte flipperkast, dus pakten de leden zelf de slang. Daarom vul je eerst de tank en blus je dan kamer voor kamer. En de ballen in de kelder? Die moesten natuurlijk als eerste gered worden.",
  },
  vuurtoren: {
    titel: "De wachter die niet kon slapen",
    tekst: "De vuurtorenwachter had één grote lamp en zes vaargeulen. Hij kon er maar op eentje tegelijk schijnen, dus tekende hij op een plank waar de lamp heen draaide en rolde er een knikker overheen. Lag de knikker in het licht, dan kwam er een schip veilig binnen. De draaikolk was eerst een gat in de plank, maar een goede wachter maakt van een gat gewoon een regel. Bij storm speelt hij met drie knikkers.",
  },
  smederij: {
    titel: "Smeden als het heet is",
    tekst: "De smid had een leerling die altijd te laat sloeg. Elke keer was het ijzer alweer koud. Dus bouwde hij van oud staal een kast die het hem leerde: gooi de blokken in de oven, en je hebt twintig tellen dat elke klap driedubbel telt. De leerling is nooit een goede smid geworden. Wel de beste flipperaar van het dorp.",
  },
  vuurvreter: {
    titel: "De artiest met de lege maag",
    tekst: "Op de kermis stond een vuurvreter die pas optrad als al zijn vijf fakkels brandden. Dat duurde lang, en het publiek verveelde zich. Toen bouwde hij een kast waarop je de fakkels zelf mocht aansteken. Alle vijf aan? Dan mag de bal in zijn muil, en krijg je er een gratis bij. Hij zei dat het naar appeltaart smaakte.",
  },
};
