// Tekendoos: vlammen, water, rook, klinkers, brandweerhelm, ladderwagen, hal, skyline van Weert. Alles is met de hand in code getekend.
import { tekst } from "./letters.mjs";

export const K = { roet: "#070403", oranje: "#ff6a00", goud: "#ffb81c", rood: "#e11d0c", donkerrood: "#7d0d06", creme: "#fff1d0", water: "#2ea8ff", chroom: "#c9c5bf" };
const f = (n) => +n.toFixed(1);
export const willekeur = (z) => () => { z = (z + 0x6d2b79f5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rad = (g) => (g * Math.PI) / 180;
export const veel = (p, vul, extra = "") => `<polygon points="${p.map(([x, y]) => `${f(x)},${f(y)}`).join(" ")}" fill="${vul}" ${extra}/>`;

/** Vloeiende lijn door punten (Catmull-Rom naar bezier). */
export function vloeiend(p, dicht = false) {
  const n = p.length, g = (i) => (dicht ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < (dicht ? n : n - 1); i++) {
    const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + (dicht ? "Z" : "");
}

/**
 * Eén vlamtong: een S-lijn vanaf (x, y) in richting `hoek` (graden, -90 = omhoog) met een buik en een scherpe punt.
 * Geeft een pad terug voor een laag met een bepaalde dikte en lengte.
 */
function tong({ x, y, hoek, lang, dik, krul }, sw = 1, sl = 1, plus = 0) {
  const n = 14, L = [], R = [], h = rad(hoek); let px = x, py = y; const stap = (lang * sl) / n;
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = h + krul * Math.sin(t * Math.PI * 1.35 - 0.35) * 0.95;
    const w = (dik / 2) * sw * (0.62 + 0.55 * Math.sin(Math.min(1, t * 2.1) * Math.PI * 0.62)) * Math.pow(1 - t, 0.82) + plus * (1 - t * 0.35);
    L.push([px + Math.sin(a) * w, py - Math.cos(a) * w]); R.push([px - Math.sin(a) * w, py + Math.cos(a) * w]);
    px += Math.cos(a) * stap; py += Math.sin(a) * stap;
  }
  const punt = [px + Math.cos(h) * plus * 1.4, py + Math.sin(h) * plus * 1.4];
  return vloeiend([...L.slice(0, -1), punt]) + vloeiend([punt, ...R.reverse().slice(1)]).replace("M", "L") + "Z";
}
export const VUUR = [["#1a0402", 1, 1, 5], ["#8f0f06", 1, 1, 0], ["#e11d0c", 0.86, 0.93, 0], ["#ff6a00", 0.64, 0.82, 0], ["#ffb81c", 0.42, 0.68, 0], ["#fff0b8", 0.18, 0.5, 0]];
/** Tekent alle tongen laag voor laag, zodat ze één vuurmassa worden. */
export function vuur(tongen, { lagen = VUUR, rand = 1, alfa = 1 } = {}) {
  return `<g opacity="${alfa}">` + lagen.map(([k, w, l, p]) => `<path fill="${k}" d="${tongen.map((t) => tong(t, w, l, p * rand)).join("")}"/>`).join("") + "</g>";
}
/** Vuurrand langs een lijn: grote en kleine tongen om en om, met losse vonken. */
export function vuurrand(a, b, { n = 8, hoog = 100, hoek = -90, zaad = 1, spreid = 10, dik = 1, los = 0.35 } = {}) {
  const r = willekeur(zaad), t = [], v = [];
  for (let i = 0; i < n; i++) {
    const s = (i + 0.5 + (r() - 0.5) * 0.35) / n, groot = i % 2 ? 0.62 + r() * 0.25 : 0.85 + r() * 0.35, br = (Math.hypot(b[0] - a[0], b[1] - a[1]) / n) * 1.75 * dik;
    t.push({ x: a[0] + (b[0] - a[0]) * s, y: a[1] + (b[1] - a[1]) * s, hoek: hoek + (r() - 0.5) * spreid * 2, lang: hoog * groot, dik: br * (0.8 + r() * 0.4), krul: (r() > 0.5 ? 1 : -1) * (0.35 + r() * 0.5) });
    if (r() < los) { const q = t.at(-1), aa = rad(q.hoek); v.push({ x: q.x + Math.cos(aa) * q.lang * 1.12 + (r() - 0.5) * br, y: q.y + Math.sin(aa) * q.lang * 1.12, hoek: q.hoek + (r() - 0.5) * 30, lang: hoog * 0.22, dik: br * 0.28, krul: (r() - 0.5) * 1.6 }); }
  }
  return { tongen: t.sort((p, q) => q.lang - p.lang), vonken: v };
}
export const vuurband = (a, b, o = {}) => { const { tongen, vonken } = vuurrand(a, b, o); return vuur([...tongen, ...vonken], o); };

/** Vonkenregen. */
export function vonken(x, y, b, h, n, zaad = 3, r0 = 2.2) {
  const r = willekeur(zaad); let s = "";
  for (let i = 0; i < n; i++) { const px = x + r() * b, py = y + r() * h, q = r0 * (0.4 + r() * 1.2), a = r() * 180; s += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(q)}" ry="${f(q * (1 + r() * 1.6))}" transform="rotate(${f(a)} ${f(px)} ${f(py)})" fill="${["#ff6a00", "#ffb81c", "#fff0b8", "#e11d0c"][Math.floor(r() * 4)]}" opacity="${f(0.45 + r() * 0.55)}"/>`; }
  return s;
}

/** Stripboekrook: bollen met rand, schaduw en licht van het vuur eronder. */
export function rook(bollen, { rand = "#0a0605", kleur = "#2b211e", licht = "#4a3630", gloed = "#8a2a10" } = {}) {
  const c = (r0, dx, dy, k, o = 1) => `<g fill="${k}" opacity="${o}">${bollen.map(([x, y, r]) => `<circle cx="${f(x + dx * r)}" cy="${f(y + dy * r)}" r="${f(r * r0 > 0 ? r * r0 : 1)}"/>`).join("")}</g>`;
  return `<g stroke="${rand}" stroke-width="7" fill="${rand}">${bollen.map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`).join("")}</g>` + c(1, 0, 0, gloed) + c(0.96, 0.03, -0.07, kleur) + c(0.66, -0.1, -0.2, licht) + c(0.5, -0.02, -0.12, kleur);
}
export function rookpluim(x, y, b, h, zaad, n = 14, r0 = 40) {
  const r = willekeur(zaad);
  return Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [x + Math.sin(t * 5 + zaad) * b * 0.35 + (r() - 0.5) * b * (0.4 + t), y - t * h, r0 * (0.6 + t * 0.9 + r() * 0.35)]; });
}

/** Waterstraal langs een lijn, breder naar het eind, met witte strepen en druppels. */
export function straal(p, w0, w1, { zaad = 1, spat = 1 } = {}) {
  const r = willekeur(zaad), lijn = (s0, s1, off = 0) => {
    const L = [], R = [];
    p.forEach(([x, y], i) => {
      const t = i / (p.length - 1), [ax, ay] = p[Math.max(0, i - 1)], [bx, by] = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l, ny = (bx - ax) / l, w = (w0 + (w1 - w0) * t) / 2;
      const m = w * off, h = Math.max(0.4, w * (s0 + (s1 - s0) * t)); L.push([x + nx * (m + h), y + ny * (m + h)]); R.push([x + nx * (m - h), y + ny * (m - h)]);
    });
    return vloeiend(L) + vloeiend(R.reverse()).replace("M", "L") + "Z";
  };
  let s = `<path d="${lijn(1.35, 1.16)}" fill="#04101c"/><path d="${lijn(1, 1)}" fill="#0d4f93"/><path d="${lijn(0.8, 0.8, 0.08)}" fill="#1f86dc"/><path d="${lijn(0.46, 0.5, 0.18)}" fill="#2ea8ff"/><path d="${lijn(0.16, 0.12, 0.42)}" fill="#d9f1ff"/><path d="${lijn(0.08, 0.1, -0.35)}" fill="#8fd2ff"/>`;
  const [ex, ey] = p.at(-1), [vx, vy] = p.at(-2), a = Math.atan2(ey - vy, ex - vx);
  if (spat) {
    const k = Array.from({ length: 9 }, (_, i) => { const h = a + (i - 4) * 0.42, d = w1 * (0.42 + r() * 0.3); return [ex + Math.cos(h) * d, ey + Math.sin(h) * d, w1 * (0.17 + r() * 0.12)]; });
    s += `<g fill="#04101c">${k.map(([x, y, q]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(q + 4)}"/>`).join("")}</g><g fill="#2ea8ff">${k.map(([x, y, q]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(q)}"/>`).join("")}</g><g fill="#d9f1ff">${k.map(([x, y, q]) => `<circle cx="${f(x - q * 0.2)}" cy="${f(y - q * 0.25)}" r="${f(q * 0.5)}"/>`).join("")}</g>`;
    for (let i = 0; i < 9 * spat; i++) { const h = a + (r() - 0.5) * 2.6, d = w1 * (0.9 + r() * 0.9), q = 2 + r() * 4.5; s += druppel(ex + Math.cos(h) * d, ey + Math.sin(h) * d, q, (h * 180) / Math.PI - 90); }
  }
  return s;
}
export const druppel = (x, y, r, draai = 0) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(draai)}) scale(${f(r / 10 * 10) / 10})"><path d="M0 -17C5 -7 10 -2 10 4A10 10 0 0 1 -10 4C-10 -2 -5 -7 0 -17Z" fill="#2ea8ff" stroke="#04101c" stroke-width="4"/><path d="M-5 4A5 5 0 0 0 0 9" stroke="#d9f1ff" stroke-width="3" fill="none"/></g>`;

/** Straatklinkers in keperverband, als patroon. */
export const klinkers = (id, a, b, rand, s = 16) => {
  // Keperverband: stenen van 2s bij 1s, om en om liggend en staand.
  let u = ""; const steen = (x, y, w, h, i) => `<rect x="${x + 0.9}" y="${y + 0.9}" width="${w - 1.8}" height="${h - 1.8}" rx="1.6" fill="${i % 3 ? a : b}"/>`; let i = 0;
  for (let r = -1; r < 5; r++) for (let k = -1; k < 3; k++) { u += steen((k * 4 + r) * s, r * s, 2 * s, s, i++); u += steen((k * 4 + r + 3) * s, r * s, s, 2 * s, i++); }
  return `<pattern id="${id}" width="${4 * s}" height="${4 * s}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${4 * s}" height="${4 * s}" fill="${rand}"/>${u}</pattern>`;
};
export const raster = (id, kleur, r = 2.2, s = 8) => `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="${kleur}"/></pattern>`;
export const lg = (id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1], extra = "") => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${extra}>${stops.map(([o, k, a]) => `<stop offset="${o}" stop-color="${k}"${a === undefined ? "" : ` stop-opacity="${a}"`}/>`).join("")}</linearGradient>`;
export const rg = (id, stops, extra = "") => `<radialGradient id="${id}" ${extra}>${stops.map(([o, k, a]) => `<stop offset="${o}" stop-color="${k}"${a === undefined ? "" : ` stop-opacity="${a}"`}/>`).join("")}</radialGradient>`;

/** Handwiel van een brandkraan: velg, spaken en naaf in rood staal. */
export function handwiel(x, y, r, spaken = 5, draai = -90) {
  let s = `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#120302" stroke-width="42"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#8f0f06" stroke-width="32"/><circle cx="${x}" cy="${y}" r="${r + 4}" fill="none" stroke="#e11d0c" stroke-width="17"/><circle cx="${x}" cy="${y}" r="${r + 8}" fill="none" stroke="#ff8a5c" stroke-width="4"/>`;
  for (let i = 0; i < spaken; i++) {
    const a = draai + (i * 360) / spaken;
    s += `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M30 -15 L${r - 12} -10 L${r - 12} 10 L30 15Z" fill="#8f0f06" stroke="#120302" stroke-width="6"/><path d="M34 -9 L${r - 14} -6 L${r - 14} -1 L34 -1Z" fill="#e11d0c"/></g>`;
  }
  for (let i = 0; i < 20; i++) { const a = rad(i * 18 + 9); s += `<circle cx="${f(x + Math.cos(a) * (r - 11))}" cy="${f(y + Math.sin(a) * (r - 11))}" r="2.6" fill="#3a0603"/>`; }
  return s;
}

/** Brandweerhelm van voren: gele kap met kam, embleem, vizier met spiegelend vuur en ademlucht. Middelpunt (0,0), ongeveer 200 breed. */
export function helm(id = "h") {
  return `<defs>${lg(`${id}k`, [[0, "#ffe27a"], [0.45, "#ffb81c"], [1, "#b35a00"]])}${lg(`${id}v`, [[0, "#3a0803"], [0.35, "#c4160a"], [0.62, "#ff6a00"], [0.85, "#ffd257"], [1, "#fff3c4"]])}${lg(`${id}m`, [[0, "#4b4745"], [0.5, "#23201f"], [1, "#0c0908"]])}
  <clipPath id="${id}c"><path d="M-78 -8C-50 -20 50 -20 78 -8C84 18 74 52 50 66C22 76 -22 76 -50 66C-74 52 -84 18 -78 -8Z"/></clipPath></defs>
  <path d="M-104 6C-106 40 -96 96 -70 118L70 118C96 96 106 40 104 6Z" fill="#15100e" stroke="#050202" stroke-width="7"/>
  <path d="M-96 12C-98 44 -90 84 -72 104M96 12C98 44 90 84 72 104" stroke="#c9c5bf" stroke-width="5" fill="none" opacity=".55"/>
  <g clip-path="url(#${id}c)"><rect x="-90" y="-24" width="180" height="104" fill="url(#${id}v)"/>
    ${vuur([-66, -40, -14, 12, 40, 66].map((x, i) => ({ x, y: 82, hoek: -90 + (i % 2 ? 9 : -9), lang: 68 + (i % 3) * 16, dik: 38, krul: i % 2 ? 0.6 : -0.6 })), { lagen: [["#ff6a00", 1, 1, 0], ["#ffb81c", 0.7, 0.8, 0], ["#fff3c4", 0.4, 0.6, 0]], alfa: 0.95 })}
    <path d="M-86 -14L-30 -26L-64 80L-100 80Z" fill="#fff" opacity=".2"/><path d="M-16 -26L-4 -26L-40 80L-54 80Z" fill="#fff" opacity=".14"/></g>
  <path d="M-78 -8C-50 -20 50 -20 78 -8C84 18 74 52 50 66C22 76 -22 76 -50 66C-74 52 -84 18 -78 -8Z" fill="none" stroke="#050202" stroke-width="9"/><path d="M-73 -4C-48 -15 48 -15 73 -4" fill="none" stroke="#fff3c4" stroke-width="3" opacity=".7"/>
  <path d="M-44 72C-34 60 34 60 44 72L36 122C20 136 -20 136 -36 122Z" fill="url(#${id}m)" stroke="#050202" stroke-width="7"/><circle cy="98" r="21" fill="#0a0706" stroke="#8d8984" stroke-width="5"/>${[-10, -3, 4, 11].map((y) => `<path d="M${-Math.sqrt(230 - y * y)} ${98 + y}H${Math.sqrt(230 - y * y)}" stroke="#6b6662" stroke-width="3"/>`).join("")}
  <path d="M-116 8C-122 -86 -62 -138 0 -138C62 -138 122 -86 116 8C92 -16 44 -26 0 -26C-44 -26 -92 -16 -116 8Z" fill="url(#${id}k)" stroke="#050202" stroke-width="8"/>
  <path d="M-18 -136C-22 -100 -22 -62 -18 -28L18 -28C22 -62 22 -100 18 -136C6 -140 -6 -140 -18 -136Z" fill="#ffd257" stroke="#6e3300" stroke-width="4"/><path d="M-96 -32C-92 -76 -66 -108 -40 -120" stroke="#fff3c4" stroke-width="9" fill="none" stroke-linecap="round" opacity=".85"/>
  <path d="M60 -112C86 -92 100 -58 102 -24" stroke="#8a4300" stroke-width="7" fill="none" stroke-linecap="round" opacity=".6"/>
  <path d="M-122 10C-96 -20 -46 -32 0 -32C46 -32 96 -20 122 10C124 20 118 24 112 20C86 -2 44 -12 0 -12C-44 -12 -86 -2 -112 20C-118 24 -124 20 -122 10Z" fill="#e11d0c" stroke="#050202" stroke-width="6"/>
  <path d="M0 -104L34 -90V-58C34 -38 16 -28 0 -20C-16 -28 -34 -38 -34 -58V-90Z" fill="#c4160a" stroke="#050202" stroke-width="6"/><path d="M0 -95L26 -84V-58C26 -44 12 -36 0 -30C-12 -36 -26 -44 -26 -58V-84Z" fill="none" stroke="#ffb81c" stroke-width="3"/>
  ${vuur([{ x: -7, y: -44, hoek: -96, lang: 30, dik: 13, krul: -0.5 }, { x: 7, y: -44, hoek: -84, lang: 34, dik: 14, krul: 0.5 }, { x: 0, y: -42, hoek: -90, lang: 44, dik: 17, krul: 0.4 }], { rand: 0.3 })}`;
}

/** Ladderwagen van opzij, kijkt naar links. Oorsprong linksonder, 300 breed en 130 hoog. */
export function ladderwagen({ strepen = true } = {}) {
  const wiel = (x) => `<circle cx="${x}" cy="0" r="21" fill="#0b0807" stroke="#050202" stroke-width="5"/><circle cx="${x}" cy="0" r="11" fill="#c9c5bf" stroke="#4b4745" stroke-width="3"/><circle cx="${x}" cy="0" r="4" fill="#23201f"/>`;
  return `<g transform="translate(0 -21)"><path d="M4 -4V-54L18 -92H74V-78H300V-4Z" fill="#c4160a" stroke="#050202" stroke-width="6" stroke-linejoin="round"/><path d="M8 -44L22 -86H70V-44Z" fill="#e11d0c"/><path d="M18 -50L29 -80H46V-50Z" fill="#bfe6ff" stroke="#050202" stroke-width="4"/><path d="M52 -50V-80H68V-50Z" fill="#8fbfe0" stroke="#050202" stroke-width="4"/>
  ${strepen ? `<path d="M4 -34H300V-22H4Z" fill="#fff1d0"/><g fill="#e11d0c">${Array.from({ length: 13 }, (_, i) => `<path d="M${14 + i * 23} -34h11l-8 12h-11Z"/>`).join("")}</g>` : ""}
  <path d="M84 -72H292V-42H84Z" fill="#8f0f06" stroke="#050202" stroke-width="3"/>${[88, 139, 190, 241].map((x) => `<rect x="${x}" y="-69" width="47" height="24" fill="#b9b5af" stroke="#23201f" stroke-width="2"/><path d="M${x + 4} -63h39M${x + 4} -57h39M${x + 4} -51h39" stroke="#6b6662" stroke-width="2"/>`).join("")}
  <path d="M60 -98L292 -116M60 -86L292 -102" stroke="#050202" stroke-width="9"/><path d="M60 -98L292 -116M60 -86L292 -102" stroke="#d9d5cf" stroke-width="5"/>${Array.from({ length: 13 }, (_, i) => `<path d="M${72 + i * 17.5} ${-99 - i * 1.36}v11.5" stroke="#d9d5cf" stroke-width="3.5"/>`).join("")}
  <rect x="24" y="-103" width="34" height="12" rx="4" fill="#2ea8ff" stroke="#050202" stroke-width="4"/><path d="M29 -99h12" stroke="#d9f1ff" stroke-width="3"/><rect x="0" y="-14" width="22" height="12" fill="#c9c5bf" stroke="#050202" stroke-width="3"/><circle cx="12" cy="-26" r="5" fill="#fff3c4"/></g>${[50, 226, 270].map((x) => `<g transform="translate(${x} -19)">${wiel(0)}</g>`).join("")}`;
}

/** Skyline van Weert bij nacht: Sint-Martinustoren, trapgevels, daken. Basislijn y=0, van x=0 tot x=b. */
export function skyline(b, kleur = "#0d0605", raam = "#ffb81c", zaad = 5, met = true) {
  const r = willekeur(zaad); let s = "", x = 0, ramen = "";
  while (x < b) {
    const w = 26 + r() * 30, h = 34 + r() * 44, soort = Math.floor(r() * 3);
    if (soort === 0) { const n = 4; let p = [[x, 0], [x, -h]]; for (let i = 0; i < n; i++) p.push([x + (w / 2) * (i / n), -h - i * 7], [x + (w / 2) * (i / n), -h - (i + 1) * 7]); p = [...p, ...p.slice(2).map(([a, c]) => [2 * x + w - a, c]).reverse(), [x + w, -h], [x + w, 0]]; s += veel(p, kleur); }
    else if (soort === 1) s += veel([[x, 0], [x, -h], [x + w / 2, -h - w * 0.62], [x + w, -h], [x + w, 0]], kleur) + `<rect x="${f(x + w * 0.7)}" y="${f(-h - w * 0.55)}" width="5" height="16" fill="${kleur}"/>`;
    else s += veel([[x, 0], [x, -h * 0.8], [x + w * 0.2, -h * 1.15], [x + w * 0.8, -h * 1.15], [x + w, -h * 0.8], [x + w, 0]], kleur);
    for (let i = 0; i < 2; i++) if (r() > 0.35) ramen += `<rect x="${f(x + w * (0.22 + i * 0.36))}" y="${f(-h * (0.35 + r() * 0.35))}" width="6" height="9" fill="${raam}" opacity="${f(0.5 + r() * 0.5)}"/>`;
    x += w - 1;
  }
  if (met) {
    // Sint-Martinustoren: vierkante romp met steunberen, galerij, achtkant en lantaarn.
    const t = b * 0.5, p = (l) => l.map(([a, c]) => [t + a, c]);
    s += veel(p([[-34, 0], [-34, -96], [-30, -100], [-30, -190], [-26, -194], [-26, -262], [26, -262], [26, -194], [30, -190], [30, -100], [34, -96], [34, 0]]), kleur) + veel(p([[-30, -262], [-30, -274], [-26, -274], [-26, -268], [-18, -268], [-18, -274], [-12, -274], [-12, -268], [-4, -268], [-4, -274], [4, -274], [4, -268], [12, -268], [12, -274], [18, -274], [18, -268], [26, -268], [26, -274], [30, -274], [30, -262]]), kleur)
      + veel(p([[-18, -268], [-18, -316], [-21, -320], [21, -320], [18, -316], [18, -268]]), kleur) + veel(p([[-20, -320], [-16, -338], [-9, -350], [-8, -372], [-3, -384], [0, -420], [3, -384], [8, -372], [9, -350], [16, -338], [20, -320]]), kleur)
      + veel(p([[34, 0], [34, -70], [120, -70], [138, -44], [138, 0]]), kleur) + [[-9, -250], [9, -250], [-9, -178], [9, -178]].map(([a, c]) => `<path d="M${f(t + a - 5)} ${c + 34}V${c + 6}Q${f(t + a)} ${c - 6} ${f(t + a + 5)} ${c + 6}V${c + 34}Z" fill="${raam}" opacity=".55"/>`).join("")
      + `<circle cx="${f(t)}" cy="-128" r="13" fill="${raam}" opacity=".85"/><path d="M${f(t)} -128V-137M${f(t)} -128L${f(t + 5)} -131" stroke="${kleur}" stroke-width="2.4"/>`;
  }
  return s + ramen;
}

/** Vuurgeest: het gezicht in het vuur, zoals op het logo. Middelpunt (0,0), ongeveer 240 breed. */
export function geest() {
  const spiegel = (d) => d + `<g transform="scale(-1 1)">${d}</g>`;
  const t = [];
  for (let i = -5; i <= 5; i++) t.push({ x: i * 19, y: -34 - (25 - i * i) * 2.0, hoek: -90 + i * 9, lang: 118 - Math.abs(i) * 7 + (i % 2 ? 26 : 0), dik: 54, krul: i < 0 ? -0.55 : i > 0 ? 0.55 : 0.35 });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) t.push({ x: s * (92 - i * 9), y: -10 + i * 34, hoek: s < 0 ? -128 : -52, lang: 104 - i * 12, dik: 46 - i * 4, krul: s * -0.7 });
  return vuur(t.sort((a, b) => b.lang - a.lang)) + `<path d="M-92 -52C-70 -92 70 -92 92 -52C104 -6 86 54 52 92C32 118 14 132 0 140C-14 132 -32 118 -52 92C-86 54 -104 -6 -92 -52Z" fill="#c4160a" stroke="#1a0402" stroke-width="6"/>
  <path d="M-74 -50C-54 -78 54 -78 74 -50C84 -8 66 44 40 78C24 100 10 112 0 118C-10 112 -24 100 -40 78C-66 44 -84 -8 -74 -50Z" fill="#ff6a00"/><path d="M-20 -72C-8 -40 -12 0 -20 26C-10 40 10 40 20 26C12 0 8 -40 20 -72C10 -78 -10 -78 -20 -72Z" fill="#ffb81c"/>`
    + spiegel(`<path d="M12 -8L84 -46C82 -12 60 14 30 14C20 14 13 4 12 -8Z" fill="#1a0402"/><path d="M26 -4L70 -28C66 -6 50 6 34 5C29 4 27 0 26 -4Z" fill="#fff3c4"/><circle cx="48" cy="-8" r="6.5" fill="#e11d0c"/><path d="M8 -22L92 -66L86 -48L12 -12Z" fill="#8f0f06" stroke="#1a0402" stroke-width="4"/><path d="M6 30C10 36 14 38 20 36L12 24Z" fill="#8f0f06"/><path d="M58 24C62 44 52 66 40 78" stroke="#ffb81c" stroke-width="6" fill="none"/>`)
    + `<path d="M-52 52C-30 62 30 62 52 52C46 84 22 104 0 108C-22 104 -46 84 -52 52Z" fill="#1a0402"/><path d="M-44 57L-34 72L-25 60L-14 78L-5 62L5 62L14 78L25 60L34 72L44 57C30 63 -30 63 -44 57Z" fill="#fff3c4"/><path d="M-26 90L-16 80L-8 94L0 82L8 94L16 80L26 90C16 100 8 104 0 106C-8 104 -16 100 -26 90Z" fill="#ffb81c"/>`;
}

/** De hal van Del Fuego, van voren, in brand. 300 breed, 190 hoog, basis y=0, linkerkant x=0. */
export function hal({ bord = true, vlam = true } = {}) {
  const raam = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffb81c" stroke="#0b0504" stroke-width="5"/><path d="M${x} ${y + h}C${x + w * 0.2} ${y + h * 0.3} ${x + w * 0.4} ${y + h * 0.8} ${x + w * 0.5} ${y + h * 0.25}C${x + w * 0.7} ${y + h * 0.8} ${x + w * 0.8} ${y + h * 0.4} ${x + w} ${y + h}Z" fill="#e11d0c"/><path d="M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}" stroke="#0b0504" stroke-width="4"/>`;
  return (vlam ? vuurband([10, -150], [290, -150], { n: 9, hoog: 120, zaad: 21, spreid: 14 }) : "") + `<path d="M0 0V-136L150 -190L300 -136V0Z" fill="#3a1712" stroke="#0b0504" stroke-width="7" stroke-linejoin="round"/><g stroke="#220b08" stroke-width="2.4">${Array.from({ length: 12 }, (_, i) => `<path d="M4 ${-10 - i * 11}H296"/>`).join("")}</g><path d="M-8 -132L150 -190L308 -132" fill="none" stroke="#0b0504" stroke-width="15"/><path d="M-8 -134L150 -192L308 -134" fill="none" stroke="#6b6662" stroke-width="7"/>
  ${raam(18, -104, 54, 40)}${raam(228, -104, 54, 40)}${raam(18, -50, 54, 34)}${raam(228, -50, 54, 34)}<path d="M92 0V-78H208V0Z" fill="#0b0504"/><path d="M97 0V-73H203V0Z" fill="#ff6a00"/>${vuurband([100, 0], [200, 0], { n: 5, hoog: 62, zaad: 8, los: 0 })}<path d="M97 -73H203M97 -62H203" stroke="#6b6662" stroke-width="5"/>
  ${bord ? `<rect x="82" y="-134" width="136" height="44" rx="6" fill="#0b0504" stroke="#ffb81c" stroke-width="4"/>${tekst("DEL FUEGO", { x: 150, y: -112, h: 13, kleur: "#ff6a00" })}${tekst("PINBALL", { x: 150, y: -97, h: 7.5, kleur: "#ffb81c", spat: 2.4 })}` : ""}`;
}

/** Brandkraan. Basis y=0, midden x=0, 90 breed en 150 hoog. */
export const kraan = () => `<path d="M-40 0V-14H40V0Z" fill="#8f0f06" stroke="#0b0504" stroke-width="5"/><path d="M-28 -14V-104H28V-14Z" fill="#e11d0c" stroke="#0b0504" stroke-width="6"/><path d="M-20 -18V-100H-8V-18Z" fill="#ff8a5c"/><path d="M-34 -104C-34 -132 34 -132 34 -104Z" fill="#c4160a" stroke="#0b0504" stroke-width="6"/><rect x="-9" y="-142" width="18" height="16" fill="#ffb81c" stroke="#0b0504" stroke-width="5"/><rect x="-37" y="-108" width="74" height="10" fill="#8f0f06" stroke="#0b0504" stroke-width="4"/>
  <circle cy="-66" r="19" fill="#c9c5bf" stroke="#0b0504" stroke-width="5"/><circle cy="-66" r="8" fill="#4b4745"/>${[-1, 1].map((s) => `<rect x="${s < 0 ? -46 : 28}" y="-80" width="18" height="26" fill="#ffb81c" stroke="#0b0504" stroke-width="5"/>`).join("")}`;
