import { expect, test } from "vitest";
import { cleanList } from "./pick";

test("een geplakte lijst wordt losse kastnamen", () => {
  expect(cleanList("1. Medieval Madness\n- Godzilla Premium\r\n\n• The Addams Family\t1992\n12) Twilight Zone")).toEqual(["Medieval Madness", "Godzilla Premium", "The Addams Family 1992", "Twilight Zone"]);
});
test("namen die met een cijfer beginnen blijven heel", () => {
  expect(cleanList("24\n8 Ball Deluxe\n300\nx")).toEqual(["24", "8 Ball Deluxe", "300"]);
});
