// Maakt van een indeling en spelregels een kast die de motor kan spelen, met de uitleg en de voorbeelden erbij.
import type { IconName } from "../../Icon";
import type { Taal } from "@/lib/taal";
import type { Demo } from "../demo";
import { leg } from "../demo";
import type { Machine, Table } from "../engine";
import type { Hulp, Wijs } from "../load";
import type { Regel } from "../regels";
import type { Punt } from "../toon";
import type { Rules } from "../types";
import { Kit, type Punten, type Tekst } from "./kit";
import { bakVan, type EchtInfo } from "./lijst";
import type { EchtLayout, Mik } from "./stukken";

/** Een stap in een voorbeeld op de tafel. */
export type Stap<S> = {
  zeg: Tekst;
  /** Naam van een schot, of een eigen plek. Leeg: het schot van deze stap. */
  punt?: string | Punt;
  /** Zet de stand klaar. De bal ligt dan al op de goede flipper. */
  doe?(s: S, k: Kit): void;
  /** Schiet hierop. De stap is klaar als het raak is. */
  schot?: string;
  /** Bal neerleggen op een eigen plek: x, y en vaart. */
  bal?: readonly [x: number, y: number, vx: number, vy: number];
  /** De kast speelt zelf verder. */
  speel?: boolean;
  duur?: number;
};
/** Een onderdeel van de uitleg: de tekst op de pagina, en het voorbeeld op de tafel. */
export type Onderdeel<S> = { id: string; icon: IconName; naam: Tekst; tekst: Tekst; punt: string | Punt; stappen: readonly Stap<S>[] };
export type Kast<S = unknown> = {
  slug: string;
  indeling: EchtLayout;
  mik: Mik;
  punten: Punten;
  ballen?: number; redding?: number; waarschuwingen?: number;
  /** Korte namen van de schoten voor de regel op het scherm: hoogstens 13 tekens. */
  namen: Record<string, Tekst>;
  spel(k: Kit): S;
  uitleg: readonly Onderdeel<S>[];
  /** Standen waarin een schot pas vrij ligt, om op te mikken. Voor vpx/web/mik.mjs. */
  vrij?: Record<string, (s: S, k: Kit) => void>;
};
/** Zodat de typen van de stand kloppen in de uitleg. */
export const maakKast = <S,>(k: Kast<S>): Kast<S> => k;

export class EchteRegels<S> implements Rules {
  readonly kit: Kit;
  readonly staat: S;
  constructor(g: Machine, kast: Kast<S>) { this.kit = new Kit(g, kast.punten); this.staat = kast.spel(this.kit); }
  newGame() { this.kit.newGame(); }
  newBall() { this.kit.newBall(); }
  hit(...[what, id, , dir]: Parameters<Rules["hit"]>) { return this.kit.hit(what, id, dir); }
  hole(id: string) { return this.kit.hole(id); }
  open(id: string) { return this.kit.open(id); }
  tick(dt: number) { this.kit.tick(dt); }
  ballLost(over: number) { this.kit.ballLost(over); }
  bonus() { return this.kit.bonusPunten(); }
  lamp(id: string) { return this.kit.lampStand(id); }
  line() { return this.kit.line(); }
  mood() { return this.kit.mood(); }
  wants() { return this.kit.wants(); }
}
export const regelsVan = <S,>(g: Machine) => g.rules as EchteRegels<S>;

const plekVan = <S,>(kast: Kast<S>, p: string | Punt): Punt => {
  if (typeof p !== "string") return p;
  const s = kast.indeling.schoten[p], l = kast.indeling.lamps.find((x) => x.id === p);
  if (!s && !l) throw new Error(`${kast.slug}: onbekende plek ${p}`);
  return s ? { x: s.x, y: s.y, z: s.z, r: s.r } : { x: l!.x, y: l!.y, r: l!.size * 2.6 };
};

/** De uitleg zoals de pagina hem toont, in een taal. */
export const uitlegVan = <S,>(kast: Kast<S>, taal: Taal): Regel[] => {
  const t = (x: Tekst) => x[taal === "en" ? 1 : 0];
  return kast.uitleg.map((o) => ({ id: o.id, icon: o.icon, naam: t(o.naam), tekst: t(o.tekst), punt: plekVan(kast, o.punt) }));
};

/** Welke flipper je gebruikt voor een schot: die met het breedste raam. */
export const mikOp = (mik: Mik, schot: string): readonly [flipper: number, at: number, start: number] => {
  const [beste] = [...(mik[schot] ?? [])].sort((a, b) => b[2] - a[2]);
  if (!beste) throw new Error(`Geen mikpunt voor ${schot}, draai vpx/web/mik.mjs`);
  return [beste[0], beste[1], beste[3] ?? 0];
};

/** `kaal`: zonder voorbeelden, zolang de mikpunten nog uitgerekend moeten worden. */
export function maakTafel<S>(kast: Kast<S>, kaal = false): { table: Table; info: EchtInfo<string> } & Hulp {
  const info = bakVan(kast.slug)!, layout = { ...kast.indeling };
  const table: Table = { slug: kast.slug, name: info.name, balls: kast.ballen ?? 3, layout, save: kast.redding ?? 8, warnings: kast.waarschuwingen ?? 2, rules: (g) => new EchteRegels(g, kast) };
  const wijs = (g: Machine): Wijs | null => {
    const { kit } = regelsVan<S>(g), doel = kit.wants().find((w) => kast.namen[w]);
    if (!doel) return null;
    const p = plekVan(kast, doel), [nl, en] = kast.namen[doel];
    return { x: p.x, y: p.y, z: p.z, tekst: [`SCHIET: ${nl}`, `SHOOT: ${en}`] };
  };
  const demos = Object.fromEntries((kaal ? [] : kast.uitleg).map((o): [string, Demo] => [o.id, o.stappen.map((s, i) => {
    // De bal ligt alvast op de flipper waarmee straks geschoten wordt.
    const straks = o.stappen.slice(i).find((x) => x.schot || x.bal || x.speel), mik = straks?.schot ? mikOp(kast.mik, straks.schot) : null;
    const lang = Math.max(...s.zeg.map((t) => t.length)), wie = (g: Machine) => regelsVan<S>(g);
    let raak = -1;
    return {
      tekst: s.zeg,
      punt: s.punt ? plekVan(kast, s.punt) : s.schot ? plekVan(kast, s.schot) : undefined,
      duur: s.duur ?? (s.schot ? 4.5 : s.speel ? 8 : Math.max(2.8, 1.4 + lang * 0.045)),
      doe(g) {
        const { kit, staat } = wie(g);
        kit.begin = false;
        kit.houd = 0.9;
        g.gate("klep", false);
        if (mik && !s.bal) leg(g, mik[0], mik[2]);
        s.doe?.(staat, kit);
        if (s.bal) { const [x, y, vx, vy] = s.bal; g.flippers.forEach((f) => (f.on = false)); Object.assign(g.single(), { x, y, vx, vy, layer: 0, z: 0, vz: 0, ramp: -1, made: false, held: 0, hole: -1, free: 0, onPlunger: false, rest: 0, trail: [] }); }
        kit.laatst = "";
        raak = -1;
      },
      ...(s.schot && mik ? { schot: [mik[0], mik[1]] as const } : {}),
      ...(s.speel ? { speel: true } : {}),
      ...(s.schot ? { klaar(g: Machine) { if (raak < 0 && wie(g).kit.laatst === s.schot) raak = g.time; return raak >= 0 && g.time - raak > 1.1; } } : {}),
    };
  })]));
  return { table, info, wijs, demos };
}
