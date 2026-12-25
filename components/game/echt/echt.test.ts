import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { textWidth } from "@/lib/dots";
import { findTable } from "../tables/catalog";
import { keur, speel } from "./keur";
import { haalKast } from "./laad";
import { ECHT, echtVan } from "./lijst";
import { maakTafel, uitlegVan } from "./tafel";

it("kent elke kast een keer, met een naam die in de database past", () => {
  for (const lijst of [ECHT.map((k) => k.slug), ECHT.map((k) => k.id)]) expect(new Set<string>(lijst).size).toBe(lijst.length);
  for (const k of ECHT) {
    expect(k.slug).toMatch(/^[a-z0-9-]{2,24}$/);
    expect(findTable(k.slug)).toBe(k);
    expect(echtVan(k.id)).toBe(k);
  }
  expect(echtVan("G43oq-Anders")?.slug).toBe("mousin");
  for (const niets of [null, undefined, "", "Gnep-M1"]) expect(echtVan(niets)).toBeUndefined();
});

describe.each(ECHT.map((k) => k.slug))("%s", (slug) => {
  it("heeft een duidelijke uitleg in twee talen", async () => {
    const kast = await haalKast(slug), nl = uitlegVan(kast, "nl"), en = uitlegVan(kast, "en");
    expect(kast.slug).toBe(slug);
    expect(nl.length).toBeGreaterThanOrEqual(6);
    expect(new Set(nl.map((r) => r.id)).size).toBe(nl.length);
    nl.forEach((r, i) => {
      expect(r.tekst, r.id).not.toBe(en[i].tekst);
      for (const t of [r.naam, r.tekst, en[i].naam, en[i].tekst, ...kast.uitleg[i].stappen.flatMap((s) => [...s.zeg])]) { expect(t, r.id).toMatch(/\S/); expect(t, r.id).not.toMatch(/[—–]/); }
      for (const t of [r.tekst, en[i].tekst]) expect(t.length, t).toBeLessThan(230);
      expect(r.punt.x > 0 && r.punt.x < 600 && r.punt.y > 0 && r.punt.y < 1100, r.id).toBe(true);
    });
    for (const [nlNaam, enNaam] of Object.values(kast.namen)) for (const t of [`SCHIET: ${nlNaam}`, `SHOOT: ${enNaam}`]) expect(t.length <= 21 && textWidth(t, 1) <= 128, t).toBe(true);
  });

  it("speelt eerlijk en laat in elk voorbeeld het schot raak zijn", async () => {
    const t = maakTafel(await haalKast(slug)), { fouten } = keur(t, [[0, 24, 0.65], [100, 6, 0.95], [200, 6, 0.2]], false);
    expect([...fouten, ...speel(t)]).toEqual([]);
  }, 60_000);

  it("heeft een beeld", () => {
    for (const laag of ["basis", "lampen", "vuur", "hoogte", "stil"]) expect(existsSync(`public/spel/${slug}/${laag}.webp`), laag).toBe(true);
  });
});
