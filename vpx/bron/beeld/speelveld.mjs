// Het speelveld als SVG, op de maten van de tafel.
import * as M from "../maten.mjs";
import { INSERTS, KLEUR, RING, veelhoek } from "../inserts.mjs";
import { tekst, titel } from "./letters.mjs";
import * as A from "./kunst.mjs";

const { B, H } = M, f = (n) => +n.toFixed(1), vind = (n) => INSERTS.find((i) => i.naam === n);
const meng = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const op = (i, s) => `<g transform="translate(${f(i.x)} ${f(i.y)}) rotate(${f(i.hoek)})">${s}</g>`;

/** Kleine pictogrammen voor de vijf branden, rond (0,0), ongeveer 36 groot. */
const donker = "#1a0603";
export const ICOON = {
  KEUKEN: `<path d="M-15 2H11C11 12 5 15 -2 15S-15 12 -15 2Z" fill="${donker}"/><path d="M10 4L19 0" stroke="${donker}" stroke-width="4.5" stroke-linecap="round"/><path d="M-9 -1C-13 -8 -7 -10 -8 -16C-2 -12 -4 -8 -1 -6C0 -10 3 -11 2 -15C9 -9 8 -5 6 -1Z" fill="${donker}"/>`,
  ZOLDER: `<path d="M-17 1L0 -14L17 1" fill="none" stroke="${donker}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M-11 1V14H11V1L0 -8.5Z" fill="${donker}"/><path d="M-3 14V3M3 14V3M-3 6H3M-3 10H3" stroke="#ffb060" stroke-width="1.8"/>`,
  WERKPLAATS: `<g fill="${donker}">${Array.from({ length: 8 }, (_, i) => `<rect x="-3.2" y="-17" width="6.4" height="9" rx="1.4" transform="rotate(${i * 45})"/>`).join("")}<circle r="11.5"/></g><circle r="4.6" fill="#ffb060"/>`,
  KELDER: `<path d="M-15 -11H-6V-4H1V3H8V10H15" fill="none" stroke="${donker}" stroke-width="5" stroke-linejoin="miter"/><path d="M-13 3V13M-13 13L-17.5 8M-13 13L-8.5 8" stroke="${donker}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`,
  SPEELHAL: `<path d="M-17 1L-3 9M17 1L3 9" stroke="${donker}" stroke-width="7.5" stroke-linecap="round"/><circle cx="-17" cy="1" r="1.8" fill="#ffb060"/><circle cx="17" cy="1" r="1.8" fill="#ffb060"/><circle cx="0" cy="-8" r="7.5" fill="${donker}"/><circle cx="-2.4" cy="-10.4" r="2" fill="#ffb060"/><path d="M-13 -14L-9 -11M13 -14L9 -11" stroke="${donker}" stroke-width="3" stroke-linecap="round"/>`,
};

function insert(i) {
  const k = KLEUR[i.kleur], p = veelhoek(i), id = `in${i.naam}`, r = i.r;
  const uit = A.veel(veelhoek(i, (r + 6.5) / r), "#080302") + A.veel(veelhoek(i, (r + 4) / r), i.kleur === "blauw" ? "#9fd4f5" : "#e9c27a") + A.veel(veelhoek(i, (r + 1.6) / r), "#080302");
  const vlak = `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f(i.x)}" cy="${f(i.y)}" r="${f(r * 1.35)}"><stop offset="0" stop-color="${meng(k, "#ffffff", 0.22)}"/><stop offset=".55" stop-color="${meng(k, "#2a0e06", 0.22)}"/><stop offset="1" stop-color="${meng(k, "#140604", 0.5)}"/></radialGradient>`;
  // Facetten in de lens
  let facet = ""; const n = i.vorm === "balk" ? 0 : 18;
  for (let q = 0; q < n; q++) { const a = (q * 2 * Math.PI) / n; facet += `M${f(i.x + Math.cos(a) * r * 0.3)} ${f(i.y + Math.sin(a) * r * 0.3)}L${f(i.x + Math.cos(a) * r * 1.6)} ${f(i.y + Math.sin(a) * r * 1.6)}`; }
  if (i.vorm === "balk") for (let q = -8; q <= 8; q++) facet += `M${f(i.x + q * r * 0.26)} ${f(i.y - r)}l${f(r * 0.3)} ${f(2 * r)}`;
  const s = `<defs>${vlak}<clipPath id="c${id}">${A.veel(p, "#000")}</clipPath></defs>${uit}${A.veel(p, `url(#${id})`)}<g clip-path="url(#c${id})"><path d="${facet}" stroke="${meng(k, "#1a0804", 0.45)}" stroke-width="1.1" opacity=".55"/><ellipse cx="${f(i.x - r * 0.25)}" cy="${f(i.y - r * 0.5)}" rx="${f(r * 0.7)}" ry="${f(r * 0.28)}" fill="#fff" opacity=".2"/></g>`;
  let t = "";
  if (i.naam.startsWith("lMode")) t = op(i, `<g transform="scale(1.18)">${ICOON[i.tekst]}</g>`);
  else if (i.naam === "lInferno") t = "";
  else if (i.vorm === "balk") t = tekst(i.tekst, { x: i.x, y: i.y + 5.5, h: 11, dik: 2.7, kleur: i.kleur === "rood" ? "#ffe9c4" : donker, breed: 0.82 });
  else if (i.naam === "lDoor") t = tekst("SPEEL", { x: i.x, y: i.y - 2, h: 10, dik: 2.4, kleur: i.kleur === "rood" ? "#ffe9c4" : donker }) + tekst("DOOR", { x: i.x, y: i.y + 13, h: 10, dik: 2.4, kleur: i.kleur === "rood" ? "#ffe9c4" : donker });
  else if (i.naam.startsWith("lBonus")) t = tekst(i.tekst, { x: i.x, y: i.y + 6, h: 12, dik: 3, kleur: i.kleur === "rood" ? "#ffe9c4" : donker });
  else if (i.vorm === "druppel") t = tekst(i.tekst, { x: i.x, y: i.y + 8, h: i.tekst.length > 2 ? 8 : 10, dik: 2.3, kleur: "#04101c" });
  else if (i.tekst) t = tekst(i.tekst, { x: i.x, y: i.y + i.r * 0.52, h: i.r * 1.04, dik: i.r * 0.27, kleur: i.kleur === "rood" ? "#ffe9c4" : donker });
  return s + t;
}

const strepen = (p, id, hoek = 45) => `<g>${A.veel(p, `url(#${id})`)}</g>`;
/** Plaatje met een woord, als emaille bordje. */
export function bordje(t, x, y, h, { hoek = 0, vul = "#0d0605", rand = "#ffb81c", kleur = "#fff1d0", breed = 0.92 } = {}) {
  const b = [...t].length * h * 0.86 * breed + h * 1.3;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${hoek})"><rect x="${f(-b / 2)}" y="${f(-h * 0.98)}" width="${f(b)}" height="${f(h * 1.96)}" rx="${f(h * 0.42)}" fill="${vul}" stroke="#050202" stroke-width="${f(h * 0.42)}"/><rect x="${f(-b / 2)}" y="${f(-h * 0.98)}" width="${f(b)}" height="${f(h * 1.96)}" rx="${f(h * 0.42)}" fill="none" stroke="${rand}" stroke-width="${f(h * 0.17)}"/>${tekst(t, { x: 0, y: h * 0.5, h, kleur, breed, dik: h * 0.23 })}</g>`;
}

export function speelveldSvg() {
  const bron = [M.MIDDEN, 1190];
  const straal = (n, w, knik, zaad) => {
    const v = vind(`lv${n}`), p = vind(`lp${n}`), eind = [v.x + (p.x - v.x) * 0.28, v.y + (p.y - v.y) * 0.28];
    // Kwadratische boog door de pijl heen.
    const c = [2 * p.x - (bron[0] + eind[0]) / 2 + knik, 2 * p.y - (bron[1] + eind[1]) / 2];
    return A.straal(Array.from({ length: 13 }, (_, i) => { const t = i / 12, u = 1 - t; return [u * u * bron[0] + 2 * u * t * c[0] + t * t * eind[0], u * u * bron[1] + 2 * u * t * c[1] + t * t * eind[1]]; }), 24, w, { zaad });
  };
  const lvuur = (n, s = 1, zaad = 1) => { const v = vind(`lv${n}`), r = A.willekeur(zaad), t = []; for (let i = -3; i <= 3; i++) t.push({ x: v.x + i * 13 * s, y: v.y + 34 * s - Math.abs(i) * 3, hoek: -90 + i * 11 + v.hoek, lang: (116 - Math.abs(i) * 17 + (i % 2 ? 14 : 0)) * s, dik: 40 * s, krul: (i < 0 ? -1 : 1) * (0.4 + r() * 0.3) }); return A.vuur(t.sort((a, b) => b.lang - a.lang)); };

  // --- sfeer
  let s = `<defs>${A.klinkers("kl", "#251915", "#2f1f19", "#0c0605", 15)}${A.raster("ras", "#ff6a00", 1.7, 7)}${A.raster("rasr", "#e11d0c", 2.4, 8)}
    ${A.rg("gloed", [[0, "#ffb81c", 0.95], [0.22, "#ff6a00", 0.85], [0.55, "#c4160a", 0.55], [1, "#7d0d06", 0]], `gradientUnits="userSpaceOnUse" cx="470" cy="420" r="640"`)}
    ${A.rg("kool", [[0, "#fff0b8"], [0.2, "#ffb81c"], [0.5, "#ff6a00"], [0.8, "#c4160a"], [1, "#5a0a05"]], `gradientUnits="userSpaceOnUse" cx="616" cy="420" r="230"`)}
    ${A.lg("onder", [[0, "#070403", 0], [0.55, "#1d0805", 0.55], [1, "#5a0d05", 0.95]])}
    ${A.lg("zij", [[0, "#050202", 0.9], [0.14, "#050202", 0], [0.86, "#050202", 0], [1, "#050202", 0.9]], [0, 0, 1, 0])}
    <pattern id="haz" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="34" height="34" fill="#120a07"/><rect width="17" height="34" fill="#ffb81c"/></pattern>
    <pattern id="hazr" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="34" height="34" fill="#fff1d0"/><rect width="17" height="34" fill="#e11d0c"/></pattern>
    <pattern id="tegel" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#071c30"/><rect x="1.2" y="1.2" width="19.6" height="19.6" rx="2" fill="#0d3f70"/><path d="M3 5Q8 2 13 4" stroke="#2ea8ff" stroke-width="1.4" fill="none" opacity=".6"/></pattern>
    <filter id="zacht" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter><filter id="nevel" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26"/></filter>
    <filter id="korrel" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 -.18"/></filter></defs>
    <rect width="${B}" height="${H}" fill="url(#kl)"/><rect width="${B}" height="1200" fill="url(#gloed)"/><rect width="${B}" height="1100" fill="url(#ras)" opacity=".28"/><rect y="1250" width="${B}" height="700" fill="url(#onder)"/>`;

  // --- bumperplein: gloeiende kolen
  s += A.veel([[459, 262], [723, 262], [784, 328], [784, 530], [700, 640], [640, 760], [596, 850], [486, 640], [420, 434]], "url(#kool)", 'filter="url(#zacht)"');
  const r = A.willekeur(12); let kolen = "";
  for (let i = 0; i < 120; i++) { const x = 455 + r() * 320, y = 270 + r() * 400, q = 9 + r() * 15; if (x < 486 - (y - 270) * 0.04 && y > 420) continue; const p = Array.from({ length: 6 }, (_, k) => { const a = (k + r() * 0.6) * 1.047; return [x + Math.cos(a) * q * (0.75 + r() * 0.4), y + Math.sin(a) * q * (0.7 + r() * 0.4)]; }); kolen += A.veel(p, ["#3a0a05", "#1a0603", "#5a0f06", "#240804"][Math.floor(r() * 4)], 'stroke="#ffb81c" stroke-width="1.6" stroke-opacity=".75"'); }
  s += `<clipPath id="plein">${A.veel([[461, 262], [723, 262], [784, 328], [784, 530], [716, 600], [600, 760], [566, 640], [484, 600], [424, 434]], "#000")}</clipPath><g clip-path="url(#plein)">${kolen}</g>`;
  s += M.BUMPERS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="62" fill="#0b0504" opacity=".85"/><circle cx="${x}" cy="${y}" r="60" fill="none" stroke="#ff6a00" stroke-width="4"/><circle cx="${x}" cy="${y}" r="67" fill="none" stroke="#ffb81c" stroke-width="2" stroke-dasharray="5 7"/>`).join("");
  s += bordje("HITTE", 616, 610, 15, { vul: "#7d0d06" });

  // --- B-L-U-S banen: blauwe tegels
  M.BANEN.x.forEach((x) => { s += `<rect x="${x - 29}" y="168" width="58" height="100" fill="url(#tegel)"/><path d="M${x - 29} 168h58v100h-58Z" fill="none" stroke="#050202" stroke-width="3"/>` + A.druppel(x, 200, 13); });
  s += `<path d="M459 268H723V328H459Z" fill="#071c30" opacity=".75"/>`;
  // toevoer bovenlangs
  s += `<path d="${A.vloeiend(M.boog(M.BOOG.x, M.BOOG.y, 416, -178, -8, 6))}" fill="none" stroke="#0b0504" stroke-width="78" opacity=".72"/><path d="${A.vloeiend(M.boog(M.BOOG.x, M.BOOG.y, 416, -178, -8, 6))}" fill="none" stroke="#ffb81c" stroke-width="5" stroke-dasharray="30 24" opacity=".85"/>`;

  // --- buitenbanen: asfalt met ladder en sirene
  const baan = (x0, x1, y0, y1) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#0f0a09" opacity=".88"/>`;
  s += baan(26, 98, 470, 960) + baan(790, 862, 470, 960);
  s += `<g stroke="#ffb81c" stroke-width="6" fill="none"><path d="M40 960V480M84 960V480"/><path d="${Array.from({ length: 19 }, (_, i) => `M40 ${492 + i * 25}H84`).join("")}" stroke-width="4.5"/></g>`;
  for (let i = 0; i < 9; i++) s += `<path d="M796 ${940 - i * 52}L826 ${914 - i * 52}L856 ${940 - i * 52}V${922 - i * 52}L826 ${896 - i * 52}L796 ${922 - i * 52}Z" fill="${i % 2 ? "#fff1d0" : "#e11d0c"}"/>`;

  // --- vlammen langs de zijkanten en onderin
  s += A.vuurband([18, 1000], [18, 1420], { n: 9, hoog: 175, hoek: -52, zaad: 5, spreid: 10, dik: 1.05 }) + A.vuurband([870, 1420], [870, 1000], { n: 9, hoog: 175, hoek: -128, zaad: 6, spreid: 10, dik: 1.05 });
  s += A.vuurband([10, 1930], [400, 2060], { n: 9, hoog: 400, hoek: -76, zaad: 11, spreid: 9, dik: 1.15 }) + A.vuurband([488, 2060], [878, 1930], { n: 9, hoog: 400, hoek: -104, zaad: 14, spreid: 9, dik: 1.15 });
  s += A.vonken(120, 1180, 650, 540, 130, 9, 2.4);

  // --- water: de vijf stralen
  s += `<g filter="url(#nevel)" opacity=".5"><circle cx="444" cy="1160" r="150" fill="#1b6fb8"/></g>`;
  s += lvuur("Ladder", 1.02, 3) + lvuur("Slang", 0.95, 4) + lvuur("Hydrant", 0.95, 5) + lvuur("Sirene", 1.02, 6) + lvuur("Haard", 0.9, 7);
  s += straal("Ladder", 58, -4, 2) + straal("Sirene", 58, 4, 4) + straal("Slang", 52, 0, 6) + straal("Hydrant", 52, 0, 8);
  // Straal naar de Vuurhaard loopt recht onder de balkjes door.
  s += A.straal(Array.from({ length: 10 }, (_, i) => [444 + 64 * Math.sin((i / 9) * Math.PI / 2), 1190 - i * 38]), 26, 62, { zaad: 9 });

  // --- Vuurhaard en Kelder: gaten en stoep
  s += `<path d="M470 650H554V734H470Z" fill="#050202"/><ellipse cx="512" cy="682" rx="33" ry="33" fill="#000" stroke="#ff6a00" stroke-width="5"/><path d="M302 712H440V446H300Z" fill="#050202"/>`;
  s += strepen([[302, 706], [438, 706], [438, 730], [302, 730]], "haz") + strepen([[470, 730], [554, 730], [554, 744], [470, 744]], "haz");
  s += `<path d="M309 742H434V772H309Z" fill="#0d0605" opacity=".8"/>`;
  // ketting naar de Kelder
  s += `<path d="M372 790L394 958" stroke="#050202" stroke-width="46" stroke-linecap="round" opacity=".82"/><path d="M372 790L394 958" stroke="#e11d0c" stroke-width="3" stroke-dasharray="9 7" transform="translate(-24 3)"/><path d="M372 790L394 958" stroke="#e11d0c" stroke-width="3" stroke-dasharray="9 7" transform="translate(24 -3)"/>`;
  s += bordje("KELDER", 350, 968, 11, { hoek: -7, rand: "#e11d0c" });

  // --- tankmeter: koperen verdeelstuk
  const boogje = (r0, r1, a0, a1) => { const c = [444, 1430]; const p = [...M.boog(c[0], c[1], r1, a0, a1, 3), ...M.boog(c[0], c[1], r0, a1, a0, 3)]; return p; };
  s += A.veel(boogje(236, 326, -115.5, -64.5), "#050202", 'stroke="#050202" stroke-width="14" stroke-linejoin="round"') + `<defs>${A.lg("koper", [[0, "#ffe27a"], [0.3, "#d08a1e"], [0.6, "#7a4108"], [1, "#e0a040"]])}${A.lg("wijzer", [[0, "#0b1a28"], [1, "#04080d"]])}</defs>` + A.veel(boogje(238, 324, -115, -65), "url(#koper)") + A.veel(boogje(247, 315, -113.4, -66.6), "url(#wijzer)", 'stroke="#050202" stroke-width="3"');
  for (let i = 0; i <= 20; i++) { const a = ((-111 + i * 2.1) * Math.PI) / 180, l = i % 4 === 2 ? 0 : 6; if (l) s += `<path d="M${f(444 + Math.cos(a) * 312)} ${f(1430 + Math.sin(a) * 312)}L${f(444 + Math.cos(a) * (312 - l))} ${f(1430 + Math.sin(a) * (312 - l))}" stroke="#8fd2ff" stroke-width="2"/>`; }
  s += bordje("TANK", 444, 1196, 15, { vul: "#0a2b4c", rand: "#ffb81c", kleur: "#d9f1ff" });
  // slang van de tank naar het wiel
  s += "";

  // --- handwiel met de vijf branden
  s += `<circle cx="${RING.x}" cy="${RING.y}" r="176" fill="#070403" opacity=".72"/><circle cx="${RING.x}" cy="${RING.y}" r="112" fill="url(#wielgloed)"/><defs>${A.rg("wielgloed", [[0, "#ffb81c"], [0.4, "#ff6a00"], [0.75, "#a5120a"], [1, "#2a0704"]])}</defs>`;
  s += A.vuurband([RING.x - 74, RING.y + 74], [RING.x + 74, RING.y + 74], { n: 7, hoog: 128, zaad: 31, spreid: 8, los: 0 }) + A.handwiel(RING.x, RING.y, RING.r);
  const mode = ["KEUKEN", "ZOLDER", "WERKPLAATS", "KELDER", "SPEELHAL"];
  mode.forEach((n, i) => { const m = vind(`lMode${i + 1}`), dx = [0, 26, 34, -34, -26][i], dy = [-49, 47, 47, 47, 47][i]; m.bordje = [n, m.x + dx, m.y + dy]; });

  // --- wagen links en kraan rechts van het wiel, met slangen
  const slangen = `M232 1402C262 1430 270 1350 300 1330M690 1400C650 1440 640 1360 604 1344`;
  s += `<path d="${slangen}" fill="none" stroke="#050202" stroke-width="20"/><path d="${slangen}" fill="none" stroke="#d2a35a" stroke-width="13"/><path d="${slangen}" fill="none" stroke="#8a5a1c" stroke-width="3" stroke-dasharray="4 5"/>`;
  s += `<g transform="translate(116 1410) scale(.52)">${A.ladderwagen()}</g><g transform="translate(700 1410) scale(.74)">${A.kraan()}</g>`;

  // --- bonusboog
  const bb = (r0, r1) => { const c = [444, 1322]; return [...M.boog(c[0], c[1], r1, 118, 62, 3), ...M.boog(c[0], c[1], r0, 62, 118, 3)]; };
  s += A.veel(bb(262, 324), "#050202", 'stroke="#050202" stroke-width="10" stroke-linejoin="round"') + A.veel(bb(264, 322), "#7d0d06") + A.veel(bb(270, 316), "#1a0704", 'stroke="#ffb81c" stroke-width="2.4"');

  // --- helm tussen de flippers, met gekruiste bijlen
  const bijl = `<path d="M-6 -150H6V150H-6Z" fill="#a5672a" stroke="#050202" stroke-width="6"/><path d="M-10 -146H22C40 -150 58 -166 62 -172V-84C54 -94 40 -104 22 -106H-10Z" fill="#c9c5bf" stroke="#050202" stroke-width="6"/><path d="M50 -158V-98" stroke="#fff" stroke-width="5"/><path d="M-10 -138L-44 -126L-10 -114Z" fill="#e11d0c" stroke="#050202" stroke-width="6"/><path d="M-7 90H7V146H-7Z" fill="#e11d0c"/>`;
  s += `<g transform="translate(444 1764)"><g transform="rotate(48) scale(.92)">${bijl}</g><g transform="rotate(-48) scale(-.92 .92)">${bijl}</g><g transform="scale(.8)">${A.helm("hs")}</g></g>`;

  // --- in- en uitlanes
  const laan = (x0, x1, y0, y1, k) => `<path d="M${x0} ${y0}H${x1}V${y1}H${x0}Z" fill="${k}" opacity=".86"/><path d="M${x0 + 4} ${y1}V${y0 + 4}H${x1 - 4}V${y1}" fill="none" stroke="#ffb81c" stroke-width="2" opacity=".7"/>`;
  s += laan(98, 168, 1470, 1662, "#0d0605") + laan(720, 790, 1470, 1662, "#0d0605") + laan(28, 86, 1470, 1880, "#0d0605") + laan(802, 860, 1470, 1880, "#0d0605");
  s += strepen([[28, 1700], [86, 1700], [86, 1800], [28, 1800]], "haz") + strepen([[802, 1700], [860, 1700], [860, 1880], [802, 1880]], "hazr") + `<path d="M28 1800H86V1900H28Z" fill="url(#hazr)"/>`;
  // Nooduitgang: bordje met rennend poppetje
  s += `<g transform="translate(57 1640)"><rect x="-25" y="-34" width="50" height="88" rx="6" fill="#fff1d0" stroke="#050202" stroke-width="4"/><circle cx="5" cy="-20" r="6" fill="#0d0605"/><path d="M3 -12L-4 6L-13 18M-1 0L10 9L7 24M3 -10L14 -2M2 -10L-10 -6L-13 4" stroke="#0d0605" stroke-width="5.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 34V48M0 32L-8 41M0 32L8 41" stroke="#e11d0c" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  const staand = (t, x, y, h, k) => `<g transform="translate(${x} ${y}) rotate(-90)">${tekst(t, { x: 0, y: h / 2, h, kleur: k, rand: "#050202" })}</g>`;
  s += staand("NOODUITGANG", 57, 1409, 10.5, "#ffb81c") + staand("OPGEBRAND", 831, 1409, 10.5, "#e11d0c");
  s += `<g transform="translate(831 1620)">${A.vuur([{ x: -8, y: 30, hoek: -96, lang: 74, dik: 28, krul: -0.5 }, { x: 9, y: 30, hoek: -84, lang: 66, dik: 26, krul: 0.5 }, { x: 0, y: 32, hoek: -90, lang: 96, dik: 30, krul: 0.4 }])}</g>`;

  // --- afschietbaan met drukmeter
  s += `<rect x="874" y="440" width="56" height="${H - 440}" fill="#0f0a09" opacity=".9"/>`;
  for (let i = 0; i < 14; i++) s += `<path d="M880 ${1840 - i * 92}L902 ${1816 - i * 92}L924 ${1840 - i * 92}V${1822 - i * 92}L902 ${1798 - i * 92}L880 ${1822 - i * 92}Z" fill="${["#7d0d06", "#e11d0c", "#ff6a00", "#ffb81c"][Math.min(3, Math.floor(i / 3.5))]}"/>`;
  s += staand("HOGE DRUK", 902, 1800, 15, "#fff1d0");

  // --- schaduwranden, korrel
  s += `<rect width="${B}" height="${H}" fill="url(#zij)" opacity=".5"/>`;

  // --- lampjes en bijschriften
  s += INSERTS.map(insert).join("");
  for (const i of INSERTS) if (i.bordje) s += bordje(i.bordje[0], i.bordje[1], i.bordje[2], 9, { vul: "#0d0605" });
  s += titel("INFERNO", { x: RING.x, y: RING.y + 71, h: 12.5, dik: 3.4, stops: [[0, "#fff0b8"], [1, "#ff6a00"]], buiten: null });
  const naam = (t, n, dx, dy, h = 11) => { const p = vind(`lp${n}`); return bordje(t, p.x + dx, p.y + dy, h, { hoek: 0, vul: "#0a2b4c", kleur: "#ffffff" }); };
  s += naam("LADDERWAGEN", "Ladder", 58, 36) + naam("SLANG", "Slang", 34, 38) + naam("HYDRANT", "Hydrant", -26, 40) + naam("SIRENE", "Sirene", -34, 38);
  s += bordje("VUURHAARD", 512, 1064, 11, { vul: "#0a2b4c", kleur: "#ffffff" });
  s += tekst("BONUS", { x: 300, y: 1596, h: 9, kleur: "#ffb81c", rand: "#050202", anker: "rechts" }) + tekst("KEER", { x: 588, y: 1596, h: 9, kleur: "#ffb81c", rand: "#050202", anker: "links" });
  s += `<rect width="${B}" height="${H}" filter="url(#korrel)" opacity=".35"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${B} ${H}">${s}</svg>`;
}
