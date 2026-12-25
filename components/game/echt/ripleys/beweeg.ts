// Wat beweegt op de tafel: de cijfers op de tempel, en de ogen en kaak van de stenen kop.
import type { Mesh } from "three";
import type { Drie, Kast3D } from "../../drie/beeld";
import type { Machine } from "../../engine";
import type { EchteRegels } from "../tafel";
import type { Staat } from "./tafel";

/** Waar het bord met A, B en C hangt, en waar de kop staat. `helt` is hoeveel graden ze achterover leunen. */
export const BORD = { x: 113, y: 227, z: 91, b: 150, h: 40, helt: 48 } as const, KOP = { x: 238, y: 232, z: 34, helt: 44 } as const;
/** De cijfers 1, 2 en 3 in puntjes, van boven naar onder. */
const CIJFER = ["010 110 010 010 111", "110 001 010 100 111", "110 001 010 001 110"].map((r) => r.split(" ").flatMap((l, y) => [...l].flatMap((c, x) => (c === "1" ? [[x - 1, 2 - y] as const] : []))));

export function tempelBeeld(): Kast3D {
  let voor: Drie | null = null, m: { cijfer: Mesh[][]; oog: Mesh; kaak: Mesh } | null = null, mond = 0, blik = 0;
  const maak = async (d: Drie) => {
    const { Bouw } = await import("../../drie/los"), los = (teken: (b: InstanceType<typeof Bouw>) => void) => { const b = new Bouw(), x = d["flippers"][0].clone(); teken(b); x.geometry = b.klaar(); x.visible = false; d["scene"].add(x); return x; };
    const punt = (b: InstanceType<typeof Bouw>, x: number, y: number, r: number, z: number, kleur: string) => b.vlak(Array.from({ length: 8 }, (_, i) => { const t = (i / 8) * Math.PI * 2; return [x + Math.cos(t) * r, y + Math.sin(t) * r, z]; }), kleur);
    return {
      cijfer: [0, 1, 2].map(() => CIJFER.map((p) => los((b) => { for (const [x, y] of p) punt(b, x * 3.3, y * 2.9, 1.5, 0, "#ff9a2a"); }))),
      oog: los((b) => { for (const s of [-1, 1]) { punt(b, s * 19, 0, 6.4, 0, "#ff8a1a"); punt(b, s * 19, 0, 3.6, 0.3, "#ffe89a"); } }),
      kaak: los((b) => { b.blok(-25, -9, -8, 25, 5, 3, "#6b6e62"); for (let i = 0; i < 5; i++) b.blok(-21 + i * 8.6, 3, -2, -14.4 + i * 8.6, 9.5, 3.6, "#e9e4cf"); }),
    };
  };
  /** Zet een vorm op een schuin vlak: u naar rechts, w langs het vlak omhoog, h eraf. */
  const op = (x: Mesh, o: { x: number; y: number; z: number; helt: number }, u: number, w: number, h: number) => { const a = (o.helt * Math.PI) / 180; x.position.set(o.x + u, o.z + w * Math.cos(a) + h * Math.sin(a), o.y - w * Math.sin(a) + h * Math.cos(a)); x.rotation.set(-a, 0, 0); };
  return {
    elkBeeld(d: Drie, g: Machine, dt: number) {
      if (voor !== d) { voor = d; m = null; void maak(d).then((x) => { if (voor === d) m = x; }); }
      if (!m) return;
      const s = (g.rules as EchteRegels<Staat>).staat, wakker = s.kopAan.n > 0 || s.atlantis.m.loopt, vol = g.balls.some((b) => b.held > 0 && g.layout.holes[b.hole]?.id === "hoofd");
      m.cijfer.forEach((rij, k) => rij.forEach((x, n) => { x.visible = s.code[k] === n; op(x, BORD, (k - 1) * 49, 11, 6); }));
      mond += ((vol ? 1 : wakker ? 0.35 + (d.calm ? 0 : Math.sin(d.time * 1.6) * 0.2) : 0) - mond) * Math.min(1, dt * 7); blik += ((wakker || vol ? 1 : 0) - blik) * Math.min(1, dt * 5);
      m.oog.visible = blik > 0.08; op(m.oog, KOP, 0, 71, 7.6); m.oog.scale.set(1, Math.max(0.05, blik), 1);
      m.kaak.visible = true; op(m.kaak, KOP, 0, 15 - mond * 9, 11);
    },
  };
}
