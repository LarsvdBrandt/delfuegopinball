// De kasten uit onze zaal, elk met een eigen uitleg en online te proberen. Licht: ook de server en elke pagina mag dit laden.
import { VERSIE } from "./versie";

type Bak = { slug: string; name: string; id: string; year: number; display: "dots" | "segmenten"; max: number; /** Waar de regels vandaan komen, als dat niet in de links van het register staat. */ bron?: readonly [naam: string, adres: string] };
/** `id` is de kast in het register: van de maker en uit het jaar die wij hebben. `max` is hoeveel punten per seconde de ranglijst gelooft. */
const KASTEN = [
  { slug: "mousin", name: "Mousin' Around!", id: "G43oq-MJp02", year: 1989, display: "segmenten", max: 1_000_000 },
  { slug: "theatre", name: "Theatre of Magic", id: "G5BLE-MQ75Y", year: 1995, display: "dots", max: 50_000_000 },
  { slug: "twilight", name: "Twilight Zone", id: "GrXzD-MjBPX", year: 1993, display: "dots", max: 50_000_000 },
  { slug: "cactus", name: "Cactus Canyon", id: "G4835-Mb5eO", year: 1998, display: "dots", max: 20_000_000 },
  { slug: "funhouse", name: "FunHouse", id: "G5Dz7-Mq139", year: 1990, display: "segmenten", max: 5_000_000 },
  { slug: "hook", name: "Hook", id: "G42EQ-MJYpj", year: 1992, display: "dots", max: 20_000_000 },
  { slug: "startrek", name: "Star Trek", id: "G42qQ-MLn3y", year: 1991, display: "dots", max: 20_000_000 },
  { slug: "continued", name: "Cactus Canyon Continued", id: "G4835-M2YEn", year: 2012, display: "dots", max: 20_000_000, bron: ["epthegeek/cactuscanyon", "https://github.com/epthegeek/cactuscanyon"] },
  { slug: "junkyard", name: "Junk Yard", id: "GRLlj-MQZN8", year: 1996, display: "dots", max: 20_000_000 },
  { slug: "bigbuck", name: "Big Buck Hunter Pro", id: "G4N6n-MLxER", year: 2010, display: "dots", max: 20_000_000 },
  { slug: "nba", name: "NBA", id: "G5K19-MBRlz", year: 2009, display: "dots", max: 20_000_000 },
  { slug: "gilligan", name: "Gilligan's Island", id: "GRBxQ-MnKX7", year: 1991, display: "dots", max: 20_000_000 },
  { slug: "mnemonic", name: "Johnny Mnemonic", id: "GR6W8-Mb55B", year: 1995, display: "dots", max: 100_000_000 },
  { slug: "pinbot", name: "The Machine: Bride of Pin-Bot", id: "GRpee-MePdR", year: 1991, display: "segmenten", max: 50_000_000 },
  { slug: "whodunnit", name: "WHO dunnit", id: "G50kj-MDqpv", year: 1995, display: "dots", max: 50_000_000 },
  { slug: "partyzone", name: "The Party Zone", id: "G5oBw-ML3Kw", year: 1991, display: "dots", max: 20_000_000 },
  { slug: "worldcup", name: "World Cup Soccer", id: "G42E2-MQP9e", year: 1994, display: "dots", max: 50_000_000 },
  { slug: "whitewater", name: "White Water", id: "GRQKz-MyNXz", year: 1993, display: "dots", max: 50_000_000 },
  { slug: "jurassic", name: "Jurassic Park", id: "G4ZVB-MJ5lE", year: 1993, display: "dots", max: 50_000_000 },
  { slug: "fastbreak", name: "NBA Fastbreak", id: "GrO0D-MQolo", year: 1997, display: "dots", max: 1_000 },
  { slug: "tomcat", name: "F-14 Tomcat", id: "GRY2O-MLWdy", year: 1987, display: "segmenten", max: 1_000_000 },
  { slug: "mars", name: "Revenge From Mars", id: "G50Wr-MLeZP", year: 1999, display: "dots", max: 20_000_000, bron: ["Pinball Genie", "https://pinball-genie.com/machines/revenge-from-mars"] },
  { slug: "tommy", name: "The Who's Tommy Pinball Wizard", id: "GR6do-MLBq4", year: 1994, display: "dots", max: 100_000_000 },
  { slug: "diner", name: "Diner", id: "GRWBd-MLy5p", year: 1990, display: "segmenten", max: 5_000_000 },
  { slug: "ripleys", name: "Ripley's Believe It or Not!", id: "GRWyB-MLz6Z", year: 2004, display: "dots", max: 20_000_000 },
  { slug: "ghostbusters", name: "Ghostbusters", id: "GR9Nr-Mz2dY", year: 2016, display: "dots", max: 50_000_000, bron: ["Stern Pinball", "https://sternpinball.com/wp-content/uploads/2018/10/GB-Basic-guide.pdf"] },
  { slug: "pirates", name: "Pirates of the Caribbean", id: "GR7ZX-MQ23b", year: 2006, display: "dots", max: 20_000_000 },
  { slug: "addams", name: "The Addams Family", id: "G4ODR-MDXEy", year: 1992, display: "dots", max: 50_000_000 },
  { slug: "godzilla", name: "Godzilla", id: "GweeP-MW95j", year: 2021, display: "dots", max: 50_000_000, bron: ["Stern Pinball", "https://sternpinball.com/wp-content/uploads/2022/06/Godzilla-Rulesheet.pdf"] },
  { slug: "maverick", name: "Maverick", id: "GrN9V-ML8nw", year: 1994, display: "dots", max: 50_000_000 },
  { slug: "actionhero", name: "Last Action Hero", id: "GRwyq-MW9lN", year: 1993, display: "dots", max: 50_000_000 },
  { slug: "indiana", name: "Indiana Jones", id: "G4xZy-MLno6", year: 1993, display: "dots", max: 50_000_000 },
] as const satisfies readonly Bak[];
/** Deze zijn af. Staat een kast hier, dan moet hij ook in laad.ts staan. */
const AF = ["mousin", "cactus", "continued", "godzilla", "ghostbusters", "tomcat", "diner", "pinbot", "partyzone", "mnemonic", "maverick", "tommy", "mars", "jurassic", "startrek", "hook", "actionhero", "bigbuck", "pirates", "ripleys"] as const satisfies readonly (typeof KASTEN)[number]["slug"][];

export type EchtSlug = (typeof AF)[number];
export type EchtInfo<S extends string = EchtSlug> = Bak & { slug: S; w: number; h: number };
const alle: readonly EchtInfo<string>[] = KASTEN.map((k) => ({ ...k, w: 600, h: 1100 }));
/** Ook wat nog niet af is, voor het bouwen. */
export const bakVan = (slug: string) => alle.find((k) => k.slug === slug);
export const ECHT = alle.filter((k): k is EchtInfo => (AF as readonly string[]).includes(k.slug));
/** Het stilstaande plaatje. Het nummer hoort bij de afspraak in next.config.ts. */
export const stilVan = (slug: string) => `/spel/${slug}/stil.webp?v=${VERSIE}`;
export const vindEcht = (slug: unknown) => ECHT.find((k) => k.slug === slug);
/** De kast bij een nummer uit het register, zoals G43oq-MJp02. Een andere uitvoering van dezelfde kast krijgt dezelfde uitleg. */
export const echtVan = (opdbId: string | null | undefined) => (opdbId ? ECHT.find((k) => k.id === opdbId) ?? ECHT.find((k) => k.id.split("-")[0] === opdbId.split("-")[0]) : undefined);
