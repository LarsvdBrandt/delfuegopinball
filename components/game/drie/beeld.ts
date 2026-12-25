// De kast in 3D. Het stilstaande deel is vooraf uitgerekend met echte lichtstralen (zie vpx/web), in lagen: gewoon licht, lampjes, vuur en hoogte.
// Alles wat beweegt komt er hier elk beeld overheen: bal, flippers, doelen, vlammen, water en licht.
import {
  AddEquation, BufferAttribute, CustomBlending, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, MaxEquation, LinearMipmapLinearFilter, Matrix4, Mesh, DoubleSide, OneFactor, OneMinusSrcAlphaFactor,
  type PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, SRGBColorSpace, Texture, CanvasTexture, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget, BufferGeometry, type IUniform,
} from "three";
import { BALL_R, type Machine } from "../engine";
import { canvas, type Look, readFont, text } from "../paint";
import type { Ball, GameEvent, Lamp } from "../types";
import { doelVorm, flipperVorm, plunjerVorm, spinnerVorm } from "./los";
import { maakCamera } from "./camera";
import { projectie, type Kijk } from "./kijk";
import * as S from "./shaders";
import type { Beeld, Punt } from "../toon";

export type Vlam = { x: number; y: number; z: number; b: number; h: number };
/** Wat een kast zelf toevoegt. */
export interface Kast3D {
  /** Halve breedte en hoogte van een balkvormig lampje, in keer zijn maat. */
  balk?: readonly [number, number];
  /** Vuur dat altijd brandt. */
  vuur?: Vlam[];
  /** Kleur van een lampje dat van kleur kan wisselen, anders die uit het beeld. */
  elkBeeld?(d: Drie, g: Machine, dt: number): void;
}
type Kleur = readonly [number, number, number];
type Deel = { x: number; y: number; z: number; vx: number; vy: number; vz: number; leeft: number; vol: number; maat: number; kleur: Kleur; val: number };
const WATER: Kleur[] = [[0.25, 0.6, 1], [0.5, 0.8, 1], [0.8, 0.95, 1]], VONK: Kleur[] = [[1, 0.75, 0.2], [1, 0.45, 0.08], [1, 0.9, 0.55]];
const MAX_LAMP = 96, MAX_LICHT = 24, MAX_VLAM = 40, MAX_DEEL = 260, MAX_BAL = 48, POPS = 6;
const LAAG = ["basis", "lampen", "vuur", "hoogte"] as const;

/** Een rij vierkantjes met eigen gegevens, in een keer getekend. */
class Rij {
  readonly mesh: Mesh;
  readonly a: Record<string, Float32Array> = {};
  private attrs: InstancedBufferAttribute[] = [];
  n = 0;
  constructor(readonly max: number, maten: Record<string, number>, mat: ShaderMaterial, orde: number) {
    const g = new InstancedBufferGeometry(), vlak = new PlaneGeometry(2, 2);
    g.index = vlak.index;
    g.setAttribute("position", vlak.attributes.position);
    for (const [k, n] of Object.entries(maten)) {
      const q = new InstancedBufferAttribute((this.a[k] = new Float32Array(max * n)), n);
      q.setUsage(DynamicDrawUsage);
      g.setAttribute(k, q);
      this.attrs.push(q);
    }
    this.mesh = new Mesh(g, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = orde;
  }
  klaar() {
    (this.mesh.geometry as InstancedBufferGeometry).instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    for (const q of this.attrs) { q.clearUpdateRanges(); q.addUpdateRange(0, this.n * q.itemSize); q.needsUpdate = true; }
  }
}

const laad = async (url: string) => { const i = new Image(); i.src = url; await i.decode(); return i; };
const plaat = (i: HTMLImageElement | HTMLCanvasElement, mip = false) => {
  const t = i instanceof HTMLCanvasElement ? new CanvasTexture(i) : new Texture(i);
  t.generateMipmaps = mip;
  t.minFilter = mip ? LinearMipmapLinearFilter : LinearFilter;
  t.needsUpdate = true;
  return t;
};

/** De plaatjes van een kast. Gooit een fout als er iets niet binnenkomt. */
export async function haalBeeld(slug: string) {
  const [basis, lampen, vuur, hoogte, film] = await Promise.all([...LAAG.map((l) => laad(`/spel/${slug}/${l}.webp`)), laad("/spel/vlam.webp")]);
  return { basis, lampen, vuur, hoogte, film };
}

export class Drie implements Beeld {
  readonly cam: PerspectiveCamera;
  /** Van tafel naar beeld, 0 tot 1. */
  readonly plek: (x: number, y: number, z?: number) => { x: number; y: number };
  time = 0;
  /** Doven alle lampen op de tafel, op een plek na: voor de uitleg. */
  spot: Punt | null = null;
  /** Hoe fel het gewone licht op de tafel is. De kast mag het dimmen als het spannend wordt. */
  zaal: Kleur = [1, 1, 1];
  /** Hoe fel de vuurlaag brandt, en of die flakkert. */
  gloed = 1;
  flakker = true;
  /** Hier wijst de pijl. */
  wijs: Punt | null = null;
  private gl: WebGLRenderer;
  private scene = new Scene();
  private masker = new Scene();
  private doel = new WebGLRenderTarget(4, 4, { depthBuffer: false, generateMipmaps: false });
  private u: Record<string, IUniform>;
  private lampen: Rij;
  private bal: Rij;
  private schaduw: Rij;
  private vlam: Rij;
  private vonk: Rij;
  private teken: Rij;
  private stand: Float32Array;
  private delen: Deel[] = [];
  private pops: { x: number; y: number; z: number; leeft: number }[] = Array.from({ length: POPS }, () => ({ x: 0, y: 0, z: 0, leeft: 0 }));
  private popNr = 0;
  private popDoek = canvas(256, 64 * (POPS + 1));
  private popPlaat: CanvasTexture;
  private flippers: Mesh[];
  private doelen: { mesh: Mesh; index: number; zak: number; nx: number; nz: number; aan: IUniform }[] = [];
  private spinners: { mesh: Mesh; id: string }[];
  private hekken: { mesh: Mesh; index: number; dicht: number }[];
  private bundel?: Mesh;
  private plunjer: Mesh;
  private gi = new Vector3(1, 1, 1);
  private flits = 0;
  private schud = 0;
  private spotAan = 0;
  private lichten = 0;
  private waren: Texture[];
  private weg = false;
  /** Gaat omlaag als het toestel het niet bijhoudt. */
  private scherp = 1;
  private traag = 0;

  constructor(private canvas: HTMLCanvasElement, context: WebGL2RenderingContext, private g: Machine, beeld: Awaited<ReturnType<typeof haalBeeld>>, readonly look: Look, private kast: Kast3D, private kijk: Kijk, readonly calm: boolean) {
    this.gl = new WebGLRenderer({ canvas, context });
    this.gl.outputColorSpace = SRGBColorSpace; // de kleurprogramma's rekenen zelf al om
    this.gl.autoClear = false;
    this.cam = maakCamera(kijk);
    this.plek = projectie(kijk);
    readFont();
    const l = g.layout, m = this.cam.matrixWorld.elements, basis = plaat(beeld.basis, true), lampen = plaat(beeld.lampen, true), vuur = plaat(beeld.vuur), hoogte = plaat(beeld.hoogte), film = plaat(beeld.film, true);
    this.popPlaat = plaat(this.popDoek) as CanvasTexture;
    const letters = this.letters();
    this.waren = [basis, lampen, vuur, hoogte, film, this.popPlaat, letters];
    this.u = {
      uBasis: { value: basis }, uLampen: { value: lampen }, uVuur: { value: vuur }, uHoogte: { value: hoogte }, uMasker: { value: this.doel.texture }, uMaat: { value: new Vector2(1, 1) },
      uGi: { value: this.gi }, uLamp: { value: 1.7 }, uVlam: { value: 0 }, uDim: { value: 1 }, uFlits: { value: 0 }, uSpot: { value: new Vector4() }, uSpotAan: { value: 0 },
      uNaar: { value: new Matrix4().multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse) }, uStraal: { value: BALL_R }, uOog: { value: this.cam.position },
      uRechts: { value: new Vector3(m[0], m[1], m[2]) }, uOp: { value: new Vector3(m[4], m[5], m[6]) }, uUit: { value: new Vector3(m[8], m[9], m[10]) },
    };
    const mat = (vertexShader: string, fragmentShader: string, o = {}, extra: Record<string, IUniform> = {}) => new ShaderMaterial({ uniforms: { ...this.u, ...extra }, vertexShader, fragmentShader, depthTest: false, depthWrite: false, side: DoubleSide, ...o });
    const voor = { transparent: true, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor };

    const vlak = new Mesh(new PlaneGeometry(2, 2), mat(S.VLAK_V, S.VLAK_F));
    vlak.frustumCulled = false;
    this.lampen = new Rij(MAX_LAMP + MAX_LICHT, { aPlek: 4, aVorm: 4, aKleur: 4 }, mat(S.MASKER_V, S.MASKER_F, { transparent: true, blending: CustomBlending, blendEquation: AddEquation, blendEquationAlpha: MaxEquation, blendSrc: OneFactor, blendDst: OneFactor }), 0);
    this.masker.add(this.lampen.mesh);
    this.schaduw = new Rij(MAX_BAL, { aPlek: 4, aSterk: 1 }, mat(S.SCHADUW_V, S.SCHADUW_F, { transparent: true }), 1);
    this.bal = new Rij(MAX_BAL, { aBal: 4, aSterk: 1 }, mat(S.BAL_V, S.BAL_F, { transparent: true, depthTest: true }), 4);
    const plaatje = { aPlek: 4, aMaat: 4, aKleur: 4, aUit: 4 };
    this.vlam = new Rij(MAX_VLAM, plaatje, mat(S.PLAATJE_V, S.VLAM_F, voor, { uPlaat: { value: film } }), 5);
    this.vonk = new Rij(MAX_DEEL, plaatje, mat(S.PLAATJE_V, S.VONK_F, voor), 6);
    this.teken = new Rij(POPS + 1, plaatje, mat(S.PLAATJE_V, S.TEKEN_F, voor, { uPlaat: { value: this.popPlaat } }), 7);
    this.scene.add(vlak, this.schaduw.mesh, this.bal.mesh, this.vlam.mesh, this.vonk.mesh, this.teken.mesh);

    // Lampjes: elk krijgt een zachte rand die net niet bij de buurman komt
    const lijst: (Lamp & { z?: number })[] = [...l.lamps, ...l.bumpers.map((b) => ({ id: `bumper-${b.id}`, x: b.x, y: b.y, shape: "rond" as const, size: b.r * 1.25, angle: 0, z: 46 }))];
    if (lijst.length > MAX_LAMP) throw new Error("Te veel lampjes");
    this.stand = new Float32Array(lijst.length);
    lijst.forEach((x, i) => {
      const balk = x.shape === "balk", h = x.z ?? (x.layer ? l.deck ?? 0 : 0);
      const buur = Math.min(...lijst.map((y) => (y === x || (y.layer ?? 0) !== (x.layer ?? 0) || !y.z !== !x.z ? 1e9 : Math.hypot(y.x - x.x, y.y - x.y) - (balk && y.shape === "balk" ? 7 : y.size * 0.9) - (balk ? 7 : x.size * 0.9))));
      this.lampen.a.aPlek.set([x.x, x.y, h, x.angle ?? 0], i * 4);
      const [bb, bh] = this.kast.balk ?? [0.95, 0.38];
      this.lampen.a.aVorm.set([x.size * (balk ? bb : 0.72), x.size * (balk ? bh : 0.72), Math.max(3, Math.min(x.size * 1.9, buur + x.size * 0.35)), 0], i * 4);
    });
    this.ids = lijst.map((x) => x.id);

    // Bewegende onderdelen
    const deel = (geo: BufferGeometry, extra: Record<string, IUniform> = {}) => {
      const mesh = new Mesh(geo, mat(S.DEEL_V, S.DEEL_F, { depthTest: true, depthWrite: true }, { uPlaat: { value: letters }, uMetPlaat: { value: 0 }, uAan: { value: 0 }, ...extra }));
      mesh.renderOrder = 2;
      this.scene.add(mesh);
      return mesh;
    };
    this.flippers = g.flippers.map((f) => { const x = deel(flipperVorm(f, look.flipper)); x.position.set(f.x, f.layer ? l.deck ?? 0 : 0, f.y); return x; });
    let nr = 0;
    g.walls.forEach((s, index) => {
      if (s.kind !== "target") return;
      const breed = Math.hypot(s.bx - s.ax, s.by - s.ay), uv = [(nr % 8) / 8, 1 - Math.floor(nr / 8) / 4 - 0.25, ((nr % 8) + 1) / 8, 1 - Math.floor(nr / 8) / 4] as [number, number, number, number];
      const aan = { value: 0 }, x = deel(doelVorm(breed, s.drop ? 21 : 18, look.target, uv), { uMetPlaat: { value: 1 }, uAan: aan });
      nr++;
      // De voorkant kijkt naar de speler, of naar het midden als het doel opzij staat.
      let hoek = Math.atan2(s.by - s.ay, s.bx - s.ax);
      const mx = (s.ax + s.bx) / 2, my = (s.ay + s.by) / 2, naar = -Math.sin(hoek) * (l.w * 0.48 - mx) + Math.cos(hoek) * (l.h - my) * 0.35;
      if (naar < 0) hoek += Math.PI;
      const onder = (s.layer ? l.deck ?? 0 : 0) + (s.drop ? 0 : 3);
      x.position.set(mx, onder, my);
      x.rotation.y = -hoek;
      this.doelen.push({ mesh: x, index, zak: 0, nx: -Math.sin(hoek), nz: Math.cos(hoek), aan });
    });
    this.spinners = l.spinners.map((s) => { const x = deel(spinnerVorm(Math.hypot(s.bx - s.ax, s.by - s.ay) - 6, look.target)); x.position.set((s.ax + s.bx) / 2, 17 + (s.layer ? l.deck ?? 0 : 0), (s.ay + s.by) / 2); x.rotation.order = "YXZ"; x.rotation.y = -Math.atan2(s.by - s.ay, s.bx - s.ax); return { mesh: x, id: s.id }; });
    this.hekken = g.walls.flatMap((s, index) => {
      if (!s.switched || s.kind !== "wall" || s.hidden) return [];
      const mesh = deel(doelVorm(Math.hypot(s.bx - s.ax, s.by - s.ay) + 6, 22, { face: "#c9c4bd", edge: "#f4f0ea" }, [-1, -1, -1, -1]));
      mesh.position.set((s.ax + s.bx) / 2, 0, (s.ay + s.by) / 2);
      mesh.rotation.y = -Math.atan2(s.by - s.ay, s.bx - s.ax);
      return [{ mesh, index, dicht: 1 }];
    });
    this.plunjer = deel(plunjerVorm(look.target.face));
    this.pijlDoek();
  }
  private ids: string[];

  /** Letters op de doelen, 8 bij 4. */
  private letters() {
    const c = canvas(512, 256), x = c.getContext("2d")!, { face, edge, ink } = this.look.target;
    x.fillStyle = face;
    x.fillRect(0, 0, 512, 256);
    let nr = 0;
    for (const s of this.g.walls) {
      if (s.kind !== "target") continue;
      const px = (nr % 8) * 64, py = Math.floor(nr / 8) * 64, t = s.id!.split("-").pop()!;
      nr++;
      x.strokeStyle = edge; x.lineWidth = 5; x.strokeRect(px + 5, py + 5, 54, 54);
      if (t.length === 1 && /[a-z]/i.test(t)) text(x, t.toUpperCase(), px + 32, py + 34, 46, ink, { italic: false });
      else { x.fillStyle = edge; x.beginPath(); x.arc(px + 32, py + 32, 13, 0, 7); x.fill(); x.fillStyle = face; x.beginPath(); x.arc(px + 32, py + 32, 6, 0, 7); x.fill(); }
    }
    return plaat(c, true);
  }
  private pijlDoek() {
    const x = this.popDoek.getContext("2d")!, y = 64 * POPS;
    x.clearRect(0, y, 256, 64);
    x.save();
    x.translate(32, y + 32);
    const p = new Path2D("M-11-27H11V-2H25L0 27L-25-2H-11Z");
    x.lineJoin = "round";
    x.strokeStyle = "#140604"; x.lineWidth = 9; x.stroke(p);
    x.strokeStyle = "#fff3cf"; x.lineWidth = 4; x.stroke(p);
    x.fillStyle = "#ffb81c"; x.fill(p);
    x.restore();
    this.popPlaat.needsUpdate = true;
  }

  resize() {
    const dpr = Math.min(1.5, devicePixelRatio || 1), b = Math.round(Math.min(960, this.canvas.clientWidth * dpr) * this.scherp), h = Math.round(b * this.kijk.ratio);
    if (!b || (b === this.canvas.width && h === this.canvas.height)) return;
    this.gl.setSize(b, h, false);
    this.u.uMaat.value.set(b, h);
    this.doel.setSize(Math.round(b / 3), Math.round(h / 3));
  }

  // ---------- Reageren op het spel ----------

  spray(x: number, y: number, z: number, n: number, soort: "vonk" | "water" | "rook" = "vonk", vaart = 200) {
    const lijst = soort === "water" ? WATER : VONK;
    for (let i = 0; i < n && this.delen.length < MAX_DEEL; i++) {
      const a = Math.random() * 6.283, v = vaart * (0.25 + Math.random() * 0.75), t = 0.3 + Math.random() * 0.45;
      this.delen.push({ x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 40 + Math.random() * vaart * 0.9, leeft: t, vol: t, maat: 1.5 + Math.random() * 2, kleur: lijst[(Math.random() * 3) | 0], val: soort === "water" ? 620 : 480 });
    }
  }
  /** Straal van a naar b, bijvoorbeeld uit de brandslang. */
  jet(x: number, y: number, z: number, tx: number, ty: number, n: number) {
    for (let i = 0; i < n && this.delen.length < MAX_DEEL; i++) {
      const t = 0.42 + Math.random() * 0.12, r = () => (Math.random() - 0.5) * 34;
      this.delen.push({ x, y, z, vx: (tx - x) / t + r(), vy: (ty - y) / t + r(), vz: 310 * t - z / t + r(), leeft: t, vol: t, maat: 2.2 + Math.random() * 2.4, kleur: WATER[(Math.random() * 3) | 0], val: 620 });
    }
  }
  regen(x: number, y: number) {
    if (this.delen.length < MAX_DEEL) this.delen.push({ x, y, z: 150, vx: -40, vy: 10, vz: -420, leeft: 0.5, vol: 0.5, maat: 1.7, kleur: WATER[1], val: 300 });
  }
  bliksem() { this.flits = Math.max(this.flits, 0.7); }
  private pop(tekst: string, x: number, y: number, z: number) {
    const i = this.popNr++ % POPS, c = this.popDoek.getContext("2d")!;
    c.clearRect(0, i * 64, 256, 64);
    text(c, tekst, 128, i * 64 + 34, 40, this.look.popup, { line: "rgba(10,3,1,.95)", width: 9 });
    this.popPlaat.needsUpdate = true;
    this.pops[i] = { x: Math.min(this.g.layout.w - 80, Math.max(50, x)), y, z: z + 34, leeft: 0.8 };
  }

  react(events: GameEvent[], getal: (n: number) => string = (n) => n.toLocaleString("nl-NL")) {
    for (const e of events) {
      if (e.type === "hit") {
        const n = { bumper: 10, sling: 6, target: 8, hole: 10, eject: 8, kick: 16, launch: 8, spin: 1, lane: 4, ramp: 0, wall: 2, flip: 0, nudge: 0, chute: 0 }[e.what];
        if (n) this.spray(e.x, e.y, e.z + 12, n);
        if (e.points >= (this.g.table.balls === 5 ? 50 : 1000) && e.what !== "spin") this.pop(getal(e.points), e.x, e.y, e.z);
        if (e.what === "nudge") this.schud = 1;
      } else if (e.type === "cue") {
        if (["jackpot", "super", "multiball", "win", "extra"].includes(e.name)) this.flits = 1;
        else if (e.name === "tilt") this.schud = 1.6;
      }
    }
  }

  // ---------- Elk beeld ----------

  /** Los licht op de tafel, alleen voor dit beeld. */
  licht(x: number, y: number, r: number, [a, b, c]: Kleur, k = 1) {
    if (this.lichten >= MAX_LICHT || k <= 0.01) return;
    const i = this.ids.length + this.lichten++, { aPlek, aVorm, aKleur } = this.lampen.a;
    aPlek.set([x, y, 0, 0], i * 4); aVorm.set([0, 0, 0, r], i * 4); aKleur.set([a * k, b * k, c * k, 0], i * 4);
  }
  /** Een vlam die naar je toe staat. */
  vuur(x: number, y: number, z: number, b: number, h: number, k = 1, kleur: Kleur = [1, 1, 1], nr = 0) {
    const r = this.vlam;
    if (r.n >= r.max || k <= 0.01) return;
    const i = r.n++, f = this.calm ? nr * 5 : Math.floor(this.time * 16 + nr * 5) , beeld = ((f % 12) + 12) % 12;
    r.a.aPlek.set([x, y, z, 0], i * 4); r.a.aMaat.set([b / 2, h / 2, 0, 0.86], i * 4); r.a.aKleur.set([...kleur, k], i * 4);
    r.a.aUit.set([(beeld % 4) / 4, 1 - Math.floor(beeld / 4) / 3 - 1 / 3, (nr % 2 ? -1 : 1) / 4, 1 / 3], i * 4);
    if (nr % 2) r.a.aUit[i * 4] += 0.25;
  }

  /** Lichtbundel van hoog naar een plek op de tafel. */
  straal(x: number, y: number, z: number, tx: number, ty: number, breed: number, [a, b, c]: Kleur, k = 1) {
    if (!this.bundel) {
      this.bundel = new Mesh(new BufferGeometry(), new ShaderMaterial({ uniforms: { uKleur: { value: new Vector4() } }, vertexShader: S.STRAAL_V, fragmentShader: S.STRAAL_F, transparent: true, depthTest: false, depthWrite: false, side: DoubleSide, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor }));
      this.bundel.geometry.setAttribute("position", new BufferAttribute(new Float32Array(12), 3));
      this.bundel.geometry.setAttribute("uv", new BufferAttribute(new Float32Array([0, -1, 0, 1, 1, 1, 1, -1]), 2));
      this.bundel.geometry.setIndex([0, 1, 2, 0, 2, 3]);
      this.bundel.frustumCulled = false;
      this.bundel.renderOrder = 6;
      this.scene.add(this.bundel);
    }
    const l = Math.hypot(tx - x, ty - y) || 1, nx = -(ty - y) / l, ny = (tx - x) / l, p = this.bundel.geometry.attributes.position, s = 5;
    p.setXYZ(0, x - nx * s, z, y - ny * s); p.setXYZ(1, x + nx * s, z, y + ny * s); p.setXYZ(2, tx + nx * breed, 2, ty + ny * breed); p.setXYZ(3, tx - nx * breed, 2, ty - ny * breed);
    p.needsUpdate = true;
    (this.bundel.material as ShaderMaterial).uniforms.uKleur.value.set(a, b, c, k);
    this.bundel.visible = k > 0.01;
  }
  /** Ronde plaat in het speelveld die kan draaien. */
  schijf(beeld: HTMLCanvasElement, x: number, y: number, r: number) {
    const t = plaat(beeld, true), mesh = new Mesh(new PlaneGeometry(r * 2, r * 2), new ShaderMaterial({ uniforms: { ...this.u, uPlaat: { value: t }, uDraai: { value: 0 } }, vertexShader: S.SCHIJF_V, fragmentShader: S.SCHIJF_F, transparent: true, depthTest: false, depthWrite: false, side: DoubleSide }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.4, y);
    mesh.renderOrder = 0.5;
    this.scene.add(mesh);
    this.waren.push(t);
    return (hoek: number) => { (mesh.material as ShaderMaterial).uniforms.uDraai.value = hoek; };
  }

  private balErbij(b: { x: number; y: number }, z: number, sterk: number) {
    const i = this.bal.n;
    if (i >= MAX_BAL) return;
    this.bal.n++;
    this.bal.a.aBal.set([b.x, b.y, z, 0], i * 4);
    this.bal.a.aSterk[i] = sterk;
  }
  private schaduwErbij(x: number, y: number, r: number, z: number, sterk: number) {
    const i = this.schaduw.n;
    if (i >= MAX_BAL) return;
    this.schaduw.n++;
    this.schaduw.a.aPlek.set([x, y, r, z], i * 4);
    this.schaduw.a.aSterk[i] = sterk;
  }
  private drawBall(b: Ball) {
    const dek = b.layer ? this.g.layout.deck ?? 0 : 0, z = dek + b.z;
    if (b.held > 0) { this.balErbij(b, -7, 1); return; }
    if (!b.onPlunger && !this.calm && Math.hypot(b.vx, b.vy) > 420) for (let i = 3; i < b.trail.length - 3; i += 3) this.balErbij({ x: b.trail[i], y: b.trail[i + 1] }, dek + b.trail[i + 2], (i / b.trail.length) * 0.22);
    this.schaduwErbij(b.x + 2 + b.z * 0.12, b.y + 4 + b.z * 0.1, BALL_R * 1.55 + b.z * 0.12, dek + 0.4, Math.max(0.15, 0.85 - b.z * 0.012));
    this.balErbij(b, z, 1);
  }

  draw(dt: number) {
    if (this.weg || this.canvas.width < 2) return;
    const { g, u } = this, l = g.layout;
    this.time += dt;
    this.traag = Math.max(0, this.traag + (dt > 0.024 ? 1 : -1.5));
    if (this.traag > 24 && this.scherp > 0.5) { this.traag = 0; this.scherp *= 0.8; this.resize(); }
    this.schud = Math.max(0, this.schud - dt * 4);
    this.flits = Math.max(0, this.flits - dt * 2.6);
    this.lichten = this.vlam.n = this.bal.n = this.schaduw.n = this.vonk.n = this.teken.n = 0;
    const langzaam = this.calm || Math.sin(this.time * 7.5) > 0, snel = this.calm || Math.sin(this.time * 20) > 0, kl = this.lampen.a.aKleur;

    // Lampjes
    this.ids.forEach((id, i) => {
      const bumper = id.startsWith("bumper-") ? g.flash[id.slice(7)] ?? 0 : 0;
      const s = g.tilted ? 0 : g.rules.lamp(id), wil = bumper > 0 ? 1 : s === 1 || (s === 2 && langzaam) || (s === 3 && snel) ? 1 : 0;
      const nu = (this.stand[i] += (wil - this.stand[i]) * Math.min(1, dt * (wil ? 30 : 12)));
      kl[i * 4 + 3] = nu < 0.02 ? 0 : id.startsWith("bumper-") ? nu * (0.35 + bumper) : nu;
    });
    for (const b of l.bumpers) this.licht(b.x, b.y, b.r * 3.4, [1, 0.5, 0.16], (g.flash[b.id] ?? 0) * 0.5);

    // Vuur
    this.kast.elkBeeld?.(this, g, dt);
    this.kast.vuur?.forEach((v, i) => this.vuur(v.x, v.y, v.z, v.b, v.h, 0.72, [1, 0.94, 0.86], i));
    u.uVlam.value = this.gloed * (g.tilted ? 0.3 : 1) * (this.calm || !this.flakker ? 1 : 0.86 + 0.16 * Math.sin(this.time * 11) + 0.12 * Math.sin(this.time * 23.7 + 1));

    // Onderdelen
    g.flippers.forEach((f, i) => {
      this.flippers[i].rotation.y = -f.angle * f.side;
      const c = Math.cos(f.angle) * f.side, s = Math.sin(f.angle);
      for (let k = 0; k < 4; k++) this.schaduwErbij(f.x + c * f.length * (k / 3) + 2, f.y + s * f.length * (k / 3) + 5, (f.r0 + (f.r1 - f.r0) * (k / 3)) * 1.9, (f.layer ? l.deck ?? 0 : 0) + 0.4, 0.5);
    });
    for (const d of this.doelen) {
      const s = g.walls[d.index], weg = s.drop && !g.solid[d.index] ? 1 : 0, f = s.drop ? 0 : g.flash[s.id!] ?? 0;
      d.zak += (weg - d.zak) * Math.min(1, dt * 22);
      d.mesh.visible = d.zak < 0.97;
      d.mesh.position.y = (s.layer ? l.deck ?? 0 : 0) + (s.drop ? 0 : 3) - d.zak * 23;
      d.mesh.position.x = (s.ax + s.bx) / 2 - d.nx * f * 3;
      d.mesh.position.z = (s.ay + s.by) / 2 - d.nz * f * 3;
      d.aan.value = f * 0.8;
    }
    for (const h of this.hekken) {
      h.dicht += ((g.solid[h.index] ? 1 : 0) - h.dicht) * Math.min(1, dt * 14);
      h.mesh.position.y = (h.dicht - 1) * 24;
      h.mesh.visible = h.dicht > 0.03;
    }
    for (const s of this.spinners) s.mesh.rotation.x = g.spin[s.id].angle;
    this.plunjer.position.set(l.plunger.x, 0, l.plunger.y + BALL_R + 1 + g.charge * 28);
    for (const b of g.balls) this.drawBall(b);
    this.vonken(dt);
    this.tekens(dt);

    // Stemming
    const gi = this.gi, doel = g.tilted ? [0.12, 0.12, 0.12] : this.zaal;
    gi.set(...(gi.toArray().map((x, i) => x + (doel[i] - x) * Math.min(1, dt * 3 || 1)) as [number, number, number]));
    u.uDim.value = 1;
    u.uFlits.value = this.calm ? 0 : this.flits * 0.5;
    this.spotAan += ((this.spot ? 1 : 0) - this.spotAan) * Math.min(1, dt * 7);
    u.uSpotAan.value = this.spotAan < 0.01 ? 0 : this.spotAan;
    if (this.spot) { const p = this.plek(this.spot.x, this.spot.y, this.spot.z ?? 0); u.uSpot.value.set(p.x, 1 - p.y, (this.spot.r ?? 40) / (this.kijk.x1 - this.kijk.x0), 0); }

    this.lampen.n = this.ids.length + this.lichten;
    for (const r of [this.lampen, this.schaduw, this.bal, this.vlam, this.vonk, this.teken]) r.klaar();
    const { gl } = this;
    gl.setRenderTarget(this.doel);
    gl.setClearColor(0, 0);
    gl.clear();
    gl.render(this.masker, this.cam);
    gl.setRenderTarget(null);
    gl.clear();
    gl.render(this.scene, this.cam);
    const s = this.calm ? 0 : Math.sin(this.time * 70) * this.schud * 4;
    if (this.schud > 0 || this.canvas.style.transform) this.canvas.style.transform = this.schud > 0.01 ? `translateX(${s.toFixed(1)}px)` : "";
  }

  private vonken(dt: number) {
    const { a, max } = this.vonk;
    let n = 0;
    for (const p of this.delen) {
      if ((p.leeft -= dt) <= 0) continue;
      this.delen[n++] = p;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.val * dt;
      if (p.z < 1) { p.z = 1; p.vz *= -0.35; p.vx *= 0.6; p.vy *= 0.6; }
      const i = this.vonk.n;
      if (i >= max) continue;
      this.vonk.n++;
      a.aPlek.set([p.x, p.y, p.z, 0], i * 4); a.aMaat.set([p.maat, p.maat, 0, 0], i * 4); a.aKleur.set([...p.kleur, Math.min(1, (p.leeft / p.vol) * 1.8)], i * 4);
    }
    this.delen.length = n;
  }
  private tekens(dt: number) {
    const { a } = this.teken, zet = (x: number, y: number, z: number, b: number, h: number, k: number, uit: number[], draai = 0) => { const i = this.teken.n++; a.aPlek.set([x, y, z, 0], i * 4); a.aMaat.set([b, h, draai, 0], i * 4); a.aKleur.set([1, 1, 1, k], i * 4); a.aUit.set(uit, i * 4); };
    const rij = 1 / (POPS + 1);
    this.pops.forEach((p, i) => {
      if (p.leeft <= 0) return;
      p.leeft -= dt;
      p.z += 46 * dt;
      zet(p.x, p.y, p.z, 44, 11, Math.max(0, Math.min(1, p.leeft * 2.6)), [0, 1 - (i + 1) * rij, 1, rij]);
    });
    if (this.wijs) {
      const w = this.wijs, wip = this.calm ? 0 : Math.abs(Math.sin(this.time * 4)) * 9;
      zet(w.x, w.y, (w.z ?? 0) + 34 + wip, 15, 15, 1, [0, 0, 0.25, rij]);
    }
  }

  dispose() {
    this.weg = true;
    for (const t of this.waren) t.dispose();
    this.doel.dispose();
    this.scene.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as ShaderMaterial).dispose(); } });
    this.gl.dispose();
  }
}
