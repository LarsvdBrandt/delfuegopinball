import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("./secrets", () => ({ readSecret: async () => null }));
const { parseMatchplayId, parseSnapshot } = await import("./matchplay");

it("haalt het toernooinummer uit links", () => {
  expect(parseMatchplayId("https://app.matchplay.events/tournaments/123456")).toBe(123456);
  expect(parseMatchplayId("https://app.matchplay.events/tournaments/123456/standings")).toBe(123456);
  expect(parseMatchplayId(" 98765 ")).toBe(98765);
  expect(parseMatchplayId("https://example.com/tournaments/1")).toBeNull();
});

it("leest een stand met en zonder data-omhulsel", () => {
  const t = { name: "Test", status: "started", players: [{ playerId: 1, name: "Ans" }, { playerId: 2, name: "Bert" }] };
  const table = [{ playerId: 2, position: 2, points: "5.00" }, { playerId: 1, position: 1, points: "7.00" }];
  const want = [{ position: 1, name: "Ans", points: 7 }, { position: 2, name: "Bert", points: 5 }];
  expect(parseSnapshot({ data: t }, table).standings).toEqual(want);
  expect(parseSnapshot(t, { data: table }).standings).toEqual(want);
  expect(parseSnapshot({}, null).standings).toEqual([]);
});
