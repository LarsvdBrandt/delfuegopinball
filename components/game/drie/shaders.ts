// Alle kleurprogramma's van de 3D-kast. Het vaste beeld is vooraf uitgerekend, in losse lagen licht.

/** Lagen zijn opgeslagen als x / (1 + x), zodat felle lampen niet dichtslaan. */
const KLEUR = /* glsl */ `
vec3 open(vec3 s) { vec3 y = pow(s, vec3(2.2)); return y / (1.0 - min(y, vec3(0.965))); }
vec3 dicht(vec3 x) {
  x = max(x, 0.0);
  x = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
  return pow(clamp(x, 0.0, 1.0), vec3(1.0 / 2.2));
}`;

/** Hoogte van wat er in het vaste beeld staat: rood dekt af, groen is doorzichtig plastic. */
const HOOGTE = /* glsl */ `
uniform sampler2D uHoogte; uniform vec2 uMaat;
vec2 opHoogte(vec2 p) { return texture2D(uHoogte, p).rg * 127.5; }`;

export const VLAK_V = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
export const VLAK_F = /* glsl */ `
precision highp float;
uniform sampler2D uBasis, uLampen, uVuur, uMasker;
uniform vec3 uGi; uniform float uLamp, uVlam, uDim, uFlits, uSpotAan; uniform vec4 uSpot; uniform vec2 uMaat;
varying vec2 vUv;
${KLEUR}
void main() {
  vec4 m = texture2D(uMasker, vUv);
  vec3 b = open(texture2D(uBasis, vUv).rgb) * (1.0 - 0.8 * smoothstep(0.86, 1.0, m.a)); // brandt het lampje, dan steekt zijn opschrift donker af
  vec3 c = b * (uGi + m.rgb * 3.2) + open(texture2D(uLampen, vUv).rgb) * m.a * uLamp + open(texture2D(uVuur, vUv).rgb) * uVlam + m.rgb * 0.035;
  c = c * uDim + uFlits * vec3(1.0, 0.82, 0.6) * (0.04 + b);
  if (uSpotAan > 0.0) {
    vec2 d = (vUv - uSpot.xy) * vec2(1.0, uMaat.y / uMaat.x);
    c *= mix(1.0, mix(1.3, 0.13, smoothstep(uSpot.z, uSpot.z * 1.35, length(d))), uSpotAan);
  }
  gl_FragColor = vec4(dicht(c), 1.0);
}`;

/** Welke lampjes branden (alpha) en welk los licht er op de tafel schijnt (kleur). */
export const MASKER_V = /* glsl */ `
attribute vec4 aPlek; attribute vec4 aVorm; attribute vec4 aKleur;
varying vec2 vP; varying vec4 vVorm; varying vec4 vKleur;
void main() {
  vKleur = aKleur; vVorm = aVorm;
  float r = aVorm.w > 0.0 ? aVorm.w : max(aVorm.x, aVorm.y) + aVorm.z;
  vP = position.xy * r;
  float c = cos(aPlek.w), s = sin(aPlek.w);
  vec2 q = vec2(vP.x * c - vP.y * s, vP.x * s + vP.y * c);
  gl_Position = aKleur.x + aKleur.y + aKleur.z + aKleur.w <= 0.001 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(aPlek.x + q.x, aPlek.z, aPlek.y + q.y, 1.0);
}`;
export const MASKER_F = /* glsl */ `
precision highp float;
varying vec2 vP; varying vec4 vVorm; varying vec4 vKleur;
void main() {
  if (vVorm.w > 0.0) { float k = max(0.0, 1.0 - dot(vP, vP) / (vVorm.w * vVorm.w)); gl_FragColor = vec4(vKleur.rgb * k * k, 0.0); return; }
  float d = length(max(abs(vP) - vVorm.xy, 0.0));
  gl_FragColor = vec4(0.0, 0.0, 0.0, vKleur.a * (1.0 - smoothstep(0.0, vVorm.z, d)));
}`;

/** Losse onderdelen: flippers, doelen, spinner en plunjer. */
export const DEEL_V = /* glsl */ `
attribute vec3 color;
varying vec3 vN; varying vec3 vK; varying vec3 vW; varying vec2 vUv;
void main() {
  vN = normalize(mat3(modelMatrix) * normal); vK = color; vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
export const DEEL_F = /* glsl */ `
precision highp float;
uniform sampler2D uBasis, uPlaat; uniform float uMetPlaat, uAan, uDim; uniform vec3 uGi, uOog;
varying vec3 vN; varying vec3 vK; varying vec3 vW; varying vec2 vUv;
${HOOGTE}
${KLEUR}
void main() {
  vec2 p = gl_FragCoord.xy / uMaat;
  if (opHoogte(p).r > vW.y + 2.0) discard;
  vec3 n = normalize(vN), v = normalize(uOog - vW), r = reflect(-v, n);
  vec3 k = vK;
  if (uMetPlaat > 0.5 && vUv.x >= 0.0) k = pow(texture2D(uPlaat, vUv).rgb, vec3(2.2));
  float licht = 0.32 + 0.75 * max(0.0, dot(n, normalize(vec3(-0.25, 0.85, 0.45)))) + 0.25 * max(0.0, dot(n, normalize(vec3(0.7, 0.35, 0.2))));
  float glans = pow(max(0.0, dot(r, normalize(vec3(-0.2, 0.9, 0.25)))), 26.0) * 0.5 + pow(1.0 - max(0.0, dot(n, v)), 4.0) * 0.22;
  vec3 warm = open(textureLod(uBasis, p, 5.0).rgb);
  vec3 c = k * (licht * uGi * vec3(1.0, 0.86, 0.68) + warm * 0.5) + glans * uGi * vec3(1.0, 0.88, 0.72) + k * uAan * 2.2;
  gl_FragColor = vec4(dicht(c * uDim), 1.0);
}`;

/** De bal: een echte bol die de tafel om zich heen spiegelt. */
export const BAL_V = /* glsl */ `
attribute vec4 aBal; attribute float aSterk;
uniform float uStraal;
varying vec2 vP; varying vec3 vM; varying float vSterk;
void main() {
  vP = position.xy; vM = vec3(aBal.x, aBal.z + uStraal, aBal.y); vSterk = aSterk;
  vec4 c = viewMatrix * vec4(vM, 1.0);
  c.xy += position.xy * uStraal * 1.04;
  gl_Position = aSterk <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * c;
}`;
export const BAL_F = /* glsl */ `
precision highp float;
uniform sampler2D uBasis, uLampen, uMasker; uniform mat4 uNaar; uniform vec3 uRechts, uOp, uUit, uGi; uniform float uStraal, uDim, uLamp;
varying vec2 vP; varying vec3 vM; varying float vSterk;
${HOOGTE}
${KLEUR}
vec3 tafel(vec3 w, float vaag) {
  vec4 q = uNaar * vec4(w, 1.0); vec2 p = clamp(q.xy / q.w * 0.5 + 0.5, 0.01, 0.99);
  vec4 m = texture2D(uMasker, p);
  return open(textureLod(uBasis, p, vaag).rgb) * (uGi + m.rgb * 3.0) + open(textureLod(uLampen, p, vaag).rgb) * m.a * uLamp;
}
void main() {
  float d = length(vP) * 1.04; if (d > 1.04) discard;
  float rand = 1.0 - smoothstep(0.94, 1.03, d);
  vec2 q = vP * 1.04 / max(1.0, d);
  vec3 n = normalize(q.x * uRechts + q.y * uOp + sqrt(max(0.0, 1.0 - dot(q, q))) * uUit);
  vec2 s = gl_FragCoord.xy / uMaat, h = opHoogte(s);
  float y = vM.y + n.y * uStraal;
  float dek = 1.0 - smoothstep(y - 1.0, y + 3.0, h.r);
  if (dek <= 0.01) discard;
  vec3 r = reflect(-uUit, n), p = vM + n * uStraal, c;
  // Omlaag: de tafel zelf. Opzij: verder weg op de tafel. Omhoog: donkere zaal met een paar lampen.
  float neer = smoothstep(0.12, -0.06, r.y);
  float ver = min(p.y / max(0.05, -r.y), 190.0);
  vec3 onder = tafel(vec3(p.x + r.x * ver, 0.0, p.z + r.z * ver), 1.0 + ver * 0.016) * 0.8 + vec3(0.05);
  vec3 boven = mix(vec3(0.42, 0.40, 0.40), vec3(0.13, 0.12, 0.13), smoothstep(0.1, 0.85, r.y)) * (0.35 + 0.65 * uGi) + vec3(1.0, 0.86, 0.68) * (0.3 + 0.7 * uGi) * (
      2.6 * smoothstep(0.985, 0.997, dot(r, normalize(vec3(-0.42, 0.72, 0.5)))) + 1.7 * smoothstep(0.988, 0.998, dot(r, normalize(vec3(0.5, 0.74, 0.32))))
    + 1.1 * smoothstep(0.05, 0.0, abs(r.y - 0.3)) * smoothstep(-0.2, 0.6, -r.z) + 0.5 * smoothstep(0.93, 0.99, dot(r, normalize(vec3(0.05, 0.6, -0.8)))));
  boven += tafel(vec3(vM.x + r.x * 170.0, 0.0, vM.z + r.z * 170.0), 5.0) * 0.5 * smoothstep(0.75, 0.1, r.y);
  c = mix(boven, onder, neer);
  c *= mix(0.3, 1.0, smoothstep(-1.0, -0.3, n.y)); // donker waar hij de tafel raakt
  c += vec3(0.55, 0.56, 0.6) * pow(1.0 - max(0.0, dot(n, uUit)), 3.0) * smoothstep(-0.4, 0.5, n.y);
  c = mix(c, c * 0.55 + open(textureLod(uBasis, s, 1.0).rgb) * 0.55, smoothstep(y - 1.0, y + 3.0, h.g) * 0.75); // onder doorzichtig plastic
  gl_FragColor = vec4(dicht(c * uDim * 1.08), rand * dek * vSterk);
}`;

/** Zachte schaduw plat op de tafel. */
export const SCHADUW_V = /* glsl */ `
attribute vec4 aPlek; attribute float aSterk; varying vec2 vP; varying float vSterk; varying float vZ;
void main() {
  vP = position.xy; vSterk = aSterk; vZ = aPlek.w;
  gl_Position = aSterk <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(aPlek.x + position.x * aPlek.z, aPlek.w, aPlek.y + position.y * aPlek.z, 1.0);
}`;
export const SCHADUW_F = /* glsl */ `
precision highp float; varying vec2 vP; varying float vSterk; varying float vZ;
${HOOGTE}
void main() {
  float k = max(0.0, 1.0 - dot(vP, vP));
  float vrij = 1.0 - smoothstep(vZ + 2.0, vZ + 5.0, opHoogte(gl_FragCoord.xy / uMaat).r);
  gl_FragColor = vec4(0.0, 0.0, 0.0, k * vSterk * vrij);
}`;

/** Vlammen, vonken, water, cijfers en de pijl: plaatjes die naar je toe staan. */
export const PLAATJE_V = /* glsl */ `
attribute vec4 aPlek; attribute vec4 aMaat; attribute vec4 aKleur; attribute vec4 aUit;
varying vec2 vUv; varying vec4 vKleur; varying vec2 vP; varying float vY;
void main() {
  vP = position.xy; vKleur = aKleur; vY = aPlek.z;
  vUv = aUit.xy + (position.xy * 0.5 + 0.5) * aUit.zw;
  vec4 c = viewMatrix * vec4(aPlek.x, aPlek.z, aPlek.y, 1.0);
  vec2 q = vec2(position.x * aMaat.x, (position.y + aMaat.w) * aMaat.y);
  float cs = cos(aMaat.z), sn = sin(aMaat.z);
  c.xy += vec2(q.x * cs - q.y * sn, q.x * sn + q.y * cs);
  gl_Position = aKleur.a <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * c;
}`;
export const VLAM_F = /* glsl */ `
precision highp float; uniform sampler2D uPlaat; varying vec2 vUv; varying vec4 vKleur; varying vec2 vP; varying float vY;
${HOOGTE}
void main() {
  if (opHoogte(gl_FragCoord.xy / uMaat).r > vY + 26.0 + vP.y * 20.0) discard;
  gl_FragColor = vec4(texture2D(uPlaat, vUv).rgb * vKleur.rgb * vKleur.a, 0.0);
}`;
export const VONK_F = /* glsl */ `
precision highp float; varying vec4 vKleur; varying vec2 vP;
void main() { float k = max(0.0, 1.0 - dot(vP, vP)); gl_FragColor = vec4(vKleur.rgb * vKleur.a * k * k * 1.6, 0.0); }`;
export const TEKEN_F = /* glsl */ `
precision highp float; uniform sampler2D uPlaat; varying vec2 vUv; varying vec4 vKleur;
void main() { vec4 t = texture2D(uPlaat, vUv); gl_FragColor = vec4(t.rgb * vKleur.rgb, t.a) * vKleur.a; }`;

/** Lichtbundel van de vuurtoren: fel bij de lamp, zacht aan de randen. */
export const STRAAL_V = /* glsl */ `varying vec2 vP; void main() { vP = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;
export const STRAAL_F = /* glsl */ `
precision highp float; uniform vec4 uKleur; varying vec2 vP;
void main() {
  float k = pow(max(0.0, 1.0 - vP.y * vP.y), 1.4) * mix(0.9, 0.16, smoothstep(0.0, 0.75, vP.x)) * (1.0 - smoothstep(0.78, 1.0, vP.x));
  gl_FragColor = vec4(uKleur.rgb * uKleur.a * k, 0.0);
}`;

/** Draaiende plaat in het speelveld, met hetzelfde licht als de tafel eromheen. */
export const SCHIJF_V = /* glsl */ `varying vec2 vP; void main() { vP = uv * 2.0 - 1.0; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`;
export const SCHIJF_F = /* glsl */ `
precision highp float; uniform sampler2D uPlaat, uMasker; uniform vec3 uGi; uniform float uDraai, uDim, uSpotAan; uniform vec4 uSpot; varying vec2 vP;
${HOOGTE}
${KLEUR}
void main() {
  float d = length(vP); vec2 s = gl_FragCoord.xy / uMaat;
  if (d > 1.0 || opHoogte(s).r > 6.0) discard;
  float c = cos(uDraai), q = sin(uDraai);
  vec3 k = pow(texture2D(uPlaat, vec2(vP.x * c - vP.y * q, vP.x * q + vP.y * c) * 0.5 + 0.5).rgb, vec3(2.2));
  vec3 licht = uGi * mix(0.95, 0.5, smoothstep(0.2, 1.0, vP.y)) * vec3(1.0, 0.92, 0.8) + texture2D(uMasker, s).rgb * 2.2;
  vec3 uit = k * licht * 0.9;
  if (uSpotAan > 0.0) uit *= mix(1.0, mix(1.3, 0.13, smoothstep(uSpot.z, uSpot.z * 1.35, length((s - uSpot.xy) * vec2(1.0, uMaat.y / uMaat.x)))), uSpotAan);
  gl_FragColor = vec4(dicht(uit * uDim), 1.0 - smoothstep(0.97, 1.0, d));
}`;
