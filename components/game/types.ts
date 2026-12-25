// Bouwstenen waaruit elke kast bestaat. Een kast is een indeling (data) plus spelregels.

export type Point = readonly [x: number, y: number];
export type Kind = "wall" | "rubber" | "sling" | "gate" | "target";

export type Segment = {
  ax: number; ay: number; bx: number; by: number; r: number; kind: Kind;
  id?: string;
  /** 0 is het speelveld, 1 een verhoogd speelveld. */
  layer?: number;
  /** Klepje: de bal mag er in deze richting doorheen. */
  pass?: Point;
  /** Valdoel: verdwijnt als het geraakt is. */
  drop?: boolean;
  /** Alleen dicht als de spelregels dat zeggen. */
  switched?: boolean;
  /** Wel botsen, niet tekenen. */
  hidden?: boolean;
};
export type Bumper = { id: string; x: number; y: number; r: number; layer?: number; kick?: number };
export type FlipperSpec = {
  x: number; y: number; side: 1 | -1; length: number; button: 0 | 1; layer?: number; rest?: number; up?: number;
  /** Dikte bij de as en bij de punt, en hoeveel sneller dan gewoon hij opkomt. */
  r0?: number; r1?: number; speed?: number;
};
export type Spinner = { id: string; ax: number; ay: number; bx: number; by: number; layer?: number };
/** Een lijn waar de bal overheen rolt. `dir` is de richting die als vooruit telt. */
export type Sensor = { id: string; ax: number; ay: number; bx: number; by: number; dir: Point; layer?: number };
export type Hole = {
  id: string; x: number; y: number; r: number; layer?: number;
  /** Sneller dan dit rolt de bal eroverheen. */
  max: number;
  eject: Point; spread: number;
  /** Waar de bal eruit komt, als dat ergens anders is. */
  out?: Point; outLayer?: number;
  /** Geen echt gat, maar een duwer zoals de kickback. */
  kicker?: boolean;
};
export type RampSpec = {
  id: string;
  /** Middellijn met hoogte: x, y, z. */
  path: readonly (readonly [x: number, y: number, z: number])[];
  /** Halve breedte. */
  half: number;
  /** Halve breedte waar het plastic ophoudt, als de helling smaller wordt. */
  end?: number;
  /** Vanaf dit deel van de lengte is het een draadbaan in plaats van plastic. */
  wireFrom?: number;
  /** Vanaf dit deel telt de helling als gehaald. */
  made: number;
  /** Snelheid waarmee de bal er hoogstens afrolt. */
  outMax: number; outLayer?: number; inLayer?: number;
  /** Waar de helling over zichzelf heen loopt: stukken om los te tekenen. */
  split?: number[];
  color?: string;
};
/** Trekkracht rond een punt: magneet of draaikolk. */
export type Field = { id: string; x: number; y: number; r: number; pull: number; swirl: number; layer?: number };
export type LampShape = "rond" | "pijl" | "driehoek" | "vlam" | "balk" | "ster" | "ruit";
export type Lamp = {
  id: string; x: number; y: number; shape: LampShape; size: number;
  /** Tweede kleur op dezelfde plek: teken hem niet als hij uit is. */
  double?: boolean;
  angle?: number; label?: string; color?: string; ink?: string; layer?: number; fontSize?: number;
};
/** Waar je de flipper moet loslaten om iets te raken. Voor de kast die zichzelf speelt en voor de tests. */
export type Aim = { shot: string; flipper: number; at: number };

export type Layout = {
  w: number; h: number;
  /** Hoogte van het verhoogde speelveld. */
  deck?: number;
  walls: Segment[];
  bumpers: Bumper[];
  flippers: FlipperSpec[];
  spinners: Spinner[];
  sensors: Sensor[];
  holes: Hole[];
  ramps: RampSpec[];
  fields?: Field[];
  lamps: Lamp[];
  plunger: { x: number; y: number; left: number; min: number; max: number };
  aims: Aim[];
};

export type What =
  | "bumper" | "sling" | "target" | "spin" | "lane" | "ramp" | "hole" | "eject" | "kick"
  | "flip" | "launch" | "wall" | "nudge" | "chute";
export type Cue =
  | "start" | "ball" | "bank" | "letters" | "mode" | "win" | "lose" | "multiball" | "jackpot" | "super" | "extra" | "gift"
  | "lock" | "water" | "spread" | "drain" | "bonus" | "tilt" | "over" | "skill" | "saved";
export type Scene = "vuur" | "water" | "ballen" | "flits";
export type GameEvent =
  | { type: "hit"; what: What; id: string; x: number; y: number; z: number; points: number; force: number }
  | { type: "show"; text: string; sub?: string; big?: boolean; scene?: Scene }
  | { type: "cue"; name: Cue };

export type Ball = {
  x: number; y: number; vx: number; vy: number;
  layer: number;
  /** Hoogte boven het speelveld, alleen voor het beeld. */
  z: number; vz: number;
  /** Op welke helling, -1 is geen. Daar telt de afstand langs de baan (s) en opzij (u). */
  ramp: number; s: number; u: number; v: number; w: number; made: boolean;
  /** Seconden dat een gat hem nog vasthoudt. */
  held: number; hole: number; free: number;
  onPlunger: boolean;
  restX: number; restY: number; rest: number;
  trail: number[];
};

export interface Rules {
  newGame(): void;
  newBall(): void;
  /** Iets geraakt. Geeft de punten terug die dat meteen oplevert. */
  hit(what: What, id: string, ball: Ball, dir: number): number;
  /** Bal in een gat: seconden vasthouden, of -1 om hem op slot te zetten. */
  hole(id: string, ball: Ball): number;
  /** Pakt dit gat de bal nu? */
  open(id: string): boolean;
  tick(dt: number): void;
  /** Er ging een bal verloren terwijl er nog andere in het spel zijn. */
  ballLost(left: number): void;
  bonus(): number;
  /** 0 uit, 1 aan, 2 knippert, 3 knippert snel. */
  lamp(id: string): number;
  /** Regel onder de score. */
  line(): string;
  /** Hoe spannend het is, voor de muziek: 0 stil, 1 een opdracht, 2 multiball. */
  mood?(): number;
  /** Wat er nu het meeste oplevert, op volgorde. */
  wants(): string[];
}
