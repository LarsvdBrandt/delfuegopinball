// Korte voorbeelden op de echte kast. Ze draaien op de motor zelf, met een klaargezette stand, en tellen nooit als potje.
import { BALL_R, type Machine } from "./engine";
import { rngFrom } from "./simulate";
import type { Tekst } from "./echt/kit";
import type { Punt } from "./toon";

export type Stap = {
  /** Onderschrift, in het Nederlands of in twee talen. */
  tekst: string | Tekst;
  /** Wat uitgelicht wordt, met de pijl erboven. */
  punt?: Punt;
  /** Zet de stand klaar. */
  doe?(g: Machine): void;
  /** Laat de bal van deze flipper rollen en sla op deze afstand: precies zoals een speler mikt. */
  schot?: readonly [flipper: number, at: number];
  /** Daarna speelt de kast zelf verder. */
  speel?: boolean;
  /** Eerder klaar dan `duur`. */
  klaar?(g: Machine): boolean;
  /** Seconden op de klok van de kast. */
  duur: number;
};
export type Demo = Stap[];

/** Legt de bal klaar op een opgeheven flipper, zoals een speler hem vasthoudt. */
export function leg(g: Machine, nr: number, start = 0) {
  const b = g.single(), f = g.flippers[nr];
  for (const q of g.flippers) q.on = q === f;
  f.angle = f.up;
  f.omega = 0;
  const l = f.length * 0.2 + start, r = BALL_R + f.r0 + 0.5, c = Math.cos(f.angle), s = Math.sin(f.angle);
  Object.assign(b, { x: f.x + (c * l + s * r) * f.side, y: f.y + s * l - c * r, vx: 0, vy: 0, layer: f.layer ?? 0, z: 0, vz: 0, ramp: -1, made: false, held: 0, hole: -1, free: 0, onPlunger: false, rest: 0, trail: [] });
}

export const TIK = 1 / 250;

/** Speelt een voorbeeld af. */
export class Voorbeeld {
  nr = -1;
  klaar = false;
  private t = 0;
  private los = 0;
  private over = 0;

  /** `stil` is voor wie minder beweging wil: dan zie je van elke stap alleen hoe hij afloopt. */
  constructor(private g: Machine, private demo: Demo, private bij: (nr: number) => void, private stil = false) {
    g.rng = rngFrom(1); // elke keer precies hetzelfde
    g.start();
    g.launch(0.7);
    g.protect(9999);
    this.volgende();
    g.events.length = 0;
  }
  /** De kast weer gewoon laten toevallen. */
  weg() { this.g.rng = Math.random; }
  get stap(): Stap | null { return this.demo[this.nr] ?? null; }

  private volgende() {
    this.nr++;
    this.t = this.los = 0;
    const s = this.stap;
    if (!s) { this.klaar = true; return; }
    s.doe?.(this.g);
    if (s.schot) for (const f of this.g.flippers) f.on = false;
    this.bij(this.nr);
  }

  /** Gaat `dt` seconden verder. */
  tik(dt: number) {
    if (this.stil) {
      if (!this.t) while (!this.verder()); // meteen naar het eind van de stap
      if ((this.over += dt) > 3.4) { this.over = 0; this.volgende(); }
      return;
    }
    this.over += dt * (this.stap?.schot ? 0.62 : 0.85); // iets langzamer dan echt, dan kun je het volgen
    while (this.over >= TIK && !this.klaar) {
      this.over -= TIK;
      if (this.verder()) this.volgende();
    }
  }

  /** Een tikje. Geeft terug of de stap klaar is. */
  private verder(): boolean {
    const { g } = this, s = this.stap!;
    this.t += TIK;
    if (s.schot) {
      const [nr, at] = s.schot, f = g.flippers[nr], b = g.balls[0];
      if (this.los) { if (f.on && this.t - this.los > 0.22) f.on = false; }
      else if (b && ((b.x - f.x) * Math.cos(f.angle) * f.side + (b.y - f.y) * Math.sin(f.angle) >= at || this.t > 1.6)) { f.on = true; this.los = this.t; }
    } else if (s.speel) g.play(TIK, 0.9);
    g.update(TIK);
    return this.t >= s.duur || (this.t > 0.3 && !!s.klaar?.(g));
  }
}
