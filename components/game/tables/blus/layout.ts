// De tafel van Blus het vuur: dezelfde maten als de kast voor Visual Pinball, alleen kleiner. Zo klopt wat je ziet met wat je raakt.
import { INSERTS } from "@/vpx/bron/inserts.mjs";
import * as M from "@/vpx/bron/maten.mjs";
import { gelijk } from "@/vpx/web/pad.mjs";
import { seg } from "../../build";
import type { Lamp, LampShape, Layout, Point, Segment } from "../../types";

/** Een bal is in Visual Pinball 50 breed en hier 24. */
export const K = 0.48;
export const W = 457, H = 1038;
/** De vijf hoofdschoten, van links naar rechts. Vuur slaat over naar een buurman. */
export const SHOTS = ["ladder", "slang", "haard", "hydrant", "sirene"] as const;
export type Shot = (typeof SHOTS)[number];

const k = (n: number) => n * K;
const DUN = 0.6;
/** Rand van een blok, als gesloten lijn. */
const blok = (p: number[][], kind: "wall" | "rubber" = "wall", extra: Partial<Segment> = {}): Segment[] =>
  p.map(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return seg(k(x), k(y), k(a), k(b), kind, { r: DUN, ...extra }); })
    .filter((s) => Math.hypot(s.bx - s.ax, s.by - s.ay) > 0.2);
const paal = (x: number, y: number, r: number): Segment => seg(k(x), k(y), k(x), k(y), "rubber", { r: k(r + 1), id: undefined });
const boog = (van: number, tot: number): Segment[] => {
  const p = M.boog(M.BOOG.x, M.BOOG.y, M.BOOG.r, van, tot, 3);
  return p.slice(1).map(([x, y], i) => seg(k(p[i][0]), k(p[i][1]), k(x), k(y), "wall", { r: DUN }));
};

/** Doelen staan op een schuin blok; de lijn loopt langs de voorkant van het bordje. */
const doel = (id: string, [x, y, graden]: number[], kant: 1 | -1): Segment => {
  const a = (graden * Math.PI) / 180, dx = Math.cos(a) * 20, dy = Math.sin(a) * 20, nx = 4 * kant;
  return seg(k(x - dx + nx), k(y - dy), k(x + dx + nx), k(y + dy), "target", { id, r: 1.6 });
};
const D = M.DOEL as Record<string, number[]>;

const sling = (p: number[][], id: string, om: boolean): Segment[] => {
  const [boven, buiten, binnen] = om ? [p[2], p[1], p[0]] : p, r = 9 * K;
  const lijn = (a: number[], b: number[], kind: "rubber" | "sling", extra = {}) => seg(k(a[0]), k(a[1]), k(b[0]), k(b[1]), kind, { r, ...extra });
  return [lijn(boven, buiten, "rubber"), lijn(buiten, binnen, "rubber"), lijn(boven, binnen, "sling", { id })];
};

// ---------- Lampjes: dezelfde als op de grote tafel, met de naam die de regels gebruiken ----------
const VORM: Record<string, LampShape> = { rond: "rond", pijl: "pijl", driehoek: "driehoek", vlam: "vlam", druppel: "vlam", balk: "balk" };
const BRAND = ["keuken", "zolder", "werkplaats", "kelder", "speelhal"];
const NAAM: Record<string, string> = {
  lBlussen: "klaar-blussen", lBrand: "klaar-brand", lExtra: "klaar-extra", lKluis: "klaar-kluis", lKelder: "kelder", lInferno: "inferno", lDoor: "opnieuw", lNood: "nood", lUit: "uit", lInL: "in-l", lInR: "in-r",
};
export const lampId = (naam: string): string => {
  if (NAAM[naam]) return NAAM[naam];
  const [, soort, nr] = /^([a-zA-Z]+?)(\d*)$/.exec(naam)!, n = +nr;
  if (soort.startsWith("lv")) return `vlam-${soort.slice(2).toLowerCase()}`;
  if (soort.startsWith("lp")) return `pijl-${soort.slice(2).toLowerCase()}`;
  return { lDel: `del-${"del"[n - 1]}`, lSlot: `slot-${n}`, lFuego: `fuego-${"fuego"[n - 1]}`, lBlus: `blus-${"BLUS"[n - 1]}`, lTank: `tank-${n * 20}`, lMode: `brand-${BRAND[n - 1]}`, lBonus: `x-${n}` }[soort]!;
};
const lamps: Lamp[] = INSERTS.map((i) => ({ id: lampId(i.naam), x: k(i.x), y: k(i.y), shape: VORM[i.vorm], size: k(i.r), angle: (i.hoek * Math.PI) / 180 }));

const pad = (p: number[][]) => p.map(([x, y, z]) => [k(x), k(y), k(z)] as const);
const lang = (p: number[][]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
const helling = (id: string, r: { helling: number[][]; terug: number[][]; breed: number; eind: number }, made: number) => {
  const vast = lang(r.helling), alles = vast + lang(r.terug);
  return { id, half: k(r.breed) / 2, end: k(r.eind) / 2, made, outMax: 260, wireFrom: vast / alles, path: pad(gelijk([...r.helling, ...r.terug.slice(1)], 40)) };
};

const f = M.FLIPPER, P = M.PLEK as unknown as Record<string, number[]>, over = (id: string, x0: number, x1: number, y: number, dir: Point) => ({ id, ax: k(x0), ay: k(y), bx: k(x1), by: k(y), dir });

export const layout: Layout = {
  w: W, h: H,
  walls: [
    // Buitenkant
    seg(k(26), k(475), k(26), H + 40, "wall", { r: DUN }), seg(k(930), k(475), k(930), H + 40, "wall", { r: DUN }), ...boog(-180, 0),
    ...blok(M.SCHEIDING), ...blok([[26, 1885], [396, 2042], [396, 2300], [26, 2300]]), ...blok([[862, 1885], [492, 2042], [492, 2300], [862, 2300]]),
    // Klepjes: uit de afschietbaan, en het klepje dat de bal boven B-L-U-S laat vallen
    seg(k(868), k(446), k(916), k(362), "gate", { id: "baan", pass: [-0.87, -0.5] }),
    seg(k(455), k(22), k(455), k(97), "gate", { id: "wissel", switched: true, pass: [1, 0] }),
    // Blokken op het veld
    ...[M.EILAND_L, M.EILAND_R, M.RAIL_BOVEN, M.BLOK_L, M.BLOK_R, M.BLOK_A, M.BLOK_B, M.BLOK_C, M.GELEIDER_L, M.GELEIDER_R, M.SCHORT_R].flatMap((p) => blok(p)),
    ...blok(M.WAND_BUMPERS, "rubber"),
    ...(M.BANEN.schot as number[]).slice(1).map((x) => seg(k(x), k(175), k(x), k(259), "rubber", { r: k(4) })),
    // Palen met rubber
    ...([[118, 929, 9], [186, 870, 9], [307, 852, 8], [770, 929, 9], [602, 840, 7], [721, 870, 9], [462, 730, 7], [562, 730, 7], [90, 1464, 7], [798, 1464, 7], [82, 1264, 7], [806, 1264, 7],
      [292, 712, 6], [450, 716, 6], [420, 432, 8], [787, 326, 8], [641, 700, 8]] as const).map(([x, y, r]) => paal(x, y, r)),
    // F-U-E-G-O en D-E-L
    doel("fuego-f", D.F, 1), doel("fuego-u", D.U, 1), doel("fuego-e", D.E, 1), doel("fuego-g", D.G, -1), doel("fuego-o", D.O, -1),
    ...(M.DEL.x as number[]).map((x, i) => seg(k(x - 21), k(M.DEL.y), k(x + 21), k(M.DEL.y), "target", { id: `del-${"del"[i]}`, drop: true, r: 1.6 })),
    ...sling(M.SLING_L, "sling-l", false), ...sling(M.SLING_R, "sling-r", true),
  ],
  bumpers: (M.BUMPERS as number[][]).map(([x, y], i) => ({ id: `b${i + 1}`, x: k(x), y: k(y), r: k(M.BUMPER_R) })),
  flippers: [
    { x: k(f.links), y: k(f.y), side: 1, length: 57, button: 0, rest: 0.532, up: -0.44, r0: 10.4, r1: 6, speed: 1.34 },
    { x: k(f.rechts), y: k(f.y), side: -1, length: 57, button: 1, rest: 0.532, up: -0.44, r0: 10.4, r1: 6, speed: 1.34 },
  ],
  spinners: [{ id: "spinner", ax: k(26), ay: k(806), bx: k(98), by: k(806) }],
  sensors: [
    over("ladder", 26, 98, 640, [0, -1]), over("sirene", 790, 862, 640, [0, -1]),
    ...(M.BANEN.x as number[]).map((x, i) => over(`blus-${"BLUS"[i]}`, x - 32, x + 32, M.BANEN.trigger, [0, 1])),
    over("in-l", 94, 168, P.inL[1], [0, 1]), over("in-r", 720, 794, P.inR[1], [0, 1]), over("uit-l", 26, 88, P.uitL[1], [0, 1]), over("uit-r", 800, 862, P.uitR[1], [0, 1]),
  ],
  holes: [
    { id: "haard", x: k(M.HAARD.x), y: k(M.HAARD.y), r: 12, max: 2400, eject: [18, 330], spread: 0.03 },
    { id: "kelder", x: k(M.KELDER.x), y: k(530), r: 14, max: 2400, eject: [0, 330], spread: 0.04 },
    { id: "nooduitgang", x: k(P.kickback[0]), y: k(P.kickback[1]), r: 14, max: 2400, eject: [0, -1500], spread: 0, kicker: true },
  ],
  ramps: [helling("slang", M.SLANG, 0.3), { ...helling("hydrant", M.HYDRANT, 0.28), split: [0.3] }],
  plunger: { x: k(M.BAAN.x), y: k(P.afschiet[1]), left: k(870), min: 1100, max: 1900 },
  lamps,
  aims: [
    { shot: "del", flipper: 0, at: 18 }, { shot: "haard", flipper: 0, at: 29 }, { shot: "hydrant", flipper: 0, at: 39 }, { shot: "sirene", flipper: 0, at: 47 }, { shot: "fuego", flipper: 0, at: 50 },
    { shot: "haard", flipper: 1, at: 15 }, { shot: "del", flipper: 1, at: 28 }, { shot: "slang", flipper: 1, at: 37 }, { shot: "ladder", flipper: 1, at: 48 }, { shot: "fuego", flipper: 1, at: 45 },
  ],
};

/** Waar elk schot zijn pijl en zijn vlam heeft. */
const plek = (id: string) => { const l = lamps.find((x) => x.id === id)!; return { x: l.x, y: l.y, angle: l.angle ?? 0 }; };
export const ARROWS = Object.fromEntries(SHOTS.map((s) => [s, plek(`pijl-${s}`)])) as Record<Shot, { x: number; y: number; angle: number }>;
export const FLAMES = Object.fromEntries(SHOTS.map((s) => [s, plek(`vlam-${s}`)])) as Record<Shot, { x: number; y: number; angle: number }>;
export const RING = plek("inferno");
/** Ligt deze bal in de gang naar de Kelder, achter D-E-L? */
export const inCellar = ({ x, y }: { x: number; y: number }) =>
  x > k(300) && x < k(446) && y > k(M.KELDER.boven) && y < k(M.DEL.y + 30);
