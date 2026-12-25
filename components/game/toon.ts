// Zet de kast in beeld: in 3D als het kan, anders getekend van boven.
import type { Art } from "./art";
import { kijkVan } from "./drie/stand";
import type { Machine } from "./engine";
import { haalKunst } from "./echt/laad";
import type { Slug } from "./tables/catalog";
import type { GameEvent } from "./types";

/** Een plek op de tafel, met de straal van de lichtkring eromheen. */
export type Punt = { x: number; y: number; z?: number; r?: number };

export interface Beeld {
  /** Dooft alles behalve deze plek. */
  spot: Punt | null;
  /** Hier wijst de pijl. */
  wijs: Punt | null;
  /** Getekend van boven, dus met een andere vorm dan het stilstaande plaatje. */
  readonly plat?: boolean;
  /** Van tafel naar beeld, 0 tot 1 vanaf linksboven. */
  plek(x: number, y: number, z?: number): { x: number; y: number };
  resize(): void;
  react(events: GameEvent[], getal: (n: number) => string): void;
  draw(dt: number): void;
  dispose(): void;
}

const haalKast = (slug: Slug) => {
  switch (slug) {
    case "vuurtoren": return import("./tables/vuurtoren/drie");
    case "smederij": return import("./tables/smederij/drie");
    case "vuurvreter": return import("./tables/vuurvreter/drie");
    case "blus": return import("./tables/blus/drie");
    default: return haalKunst(slug).then((k) => ({ kast: k.drie ?? {} }));
  }
};
const doek = (vak: HTMLElement) => {
  const c = document.createElement("canvas");
  c.className = "block size-full";
  vak.replaceChildren(c);
  return c;
};

export async function maakBeeld(vak: HTMLElement, g: Machine, slug: Slug, art: Art, calm: boolean): Promise<Beeld> {
  const kijk = kijkVan(slug), c = doek(vak);
  try {
    // Zonder videokaart (alles op de processor) is 3D te traag: dan liever de getekende kast.
    const gl = kijk && c.getContext("webgl2", { alpha: false, antialias: true, failIfMajorPerformanceCaveat: true });
    if (kijk && gl) {
      const [{ Drie, haalBeeld }, { kast }] = await Promise.all([import("./drie/beeld"), haalKast(slug)]);
      return new Drie(c, gl, g, await haalBeeld(slug), art.look, kast, kijk, calm);
    }
  } catch (e) {
    console.warn("3D lukt hier niet, de kast wordt getekend.", e);
  }
  const [{ Renderer }] = await Promise.all([import("./render"), art.laad?.()]), logo = new Image();
  logo.src = "/brand/logo-klein.webp";
  await logo.decode().catch(() => {});
  return new Renderer(doek(vak), g, art, logo.naturalWidth ? logo : null, calm);
}
