// Bouwstenen voor de echte kasten. Elke kast staat in dezelfde bak (600 bij 1100); alleen de schoten en de versiering verschillen.
import { arc, bank, line, mirror, seg } from "../build";
import type { Bumper, FlipperSpec, Lamp, LampShape, Layout, Point, RampSpec, Segment } from "../types";

export const W = 600, H = 1100, MID = 284;
/** Linkerwand, rechterwand van het veld, en de wand rechts van de afschietbaan. */
export const L = 22, R = 546, UIT = 586;

/** Iets waar je op kunt mikken: waar de bal naar binnen gaat. `hoek` in radialen: 0 is recht omhoog, positief naar rechts. */
export type Schot = { x: number; y: number; z?: number; r?: number; hoek: number };
export type EchtLayout = Layout & { schoten: Record<string, Schot> };
type Lijsten = "walls" | "bumpers" | "flippers" | "spinners" | "sensors" | "holes" | "fields" | "ramps";
export type Stuk = Partial<Pick<Layout, Lijsten>> & { schoten?: Record<string, Schot> };
/** Per schot: [flipper, afstand waarop je slaat, hoe breed het raam is, hoeveel verderop de bal begint]. Uitgerekend door vpx/web/mik.mjs. */
export type Mik = Record<string, readonly (readonly number[])[]>;

const spiegel = (x: number) => 2 * MID - x;
const naar = (x: number, y: number, hoek: number, d: number, opzij = 0): [number, number] => [x + Math.sin(hoek) * d + Math.cos(hoek) * opzij, y - Math.cos(hoek) * d + Math.sin(hoek) * opzij];

/** Zet alle stukken bij elkaar in de bak. */
export function indeling(stukken: Stuk[], lamps: Lamp[], mik: Mik = {}): EchtLayout {
  const alle = <K extends Lijsten>(k: K) => stukken.flatMap((s) => (s[k] ?? []) as NonNullable<Layout[K]>[number][]);
  return {
    w: W, h: H, walls: alle("walls"), bumpers: alle("bumpers"), flippers: alle("flippers"), spinners: alle("spinners"), sensors: alle("sensors"), holes: alle("holes"), ramps: alle("ramps"), fields: alle("fields"),
    lamps, plunger: { x: 566, y: 1024, left: 548, min: 1180, max: 1980 },
    aims: Object.entries(mik).flatMap(([shot, lijst]) => lijst.map(([flipper, at]) => ({ shot, flipper, at }))),
    schoten: Object.assign({}, ...stukken.map((s) => s.schoten)),
  };
}

/** De bak: wanden, boog bovenin, afschietbaan, flippers, driehoeken en de banen onderin. `kickback` zet een duwer in de linker buitenbaan. */
export function bak({ kickback = false, lengte = 74 }: { kickback?: boolean; lengte?: number } = {}): Stuk {
  const onder = (vrij: boolean): Segment[] => [
    ...line([[60, 770], [60, 880], [186, 962]]),
    ...line([[106, 790], [106, 862], [160, 898]], "rubber"),
    seg(106, 790, 160, 898, "sling", { id: "sling-l" }),
    ...(vrij ? [] : line([[L, 700], [33, 722], [33, 732], [L, 746]])),
  ];
  const over = (id: string, a: number, b: number) => ({ id, ax: a, ay: 820, bx: b, by: 820, dir: [0, 1] as const });
  return {
    walls: [
      seg(L, 250, L, H + 40), seg(UIT, 250, UIT, H + 40), seg(R, 268, R, H + 40),
      ...arc(304, 250, 282, 225, 180, 360),
      seg(UIT, 226, R, 268, "gate", { pass: [-0.72, -0.69], id: "baan" }),
      ...onder(kickback), ...mirror(onder(false), MID, () => "sling-r"),
    ],
    flippers: [{ x: 192, y: 975, side: 1, length: lengte, button: 0 }, { x: spiegel(192), y: 975, side: -1, length: lengte, button: 1 }],
    sensors: [over("in-l", 60, 106), over("in-r", 462, 508), over("uit-l", L, 60), over("uit-r", 508, R)],
    holes: kickback ? [{ id: "kickback", x: 41, y: 866, r: 14, max: 2400, eject: [0, -1500], spread: 0, kicker: true }] : [],
  };
}

/** Baantjes bovenin waar de afgeschoten bal doorheen valt. Het klepje houdt de bal tegen die van rechts komt; van links kan hij erlangs. */
export function bovenbanen(ids: string[], { x = 217, y = 92, stap = 52 }: { x?: number; y?: number; stap?: number } = {}): Stuk {
  return {
    walls: [seg(x - 28, 46, x, y, "gate", { id: "klep", pass: [0.8, -0.6] }), ...Array.from({ length: ids.length + 1 }, (_, i) => seg(x + i * stap, y, x + i * stap, y + 42, "rubber"))],
    sensors: ids.map((id, i) => ({ id, ax: x + 2 + i * stap, ay: y + 22, bx: x + (i + 1) * stap - 2, by: y + 22, dir: [0, 1] as const })),
    schoten: Object.fromEntries(ids.map((id, i) => [id, { x: x + (i + 0.5) * stap, y: y + 20, z: 6, r: 30, hoek: 0 }])),
  };
}
/** Zonder baantjes bovenin: een klepje dat de afgeschoten bal rond x laat vallen, bijvoorbeeld op de bumpers. Van links kan de bal erlangs. */
export const klep = (x: number, y0 = 40, y1 = 96): Stuk => ({ walls: [seg(x - 28, y0, x, y1, "gate", { id: "klep", pass: [0.8, -0.6] })] });

type BaanOpties = { breed?: number; boven?: number; onder?: number; spinner?: string; melder?: number };
/** Lange baan langs de zijwand, naar de boog bovenin. */
export function baan(id: string, kant: "l" | "r", { breed = 58, boven = 268, onder = 450, spinner, melder = 300 }: BaanOpties = {}): Stuk {
  const x0 = kant === "l" ? L : R - breed, x1 = x0 + breed, wand = kant === "l" ? x1 : x0;
  return {
    walls: line([[wand, onder], [wand, boven]]),
    sensors: [{ id, ax: x0, ay: melder, bx: x1, by: melder, dir: [0, -1] }],
    spinners: spinner ? [{ id: spinner, ax: x0, ay: melder + 60, bx: x1, by: melder + 60 }] : [],
    schoten: { [id]: { x: (x0 + x1) / 2, y: onder - 30, z: 8, hoek: 0 } },
  };
}

/** Losse baan ergens op het veld, met twee wanden. Met `doel` is hij dicht aan het eind en staat daar een doel met die naam. */
export function gang(id: string, x: number, y: number, { hoek = 0, breed = 52, lang = 150, doel, spinner }: { hoek?: number; breed?: number; lang?: number; doel?: string; spinner?: string } = {}): Stuk {
  const h = breed / 2, p = (d: number, o: number) => naar(x, y, hoek, d, o), dir: Point = [Math.sin(hoek), -Math.cos(hoek)], op = (d: number) => { const [ax, ay] = p(d, -h), [bx, by] = p(d, h); return { ax, ay, bx, by }; };
  return {
    walls: [
      ...line(doel ? [p(0, -h), p(lang, -h), p(lang + 16, 0), p(lang, h), p(0, h)] : [p(0, -h), p(lang, -h)]), ...(doel ? [] : line([p(0, h), p(lang, h)])),
      ...(doel ? bank([doel], p(lang - 8, -h + 5), p(lang - 8, h - 5), false, 0) : []),
    ],
    sensors: [{ id, ...op(lang * 0.55), dir }],
    spinners: spinner ? [{ id: spinner, ...op(lang * 0.32) }] : [],
    schoten: { [id]: { x, y: y - 10, z: 8, hoek }, ...(doel ? { [doel]: { x: p(lang - 8, 0)[0], y: p(lang - 8, 0)[1], z: 10, r: 34, hoek } } : {}) },
  };
}

type Drie = readonly [x: number, y: number, z?: number];
type HellingOpties = {
  hoek?: number;
  /** Hoe lang het stuk omhoog is, en hoe hoog hij komt. */
  lang?: number; top?: number;
  /** Punten na het hoogste punt, bijvoorbeeld om over te steken. */
  via?: readonly Drie[];
  /** Waar hij uitkomt: de binnenbaan links of rechts, of eigen punten tot het eind. */
  naar: "l" | "r" | readonly Drie[];
  half?: number; made?: number; outMax?: number; split?: number[];
  /** Vanaf hier is het een draadbaan, als deel van de lengte. Anders vanaf het hoogste punt. */
  draad?: number;
};
/** Naar de binnenbaan rechts, langs de zijwand omlaag. Links is het spiegelbeeld. */
const TERUG: readonly (readonly [number, number, number])[] = [[519, 370, 0.93], [511, 480, 0.83], [499, 600, 0.7], [489, 700, 0.5], [485, 770, 0.3]];
/** Helling omhoog, daarna een draadbaan terug naar een flipper. */
export function helling(id: string, x: number, y: number, { hoek = 0, lang = 165, top = 60, via = [], naar: doel, half = 27, made = 0.4, outMax = 260, split, draad }: HellingOpties): Stuk {
  const op = ([d, z]: readonly [number, number]) => [...naar(x, y, hoek, d * lang), z * top] as [number, number, number];
  const begin = ([[0, 0], [0.33, 0.25], [0.66, 0.6], [1, 0.9]] as const).map(op);
  const eind = typeof doel === "string" ? TERUG.map(([a, b, z]) => [doel === "l" ? spiegel(a) : a, b, z * top] as [number, number, number]) : doel.map(([a, b, z]) => [a, b, z ?? top] as [number, number, number]);
  const path = [...begin, ...via.map(([a, b, z]) => [a, b, z ?? top] as [number, number, number]), ...eind];
  const maat = (p: typeof path) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0), vast = maat(begin) / maat(path);
  const ramp: RampSpec = { id, half, path, made: made * Math.min(1, vast * 2.2), outMax, wireFrom: draad ?? vast, ...(split ? { split } : {}) };
  return { ramps: [ramp], schoten: { [id]: { x: naar(x, y, hoek, 20)[0], y: naar(x, y, hoek, 20)[1], z: 14, r: 54, hoek } } };
}

type GatOpties = { uit?: Point; spreiding?: number; r?: number; max?: number; naar?: Point };
/** Een gat dat de bal vangt en teruggooit. */
export const gat = (id: string, x: number, y: number, { uit = [60, 330], spreiding = 0.08, r = 16, max = 2400, naar: out }: GatOpties = {}): Stuk =>
  ({ holes: [{ id, x, y, r, max, eject: uit, spread: spreiding, ...(out ? { out } : {}) }], schoten: { [id]: { x, y, z: 4, r: 46, hoek: 0 } } });
/** Een gat met een muurtje eromheen, open naar de speler. */
export function kom(id: string, x: number, y: number, { hoek = 0, breed = 50, diep = 20, ...o }: GatOpties & { hoek?: number; breed?: number; diep?: number } = {}): Stuk {
  const h = breed / 2, p = (d: number, s: number) => naar(x, y, hoek, d, s);
  return { ...gat(id, x, y, { uit: [Math.sin(-hoek) * 330 + (hoek ? 0 : 60), 330 * Math.cos(hoek)], ...o }), walls: line([p(-14, -h), p(diep, -h), p(diep + 18, 0), p(diep, h), p(-14, h)]), schoten: { [id]: { x, y, z: 6, r: 46, hoek } } };
}

/** Een rij doelen van a naar b, met een muurtje erachter. `drop`: ze vallen om. `diep` is hoe ver het muurtje erachter staat, naar links gezien vanaf a naar b als het positief is. */
export function doelen(ids: string[], a: Point, b: Point, { drop = false, diep = 10, muur = true, tussen = 5 }: { drop?: boolean; diep?: number; muur?: boolean; tussen?: number } = {}): Stuk {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), nx = (dy / len) * diep, ny = (-dx / len) * diep, t = (i: number): Point => [a[0] + (dx * (i + 0.5)) / ids.length, a[1] + (dy * (i + 0.5)) / ids.length];
  const uit = 4 / len, a0: Point = [a[0] - dx * uit, a[1] - dy * uit], b0: Point = [b[0] + dx * uit, b[1] + dy * uit];
  return {
    walls: [...(muur ? line([a0, [a0[0] + nx, a0[1] + ny], [b0[0] + nx, b0[1] + ny], b0]) : []), ...bank(ids, a, b, drop, tussen)],
    schoten: Object.fromEntries(ids.map((id, i) => [id, { x: t(i)[0], y: t(i)[1], z: 12, r: 32, hoek: Math.atan2(nx, -ny) }])),
  };
}
/** Doelen plat tegen een zijwand, van boven naar onder. De bal rolt er bovenlangs vanaf. */
export function zijdoelen(ids: string[], kant: "l" | "r", y0: number, y1: number, drop = false): Stuk {
  const s = (x: number) => (kant === "l" ? x : spiegel(x)), wand = kant === "l" ? L : R;
  return {
    walls: [seg(wand, y0 - 14, s(30), y0 - 4), ...bank(ids, [s(30), y0], [s(30), y1], drop), seg(s(30), y1 + 4, wand, y1 + 14)],
    schoten: Object.fromEntries(ids.map((id, i) => [id, { x: s(32), y: y0 + ((y1 - y0) * (i + 0.5)) / ids.length, z: 10, r: 32, hoek: kant === "l" ? -1.2 : 1.2 }])),
  };
}
/** Een los doel: een poppetje of bordje om tegenaan te schieten. */
export const doel = (id: string, x: number, y: number, { hoek = 0, breed = 36, drop = false }: { hoek?: number; breed?: number; drop?: boolean } = {}): Stuk => {
  const [ax, ay] = naar(x, y, hoek, 0, -breed / 2), [bx, by] = naar(x, y, hoek, 0, breed / 2), a = naar(x, y, hoek, 12, -breed / 2), t = naar(x, y, hoek, 26, 0), b = naar(x, y, hoek, 12, breed / 2);
  return { walls: [...line([[ax, ay], a, t, b, [bx, by]]), seg(ax + (bx - ax) * 0.1, ay + (by - ay) * 0.1, ax + (bx - ax) * 0.9, ay + (by - ay) * 0.9, "target", { id, drop })], schoten: { [id]: { x, y, z: 12, r: 44, hoek } } };
};
export const bumpers = (...lijst: (readonly [x: number, y: number, r?: number])[]): Stuk => ({ bumpers: lijst.map(([x, y, r = 27], i): Bumper => ({ id: `b${i + 1}`, x, y, r })) });
/** Een extra flipper hoger op het veld, met een stukje wand ernaartoe. */
export function zijflipper(kant: "l" | "r", x: number, y: number, o: Partial<FlipperSpec> = {}): Stuk {
  const wand = kant === "l" ? L : R, s = kant === "l" ? -1 : 1;
  return { walls: line([[wand, y - 54], [x + s * 10, y - 14]]), flippers: [{ x, y, side: kant === "l" ? 1 : -1, length: 60, button: kant === "l" ? 0 : 1, ...o }] };
}
export const muur = (...p: Point[]): Stuk => ({ walls: line(p) });
export const rubber = (...p: Point[]): Stuk => ({ walls: line(p, "rubber") });
/** Los paaltje. */
export const paal = (x: number, y: number, r = 6): Stuk => ({ walls: [seg(x, y, x, y, "rubber", { r })] });
/** Magneet die de spelregels aan en uit zetten met g.fieldsOn. */
export const magneet = (id: string, x: number, y: number, { r = 60, trek = 9000, draai = 0 } = {}): Stuk => ({ fields: [{ id, x, y, r, pull: trek, swirl: draai }], schoten: { [id]: { x, y, r, hoek: 0 } } });

// ---------- Lampjes ----------

type Opmaak = Partial<Omit<Lamp, "id" | "x" | "y">>;
export const lamp = (id: string, x: number, y: number, o: Opmaak = {}): Lamp => ({ id, x, y, shape: "rond", size: 11, ...o });
/** Een rij lampjes van a naar b. `namen` is een woord of een lijst; elk lampje heet `<voor>-<nummer>`, vanaf 1. */
export function rij(voor: string, labels: readonly (string | number)[] | string, a: Point, b: Point, o: Opmaak = {}): Lamp[] {
  const l = [...labels].map(String), n = Math.max(1, l.length - 1);
  return l.map((label, i) => lamp(`${voor}-${i + 1}`, a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, { ...(label.trim() ? { label } : {}), ...o }));
}
/** Lampjes in een boog of cirkel. Graden: 0 is rechts, 90 is onder. */
export function boog(voor: string, labels: readonly (string | number)[] | string, [cx, cy]: Point, straal: number, van: number, tot: number, o: Opmaak = {}): Lamp[] {
  const l = [...labels].map(String), rond = Math.abs(tot - van) >= 359, n = rond ? l.length : Math.max(1, l.length - 1);
  return l.map((label, i) => { const a = ((van + ((tot - van) * i) / n) * Math.PI) / 180; return lamp(`${voor}-${i + 1}`, cx + straal * Math.cos(a), cy + straal * Math.sin(a), { ...(label.trim() ? { label } : {}), ...o }); });
}
/** De pijl voor een schot. Die knippert vanzelf als daar iets te halen is. */
export function pijl(stukken: Stuk[], id: string, { terug = 62, vorm = "pijl", ...o }: Opmaak & { terug?: number; vorm?: LampShape } = {}): Lamp {
  const s = stukken.map((x) => x.schoten?.[id]).find(Boolean);
  if (!s) throw new Error(`Geen schot ${id}`);
  const [x, y] = naar(s.x, s.y, s.hoek, -terug);
  return lamp(`pijl-${id}`, x, y, { shape: vorm, size: 13, angle: s.hoek, ...o });
}
