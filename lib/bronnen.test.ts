import { describe, expect, it } from "vitest";
import { parseCsv } from "./csv";
import { DEFAULTS, type Entry, finaleCut, type Match, type Score, standings } from "./engine";
import { fromLocalInput, toLocalInput } from "./format";
import { parseAgenda, parseRanking } from "./ifpa";
import { parseMatchplayId } from "./matchplay";
import { parseHighest } from "./pinballmap";
import { roundTitle } from "./view";

describe("parseCsv", () => {
  it("leest aanhalingstekens, komma's en regeleinden in een cel", () => {
    expect(parseCsv('\uFEFFNaam,ID\r\n"Jan ""de Bal"", Weert",7\r\n"a\nb",\r\n')).toEqual([["Naam", "ID"], ['Jan "de Bal", Weert', "7"], ["a\nb", ""]]);
  });
  it("leest een laatste regel zonder regeleinde", () => expect(parseCsv("a,b\n1,2")).toEqual([["a", "b"], ["1", "2"]]));
});

describe("IFPA", () => {
  it("leest een ranglijst en slaat lege rijen over", () => {
    const rows = parseRanking([{ player_id: "1605", name: "Escher Lefkoff ", country_code: "US", current_rank: "1", wppr_points: "1500.25" }, { player_id: 0, name: "" }]);
    expect(rows).toEqual([{ id: 1605, name: "Escher Lefkoff", city: "", country: "US", rank: 1, points: 1500.25 }]);
  });
  it("laat besloten toernooien en foute datums weg, en vertrouwt geen vreemde links", () => {
    const rows = parseAgenda([
      { tournament_id: 5, tournament_name: "Open", event_start_date: "2027-01-09", city: "Eindhoven", country_code: "NL", website: "javascript:alert(1)" },
      { tournament_id: 6, tournament_name: "Besloten", event_start_date: "2027-01-09", private_flag: true },
      { tournament_id: 7, tournament_name: "Zonder datum" },
    ], true);
    expect(rows).toHaveLength(1);
    expect(rows[0].url).toBe("https://www.ifpapinball.com/tournaments/view.php?t=5");
  });
});

describe("Pinball Map en Match Play", () => {
  it("vindt de hoogste score, hoe diep hij ook zit", () => {
    expect(parseHighest({ a: [{ score: 5, username: "x" }, { score: "900", user: { username: "ann" }, created_at: "2026-02-03T10:00:00Z" }] })).toEqual({ score: 900, name: "ann", date: "2026-02-03" });
    expect(parseHighest({ errors: "geen" })).toBeNull();
  });
  it("haalt het nummer uit een link", () => {
    expect(parseMatchplayId("https://app.matchplay.events/tournaments/123456/standings")).toBe(123456);
    expect(parseMatchplayId("https://example.com/tournaments/1")).toBeNull();
  });
});

describe("tijd", () => {
  it("rekent Nederlandse tijd heen en terug, ook rond de klokwissel", () => {
    for (const t of ["2026-12-25T19:30", "2027-07-01T09:00", "2027-03-28T01:30", "2027-03-28T04:00", "2027-10-31T12:00"]) expect(toLocalInput(fromLocalInput(t)!)).toBe(t);
  });
});

const entries: Entry[] = ["a", "b", "c", "d", "e", "f"].map((id) => ({ id, name: id, status: "aangemeld", droppedRound: null }));
const golf = { format: "pingolf" as const, groupSize: 4 as const, strikes: 3, machineIds: ["m", "n"], options: { ...DEFAULTS, finalists: 4 as const } };

describe("pingolf", () => {
  const scores: Score[] = [
    ["a", "m", 3], ["a", "m", 1], ["a", "n", 2], ["b", "m", 2], ["b", "n", 2], ["c", "m", 1], ["d", "m", 4], ["d", "n", 4], ["e", "m", 4], ["e", "n", 4], ["f", "m", 5], ["f", "n", 5],
  ].map(([entryId, machineId, score]) => ({ entryId, machineId, score }) as Score);
  it("telt per kast de beste poging, en wie meer holes speelde staat voor", () => {
    expect(standings(golf, entries, [], scores).map((s) => [s.entryId, s.points, s.position])).toEqual([["a", 3, 1], ["b", 4, 2], ["d", 8, 3], ["e", 8, 3], ["f", 10, 5], ["c", 1, 6]]);
  });
  it("wijst aan wie er om de laatste finaleplek gelijk staan", () => {
    expect(finaleCut(golf, entries, [], scores)).toMatchObject({ sure: ["a", "b", "d", "e"], places: 0 });
    const tie = [...scores, { entryId: "f", machineId: "m", score: 4 }, { entryId: "f", machineId: "n", score: 4 }];
    const cut = finaleCut(golf, entries, [], tie);
    expect(cut.sure).toEqual(["a", "b"]);
    expect(cut.places).toBe(2);
    expect(cut.tied.map((s) => s.entryId)).toEqual(["d", "e", "f"]);
  });
});

describe("roundTitle", () => {
  const match = (round: number, position: number, n = 2, phase: Match["phase"] = "finale"): Match => ({ id: `${round}-${position}`, round, position, phase, machineId: null, done: true, players: Array.from({ length: n }, (_, i) => ({ entryId: `${position}${i}`, seat: i, place: i + 1 })) });
  it("noemt de rondes zoals iedereen ze kent", () => {
    const all = [match(1, 1, 4, "voorronde"), ...[1, 2, 3, 4].map((p) => match(2, p)), match(3, 1), match(3, 2), match(4, 1), match(4, 2)];
    expect([1, 2, 3, 4].map((r) => roundTitle(all, r))).toEqual(["Ronde 1", "Kwartfinale", "Halve finale", "Finale"]);
  });
});
