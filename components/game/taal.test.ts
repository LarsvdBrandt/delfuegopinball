import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { notatie } from "@/lib/format";
import { EN } from "@/lib/en";
import { vertaler } from "@/lib/taal";
import { textWidth } from "@/lib/dots";
import { TIK, Voorbeeld } from "./demo";
import { Machine } from "./engine";
import { inTaal, loadTable } from "./load";
import { REGELS } from "./regels";
import { rngFrom } from "./simulate";
import { TABLES } from "./tables/catalog";
import { VERHAAL } from "./verhalen";
import { maakZeg, sleutel } from "./zeg";

/** Alles wat een kast op zijn scherm zet: gelezen uit de broncode, want een potje laat nooit alles zien. */
const letterlijk = (file: string) => [...readFileSync(file, "utf8").matchAll(/"([^"\n]*)"/g)].map((m) => m[1]).filter((s) => /[A-Z]{2}/.test(s) && !/[a-z]{2}/.test(s));
const engels = maakZeg("en", vertaler(EN), notatie("en").number);
/** Zoveel tekens passen er op een regel van het puntjesscherm. */
const PAST = 21;

describe.each(TABLES.map((x) => x.slug))("uitleg van %s", (slug) => {
  it("heeft bij elk onderdeel een voorbeeld, en andersom", async () => {
    expect(REGELS[slug].map((r) => r.id).sort()).toEqual(Object.keys((await loadTable(slug)).demos).sort());
  });

  it("is helemaal vertaald", async () => {
    const { demos } = await loadTable(slug);
    const teksten = [...REGELS[slug].flatMap((r) => [r.naam, r.tekst]), VERHAAL[slug].titel, VERHAAL[slug].tekst, ...Object.values(demos).flatMap((d) => d.map((s) => inTaal(s.tekst, "nl")))];
    expect(teksten.filter((x) => !(x in EN))).toEqual([]);
    expect(teksten.filter((x) => /[—–]/.test(x + EN[x]))).toEqual([]);
  });

  it("vertaalt het scherm, en alles past", async () => {
    const { table, wijs } = await loadTable(slug), gezien = new Set([...letterlijk(`components/game/tables/${slug}/rules.ts`), ...letterlijk(`components/game/tables/${slug}/hulp.ts`)]);
    for (const seed of [3, 8]) {
      const g = new Machine(table);
      g.rng = rngFrom(seed);
      g.start();
      for (let i = 0; i < 60 * 240 && g.phase === "playing"; i++) {
        g.play(1 / 60, 0.9);
        g.update(1 / 60);
        for (const e of g.events) if (e.type === "show") { gezien.add(e.text); if (e.sub) gezien.add(e.sub); }
        g.events.length = 0;
        gezien.add(g.rules.line());
        const w = i % 30 ? null : wijs(g);
        if (w) gezien.add(inTaal(w.tekst, "nl"));
      }
    }
    const teksten = [...gezien].filter((x) => /[a-z]{2}|X\d/i.test(x));
    expect([...new Set(teksten.map(sleutel))].filter((x) => !(x in EN))).toEqual([]);
    expect(teksten.flatMap((x) => [x, engels(x)]).filter((x) => x.length > PAST || textWidth(x, 1) > 128)).toEqual([]);
  });

  it("laat in elk voorbeeld het schot raak zijn", async () => {
    const { table, demos } = await loadTable(slug), mis: string[] = [];
    for (const [id, demo] of Object.entries(demos)) {
      const g = new Machine(table), v = new Voorbeeld(g, demo, () => {});
      let t = 0, vorige = v.nr;
      for (let i = 0; i < 250 * 90 && !v.klaar; i++) {
        const s = v.stap;
        v.tik(TIK);
        if (v.nr === vorige) { t += TIK; continue; }
        const tempo = s?.schot ? 0.62 : 0.85;
        if (s?.klaar && t * tempo >= s.duur) mis.push(`${id} ${vorige}`);
        vorige = v.nr;
        t = 0;
      }
      if (!v.klaar) mis.push(`${id} stopt niet`);
      v.weg();
    }
    expect(mis).toEqual([]);
  });
});
