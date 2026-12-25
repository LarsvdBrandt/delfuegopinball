import { expect, it } from "vitest";
import { fromLocalInput, toLocalInput, weekLater } from "./format";

it("zet Nederlandse tijd om naar UTC in winter en zomer", () => {
  expect(fromLocalInput("2027-01-15T19:30")).toBe("2027-01-15T18:30:00.000Z");
  expect(fromLocalInput("2027-07-15T19:30")).toBe("2027-07-15T17:30:00.000Z");
  expect(fromLocalInput("onzin")).toBeNull();
});

it("komt heen en terug op dezelfde tijd uit, ook rond de klokwissel", () => {
  for (const t of ["2027-03-28T01:30", "2027-03-28T04:00", "2027-10-31T00:30", "2027-10-31T05:00"])
    expect(toLocalInput(fromLocalInput(t)!)).toBe(t);
});

it("herhaalt op dezelfde dag en tijd, ook als de klok verspringt", () => {
  const start = fromLocalInput("2027-10-29T19:30")!, now = new Date(start).getTime() + 3600e3;
  expect(toLocalInput(weekLater(start, now))).toBe("2027-11-05T19:30");
  expect(toLocalInput(weekLater(start, now + 20 * 864e5))).toBe("2027-11-19T19:30");
});
