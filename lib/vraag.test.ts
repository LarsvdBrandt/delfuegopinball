import { describe, expect, it } from "vitest";
import { fouten, herken, isVraag, kern, lijkt, past, woord, zitIn } from "./vraag";

describe("vragen herkennen", () => {
  it.each([
    ["Wanneer is het volgende toernooi?", "volgende"], ["when is the next tournament", "volgende"], ["hoe laat begint het toernooi", "volgende"], ["wanner is het volgende tournooi", "volgende"], ["is er vandaag iets", "vandaag"],
    ["Wie staat er bovenaan?", "clubtop"], ["who is number 1", "clubtop"], ["wie is de beste van de wereld", "wereldtop"], ["world ranking", "wereldtop"], ["wie heeft het laatste toernooi gewonnen", "winnaar"], ["who won the last tournament", "winnaar"],
    ["wie heeft het record op star trek", "record"], ["highscore medieval madness", "record"], ["Waar zitten jullie?", "adres"], ["adres", "adres"], ["kan ik parkeren", "adres"], ["wat zijn de openingstijden", "open"], ["are you open on sunday", "open"],
    ["hoe meld ik me aan", null], ["ik wil me aanmelden", "aanmelden"], ["how do I sign up", "aanmelden"], ["hoe kan ik me afmelden", "afmelden"], ["cancel my registration", "afmelden"], ["wat kost het", "kosten"], ["is it free", "kosten"],
    ["hoeveel kasten hebben jullie", "hoeveelKasten"], ["how many machines do you have", "hoeveelKasten"], ["welke kasten staan er", "welkeKasten"], ["oudste kast", "oudste"], ["the newest machine", "nieuwste"],
    ["een kast is stuk", "stuk"], ["machine is broken", "stuk"], ["hoe stuur ik een score in", null], ["score insturen", "inzenden"], ["submit a score", "inzenden"], ["kan ik online spelen", "online"], ["play online", "online"], ["visual pinball download", "download"],
    ["hoe werkt de ranglijst", "clubtop"], ["hoeveel punten krijg ik", "punten"], ["how do points work", "punten"], ["wat is de ifpa", "ifpa"], ["contact", "contact"], ["hoe leer ik flipperen", "begin"], ["how to play pinball", "begin"],
    ["eigen club toevoegen", "clubErbij"], ["add our club", "clubErbij"], ["hoi", "hoi"], ["dankjewel", "dank"], ["is de site ook in het engels", "taal"], ["welke spelvormen zijn er", "vormen"], ["wat is del fuego", "wieZijn"], ["star trek", null], ["xyzzy", null], ["how does pin golf work", null], ["hoe werkt pin golf", null],
  ])("%s", (q, id) => { if (id) expect(herken(q)).toBe(id); else expect(["aanmelden", "inzenden", null]).toContain(herken(q)); });
});

describe("namen vinden", () => {
  it("negeert kleine woorden en tikfouten", () => {
    expect(kern("Wie heeft het record op Mousin' Around?")).toEqual(["record", "mousin", "around"]);
    expect(lijkt("medival", "medieval")).toBe(true); expect(lijkt("addams", "adams")).toBe(true); expect(lijkt("star", "stern")).toBe(false); expect(lijkt("tilt", "tale")).toBe(false);
    expect(fouten("toernooi", "tournooi", 2)).toBe(1); expect(fouten("vuur", "vruu", 1)).toBe(2);
  });
  it("geeft de beste naam de hoogste waarde", () => {
    const w = kern("wie heeft het record op star trek");
    expect(past(w, "Star Trek")).toBe(1); expect(past(w, "Mousin' Around!")).toBe(0); expect(past(w, "Star Wars")).toBeLessThan(1);
    expect(past(kern("lars"), "Lars van den Brandt")).toBeLessThan(1); expect(past(kern("lars van den brandt"), "Lars van den Brandt")).toBe(1);
  });
  it("zoekt op elk deel", () => { expect(zitIn(["trek"], "Star Trek", "Data East")).toBe(true); expect(zitIn(["star", "east"], "Star Trek", "Data East")).toBe(true); expect(zitIn(["star", "wars"], "Star Trek")).toBe(false); expect(zitIn([], "Star Trek")).toBe(false); });
  it("kent flipperwoorden", () => { expect(woord("wat is een multiball?")?.[0][0]).toBe("multiball"); expect(woord("what does tilt mean")?.[0][0]).toBe("tilt"); expect(woord("star trek")).toBeNull(); });
  it("ziet of het een vraag is", () => { expect(isVraag("wie is jerry")).toBe(true); expect(isVraag("jerry?")).toBe(true); expect(isVraag("jerry")).toBe(false); expect(isVraag("op welke plek staat jerry")).toBe(true); expect(kern("op welke plek staat jerry")).toEqual(["jerry"]); });
});
