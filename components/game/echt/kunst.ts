// Hoe een echte kast eruitziet: kleuren en een eigen tekening. We maken de sfeer zelf en nemen geen plaatjes, logo's of gezichten van de maker over.
import type { Art } from "../art";
import type { Kast3D } from "../drie/beeld";
import { alpha, type Ctx, disc, type Look, mix, poly, screw, text } from "../paint";
import { H, MID, R, UIT, W } from "./stukken";

export { alpha, blaze, bigFlame, type Ctx, disc, FIRE, mix, poly, screw, text } from "../paint";

export type Palet = {
  /** Speelveld van boven naar onder. */
  veld: readonly [string, string, string];
  /** Rand boven en de platen: ondergrond en twee strepen. */
  rand: string; streep: readonly [string, string];
  /** Hoofdkleur, tweede kleur, en licht en donker voor letters en lijnen. */
  een: string; twee: string; licht: string; inkt: string;
  /** Kleur van de flippers, en die van het rubber eromheen. */
  flipper?: string; band?: string;
  doel?: string;
  bumper?: readonly [dop: string, ring: string];
  /** Plastic van de hellingen, als "r,g,b". */
  helling?: string;
};
/** Materialen voor het 3D-beeld. Naast de vaste namen kan ook "glas:#rrggbb", "plastic:#rrggbb", "lak:#rrggbb", "metaal:#rrggbb" en "gloei:#rrggbb". */
export type Stijl = {
  rail?: string; railDak?: string; paal?: string; rubber?: string; zijkant?: string; bumper?: string;
  /** Kleur van het licht in de bumpers. */
  gloed?: string;
  /** Kleur en sterkte van de lampjes langs de rand, en hoe licht de zaal is. */
  warm?: string; hoog?: number;
  /** Extra lampjes: x, y, sterkte, hoogte. */
  gi?: readonly (readonly number[])[];
};
export type Bord = readonly [tekst: string, x: number, y: number, breed: number, hoog: number, kleur: string, letter: string, hoek?: number];
export type Kunst = { art: Art; stijl: Stijl; palet: Palet; borden: readonly Bord[]; drie?: Kast3D };
export type Tekening = {
  /** Naam op de voorplaat, links. */
  naam: string;
  palet: Palet;
  /** De tekening op het speelveld, bovenop de kleur. */
  veld(ctx: Ctx): void;
  /** Bordjes op pootjes boven het veld: tekst, midden, maat, kleur en letterkleur. */
  borden?: readonly Bord[];
  /** Extra tekening op de rand en de platen. */
  platen?(ctx: Ctx): void;
  /** Eigen dop op een bumper, getekend rond 0,0 met straal r. */
  dop?(ctx: Ctx, r: number, aan: boolean, nr: number): void;
  icons?: Record<string, string>;
  stijl?: Stijl;
  drie?: Kast3D;
};

const VOOR: [number, number][] = [[22, 1004], [58, 1004], [176, 1046], [392, 1046], [510, 1004], [546, 1004], [546, H], [22, H]];
const omtrek = (ctx: Ctx, d = 0) => { ctx.moveTo(22 - d, H); ctx.lineTo(22 - d, 250); ctx.ellipse(304, 250, 282 + d, 225 + d, 0, Math.PI, Math.PI * 2); ctx.lineTo(UIT + d, H); ctx.closePath(); };
/** Lichte kleuren krijgen donkere letters. */
const isLicht = (c: string) => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) > 140; };

export function maakKunst(t: Tekening): Kunst {
  const p = t.palet, [dop, ring] = p.bumper ?? [p.een, p.twee], doel = p.doel ?? p.een;
  const look: Look = {
    rail: ["#57524e", "#c4c0bb", "#ffffff"], rubber: ["#1a1614", "#3a3431", "#8a837e"],
    target: { face: doel, edge: p.licht, ink: isLicht(doel) ? "#1a0f0a" : "#ffffff" },
    flipper: { body: p.flipper ?? "#f4efe6", side: "#1a1412", band: p.band ?? p.een, dot: p.licht },
    ramp: p.helling ?? "200,210,220", popup: p.licht, sparks: [p.licht, p.een, p.twee],
  };
  const art: Art = {
    look, icons: { opnieuw: "M19.5 5v5h-5M19 10a7.8 7.8 0 1 0 .8 4", ...t.icons },
    field(ctx) {
      ctx.save();
      ctx.beginPath(); omtrek(ctx); ctx.clip();
      const g = ctx.createLinearGradient(0, 0, 0, H);
      p.veld.forEach((c, i) => g.addColorStop(i / 2, c));
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.save(); t.veld(ctx); ctx.restore();
      // Donkere banen langs de zijkant, en de afschietbaan
      ctx.fillStyle = alpha(p.inkt, 0.55);
      for (const s of [1, -1]) { ctx.save(); ctx.translate(MID, 0); ctx.scale(s, 1); ctx.translate(-MID, 0); poly(ctx, [[22, 752], [60, 772], [60, 880], [186, 962], [186, 992], [22, 992]]); ctx.fill(); ctx.restore(); }
      const baan = ctx.createLinearGradient(R, 0, UIT, 0);
      baan.addColorStop(0, "#14110f"); baan.addColorStop(0.5, mix(p.rand, "#3a3532", 0.6)); baan.addColorStop(1, "#100d0c");
      ctx.fillStyle = baan; ctx.fillRect(R + 1, 262, 40, H);
      text(ctx, "DEL FUEGO", 566, 700, 20, p.licht, { angle: -Math.PI / 2, stretch: "semi-condensed" });
      ctx.restore();
    },
    covers(ctx) {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, W, H); omtrek(ctx, 3); ctx.clip("evenodd");
      ctx.fillStyle = p.rand; ctx.fillRect(0, 0, W, H);
      for (const [d, c, b] of [[44, p.streep[1], 9], [27, p.streep[0], 9], [6, alpha(p.inkt, 0.6), 5]] as const) { ctx.strokeStyle = c; ctx.lineWidth = b; ctx.beginPath(); ctx.ellipse(304, 250, 282 + d, 225 + d, 0, Math.PI, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
      for (const [x, y] of [[36, 30], [564, 30]]) screw(ctx, x, y, 6);
      for (const s of [1, -1]) { // platen op de driehoeken
        ctx.save(); ctx.translate(MID, -9); ctx.scale(s, 1); ctx.translate(-MID, 0);
        poly(ctx, [[110, 801], [110, 859], [150, 886]]); ctx.fillStyle = p.een; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = p.inkt; ctx.stroke();
        poly(ctx, [[110, 826], [110, 842], [140, 879], [131, 873]]); ctx.fillStyle = p.twee; ctx.fill();
        ctx.restore();
      }
      ctx.save(); t.platen?.(ctx); ctx.restore();
      for (const [tekst, x, y, b, h, kleur, letter, hoek = 0] of t.borden ?? []) op(ctx, x, y, 1, hoek, () => bord(ctx, tekst, 0, 0, b, h, kleur, letter, p.inkt));
    },
    apron(ctx, logo) {
      poly(ctx, VOOR); ctx.fillStyle = p.inkt; ctx.fill();
      ctx.save(); poly(ctx, VOOR); ctx.clip();
      for (const [d, c] of [[9, p.streep[0]], [18, p.streep[1]]] as const) { ctx.strokeStyle = c; ctx.lineWidth = 7; poly(ctx, VOOR.slice(0, 6).map(([x, y]) => [x, y + d] as const), false); ctx.stroke(); }
      ctx.restore();
      // Lange namen worden kleiner tot ze passen
      ctx.save(); ctx.font = `800 19px ${getComputedStyle(document.body).fontFamily}`; ctx.fontStretch = "condensed"; const maat = Math.min(19, (19 * 176) / Math.max(1, ctx.measureText(t.naam).width)); ctx.restore();
      text(ctx, t.naam, 124, 1082, maat, p.licht, { italic: false }); text(ctx, "DEL FUEGO", 450, 1082, 19, p.licht, { italic: false });
      if (logo) ctx.drawImage(logo, MID - 41, 1019, 82, (82 * logo.naturalHeight) / logo.naturalWidth);
    },
    bumper(ctx, b, aan) {
      const { x, y, r } = b, top = y - 17;
      disc(ctx, x + 5, y + 8, r + 2, "rgba(0,0,0,.5)"); disc(ctx, x, y, r + 1, p.inkt); disc(ctx, x, y - 2, r - 1, aan ? "#ffe9b8" : "#bdb5ae");
      for (let h = 0; h < 13; h++) disc(ctx, x, y - 3 - h, r - 5, "#1f1a18");
      disc(ctx, x, top, r - 1, p.inkt); disc(ctx, x, top, r - 3, aan ? mix(ring, "#ffffff", 0.5) : ring); disc(ctx, x, top, r - 8, aan ? mix(dop, "#ffffff", 0.35) : dop);
      ctx.save(); ctx.translate(x, top); t.dop?.(ctx, r, aan, +b.id.slice(1)); ctx.restore();
    },
  };
  return { art, stijl: t.stijl ?? {}, palet: p, borden: t.borden ?? [], drie: t.drie };
}

// ---------- Tekenhulp ----------

/** Straal vanuit een punt, om en om gekleurd. */
export function stralen(ctx: Ctx, x: number, y: number, r: number, n: number, kleur: string, draai = 0) {
  ctx.fillStyle = kleur;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + draai, b = Math.PI / n; poly(ctx, [[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a + b) * r, y + Math.sin(a + b) * r]]); ctx.fill(); }
}
/** Ronde plaat met rand, als ondergrond voor lampjes. */
export function schild(ctx: Ctx, x: number, y: number, r: number, vul: string, rand: string, dik = 4) { disc(ctx, x, y, r + dik, rand); disc(ctx, x, y, r, vul); }
/** Naam bij een schot, met een lijn eromheen zodat hij overal leesbaar is. */
export const naam = (ctx: Ctx, t: string, x: number, y: number, maat: number, kleur: string, lijn: string, hoek = 0) => text(ctx, t, x, y, maat, kleur, { angle: hoek, italic: false, line: lijn, width: maat * 0.28, stretch: "semi-condensed" });
/** Afgerond bordje met tekst. */
export function bord(ctx: Ctx, t: string, x: number, y: number, b: number, h: number, vul: string, inkt: string, rand = "#0c0806") {
  ctx.fillStyle = vul; ctx.strokeStyle = rand; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x - b / 2, y - h / 2, b, h, 5); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.font = `800 ${h * 0.72}px ${getComputedStyle(document.body).fontFamily}`; ctx.fontStretch = "condensed"; const maat = Math.min(1, (b - 10) / Math.max(1, ctx.measureText(t).width)) * h * 0.72; ctx.restore();
  text(ctx, t, x, y + 1, maat, inkt, { italic: false });
}
/** Vul en omlijn de huidige vorm. */
export const vul = (ctx: Ctx, kleur: string, lijn?: string, dik = 3) => { ctx.fillStyle = kleur; ctx.fill(); if (lijn) { ctx.lineJoin = "round"; ctx.strokeStyle = lijn; ctx.lineWidth = dik; ctx.stroke(); } };
export const ei = (ctx: Ctx, x: number, y: number, a: number, b: number, hoek = 0) => { ctx.beginPath(); ctx.ellipse(x, y, a, b, hoek, 0, Math.PI * 2); };
/** Tekent iets om een punt, gedraaid en vergroot. */
export function op(ctx: Ctx, x: number, y: number, schaal: number, hoek: number, teken: () => void) { ctx.save(); ctx.translate(x, y); ctx.rotate(hoek); ctx.scale(schaal, Math.abs(schaal)); teken(); ctx.restore(); }
/** Het binnenste van de slingerplaten en alles wat stijf hoort, voor wie een patroon wil. Een vast getal per nummer, zodat het altijd hetzelfde beeld geeft. */
export const ruis = (i: number) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
