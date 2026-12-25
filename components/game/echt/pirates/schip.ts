// Wat er op deze kast beweegt: het schip dat zijn zeilen verliest en zinkt, de armen van het zeemonster, en de draaischijf met zijn paaltje.
import type { Mesh } from "three";
import type { Drie, Kast3D } from "../../drie/beeld";
import type { EchteRegels } from "../tafel";
import { DEK, SCHIJF, ZEE } from "./indeling";
import type { Staat } from "./tafel";

type Los = typeof import("../../drie/los");
type Bouw = InstanceType<Los["Bouw"]>;
type P = [number, number];
const ROMP = "#6e2f1c", DONKER = "#2c130b", GOUD = "#e0a63a", DEKHOUT = "#8a5a30", NAAD = "#5f3a1c", MAST = "#4a2a14", ZEIL = "#efe2c2", STREEP = "#b8281c", RAAM = "#54e08a", ARM = "#1f8f6c", NAP = "#c9f0d6";

/** Omtrek van de romp van boven, boeg naar links, tegen de klok in. */
const romp = (k: number, b = 1): P[] => ([[-94, 0], [-74, 13], [-36, 20], [52, 20], [84, 15], [84, -15], [52, -20], [-36, -20], [-74, -13]] as P[]).map(([x, z]) => [x * k, z * k * b]);
const ring = (r: number, n = 14, x = 0, z = 0): P[] => Array.from({ length: n }, (_, i) => { const a = (-i / n) * Math.PI * 2; return [x + r * Math.cos(a), z + r * Math.sin(a)]; });
const vlakOp = (b: Bouw, p: P[], y: number, kleur: string) => b.vlak(p.map(([x, z]) => [x, y, z]), kleur);
const paal = (b: Bouw, x: number, y0: number, y1: number, r: number, kleur: string) => { b.rand(ring(r, 8, x), ring(r * 0.7, 8, x), y0, y1, kleur); vlakOp(b, ring(r * 0.7, 8, x), y1, kleur); };

function schipVorm(b: Bouw) {
  b.rand(romp(0.86), romp(0.95), 0, 8, DONKER).rand(romp(0.95), romp(0.98), 8, 18, ROMP).rand(romp(0.98), romp(1.02), 18, 21, GOUD).rand(romp(1.02), romp(1.02), 21, 26, ROMP);
  vlakOp(b, romp(1.02), 26, DONKER); vlakOp(b, romp(0.94), 26.4, DEKHOUT);
  for (const z of [-12, -6, 0, 6, 12]) b.vlak([[-58, 26.8, z + 0.5], [46, 26.8, z + 0.5], [46, 26.8, z - 0.5], [-58, 26.8, z - 0.5]], NAAD);
  for (const x of [-22, 24]) b.blok(x, 26, -7, x + 15, 29.5, 7, DONKER).blok(x + 1.6, 29.5, -5.4, x + 13.4, 30, 5.4, "#a8763f");
  // Achterkasteel met ramen, en het voordek
  b.blok(46, 26, -17, 88, 40, 17, ROMP).blok(44, 40, -19, 91, 42.5, 19, GOUD).blok(46, 42.5, -17, 89, 43.4, 17, DEKHOUT).blok(66, 43, -15, 88, 54, 15, ROMP).blok(64, 54, -17, 90, 56, 17, GOUD).blok(66, 56, -15, 88, 56.8, 15, DEKHOUT);
  for (const x of [51, 62, 73]) b.blok(x, 30, 17, x + 7, 37, 17.8, RAAM);
  b.blok(70, 46, 15, 84, 52, 15.8, RAAM).blok(-70, 26, -11, -44, 33, 11, ROMP).blok(-72, 33, -12, -43, 35, 12, GOUD).blok(-70, 35, -10, -45, 35.7, 10, DEKHOUT);
  // Kanonnen langs de zijkant
  for (const x of [-52, -32, -12, 8, 28]) b.blok(x, 10, 17, x + 9, 17, 20.6, DONKER).blok(x + 2, 11.6, 20, x + 7, 15.6, 25, "#8b9097");
  // Boegspriet en masten
  b.blok(-120, 30, -1.6, -70, 33.5, 1.6, MAST);
  paal(b, -44, 26, 138, 2.8, MAST); paal(b, 4, 26, 162, 3.2, MAST); paal(b, 54, 43, 142, 2.8, MAST);
  b.vlak([[5, 162, 0], [5, 142, 0], [42, 146, 0], [42, 158, 0]], "#1a1412"); for (const [x, y] of [[-44, 120], [4, 140], [54, 126], [-44, 78], [4, 90], [54, 92]]) b.blok(x - 21, y, 1.5, x + 21, y + 2.6, 4, MAST);
}
/** Bolle zeilen aan een mast. */
function zeilVorm(b: Bouw, x: number, onder: number, midden: number, boven: number, breed: number) {
  for (const [y0, y1, b0, b1] of [[onder, midden, breed, breed * 0.88], [midden + 4, boven, breed * 0.86, breed * 0.66]]) for (let i = 0; i < 6; i++) {
    const u = (t: number, w: number): number => x + (t - 0.5) * 2 * w, z = (t: number, k: number) => 5 + Math.sin(Math.PI * t) * 9 * k, t0 = i / 6, t1 = (i + 1) / 6, m = (y0 + y1) / 2, bm = (b0 + b1) / 2 + 1.5, kleur = i % 2 ? ZEIL : STREEP;
    b.vlak([[u(t0, b0), y0, z(t0, 0.5)], [u(t1, b0), y0, z(t1, 0.5)], [u(t1, bm), m, z(t1, 1)], [u(t0, bm), m, z(t0, 1)]], kleur);
    b.vlak([[u(t0, bm), m, z(t0, 1)], [u(t1, bm), m, z(t1, 1)], [u(t1, b1), y1, z(t1, 0.4)], [u(t0, b1), y1, z(t0, 0.4)]], kleur);
  }
}
/** Arm van het monster met zuignappen, kromt naar rechts. */
function armVorm(b: Bouw, hoog: number) {
  const n = 15, punt = (t: number): [number, number, number] => { const a = t * t * 4.1; return [10 * t + 17 * (1 - Math.cos(a)) * t, hoog * (t - 0.34 * t * t * t) - 9 * Math.sin(a) * t, 5 * Math.sin(t * 3)]; };
  const krans = (t: number): [number, number, number][] => { const [x, y, z] = punt(t), [a, c] = punt(Math.min(1, t + 0.02)), [e, f] = punt(Math.max(0, t - 0.02)), l = Math.hypot(a - e, c - f) || 1, nx = -(c - f) / l, ny = (a - e) / l, r = 10.5 * (1 - t * 0.8); return Array.from({ length: 9 }, (_, i) => { const q = (i / 9) * Math.PI * 2; return [x + nx * r * Math.cos(q), y + ny * r * Math.cos(q), z + r * Math.sin(q)]; }); };
  for (let i = 0; i < n; i++) { const o = krans(i / n), v = krans((i + 1) / n); for (let j = 0; j < 9; j++) { const k = (j + 1) % 9; b.vlak([o[j], o[k], v[k], v[j]], ARM); } if (i % 2 === 0 && i < 12) { const [x, y, z] = punt((i + 0.5) / n), r = 3.4 * (1 - (i / n) * 0.7), h = 10.5 * (1 - ((i + 0.5) / n) * 0.8); b.vlak(Array.from({ length: 8 }, (_, j): [number, number, number] => { const q = (j / 8) * Math.PI * 2; return [x + r * Math.cos(q) + 1, y + r * Math.sin(q), z + h + 0.6]; }), NAP); } }
}
/** De ronde plaat: lichte vakken met donkere naden, een paar rode, en een naaf. */
function schijfVorm(b: Bouw, r: number) {
  vlakOp(b, ring(r, 48), 0.5, "#14262a");
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, d = Math.PI / 16 - 0.035, p = (h: number, s: number): [number, number, number] => [Math.cos(h) * s, 1, -Math.sin(h) * s]; b.vlak([p(a - d, 16), p(a - d, r - 2.6), p(a, r - 2), p(a + d, r - 2.6), p(a + d, 16)], i % 8 === 0 ? "#c8301f" : i % 4 === 0 ? "#2f8f6a" : i % 2 ? "#eef0e2" : "#cfd8cc"); }
  vlakOp(b, ring(14.5, 24), 1.3, "#14262a"); vlakOp(b, ring(11, 24), 1.7, GOUD); vlakOp(b, ring(5, 16), 2.4, "#14262a");
}

export function schipBeeld(): Kast3D {
  type Delen = { schip: Mesh; zeil: Mesh[]; arm: Mesh[]; schijf: Mesh; paal: Mesh };
  let voor: object | null = null, m: Delen | null = null, zonk = 0, op = 0, stuk = [0, 0, 0], tel = -1, schok = 0, draai = 0, vaart = 0, hoog = 0;
  const maak = async (d: Drie): Promise<Delen> => {
    const { Bouw } = await import("../../drie/los"), los = (vorm: (b: Bouw) => void) => { const b = new Bouw(), x = d["flippers"][0].clone(); vorm(b); x.geometry = b.klaar(); x.position.set(0, 0, 0); x.rotation.set(0, 0, 0); x.visible = false; d["scene"].add(x); return x; };
    return { schip: los(schipVorm), zeil: ([[-44, 40, 78, 119, 23], [4, 38, 90, 139, 25], [54, 62, 92, 125, 21]] as const).map(([x, y0, y1, y2, w]) => los((b) => zeilVorm(b, x, y0, y1, y2, w))), arm: [104, 132, 118, 96].map((h) => los((b) => armVorm(b, h))), schijf: los((b) => schijfVorm(b, SCHIJF.r - 6)), paal: los((b) => { b.rand(ring(4.4), ring(4.4), 0, 22, "#d8dbe0").rand(ring(4.8), ring(4.8), 9, 16, "#c8301f"); vlakOp(b, ring(4.4), 22, "#f4f5f7"); vlakOp(b, ring(4.8), 16, "#c8301f"); }) };
  };
  return {
    elkBeeld(d, g, dt) {
      if (voor !== d) { voor = d; m = null; tel = -1; zonk = op = 0; stuk = [0, 0, 0]; void maak(d).then((x) => { if (voor === d) m = x; }); }
      if (!m) return;
      const s = (g.rules as EchteRegels<Staat>).staat, weg = g.isDown("schip"), monster = s.kraken.loopt && weg, naar = (x: number, doel: number, snel: number) => x + (doel - x) * Math.min(1, dt * snel);
      zonk = naar(zonk, weg ? 1 : 0, weg ? 1.7 : 2.6); op = naar(op, monster ? 1 : 0, 2.4);
      // Een treffer: het schip schudt en het water spat op
      const nu = s.zeil.n + s.romp.n + s.klap.n; if (tel >= 0 && nu > tel) { schok = 1; d.spray(ZEE.x, ZEE.y + 10, ZEE.z + 14, 16, "water", 160); } tel = nu; schok = Math.max(0, schok - dt * 1.3);
      const t = d.calm ? 0 : d.time, wild = s.davy.loopt && !weg ? 0.13 : 0.018, rol = Math.sin(t * (wild > 0.1 ? 5.2 : 1.3)) * wild + Math.sin(schok * 26) * schok * 0.09, heel = s.zeil.n >= s.nodigZ() ? 3 : Math.floor((3 * s.zeil.n) / Math.max(1, s.nodigZ()));
      for (const [i, x] of [m.schip, ...m.zeil].entries()) {
        x.visible = zonk < 0.93;
        x.position.set(ZEE.x, ZEE.z - zonk * 40, ZEE.y); x.rotation.set(0, ZEE.hoek, rol - zonk * 0.42); x.scale.set(ZEE.maat, ZEE.maat * (1 - zonk * 0.66), ZEE.maat);
        if (!i) continue;
        const k = i - 1; stuk[k] = naar(stuk[k], heel > 2 - k ? 1 : 0, 4); x.visible &&= stuk[k] < 0.96; x.scale.y *= 1 - stuk[k] * 0.7; x.position.y -= stuk[k] * 8; x.rotation.x = stuk[k] * 0.7;
      }
      m.arm.forEach((x, i) => { x.visible = op > 0.03; const [dx, dz] = [[-62, 12], [-18, -8], [26, 12], [64, -6]][i]; x.position.set(ZEE.x + dx, ZEE.z, ZEE.y - dx * 0.4 + dz); x.rotation.set(0, i % 2 ? Math.PI * 0.12 : -0.2, Math.sin(t * 2.1 + i * 1.7) * 0.16); x.scale.set((i % 2 ? -1.15 : 1.15) * (0.5 + op * 0.5), Math.max(0.02, op), 0.5 + op * 0.5); });
      vaart = naar(vaart, g.fieldsOn.draai ? 9 : 0, g.fieldsOn.draai ? 5 : 1.4); draai = (draai + vaart * dt * (d.calm ? 0.25 : 1)) % (Math.PI * 2);
      m.schijf.visible = m.paal.visible = true; m.schijf.position.set(SCHIJF.x, DEK + 0.4, SCHIJF.y); m.schijf.rotation.y = -draai;
      hoog = naar(hoog, g.isDown("paal") ? 0 : 1, 12); m.paal.visible = hoog > 0.05; m.paal.position.set(SCHIJF.x - 38.5, DEK - 22 + hoog * 23, SCHIJF.y + 29);
    },
  };
}
