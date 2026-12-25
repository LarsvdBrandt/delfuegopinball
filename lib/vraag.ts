// Begrijpt wat iemand in de zoekbalk typt, in het Nederlands en het Engels. Zonder database en zonder dienst van buiten.

/** Kleine letters, geen accenten en leestekens. */
export const plat = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’`´]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

const STOP = new Set(`de het een t n en of is zijn was waren ben bent wordt worden werd heb hebt heeft hebben had van voor op in aan bij met door over uit om te tot naar dan dat die dit deze er hier daar
ik je jij jullie jouw jullies mij mijn me we wij ons onze hij zij ze u uw wie wat waar wanneer welke welk hoe hoeveel waarom kan kun kunnen mag moet moeten doe doen doet ga gaat gaan ook nog nu al wel niet maar eens even graag aub
den der ten ter gemaakt gebouwd ontworpen uitgekomen kwam komt komen vertel vertellen alles iets weet zoek zoeken staat staan plek
the a an and or are be been being to of for on in at by with from as it its this that these those there here i you your yours my mine we our us they them he she who what where when which how much many why can could may must should do does did go goes
have has had not no yes please tell show find me about made built designed released came come some any all`.split(/\s+/));

/** De woorden waar het om draait. */
export const kern = (q: string) => plat(q).split(" ").filter((w) => w && !STOP.has(w));

/** Aantal tikfouten tussen twee woorden, gestopt boven max. Twee letters omgedraaid telt als een. */
export function fouten(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let two: number[] = [], one = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      row[j] = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + (same ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], two[j - 2] + 1);
    }
    if (Math.min(...row) > max) return max + 1;
    [two, one] = [one, row];
  }
  return one[b.length];
}
const speling = (n: number) => (n >= 9 ? 2 : n >= 5 ? 1 : 0);
/** Bedoelt iemand met `typed` het woord `word`? Een begin van drie letters of meer telt ook. */
export const lijkt = (typed: string, word: string) =>
  typed === word || (typed.length >= 3 && word.startsWith(typed)) || (typed[0] === word[0] && fouten(typed, word, speling(Math.min(typed.length, word.length))) <= speling(Math.min(typed.length, word.length)));

/** Hoe goed een naam past bij de getypte woorden, van 0 tot 1. Alle woorden van de naam erin is 1. */
export function past(words: string[], name: string): number {
  const parts = plat(name).split(" ").filter((w) => w && !STOP.has(w)), all = parts.length ? parts : plat(name).split(" ");
  const hit = all.filter((p) => words.some((w) => lijkt(w, p)));
  return hit.join("").length < 3 ? 0 : hit.join("").length / all.join("").length;
}
/** Voor het zoeken: elk getypt woord moet ergens in de naam zitten. */
export const zitIn = (words: string[], ...names: (string | null | undefined)[]) => {
  const parts = names.flatMap((n) => (n ? plat(n).split(" ") : []));
  return words.length > 0 && words.every((w) => parts.some((p) => lijkt(w, p)));
};

// Elke groep moet raak zijn. Een sterretje betekent: alles wat zo begint. Bij meer treffers wint de vraag met de meeste groepen, daarna de bovenste.
const WAAR = "waar where", TOERNOOI = "toernooi* tournament* wedstrijd* competitie* event* contest*", KAST = "kast* flipperkast* machine* flippers table* tafel*", WIE = "wie who whos", RECORD = "record* hoogste highscore* topscore* highest", BESTE = "beste best nummer number 1 een eerste first top bovenaan leider leading leads koploper kampioen champion";
const VRAGEN = {
  hoi: ["hoi hallo hey hee hi hello yo goedemorgen goedemiddag goedenavond dag"],
  dank: ["dank* bedankt thanks thank thx top! super"],
  live: ["bezig live", `${TOERNOOI} stand standings score* tussenstand`],
  winnaar: [`${WIE}`, "won gewonnen winnaar* winner* wint wins", `${TOERNOOI} laatste last vorige previous`],
  volgende: ["wanneer when volgende eerstvolgende next komend* upcoming agenda kalender calendar datum date laat time begint start starts vandaag today morgen tomorrow vanavond tonight weekend", TOERNOOI],
  vandaag: ["vandaag today morgen tomorrow vanavond tonight weekend"],
  afmelden: ["afmeld* uitschrijv* withdraw* cancel* annuleer* opzegg*"],
  wachtlijst: ["wachtlijst waitlist waiting vol full"],
  clubErbij: ["club clubs vereniging", "erbij toevoegen aanmelden meedoen add join register eigen own nieuwe start beginnen"],
  aanmelden: ["aanmeld* inschrijv* meedoen meespelen signup sign join register enter registreren opgeven"],
  kosten: ["kost kosten prijs price cost costs fee inschrijfgeld gratis free betalen pay duur"],
  open: ["open openingstijd* geopend dicht hours opening tijden closed"],
  wereldtop: ["wereld* world*", `${BESTE} ranglijst ranking* rankings`],
  punten: ["punt punten points", `ranglijst ranking* rankings club toernooi* tournament* telt tellen krijg get work werk* hoe how`],
  clubtop: [`${WIE} ranglijst ranking* rankings stand standings`, `${BESTE} club ranglijst ranking* rankings staat`],
  inzenden: ["score* record*", "insturen inzenden doorgeven sturen invullen submit send enter opgeven opslaan"],
  record: [RECORD],
  stuk: ["stuk kapot storing* broken broke fault* defect* defekt vast stuck"],
  hoeveelKasten: ["hoeveel many aantal", KAST],
  oudste: ["oudste oldest", ""], nieuwste: ["nieuwste newest", ""],
  welkeKasten: ["welke welk which wat what lijst list", KAST],
  download: ["download* vpx visual virtuele virtueel virtual"],
  online: ["online browser telefoon phone", "spelen speel spel* play game* games"],
  begin: ["hoe how leer* learn uitleg tips beginner* beginnen", "flipper* flipperen pinball* pinballen spelen speel play spel"],
  seintje: ["seintje* melding* notificatie* notification* bericht* alert*"],
  taal: ["engels english nederlands dutch taal language* talen"],
  ifpa: ["ifpa wppr"], matchplaySite: ["matchplay match", "events site app account koppel* link* rating*"],
  contact: ["contact mail* email telefoon* bel bellen call phone instagram facebook organisatie bereik* reach"],
  weg: ["privacy cookies gegevens data verwijder* delete remove"],
  vormen: ["spelvorm* spelvormen formats format vormen soorten"],
  adres: [`${WAAR} adres address route parkeren parking locatie location directions langs langskomen visit bezoek* weert`],
  wieZijn: ["del fuego", "wie who wat what about over club"],
} satisfies Record<string, string[]>;
export type Vraag = keyof typeof VRAGEN;

const raak = (words: string[], term: string) => {
  if (term.endsWith("*")) { const stem = term.slice(0, -1); return words.some((w) => w.startsWith(stem) || (stem.length > 5 && [0, 1].some((n) => fouten(w.slice(0, stem.length + n), stem, 1) <= 1))); }
  return words.some((w) => w === term || (term.length > 4 && w.length > 4 && w[0] === term[0] && fouten(w, term, 1) <= 1));
};

/** Welke vraag is dit? Leeg als we hem niet herkennen. */
export function herken(q: string): Vraag | null {
  const words = plat(q).split(" ");
  let best: Vraag | null = null, score = 0;
  for (const [id, groups] of Object.entries(VRAGEN) as [Vraag, string[]][]) {
    const need = groups.filter(Boolean);
    if (!need.every((g) => g.split(" ").some((term) => raak(words, term)))) continue;
    // Een groet telt alleen als er verder niets staat.
    if ((id === "hoi" || id === "dank") && words.length > 3) continue;
    if (need.length > score) { best = id; score = need.length; }
  }
  return best;
}

/** Vraagt iemand iets, of zoekt hij een naam? */
export const isVraag = (q: string) => /\?\s*$/.test(q) || /^[a-z]+ (wie|wat|welke?|wanneer|waar|who|what|which|when|where)\b/.test(plat(q)) || /^(wie|wat|waar|wanneer|welke?|hoe\w*|waarom|kan|kun|mag|moet|is|zijn|heeft|hebben|doe|who|whos|whats|what|where|when|which|how|why|can|could|may|do|does|did|is|are|has|have)\b/.test(plat(q));

// Woorden uit het flipperen. Zoek je er een op, dan krijg je een korte uitleg.
export const WOORDEN: [names: string[], uitleg: string][] = [
  [["multiball", "multi ball"], "Meer ballen tegelijk op tafel. Paniek, en heel veel punten."],
  [["tilt"], "Duw je te hard tegen de kast, dan gaat hij op slot en ben je je bal kwijt. Een klein duwtje mag."],
  [["nudge", "nudging", "duwen"], "Een klein duwtje tegen de kast om de bal te redden. Te hard is tilt."],
  [["skill shot", "skillshot"], "Het eerste schot, meteen na het afschieten. Mik goed en je hebt gelijk punten."],
  [["plunger", "plunjer"], "De stang waarmee je de bal afschiet. Hoe verder je trekt, hoe harder hij gaat."],
  [["drain"], "Je bal rolt tussen de flippers door weg. Gebeurt iedereen."],
  [["outlane", "buitenbaan"], "De baan helemaal aan de buitenkant. Rolt je bal daarin, dan ben je hem meestal kwijt."],
  [["inlane"], "De baan die je bal netjes naar je flipper brengt."],
  [["ball save", "ball saver", "ballsaver"], "Ben je de bal snel kwijt, dan krijg je hem de eerste seconden gratis terug."],
  [["kickback", "nooduitgang"], "Schiet je bal terug het spel in als hij in de buitenbaan rolt. Meestal een keer, daarna moet je hem weer verdienen."],
  [["jackpot"], "De grote prijs, meestal tijdens een multiball. Kijk welk schot er knippert."],
  [["ramp", "ramps"], "Een helling die je bal omhoog en weer terug naar je flipper brengt. Goed voor punten en rust."],
  [["orbit"], "De baan die helemaal om het speelveld heen loopt."],
  [["bumper", "bumpers"], "De ronde paddenstoelen die de bal alle kanten op slaan."],
  [["slingshot", "slingshots"], "De driehoeken boven je flippers. Ze slaan de bal heen en weer, vaak de verkeerde kant op."],
  [["spinner"], "Een plaatje dat ronddraait als de bal eronderdoor gaat. Elke draai is punten."],
  [["wizard mode", "wizard"], "Het slotstuk van een kast. Je komt er pas als je alles gedaan hebt."],
  [["backglass", "achterglas"], "De verlichte plaat achterop de kast, met de tekening en de score."],
  [["dmd", "dotmatrix", "dot matrix"], "Het schermpje met oranje puntjes op kasten uit de jaren 90."],
  [["extra ball", "extra bal"], "Een bal cadeau. Die speel je na je huidige bal."],
  [["strike", "strikes"], "Een strafpunt voor een verloren potje bij knock-out. Te veel strikes en je ligt eruit."],
  [["bye", "vrije ronde"], "Er is een speler te veel, dus jij slaat een ronde over. Je bent wel gewoon door."],
  [["cradle", "trap", "stilleggen"], "Hou je flipper omhoog en laat de bal erin rollen. Ligt hij stil, dan kun je rustig mikken."],
];
/** Zoekt een flipperwoord op. Alleen als het verder nergens over gaat. */
export function woord(q: string) {
  const text = kern(q).filter((w) => !/^(betekent|betekenis|mean|means|meaning|uitleg|explain|flipper\w*|pinball)$/.test(w)).join(" ");
  if (!text) return null;
  return WOORDEN.find(([names]) => names.some((n) => { const p = plat(n), max = p.length > 4 ? 1 : 0; return text === p || fouten(text, p, max) <= max; })) ?? null;
}
