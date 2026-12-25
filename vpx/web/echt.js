// De echte kasten uit de zaal in 3D. Alles komt uit de indeling en de tekening; wat elke kast bijzonder maakt staat in echt/<kast>.mjs.
import { text } from "../../components/game/paint";
import { KASTEN } from "echte-kasten"; // alleen die nu gebakken worden, zie bak.mjs
import { boog, bouw, doek, HOOG, letters, m, PLAAT, rechthoek } from "./kast";
import { cirkel, draadVorm, paalVorm, Vorm } from "./vormen.mjs";

const TAU = Math.PI * 2;
const lakStrook = (kleur) => `lak:${kleur}`;

export async function echt(slug) {
  const logo = await letters(), { kast, kunst, ...extra } = KASTEN[slug];
  const l = kast.indeling, { palet, stijl } = kunst, kickback = l.holes.some((g) => g.kicker);
  // Lampjes tussen de baantjes bovenin, naast de driehoeken en langs de zijkant
  const boven = l.walls.filter((w) => w.kind === "rubber" && w.ax === w.bx && w.by - w.ay === 42 && w.ay < 200).map((w) => [w.ax, w.ay + 21, 0.7]);
  const gi = [[121, 852], [447, 852], ...(kickback ? [] : [[28, 722, 0.4]]), [540, 722, 0.4], ...boven, [70, 430, 0.45, 26], [498, 430, 0.45, 26], [284, 560, 0.35, 60], ...(stijl.gi ?? [])];
  return bouw({
    art: kunst.art, L: { layout: l, MID: 284 },
    stijl: {
      logo, zijkant: `plastic:${palet.rand}`, paal: `glas:${palet.een}`, bumper: `glas:${palet.twee}`, hoog: 1.2, draadje: /./, ...stijl, gi,
      sling: [[110, 801], [110, 859], [150, 886]], voorplaat: [[22, 1004], [58, 1004], [176, 1046], [392, 1046], [510, 1004], [546, 1004], [546, 1100], [22, 1100]], schroeven: [[36, 30], [564, 30]],
    },
    extra(o) {
      const { zet, wand, kaart, schroef } = o;
      kunst.borden.forEach(([, x, y, b, h, , , hoek = 0], i) => {
        kaart(`bord${i}`, rechthoek(x, y + 9, b + 4, h + 4, hoek), { op: 9, h0: PLAAT + 3, h1: PLAAT + 6 });
        for (const k of [-1, 1]) { const d = (b / 2 - 3) * k, px = x + Math.cos(hoek) * d, py = y + 9 + Math.sin(hoek) * d; zet("poot", new Vorm().draai([[1.8, 0], [1.8, PLAAT + 3]], 10), "Chroom", { x: px, y: py }); schroef(px, py, PLAAT + 6); }
      });
      /** Uitgesneden plaat die rechtop staat, met een eigen tekening. `vorm` is de omtrek binnen b bij h, van linksboven; `helt` is hoeveel graden hij achterover leunt. */
      const staand = (naam, { x, y, z = PLAAT, b, h, draai = 0, helt = 25, dik = 1.6, rand = "lak:#f4efe6", vorm, teken, scherp = 6 }) => {
        const p = vorm ?? [[3, 0], [b - 3, 0], [b, 3], [b, h], [0, h], [0, 3]], zet2 = (v) => v.draaiX(helt - 90);
        o.beelden[naam] = doek(b, h, teken, scherp);
        zet(naam, zet2(new Vorm().plaat(p.map(([u, v]) => [u - b / 2, v - h]), null, dik + 0.05, (u, v) => [(u + b / 2) / b, (v + h) / h])), "Plaat", { x, y, z, draai, beeld: naam });
        zet(`${naam}-rand`, zet2(new Vorm().plaat(p.map(([u, v]) => [u - b / 2, v - h]), -dik, dik)), rand, { x, y, z, draai });
      };
      extra.speelgoed?.({ staand, tekst: (c, t, x, y, maat, kleur, o = {}) => text(c, t, x, y, maat, kleur, { italic: false, ...o }), ...o, Vorm, TAU, PLAAT, HOOG, m, boog, cirkel, doek, rechthoek, lak: lakStrook, palet, kunst, schoten: l.schoten, draad: (naam, pad, opties) => draadVorm(o.doos, naam, pad, m, opties), paal: (naam, x, y, mat) => paalVorm(o.doos, naam, x, y, 6.6, m, mat ?? `glas:${palet.een}`, 56) });
    },
  });
}
