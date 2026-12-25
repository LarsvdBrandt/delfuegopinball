// Draait in een onzichtbare Chrome: zet de vormen om naar three.js en rekent het beeld uit met echte lichtstralen.
import * as THREE from "three";
import { WebGLPathTracer } from "three-gpu-pathtracer";
import { maakCamera } from "../../components/game/drie/camera";
import { kijkVan } from "../../components/game/drie/stand";
import { echt } from "./echt.js";
import { SCENES } from "./scenes";

const lader = new THREE.TextureLoader(), cache = new Map();
/** Een plaatje van schijf, of een doek dat de scène zelf heeft getekend. */
async function plaatje(naam, slug, eigen) {
  const k = `${slug}/${naam}`;
  if (!cache.has(k)) cache.set(k, (eigen?.[naam] ? Promise.resolve(new THREE.CanvasTexture(eigen[naam])) : lader.loadAsync(`/beeld/${slug}/${naam}.webp`)).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; t.generateMipmaps = true; return t; }));
  return cache.get(k);
}
// Glans zit in de ruwheid: de laklaag van three.js (clearcoat) rekent deze versie niet goed uit.
const M = (o) => () => new THREE.MeshPhysicalMaterial(o);
const glas = (color, o = {}) => M({ color, roughness: 0.12, transmission: 0.75, ior: 1.45, thickness: 1, ...o });
const MAT = {
  Speelveld: M({ roughness: 0.16 }),
  Plaat: M({ roughness: 0.08 }),
  Beeld: M({ roughness: 0.28 }),
  Chroom: M({ color: "#e4e4e8", metalness: 1, roughness: 0.1 }),
  Staal: M({ color: "#c9c9ce", metalness: 1, roughness: 0.28 }),
  Goud: M({ color: "#ffb63d", metalness: 1, roughness: 0.22 }),
  Zwart: M({ color: "#0b0908", roughness: 0.5 }),
  RoetPlastic: M({ color: "#15100e", roughness: 0.4 }),
  RoodPlastic: M({ color: "#c4160a", roughness: 0.1 }),
  WitPlastic: M({ color: "#efe6d6", roughness: 0.12 }),
  RandPlastic: glas("#ffe9c8", { roughness: 0.2, transmission: 0.6 }),
  RoodGlas: glas("#ff2a14"), OranjeGlas: glas("#ff8a10"), BlauwGlas: glas("#2a9cff"),
  WitRubber: M({ color: "#ece7dc", roughness: 0.8 }), ZwartRubber: M({ color: "#141211", roughness: 0.75 }),
  Helling: M({ color: "#ffffff", roughness: 0.06, transmission: 0.96, ior: 1.3 }),
  HellingRand: M({ color: "#ffe6d0", roughness: 0.1, transmission: 0.85, ior: 1.3 }),
  Sticker: M({ roughness: 0.4, transparent: true, side: THREE.DoubleSide }),
  Messing: M({ color: "#d9a040", metalness: 0.6, roughness: 0.32 }), MessingGlad: M({ color: "#f2bf62", metalness: 0.7, roughness: 0.18 }),
  Uitsnede: M({ roughness: 0.2, alphaTest: 0.5 }),
  StaalDof: M({ color: "#5a5654", metalness: 1, roughness: 0.42 }), IJzer: M({ color: "#6d6864", metalness: 0.8, roughness: 0.3 }),
  Nachtblauw: M({ color: "#0a1b2e", roughness: 0.3 }), Rots: M({ color: "#33241d", roughness: 0.85 }), Touw: M({ color: "#c99a58", roughness: 0.8 }), WitLak: M({ color: "#f0e4cc", roughness: 0.14 }),
  Hout: M({ color: "#7a431d", roughness: 0.35 }), Esdoorn: M({ color: "#c07f3e", roughness: 0.3 }),
  Gat: M({ color: "#020101", roughness: 0.9 }),
  Gloei: M({ color: "#2a0c04", roughness: 0.7, emissive: "#ff6a18" }), Lantaarn: M({ color: "#ffe9b0", roughness: 0.1, emissive: "#ffd27a" }),
  Peer: () => Object.assign(new THREE.MeshPhysicalMaterial({ color: "#000", emissive: "#ffcf90", emissiveIntensity: 9 })),
};
/** Materiaal met een eigen kleur: "lak:#ff8800". */
const SOORT = {
  glas: (color) => glas(color), plastic: (color) => M({ color, roughness: 0.1 }), lak: (color) => M({ color, roughness: 0.16 }), dof: (color) => M({ color, roughness: 0.7 }),
  metaal: (color) => M({ color, metalness: 0.9, roughness: 0.22 }), gloei: (color) => M({ color: new THREE.Color(color).multiplyScalar(0.25), roughness: 0.4, emissive: color }),
};
const maakMat = (naam) => { const [soort, kleur] = naam.split(":"); return (kleur ? SOORT[soort](kleur) : MAT[naam] ?? MAT.Beeld)(); };

/** Tafelmaten naar ruimte: x, hoogte, y. De draairichting klopt al, alleen de normalen soms niet. */
function vorm(m, s) {
  const n = m.punten.length, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [];
  m.punten.forEach((p, i) => { pos.set([p[0] * s, p[2] * s, p[1] * s], i * 3); nor.set([p[3], p[5], p[4]], i * 3); uv.set([p[6], 1 - p[7]], i * 2); });
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), q = new THREE.Vector3(), klaar = new Uint8Array(n);
  for (const d of m.driehoeken) {
    a.fromArray(pos, d[0] * 3); b.fromArray(pos, d[1] * 3).sub(a); c.fromArray(pos, d[2] * 3).sub(a); q.crossVectors(b, c);
    idx.push(...d);
    for (const k of d) if (!klaar[k]) { klaar[k] = 1; if (q.x * nor[k * 3] + q.y * nor[k * 3 + 1] + q.z * nor[k * 3 + 2] < 0) for (let j = 0; j < 3; j++) nor[k * 3 + j] *= -1; }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

function omgeving(sterkte) {
  // Donkere zaal met een paar zachte lichtbakken: die geven streepjes licht op het chroom
  const b = 512, h = 256, d = new Float32Array(b * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    const v = y / h, u = x / b, o = (y * b + x) * 4; // v 0 = onder in three
    let r = 0.035 + 0.05 * v, g = 0.026 + 0.036 * v, bl = 0.024 + 0.032 * v;
    const bak = (u0, v0, bu, bv, k) => { const e = Math.max(0, 1 - Math.max(Math.abs(((u - u0 + 1.5) % 1) - 0.5) / bu, Math.abs(v - v0) / bv)); const q = Math.min(1, e * 5) * k; r += q; g += q * 0.82; bl += q * 0.62; };
    bak(0.0, 0.8, 0.06, 0.05, 7); bak(0.5, 0.8, 0.06, 0.05, 7); bak(0.25, 0.7, 0.12, 0.03, 5); bak(0.75, 0.74, 0.1, 0.03, 4);
    d.set([r * sterkte, g * sterkte, bl * sterkte, 1], o);
  }
  const t = new THREE.DataTexture(d, b, h, THREE.RGBAFormat, THREE.FloatType);
  t.mapping = THREE.EquirectangularReflectionMapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}

/** Kleur en richting van elk oppervlak, zonder licht: daarmee haalt de ruisfilter alleen ruis weg en geen tekening. */
async function hulp(scene, cam, b, h, slug) {
  const doel = new THREE.WebGLRenderTarget(b * 2, h * 2, { type: THREE.UnsignedByteType }), uit = new Uint8Array(b * h * 16), oud = gl.toneMapping;
  gl.toneMapping = THREE.NoToneMapping;
  scene.background = new THREE.Color("#000");
  const was = new Map();
  for (const soort of ["kleur", "richting"]) {
    scene.traverse((o) => {
      if (!o.isMesh) return;
      const m = was.get(o) ?? o.material;
      was.set(o, m);
      o.visible = !o.userData.doorzichtig;
      if (soort === "richting") { o.material = new THREE.MeshNormalMaterial({ side: m.side }); o.material.onBeforeCompile = (x) => { x.vertexShader = x.vertexShader.replace("#include <defaultnormal_vertex>", "vec3 transformedNormal = normal;"); }; return; }
      const licht = m.emissiveIntensity > 0 && m.emissive.getHex() ? m.emissive : m.color;
      o.material = new THREE.MeshBasicMaterial({ map: m.map ?? m.emissiveMap, color: m.metalness ? new THREE.Color(0.9, 0.9, 0.9) : licht, side: m.side, transparent: m.transparent, alphaTest: m.alphaTest });
    });
    gl.setRenderTarget(doel); gl.clear(); gl.render(scene, cam);
    await gl.readRenderTargetPixelsAsync(doel, 0, 0, b * 2, h * 2, uit);
    const f = new Float32Array(b * h * 3);
    for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) for (let k = 0; k < 3; k++) {
      const i = ((2 * h - 1 - 2 * y) * 2 * b + 2 * x) * 4 + k, j = i - 8 * b, v = (uit[i] + uit[i + 4] + uit[j] + uit[j + 4]) / 1020;
      f[(y * b + x) * 3 + k] = soort === "kleur" ? v : v * 2 - 1;
    }
    await fetch(`/klaar/${slug}-${soort}?b=${b}&h=${h}`, { method: "POST", body: f.buffer });
  }
  gl.setRenderTarget(null);
  scene.traverse((o) => { if (o.isMesh) { o.material = was.get(o); o.visible = true; } });
  gl.toneMapping = oud;
}

let gl;
/** `laag`: basis (gewoon licht), lampen (alleen de lampjes) of vuur. */
export async function render({ slug, laag, kijk = kijkVan(slug), b, monsters, snel, bounces = 6, licht = {}, proef = {} }) {
  const data = await (SCENES[slug] ?? (() => echt(slug)))(), s = data.schaal, scene = new THREE.Scene(), h = Math.round(b * kijk.ratio), cam = maakCamera(kijk);
  if (laag === "vuur" && !data.licht.some((l) => l.groep === "vuur") && !data.lijst.some((q) => ["Gloei", "Lantaarn"].includes(q.mat))) return { b, h, leeg: true };
  if (!gl) { gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); document.body.append(gl.domElement); }
  gl.setPixelRatio(1); gl.setSize(b, h); gl.toneMapping = THREE.ACESFilmicToneMapping;
  const mats = new Map();
  for (const m of data.lijst) {
    if (m.los) continue;
    const plaatjes = data.beelden, k = [m.mat, m.beeld, m.tweezijdig, laag === "lampen" && (m.bumper || m.dop) ? "aan" : ""].join();
    if (!mats.has(k)) {
      const mat = maakMat(m.mat), gloei = m.mat.startsWith("gloei:");
      if (m.beeld) mat.map = await plaatje(m.beeld, slug, plaatjes);
      if (m.tweezijdig) mat.side = THREE.DoubleSide;
      if (laag !== "basis" && m.mat === "Peer") mat.emissiveIntensity = 0;
      if (laag === "lampen" && m.dop) { mat.emissive.set("#ffffff"); mat.emissiveMap = m.beeldAan ? await plaatje(m.beeldAan, slug, plaatjes) : mat.map; mat.emissiveIntensity = m.beeldAan ? 1 : 1.5; }
      if (gloei) mat.emissiveIntensity = laag === "vuur" ? 0 : laag === "lampen" ? 0.6 : 0.35;
      if (m.mat === "Gloei" || m.mat === "Lantaarn") mat.emissiveIntensity = laag === "vuur" ? (m.mat === "Gloei" ? 3 : 7) : 0;
      if (laag === "lampen" && m.bumper) { mat.emissive.set(data.gloed ?? "#ff5a10"); mat.emissiveIntensity = 1; }
      Object.assign(mat, proef);
      mats.set(k, mat);
    }
    const mesh = new THREE.Mesh(vorm(m, s), mats.get(k));
    mesh.userData.doorzichtig = m.helling && m.mat !== "Sticker"; mesh.userData.sticker = m.helling && m.mat === "Sticker";
    scene.add(mesh);
  }
  const G = { gi: licht.gi ?? 1, vuur: licht.vuur ?? 1, bumper: licht.bumper ?? 1, lampen: licht.lampen ?? 1 };
  for (const l of data.licht) {
    if ((laag === "basis" && l.groep !== "gi") || (laag === "vuur" && l.groep !== "vuur") || (laag === "lampen" && l.groep !== "bumper")) continue;
    const p = new THREE.PointLight(l.kleur, 9000 * l.kracht * G[l.groep], 0, 2);
    p.position.set(l.x * s, l.z * s, l.y * s);
    scene.add(p);
  }
  if (laag === "lampen") for (const i of data.inserts) {
    const g = new THREE.ShapeGeometry(new THREE.Shape(i.p.map(([x, y]) => new THREE.Vector2(x * s, -y * s)))), uv = g.attributes.uv, po = g.attributes.position;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, po.getX(k) / s / data.B, 1 + po.getY(k) / s / data.H);
    g.rotateX(-Math.PI / 2).translate(0, (i.z ?? 0) * s + 0.3, 0);
    // Een getekende kast heeft een eigen plaatje van het lampje als het brandt.
    const c = new THREE.Color(i.kleur), kaart = await plaatje(i.beeld ?? data.veld ?? "speelveld", slug, data.beelden);
    scene.add(new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: "#000", emissive: i.beeld ? "#ffffff" : c.clone().lerp(new THREE.Color("#fff"), 0.35), emissiveMap: kaart, emissiveIntensity: (i.beeld ? 1.7 : 3.2) * G.lampen, roughness: 0.4 })));
    const p = new THREE.PointLight(c, 260 * G.lampen * (i.r * s / 11) ** 2, 0, 2);
    p.position.set(i.x * s, (i.z ?? 0) * s + 9, i.y * s);
    scene.add(p);
  }
  if (laag === "hulp") { await hulp(scene, cam, b, h, slug); return { b, h }; }
  if (laag === "hoogte") {
    // Rood: hoe hoog het bovenste vaste oppervlak ligt. Groen: hetzelfde voor doorzichtig plastic. Stap van een halve speelveldmaat.
    scene.background = new THREE.Color("#000"); gl.toneMapping = THREE.NoToneMapping; gl.outputColorSpace = THREE.LinearSRGBColorSpace;
    const mat = (deel) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, depthTest: false, depthWrite: false,
      vertexShader: "varying float h; void main() { vec4 w = modelMatrix * vec4(position, 1.0); h = w.y; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `varying float h; void main() { gl_FragColor = vec4(${deel ? "0.0, clamp(h / 127.5, 0.0, 1.0)" : "clamp(h / 127.5, 0.0, 1.0), 0.0"}, 0.0, 1.0); }` });
    const vast = mat(false), plastic = mat(true);
    scene.traverse((o) => { if (o.isMesh) { o.material = o.userData.doorzichtig || o.userData.sticker ? plastic : vast; o.frustumCulled = false; } });
    gl.render(scene, cam);
    return { b, h, png: gl.domElement.toDataURL("image/png") };
  }
  if (laag === "basis") { scene.environment = omgeving(licht.zaal ?? 1); scene.background = new THREE.Color("#050302"); }
  else scene.background = new THREE.Color("#000");
  if (snel) {
    if (!scene.environment) scene.environment = omgeving(0.1);
    gl.render(scene, cam);
    return { b, h, png: gl.domElement.toDataURL("image/png") };
  }
  const pt = new WebGLPathTracer(gl);
  pt.tiles.set(3, 3); pt.bounces = bounces; pt.transmissiveBounces = 8; pt.filterGlossyFactor = 0.6; pt.renderScale = 1; pt.minSamples = 0; pt.renderDelay = 0; pt.fadeDuration = 0; pt.rasterizeScene = false; pt.renderToCanvas = false; pt.dynamicLowRes = false;
  pt.setScene(scene, cam);
  const t0 = performance.now();
  // Na elk stukje even wachten, anders hapert de rest van de computer
  while (pt.samples < monsters) { const t = performance.now(); pt.renderSample(); gl.getContext().finish(); await new Promise((r) => setTimeout(r, Math.max(8, performance.now() - t))); }
  const uit = new Float32Array(b * h * 4);
  await gl.readRenderTargetPixelsAsync(pt.target, 0, 0, b, h, uit);
  const f = new Float32Array(b * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) for (let k = 0; k < 3; k++) f[(y * b + x) * 3 + k] = uit[((h - 1 - y) * b + x) * 4 + k];
  await fetch(`/klaar/${slug}-${laag}?b=${b}&h=${h}`, { method: "POST", body: f.buffer });

  return { b, h, ms: Math.round(performance.now() - t0) };
}
window.render = render;
