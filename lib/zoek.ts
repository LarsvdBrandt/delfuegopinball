import "server-only";
import type { IconName } from "@/components/Icon";
import { FORMAT_ICON } from "./formaticon";
import { TABLES } from "@/components/game/tables/catalog";
import { type Best, bestScores, type Catalog, clubRanking, type ClubRow, homeClub, listClubs, listMachines, listTournaments, type MachineView, searchCatalog, searchWorld, topScores, type TournamentCard, worldPage, type WorldRow } from "./data";
import { EN } from "./en";
import type { Format } from "./engine";
import { FORMATS, notatie } from "./format";
import { type T, type Taal, vertaler } from "./taal";
import { verhaalVan } from "./verhalen";
import { herken, isVraag, kern, past, plat, woord, zitIn } from "./vraag";

export type Hit = { icon: IconName; title: string; sub?: string; href: string; image?: string | null; ext?: boolean };
export type Antwoord = { icon: IconName; title: string; text?: string; facts?: [IconName, string][]; links?: [icon: IconName, label: string, href: string][] };
export type Gevonden = { antwoord: Antwoord | null; groepen: { titel: string; hits: Hit[] }[] };

type Bron = { tournaments: TournamentCard[]; machines: MachineView[]; clubs: Awaited<ReturnType<typeof listClubs>>; ranking: ClubRow[]; home: Awaited<ReturnType<typeof homeClub>>; best: Best[] };
let memo: { at: number; bron: Promise<Bron> } | undefined;
/** Wat er van onszelf is, hooguit een halve minuut oud. Zo kost een letter typen geen zes zoekopdrachten. */
function bron(): Promise<Bron> {
  if (memo && Date.now() - memo.at < 30_000) return memo.bron;
  const load = (async () => {
    const home = await homeClub();
    const [tournaments, machines, clubs, ranking] = await Promise.all([listTournaments(), listMachines(home.id), listClubs(), clubRanking(new Date().getFullYear(), home.id)]);
    const active = machines.filter((m) => m.active);
    return { home, tournaments, machines: active, clubs, ranking, best: await bestScores({ machines: active.map((m) => m.id) }) };
  })();
  memo = { at: Date.now(), bron: load };
  load.catch(() => { memo = undefined; });
  return load;
}

const PAGES: [icon: IconName, title: string, href: string, words: string][] = [
  ["kalender", "Toernooien", "/toernooien", "toernooi agenda uitslagen spelvormen tournaments calendar results formats"],
  ["kast", "Kasten", "/kasten", "kast flipperkasten machines records tips register"],
  ["beker", "Ranglijst", "/ranglijst", "ranglijst punten stand rankings standings points leaderboard"],
  ["wereld", "Wereldranglijst", "/ranglijst?lijst=wereld", "wereld world ranking ratings"],
  ["speel", "Speel online", "/spelen", "spelen spel online game play visual pinball download"],
  ["pin", "Kom langs", "/#locatie", "adres route contact weert openingstijden address hours directions visit"],
  ["huis", "Clubs", "/clubs", "clubs vereniging club aanmelden"],
  ["oog", "Privacy", "/privacy", "privacy gegevens cookies data"],
];
const best = <X>(list: X[], score: (x: X) => number, min = 0.45): { item: X; score: number; alone: boolean } | null => {
  const ranked = list.map((item) => ({ item, score: score(item) })).filter((x) => x.score >= min).sort((a, b) => b.score - a.score);
  return ranked[0] ? { ...ranked[0], alone: !ranked[1] || ranked[1].score < ranked[0].score } : null;
};

export async function zoek(q: string, taal: Taal): Promise<Gevonden> {
  const t = vertaler(taal === "en" ? EN : null), n = notatie(taal);
  const words = kern(q), all = plat(q).split(" ").filter(Boolean);
  if (!all.length) return { antwoord: null, groepen: [] };
  const b = await bron();
  const name = words.join(" ") || all.join(" ");
  const [register, world] = await Promise.all([name.length > 1 ? searchCatalog(name, 6) : [], name.length > 2 ? searchWorld(name, 5) : []]);
  const antwoord = await beantwoord(q, b, register, world, t, n, taal);

  const look = words.length ? words : all;
  const kort = (name: string) => plat(name).split(" ").map((w) => w[0]).join(""); // TAF voor The Addams Family
  const near = register.filter((c) => zitIn(look, c.name, c.maker, c.year ? String(c.year) : null) || (look.length === 1 && kort(c.name).startsWith(look[0])));
  const own = b.machines.filter((m) => zitIn(look, m.name, m.manufacturer, m.year ? String(m.year) : null));
  const ownIds = new Set(b.machines.map((m) => m.opdb_id));
  const known = new Set(b.ranking.map((r) => plat(r.name)));
  const groepen = [
    { titel: t("Toernooien"), hits: b.tournaments.filter((x) => zitIn(look, x.name, t(FORMATS[x.format].name), x.club.city)).slice(0, 5).map((x): Hit => ({ icon: x.status === "bezig" ? "vuur" : "kalender", title: x.name, sub: x.status === "bezig" ? "Live" : n.shortDate(x.starts_at), href: `/toernooien/${x.slug}` })) },
    { titel: t("Onze kasten"), hits: own.slice(0, 6).map((m): Hit => ({ icon: "kast", title: m.name, sub: [m.manufacturer, m.year].filter(Boolean).join(" "), href: `/kasten/${m.slug}`, image: m.info?.image })) },
    { titel: t("Spelers"), hits: b.ranking.filter((r) => r.slug && zitIn(look, r.name)).slice(0, 5).map((r): Hit => ({ icon: "speler", title: r.name, sub: t("{n} punten", { n: n.number(r.points) }), href: `/spelers/${r.slug}` })) },
    { titel: t("Online spelen"), hits: TABLES.filter((x) => zitIn(look, x.name)).map((x): Hit => ({ icon: "speel", title: x.name, sub: t("Zelfgemaakte kast"), href: `/spelen#${x.slug}` })) },
    { titel: t("Pagina's"), hits: PAGES.filter(([, title, , more]) => zitIn(look, t(title), more)).slice(0, 4).map(([icon, title, href]): Hit => ({ icon, title: t(title), href })) },
    { titel: t("Clubs"), hits: b.clubs.filter((c) => zitIn(look, c.name, c.city)).slice(0, 4).map((c): Hit => ({ icon: "huis", title: c.name, sub: c.city, href: `/clubs/${c.slug}` })) },
    { titel: t("Alle kasten ooit gemaakt"), hits: near.filter((c) => !ownIds.has(c.opdb_id)).slice(0, 5).map((c): Hit => ({ icon: "kast", title: c.name, sub: [c.maker, c.year].filter(Boolean).join(" "), href: `/register/${c.opdb_id}`, image: c.image })) },
    { titel: t("Wereldranglijst"), hits: world.filter((w) => !known.has(plat(w.name))).slice(0, 4).map((w): Hit => ({ icon: "wereld", title: w.name, sub: `#${n.number(w.rank)}`, ext: Boolean(w.mp_id || w.ifpa_id), href: w.mp_id ? `https://app.matchplay.events/users/${w.mp_id}` : w.ifpa_id ? `https://www.ifpapinball.com/player.php?p=${w.ifpa_id}` : `/ranglijst?lijst=wereld&q=${encodeURIComponent(w.name)}` })) },
  ].filter((g) => g.hits.length);
  if (antwoord || !isVraag(q)) return { antwoord, groepen };
  return { antwoord: groepen.length
    ? { icon: "zoek", title: t("Dat weet ik niet zeker"), text: t("Misschien zit het hierbij?") }
    : { icon: "bal", title: t("Die rolt langs mijn flippers"), text: t("Daar heb ik geen antwoord op. Vraag iets over toernooien, kasten, spelers of de club."), links: b.home.email ? [["mail", t("Vraag het de club"), `mailto:${b.home.email}`]] : [["pin", t("Kom langs"), "/#locatie"]] }, groepen };
}

async function beantwoord(q: string, b: Bron, register: Catalog[], world: WorldRow[], t: T, n: ReturnType<typeof notatie>, taal: Taal): Promise<Antwoord | null> {
  const vraag = herken(q), words = kern(q), asks = isVraag(q);
  const next = b.tournaments.filter((x) => x.status === "gepland" && new Date(x.starts_at).getTime() > Date.now() - 6 * 36e5).at(-1);
  const live = b.tournaments.find((x) => x.status === "bezig");
  const machine = best(b.machines, (m) => past(words, m.name)), table = best([...TABLES], (x) => past(words, x.name));
  const player = best(b.ranking, (r) => past(words, r.name), 0.25); // alleen een voornaam mag ook
  const allText = plat(q), format = (Object.keys(FORMATS) as Format[]).find((f) => [plat(FORMATS[f].name), plat(t(FORMATS[f].name)), ...({ strikes: ["knock out", "knockout", "three strikes"], frenzy: ["frenzy"], highscore: ["highscore toernooi", "highscore tournament"], afval: ["bracket", "afvalrace", "afvalschema"], matchplay: ["matchplay"], pingolf: ["pin golf"] } as Record<Format, string[]>)[f]].some((w) => allText.includes(w)));
  const over = (x: TournamentCard): Antwoord => ({
    icon: x.status === "bezig" ? "vuur" : "kalender", title: x.status === "bezig" ? t("{toernooi} is nu bezig", { toernooi: x.name }) : x.name,
    text: x.status === "bezig" ? t("Volg de stand live.") : `${n.longDate(x.starts_at)}, ${n.clock(x.starts_at)}`,
    facts: [[FORMAT_ICON[x.format], t(FORMATS[x.format].name)], ["spelers", `${x.players}${x.max_players ? ` / ${x.max_players}` : ""}`], ...(x.fee ? [["munt", x.fee] as [IconName, string]] : [])],
    links: [[x.status === "bezig" ? "beker" : "vuur", t(x.status === "bezig" ? "Live stand" : "Doe mee"), `/toernooien/${x.slug}`]],
  });
  const planning = (): Antwoord => live ? over(live) : next ? over(next) : { icon: "kalender", title: t("Er staat nog geen datum"), text: t("Hou de site in de gaten, hier staat hij als eerste."), links: [["kalender", t("Toernooien"), "/toernooien"]] };
  const recordVan = async (m: MachineView): Promise<Antwoord> => {
    const top = b.best.find((x) => x.machineId === m.id);
    return { icon: "kroon", title: top ? t("{naam} heeft het record op {kast}", { naam: top.name, kast: m.name }) : t("Op {kast} staat nog geen record", { kast: m.name }), text: top ? t("{score} punten, op {dag}.", { score: n.number(top.score), dag: n.shortDate(top.at) }) : t("Dat kan dus jij worden."), links: [["kast", m.name, `/kasten/${m.slug}`]] };
  };

  // Eerst vragen waar ook een naam in zit
  if ((vraag === "record" || vraag === "inzenden") && machine && machine.score >= 0.6) return recordVan(machine.item);
  if (vraag === "record" && table && table.score >= 0.6) {
    const [top] = await topScores(1, table.item.slug);
    return { icon: "kroon", title: top ? t("{naam} heeft het record op {kast}", { naam: top.name, kast: table.item.name }) : t("Op {kast} staat nog geen record", { kast: table.item.name }), text: top ? t("{score} punten.", { score: n.number(top.score) }) : t("Dat kan dus jij worden."), links: [["speel", t("Speel"), `/spelen#${table.item.slug}`]] };
  }
  const named = player && player.alone && (!machine || player.score >= machine.score) ? player.item : null;
  if (named && (asks || vraag === "clubtop" || vraag === "punten")) {
    const place = 1 + b.ranking.filter((r) => r.points > named.points).length;
    return { icon: place === 1 ? "kroon" : "speler", title: t("{naam} staat op plek {n}", { naam: named.name, n: place }), text: t("In de clubranglijst van dit jaar."), facts: [["vuur", t("{n} punten", { n: n.number(named.points) })], ["beker", t("{n} gewonnen", { n: named.wins })]], ...(named.slug ? { links: [["speler", t("Bekijk speler"), `/spelers/${named.slug}`]] } : {}) };
  }

  switch (vraag) {
    case "hoi": return { icon: "vuur", title: t("Hoi! Klaar om te flipperen?"), text: t("Vraag me iets over toernooien, kasten of spelers."), links: [["kalender", t("Volgend toernooi"), "/toernooien"], ["speel", t("Speel online"), "/spelen"]] };
    case "dank": return { icon: "vuur", title: t("Graag gedaan!"), text: t("Succes met je volgende bal.") };
    case "live": case "volgende": case "vandaag": if (!format) return planning(); break;
    case "winnaar": {
      const last = b.tournaments.find((x) => x.status === "afgelopen");
      if (!last) return { icon: "beker", title: t("Er is nog niets gewonnen"), text: t("De eerste winnaar moet nog komen."), links: [["kalender", t("Toernooien"), "/toernooien"]] };
      const { db } = await import("./db");
      const { data } = await db().from("entries").select("name").eq("tournament_id", last.id).eq("final_position", 1).limit(3);
      return { icon: "kroon", title: data?.length ? t("{naam} won {toernooi}", { naam: data.map((e) => e.name).join(" & "), toernooi: last.name }) : last.name, text: t("{dag}, {n} spelers.", { dag: n.longDate(last.starts_at), n: last.players }), links: [["beker", t("Uitslag"), `/toernooien/${last.slug}`]] };
    }
    case "wereldtop": {
      const { rows } = await worldPage(1, 3);
      if (rows[0]) return { icon: "wereld", title: t("{naam} is de nummer 1 van de wereld", { naam: rows[0].name }), text: rows[2] ? t("Daarna komen {a} en {b}.", { a: rows[1].name, b: rows[2].name }) : undefined, links: [["wereld", t("Hele wereldranglijst"), "/ranglijst?lijst=wereld"]] };
      break;
    }
    case "clubtop": {
      const top = b.ranking[0];
      return top ? { icon: "kroon", title: t("{naam} staat bovenaan", { naam: top.name }), text: t("{n} punten in de clubranglijst van dit jaar.", { n: n.number(top.points) }), links: [["beker", t("Hele ranglijst"), "/ranglijst?lijst=club"]] }
        : { icon: "beker", title: t("De clubranglijst is nog leeg"), text: t("Win het eerste toernooi en je staat bovenaan."), links: [["kalender", t("Toernooien"), "/toernooien"], ["wereld", t("Wereldranglijst"), "/ranglijst?lijst=wereld"]] };
    }
    case "punten": return { icon: "vuur", title: t("Meedoen is 1 punt"), text: t("Voor elke speler die onder je eindigt krijg je er 1 bij. Alle toernooien van het jaar tellen op."), links: [["beker", t("Ranglijst"), "/ranglijst?lijst=club"]] };
    case "record": {
      const top = [...b.best].sort((x, y) => y.at.localeCompare(x.at))[0], m = top && b.machines.find((x) => x.id === top.machineId);
      if (words.some((w) => w.length > 3 && !/^(record|records|hoogste|score|scores|highscores?|topscores?|highest|heeft)$/.test(w))) break; // op een kast die we niet hebben
      return m ? { icon: "kroon", title: t("Elke kast heeft zijn eigen record"), text: t("Het nieuwste staat op {kast}: {naam} met {score}.", { kast: m.name, naam: top.name, score: n.number(top.score) }), links: [["kast", t("Alle kasten"), "/kasten"]] } : { icon: "kroon", title: t("Er staan nog geen records"), text: t("Speel op een kast bij ons en stuur je score in."), links: [["kast", t("Alle kasten"), "/kasten"]] };
    }
    case "inzenden": return { icon: "camera", title: t("Stuur je score in bij de kast"), text: t("Open de pagina van de kast, vul je score in en maak een foto van het scherm. We kijken hem even na."), links: [["kast", t("Kies de kast"), "/kasten"]] };
    case "aanmelden": return next ? { icon: "vuur", title: t("Aanmelden kan met alleen je naam"), text: t("Open het toernooi en vul je naam in. Geen account nodig."), facts: [["kalender", `${next.name}, ${n.longDate(next.starts_at)}`]], links: [["vuur", t("Doe mee"), `/toernooien/${next.slug}`]] } : { ...planning(), text: t("Aanmelden kan zodra er een datum is. Je hebt alleen je naam nodig.") };
    case "afmelden": return { icon: "uit", title: t("Afmelden doe je bij het toernooi zelf"), text: t("Open het toernooi op de telefoon waarmee je je hebt aangemeld en tik op Afmelden. Je plek gaat naar de eerste op de wachtlijst."), links: [["kalender", t("Toernooien"), "/toernooien"]] };
    case "wachtlijst": return { icon: "klok", title: t("Vol? Dan kom je op de wachtlijst"), text: t("Meldt iemand zich af, dan schuif je vanzelf door. Zet het seintje aan en je hoort het meteen."), links: [["kalender", t("Toernooien"), "/toernooien"]] };
    case "kosten": return next?.fee ? { icon: "munt", title: next.fee, text: t("Dat is het inschrijfgeld voor {toernooi}.", { toernooi: next.name }), links: [["kalender", next.name, `/toernooien/${next.slug}`]] } : { icon: "munt", title: t("Inschrijfgeld staat bij het toernooi"), text: t("Online spelen op deze site is gratis."), links: [["kalender", t("Toernooien"), "/toernooien"], ["speel", t("Speel online"), "/spelen"]] };
    case "open": return { icon: "klok", title: b.home.hours ? t("Onze openingstijden") : t("Openingstijden staan er nog niet op"), text: b.home.hours || t("Bij een toernooi zijn we er in elk geval."), links: [["kalender", t("Toernooien"), "/toernooien"], ["pin", t("Kom langs"), "/#locatie"]] };
    case "hoeveelKasten": return { icon: "kast", title: t(b.machines.length === 1 ? "We hebben {n} kast" : "We hebben {n} kasten", { n: b.machines.length }), text: b.machines.length ? b.machines.slice(0, 6).map((m) => m.name).join(", ") : undefined, links: [["kast", t("Alle kasten"), "/kasten"]] };
    case "welkeKasten": if (!machine && !table) return { icon: "kast", title: t("Onze kasten"), text: b.machines.slice(0, 12).map((m) => m.name).join(", ") || t("De lijst volgt nog."), links: [["kast", t("Alle kasten"), "/kasten"]] }; break;
    case "oudste": case "nieuwste": {
      const m = b.machines.filter((x) => x.year).sort((x, y) => (vraag === "oudste" ? x.year! - y.year! : y.year! - x.year!))[0];
      if (m) return { icon: "kast", title: m.name, text: t(vraag === "oudste" ? "Onze oudste kast, uit {jaar}." : "Onze nieuwste kast, uit {jaar}.", { jaar: m.year! }), links: [["kast", t("Bekijk de kast"), `/kasten/${m.slug}`]] };
      break;
    }
    case "stuk": return { icon: "steek", title: t("Meld het op de pagina van de kast"), text: t("Kies de kast en tik op Kast stuk. Een host kijkt ernaar."), links: [["kast", t("Kies de kast"), "/kasten"]] };
    case "download": return { icon: "download", title: t("Blus het vuur voor je eigen virtuele kast"), text: t("Gratis te downloaden voor Visual Pinball X op Windows, met achterglas erbij."), links: [["download", t("Naar de download"), "/spelen"]] };
    case "online": return { icon: "speel", title: t("Speel gratis in je browser"), text: t("Vier zelfgemaakte kasten, ook op je telefoon. Zet je naam op de ranglijst."), links: [["speel", t("Speel"), "/spelen"]] };
    case "begin": if (format) break; return { icon: "flipper", title: t("Rustig flipperen wint"), text: t("Gebruik een flipper tegelijk. Hou hem omhoog om de bal stil te leggen, en mik dan pas. Kijk welk schot er knippert, daar zitten de punten."), links: [["speel", t("Oefen online"), "/spelen"], ["boek", t("Spelvormen"), "/toernooien"]] };
    case "seintje": return { icon: "bericht", title: t("Een seintje als je moet spelen"), text: t("Meld je aan voor een toernooi en tik op het belletje. Op een iPhone zet je de site eerst op je beginscherm.") };
    case "taal": return { icon: "wereld", title: t("De site is er in het Nederlands en Engels"), text: t("Wissel rechtsboven met NL en EN.") };
    case "ifpa": return { icon: "kroon", title: t("De IFPA houdt de wereldranglijst bij"), text: t("Dat is de internationale flipperbond. Hun punten heten WPPR: hoe sterker het toernooi, hoe meer je krijgt."), links: [["link", "ifpapinball.com", "https://www.ifpapinball.com"]] };
    case "matchplaySite": return { icon: "link", title: t("Match Play is een site voor flippertoernooien"), text: t("Daar komt de wereldlijst met ratings vandaan. Een account is niet nodig om hier mee te doen."), links: [["wereld", t("Wereldranglijst"), "/ranglijst?lijst=wereld"]] };
    case "contact": return { icon: "bericht", title: t("Zo bereik je ons"), text: [b.home.address, b.home.area].filter(Boolean).join(", "), links: [...(b.home.email ? [["mail", b.home.email, `mailto:${b.home.email}`] as [IconName, string, string]] : []), ...(b.home.phone ? [["bel", b.home.phone, `tel:${b.home.phone.replace(/[^\d+]/g, "")}`] as [IconName, string, string]] : []), ...(b.home.instagram ? [["instagram", "Instagram", b.home.instagram] as [IconName, string, string]] : []), ...(b.home.facebook ? [["facebook", "Facebook", b.home.facebook] as [IconName, string, string]] : [])] };
    case "weg": return { icon: "oog", title: t("We bewaren zo min mogelijk"), text: t("Geen advertenties en geen volgcookies. Wil je dat je naam weggaat, laat het ons weten."), links: [["oog", "Privacy", "/privacy"]] };
    case "clubErbij": return { icon: "huis", title: t("Jouw club kan er gratis bij"), text: t("Met eigen toernooien, kasten en records."), links: [["huis", t("Meld je club aan"), "/clubs"]] };
    case "vormen": return { icon: "boek", title: t("We hebben zes spelvormen"), text: Object.values(FORMATS).map((f) => t(f.name)).join(", "), links: [["boek", t("Lees hoe ze werken"), "/toernooien"]] };
    case "adres": return { icon: "pin", title: [b.home.address, b.home.area].filter(Boolean).join(", ") || b.home.city, text: t("Del Fuego Pinball in {plaats}.", { plaats: b.home.city }), links: [["route", t("Route"), `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.home.name}, ${b.home.address || b.home.city}`)}`]] };
    case "wieZijn": return { icon: "vuur", title: t("Del Fuego is een flipperclub in Weert"), text: t("We spelen toernooien op echte kasten. Iedereen mag meedoen."), links: [["kalender", t("Toernooien"), "/toernooien"], ["pin", t("Kom langs"), "/#locatie"]] };
  }

  if (format) return { icon: FORMAT_ICON[format], title: t(FORMATS[format].name), text: t(FORMATS[format].text), links: [["kalender", t("Toernooien"), "/toernooien"]] };
  const term = woord(q);
  if (term) return { icon: "boek", title: t(term[0][0]).replace(/^./, (c) => c.toUpperCase()), text: t(term[1]) };

  // Een vraag over een kast: eerst onze eigen, dan het hele register
  const about = (c: Catalog | null, title: string, href: string, here: boolean): Antwoord => {
    const story = verhaalVan(c?.opdb_id)?.[taal].split("\n\n");
    return { icon: "kast", title, text: story ? story[0] : c?.designer ? t("Ontworpen door {wie}.", { wie: c.designer }) : undefined, facts: [...(c?.maker ? [["kast", c.maker] as [IconName, string]] : []), ...(c?.year ? [["kalender", String(c.year)] as [IconName, string]] : []), ...(c?.designer && story ? [["potlood", c.designer] as [IconName, string]] : []), ...(here ? [["huis", t("Bij ons")] as [IconName, string]] : [])], links: [["kast", t("Bekijk de kast"), href]] };
  };
  if (machine && machine.alone && machine.score >= (asks ? 0.45 : 0.75)) return about(machine.item.info, machine.item.name, `/kasten/${machine.item.slug}`, true);
  if (table && table.score >= (asks ? 0.45 : 0.75)) return { icon: "speel", title: table.item.name, text: t("Een van onze zelfgemaakte kasten. Je speelt hem gratis in je browser."), links: [["speel", t("Speel"), `/spelen#${table.item.slug}`]] };
  if (asks) {
    const c = best(register, (x) => past(words, x.name.replace(/ \([^)]*\)$/, "")));
    if (c && c.score >= 0.6) return about(c.item, c.item.name.replace(/ \([^)]*\)$/, ""), `/register/${c.item.opdb_id}`, false);
    const w = best(world, (x) => past(words, x.name));
    if (w && w.score >= 0.6) return { icon: "wereld", title: t("{naam} is nummer {n} van de wereld", { naam: w.item.name, n: n.number(w.item.rank) }), text: t("Volgens de ratings van Match Play."), links: [["wereld", t("Wereldranglijst"), `/ranglijst?lijst=wereld&q=${encodeURIComponent(w.item.name)}`]] };
  }
  return null;
}
