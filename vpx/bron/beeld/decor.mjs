// Al het andere beeld: platen, schort, zijkanten, achterwand, achterglas en kleine onderdelen.
import * as M from "../maten.mjs";
import { PLATEN, SCHORT } from "../platen.mjs";
import { tekst, titel } from "./letters.mjs";
import { bordje } from "./speelveld.mjs";
import * as A from "./kunst.mjs";

const svg = (b, h, s) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${b} ${h}">${s}</svg>`;
const pol = (p) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
const staand = (t, x, y, h, o = {}) => `<g transform="translate(${x} ${y}) rotate(${o.hoek ?? -90})">${titel(t, { x: 0, y: h / 2, h, ...o })}</g>`;
const DEFS = `${A.klinkers("kl", "#2b1c17", "#38241c", "#0c0605", 13)}${A.raster("ras", "#ff6a00", 1.6, 6)}
<pattern id="baksteen" width="30" height="16" patternUnits="userSpaceOnUse"><rect width="30" height="16" fill="#140806"/><rect x=".8" y=".8" width="28.4" height="6.6" rx="1" fill="#5c1c12"/><rect x="-14.2" y="8.6" width="28.4" height="6.6" rx="1" fill="#6e2416"/><rect x="15.8" y="8.6" width="28.4" height="6.6" rx="1" fill="#4c160e"/></pattern>
<pattern id="haz" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="28" height="28" fill="#120a07"/><rect width="14" height="28" fill="#ffb81c"/></pattern>
<pattern id="hazr" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="28" height="28" fill="#fff1d0"/><rect width="14" height="28" fill="#e11d0c"/></pattern>
${A.lg("nacht", [[0, "#0a0406"], [0.45, "#3a0b0a"], [0.8, "#a5230c"], [1, "#ff6a00"]])}`;

/** Bovenkant van alle platen, in tafelmaten. */
export function platenSvg() {
  const kunst = {
    SlingL: `<rect x="140" y="1440" width="140" height="250" fill="#7d0d06"/><rect x="140" y="1440" width="140" height="250" fill="url(#ras)" opacity=".5"/>${A.vuurband([150, 1690], [280, 1690], { n: 5, hoog: 150, zaad: 3 })}<g transform="translate(193 1590) scale(.34)">${A.geest()}</g>`,
    SlingR: `<rect x="610" y="1440" width="140" height="250" fill="#0a2b4c"/>${[0, 1, 2, 3].map((i) => A.straal([[640 + i * 34, 1700], [650 + i * 30, 1600], [672 + i * 22, 1500], [700 + i * 12, 1430]], 14, 22, { spat: 0, zaad: i })).join("")}<g transform="translate(694 1592) scale(.33)">${A.helm("hp")}</g>`,
    BlokL: `<rect x="20" y="990" width="80" height="420" fill="#7d0d06"/>${A.vuurband([20, 1010], [20, 1400], { n: 8, hoog: 95, hoek: -40, zaad: 7 })}${staand("FUEGO", 48, 1212, 25, { hoek: -80 })}`,
    BlokR: `<rect x="790" y="990" width="80" height="420" fill="#7d0d06"/>${A.vuurband([868, 1400], [868, 1010], { n: 8, hoog: 95, hoek: -140, zaad: 8 })}${staand("FUEGO", 840, 1212, 25, { hoek: 80 })}`,
    EilandL: `<rect x="90" y="470" width="110" height="470" fill="#1a0c09"/><rect x="90" y="470" width="110" height="470" fill="url(#haz)" opacity=".9"/><path d="M108 480L118 480L172 860L116 916Z" fill="#0d0605"/>${staand("LADDERWAGEN", 128, 742, 15, { hoek: -86 })}<g transform="translate(140 892) scale(.6)">${A.vuur([{ x: 0, y: 30, hoek: -100, lang: 90, dik: 40, krul: 0.4 }, { x: 14, y: 30, hoek: -80, lang: 70, dik: 34, krul: 0.5 }])}</g>`,
    EilandR: `<rect x="700" y="180" width="100" height="780" fill="url(#hazr)"/><path d="M783 330V880L772 916L730 860L784 420Z" fill="#0d0605"/><rect x="724" y="196" width="66" height="120" fill="#7d0d06"/>${staand("SIRENE", 762, 738, 17, { hoek: 86 })}<g transform="translate(748 258)"><path d="M-20 22H20V32H-20Z" fill="#4b4745" stroke="#050202" stroke-width="4"/><path d="M-15 22V4A15 15 0 0 1 15 4V22Z" fill="#e11d0c" stroke="#050202" stroke-width="4"/><path d="M-8 18V6A8 8 0 0 1 0 -3" stroke="#ff8a5c" stroke-width="4" fill="none"/><path d="M0 -22V-34M-18 -14L-27 -23M18 -14L27 -23" stroke="#ffb81c" stroke-width="5" stroke-linecap="round"/></g>`,
    Plein: `<rect x="90" y="90" width="370" height="390" fill="url(#kl)"/><radialGradient id="pg" cx=".52" cy=".55" r=".6"><stop offset="0" stop-color="#ff8a1c" stop-opacity=".85"/><stop offset=".6" stop-color="#c4160a" stop-opacity=".4"/><stop offset="1" stop-color="#070403" stop-opacity=".5"/></radialGradient><rect x="90" y="90" width="370" height="390" fill="url(#pg)"/><path d="M120 452C190 410 210 440 262 418S330 392 420 408" fill="none" stroke="#050202" stroke-width="17"/><path d="M120 452C190 410 210 440 262 418S330 392 420 408" fill="none" stroke="#d2a35a" stroke-width="11"/><ellipse cx="300" cy="404" rx="54" ry="12" fill="#1f86dc" opacity=".7"/><ellipse cx="292" cy="401" rx="30" ry="5" fill="#d9f1ff" opacity=".6"/>`,
    KelderA: `<rect x="220" y="430" width="190" height="430" fill="url(#baksteen)"/><path d="M334 440V632L298 704" stroke="#ffb81c" stroke-width="4" fill="none"/>${staand("SLANG", 268, 620, 17, { hoek: 80 })}`,
    KelderB: `<rect x="390" y="430" width="100" height="310" fill="url(#baksteen)"/>${staand("KELDER", 432, 604, 15, { hoek: 76 })}`,
    HaardC: `<rect x="470" y="580" width="100" height="160" fill="#7d0d06"/>${A.vuurband([470, 660], [570, 660], { n: 5, hoog: 60, zaad: 2 })}<rect x="546" y="650" width="22" height="90" fill="url(#haz)"/>`,
  };
  let s = `<defs>${DEFS}</defs>`;
  // hoeken bovenin: nacht met vlammen
  s += `<rect width="952" height="560" fill="url(#nacht)"/>${A.vuurband([0, 330], [0, 60], { n: 6, hoog: 170, hoek: -10, zaad: 4 })}${A.vuurband([952, 60], [952, 330], { n: 6, hoog: 170, hoek: -170, zaad: 9 })}${A.vuurband([60, 0], [320, 0], { n: 6, hoog: 110, hoek: 60, zaad: 14 })}${A.vuurband([640, 0], [900, 0], { n: 6, hoog: 110, hoek: 120, zaad: 15 })}`;
  for (const [n, { p }] of Object.entries(PLATEN)) s += `<clipPath id="k${n}"><polygon points="${pol(p)}"/></clipPath><g clip-path="url(#k${n})">${kunst[n] ?? ""}<polygon points="${pol(p)}" fill="none" stroke="#050202" stroke-width="11"/><polygon points="${pol(p)}" fill="none" stroke="#fff1d0" stroke-width="4.5" opacity=".95"/></g>`;
  return svg(M.B, M.H, s);
}

/** Schort met twee kaarten. Uitsnede x 26-862, y 1870-2162. */
export const SCHORTVAK = [26, 1870, 836, 292];
export function schortSvg() {
  const regel = (t, x, y, h, kleur = "#1a0c08", anker = "links") => tekst(t, { x, y, h, dik: h * 0.19, kleur, anker, breed: 0.86, spat: 1.1 });
  const kaart = (x, y, b, h, kop, regels) => `<g transform="translate(${x} ${y})"><rect x="-3" y="-3" width="${b + 6}" height="${h + 6}" rx="4" fill="#050202"/><rect width="${b}" height="${h}" rx="2" fill="#f6ead0"/><rect width="${b}" height="22" fill="#e11d0c"/>${tekst(kop, { x: b / 2, y: 16, h: 10.5, kleur: "#fff8e8", breed: 0.9 })}${regels.map(([l, r], i) => regel(l, 9, 35 + i * 13.2, 6.7) + (r ? regel(r, b - 9, 35 + i * 13.2, 6.7, "#c4160a", "rechts") : "")).join("")}<rect x="3.5" y="25" width="${b - 7}" height="${h - 28}" fill="none" stroke="#c4160a" stroke-width="1"/></g>`;
  let s = `<defs>${DEFS}${A.lg("sch", [[0, "#2a1410"], [1, "#0b0504"]])}</defs><clipPath id="sc"><polygon points="${pol(SCHORT)}"/></clipPath><g clip-path="url(#sc)"><rect x="0" y="1860" width="952" height="310" fill="url(#sch)"/>`;
  s += A.vuurband([26, 2172], [420, 2172], { n: 9, hoog: 215, zaad: 41, spreid: 8 }) + A.vuurband([468, 2172], [862, 2172], { n: 9, hoog: 215, zaad: 42, spreid: 8 });
  s += `<polygon points="${pol(SCHORT)}" fill="none" stroke="#050202" stroke-width="16"/><polygon points="${pol(SCHORT)}" fill="none" stroke="#ffb81c" stroke-width="5"/></g>`;
  s += kaart(44, 2004, 246, 146, "ZO SPEEL JE", [["RAMPS EN SPINNER", "VUL DE TANK"], ["TANK VOL > VUURHAARD", "BLUSSEN"], ["VUURHAARD", "START BRAND"], ["RAAK EEN VLAM", "VLAM LAGER"], ["D-E-L > KELDER X3", "UITSLAANDE BRAND"], ["F-U-E-G-O", "NOODUITGANG"], ["B-L-U-S", "BONUS TOT 6X"], ["VIJF BRANDEN GEBLUST", "INFERNO"]]);
  s += kaart(598, 2004, 246, 146, "PUNTEN", [["VUURTREFFER", "MEER VUUR, MEER PUNTEN"], ["JACKPOT", "1.000.000"], ["SUPERJACKPOT", "5.000.000"], ["SKILL SHOT", "1.000.000"], ["SUPER SKILL VIA SLANG", "2.500.000"], ["RAMP NAAR RAMP", "500.000 +"], ["EXTRA BAL", "2 BRANDEN OF 30 MILJOEN"], ["DEL FUEGO GERED", "50.000.000"]]);
  // plek van het scherm in kaststand, met logo eronder
  s += `<rect x="308" y="2066" width="272" height="84" rx="7" fill="#050202" stroke="#8d8984" stroke-width="4"/>${titel("BLUS HET VUUR", { x: 444, y: 2122, h: 23 })}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${SCHORTVAK.join(" ")}">${s}</svg>`;
}

/** Binnenkant zijwand: nacht boven, vuur onder. 2200 x 420. Links = achter in de kast. */
export function zijkantSvg() {
  return svg(2200, 420, `<defs>${DEFS}${A.lg("zw", [[0, "#080304"], [0.5, "#35090a"], [1, "#c43a0c"]])}</defs><rect width="2200" height="420" fill="url(#zw)"/><rect width="2200" height="420" fill="url(#ras)" opacity=".3"/>
  <g transform="translate(330 420)">${A.skyline(760, "#0b0405", "#ffb81c", 8)}</g>${A.rook(A.rookpluim(1360, 330, 160, 300, 2, 12, 46))}${A.rook(A.rookpluim(260, 330, 130, 300, 6, 12, 40))}
  ${A.vuurband([0, 430], [2200, 430], { n: 26, hoog: 240, zaad: 51, spreid: 12 })}${titel("DEL FUEGO", { x: 1690, y: 190, h: 92 })}`);
}
export function achterwandSvg() {
  return svg(1400, 560, `<defs>${DEFS}${A.rg("maan", [[0, "#fff6d8"], [0.8, "#ffe2a0"], [1, "#ffb81c"]])}</defs><rect width="1400" height="560" fill="url(#nacht)"/><rect width="1400" height="560" fill="url(#ras)" opacity=".35"/>
  <circle cx="1130" cy="130" r="62" fill="url(#maan)"/><circle cx="1108" cy="118" r="11" fill="#e8b860" opacity=".6"/><circle cx="1146" cy="150" r="16" fill="#e8b860" opacity=".5"/>
  ${A.rook(A.rookpluim(430, 400, 200, 390, 3, 15, 58))}${A.rook(A.rookpluim(860, 420, 180, 420, 8, 14, 52))}<g transform="translate(0 540) scale(1.25)">${A.skyline(1130, "#0b0405", "#ffb81c", 11)}</g>${A.vuurband([-20, 580], [1420, 580], { n: 20, hoog: 230, zaad: 61, spreid: 10 })}`);
}

/** Achterglas 1920 x 1200. `aan` tekent de versie met alle lampen aan. */
export const GLAS = { b: 1920, h: 1200 };
export function achterglasSvg(logo) {
  const { b, h } = GLAS;
  let s = `<defs>${DEFS}${A.rg("zon", [[0, "#fff0b8", 0.95], [0.25, "#ffb81c", 0.85], [0.6, "#e11d0c", 0.5], [1, "#e11d0c", 0]])}${A.rg("maan", [[0, "#fff6d8"], [0.8, "#ffe2a0"], [1, "#ffb81c"]])}${A.lg("voor", [[0, "#050202", 0], [1, "#050202", 0.95]])}</defs>
  <rect width="${b}" height="${h}" fill="url(#nacht)"/><rect width="${b}" height="${h}" fill="url(#ras)" opacity=".35"/><ellipse cx="960" cy="640" rx="900" ry="560" fill="url(#zon)"/>`;
  s += `<circle cx="1640" cy="190" r="86" fill="url(#maan)"/><circle cx="1612" cy="172" r="15" fill="#e8b860" opacity=".6"/><circle cx="1664" cy="216" r="22" fill="#e8b860" opacity=".5"/>`;
  s += A.rook(A.rookpluim(330, 700, 300, 720, 3, 17, 92)) + A.rook(A.rookpluim(1500, 720, 260, 640, 8, 15, 80));
  s += `<g transform="translate(0 860) scale(1.6)">${A.skyline(1210, "#0b0405", "#ffb81c", 11)}</g>`;
  // reuzenvuurgeest boven de hal
  s += A.vuurband([330, 900], [1590, 900], { n: 13, hoog: 560, zaad: 71, spreid: 12 });
  s += `<g transform="translate(960 470) scale(2.35)">${A.geest()}</g>`;
  s += `<g transform="translate(560 1090) scale(2.67 1.42)">${A.hal({ bord: false, vlam: false })}</g><g transform="translate(960 0)">${bordje("DEL FUEGO PINBALL", 0, 892, 28, { kleur: "#ffb81c" })}</g>`;
  // brandweer links en rechts met waterstralen op het gezicht
  s += A.straal([[330, 820], [470, 690], [610, 590], [740, 530]], 34, 110, { zaad: 3, spat: 2 }) + A.straal([[1590, 820], [1450, 690], [1310, 590], [1180, 530]], 34, 110, { zaad: 5, spat: 2 });
  const held = (x, sp) => `<g transform="translate(${x} 850) scale(${sp * 1.62} 1.62)"><path d="M-150 260C-150 150 -110 112 -58 104H58C110 112 150 150 150 260Z" fill="#23201f" stroke="#050202" stroke-width="8"/><path d="M-138 196H138V222H-138Z" fill="#ffb81c" stroke="#050202" stroke-width="5"/><path d="M-138 204H138V212H-138Z" fill="#e9e4da"/><path d="M-20 104V260M20 104V260" stroke="#050202" stroke-width="5"/><path d="M96 130L150 60L172 78L128 160Z" fill="#23201f" stroke="#050202" stroke-width="7"/><path d="M138 62L190 -6L210 10L160 80Z" fill="#c9c5bf" stroke="#050202" stroke-width="7"/><path d="M178 -14L214 14L204 28L168 0Z" fill="#ffb81c" stroke="#050202" stroke-width="6"/><circle cx="152" cy="70" r="24" fill="#4b4745" stroke="#050202" stroke-width="7"/>${A.helm(`hg${sp > 0 ? 1 : 2}`)}</g>`;
  s += held(200, 0.86) + held(1720, -0.86);
  s += `<rect y="960" width="${b}" height="240" fill="url(#voor)"/>` + A.vuurband([-20, 1230], [620, 1230], { n: 9, hoog: 190, zaad: 81 }) + A.vuurband([1300, 1230], [1940, 1230], { n: 9, hoog: 190, zaad: 82 });
  s += titel("BLUS HET VUUR", { x: 960, y: 1108, h: 128 });
  if (logo) s += `<image href="${logo}" x="775" y="-22" width="370" height="377"/>`;
  s += `<rect x="6" y="6" width="${b - 12}" height="${h - 12}" fill="none" stroke="#050202" stroke-width="12"/>`;
  return svg(b, h, s);
}

/** Doelplaatjes: F U E G O D E L naast elkaar, elk 128 x 96. */
export const doelenSvg = () => svg(1024, 96, `<defs>${A.lg("dg", [[0, "#ffe27a"], [0.5, "#ffb81c"], [1, "#c46a08"]])}${A.lg("dr", [[0, "#ff5a3a"], [0.5, "#e11d0c"], [1, "#7d0d06"]])}</defs>` + [..."FUEGODEL"].map((t, i) => `<g transform="translate(${i * 128} 0)"><rect width="128" height="96" fill="url(#${i < 5 ? "dr" : "dg"})"/><rect x="6" y="6" width="116" height="84" rx="8" fill="none" stroke="${i < 5 ? "#ffb81c" : "#1a0603"}" stroke-width="5"/>${tekst(t, { x: 64, y: 73, h: 50, dik: 13, kleur: i < 5 ? "#fff1d0" : "#1a0603", rand: i < 5 ? "#1a0603" : undefined, randDik: 9 })}</g>`).join(""));
/** Bumperdop, rond. */
export const dopSvg = () => svg(512, 512, `<defs>${A.rg("dp", [[0, "#ffcf4a"], [0.45, "#ff6a00"], [0.8, "#c4160a"], [1, "#7d0d06"]])}</defs><circle cx="256" cy="256" r="256" fill="#0b0504"/><circle cx="256" cy="256" r="240" fill="url(#dp)"/><g stroke="#ffe08a" stroke-width="3" opacity=".35">${Array.from({ length: 36 }, (_, i) => `<path d="M256 256L${256 + 236 * Math.cos(i * 0.1745)} ${256 + 236 * Math.sin(i * 0.1745)}"/>`).join("")}</g><circle cx="256" cy="256" r="226" fill="none" stroke="#ffb81c" stroke-width="9"/><circle cx="256" cy="256" r="170" fill="#1a0603" opacity=".88"/><circle cx="256" cy="256" r="170" fill="none" stroke="#050202" stroke-width="8"/><g transform="translate(256 262) scale(1.12)">${A.geest()}</g>
  ${[..."HITTE*HITTE*"].map((t, i, l) => { const a = -90 + (i - 2) * (360 / l.length); return `<g transform="rotate(${a + 90} 256 256)">${tekst(t, { x: 256, y: 72, h: 30, kleur: "#fff1d0", rand: "#1a0603" })}</g>`; }).join("")}`);
/** Borden: VUURHAARD, KELDER, SLANG, HYDRANT onder elkaar, elk 512 x 128. */
export const bordenSvg = () => svg(512, 512, ["VUURHAARD", "KELDER", "SLANG", "HYDRANT"].map((t, i) => `<g transform="translate(0 ${i * 128})"><rect width="512" height="128" fill="#0b0504"/><rect x="8" y="8" width="496" height="112" rx="14" fill="${i > 1 ? "#0a2b4c" : "#7d0d06"}" stroke="#ffb81c" stroke-width="7"/>${titel(t, { x: 256, y: 88, h: 48, buiten: null })}</g>`).join(""));
/** Wat het chroom en plastic weerkaatst: een donkere zaal met warme tl-bakken aan het plafond. */
export const omgevingSvg = () => svg(1024, 512, `<defs><linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9a48c"/><stop offset=".42" stop-color="#6e5a48"/><stop offset=".5" stop-color="#3a2a20"/><stop offset=".56" stop-color="#1a120d"/><stop offset="1" stop-color="#120c09"/></linearGradient><filter id="z"><feGaussianBlur stdDeviation="7"/></filter></defs><rect width="1024" height="512" fill="url(#o)"/>
<g filter="url(#z)" fill="#fff6e8">${[0, 1, 2, 3].map((i) => `<rect x="${40 + i * 256}" y="60" width="176" height="46" rx="8"/><rect x="${78 + i * 256}" y="150" width="100" height="26" rx="6"/>`).join("")}</g><g filter="url(#z)" fill="#ff7a1c" opacity=".8">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${20 + i * 128}" y="226" width="${50 + (i % 3) * 14}" height="16" rx="6"/>`).join("")}</g>`);
/** Flipper: wit, dan springt hij eruit tussen de getekende vlammen. */
export const flipperSvg = () => svg(64, 64, `<rect width="64" height="64" fill="#fff6e4"/>`);
export const spinnerSvg = () => svg(512, 256, `<defs>${DEFS}</defs><rect width="512" height="256" fill="url(#haz)"/><rect x="26" y="34" width="460" height="188" rx="12" fill="#0b0504"/><g transform="translate(90 196) scale(1.1)">${A.ladderwagen()}</g>`);
export const hellingSvg = () => svg(256, 1024, `<rect width="256" height="1024" fill="#fff" fill-opacity=".10"/>${Array.from({ length: 8 }, (_, i) => `<path d="M68 ${100 + i * 128}L128 ${46 + i * 128}L188 ${100 + i * 128}V${74 + i * 128}L128 ${20 + i * 128}L68 ${74 + i * 128}Z" fill="#2ea8ff" fill-opacity=".85"/>`).join("")}<path d="M10 0V1024M246 0V1024" stroke="#ffb81c" stroke-width="9" stroke-opacity=".9"/>`);
export const houtSvg = () => { const r = A.willekeur(4); return svg(512, 256, `<rect width="512" height="256" fill="#1c100b"/>${Array.from({ length: 60 }, () => { const y = r() * 256, a = r() * 8; return `<path d="M0 ${y}C130 ${y - a} 260 ${y + a} 512 ${y}" stroke="${r() > 0.5 ? "#2c1a11" : "#0f0805"}" stroke-width="${0.8 + r() * 2.4}" fill="none"/>`; }).join("")}`); };
export const staalSvg = () => { const r = A.willekeur(9); return svg(512, 128, `<defs>${A.lg("st", [[0, "#f2efe9"], [0.35, "#8d8984"], [0.55, "#5d5955"], [0.8, "#c9c5bf"], [1, "#6b6662"]])}</defs><rect width="512" height="128" fill="url(#st)"/>${Array.from({ length: 90 }, () => `<path d="M0 ${r() * 128}H512" stroke="${r() > 0.5 ? "#fff" : "#000"}" stroke-opacity="${0.03 + r() * 0.07}" stroke-width="${0.5 + r() * 1.4}"/>`).join("")}`); };

/** Uitslag van de hal: boven de voorgevel (600x380), daaronder zijgevel, dak en steen. 1024 x 1024. */
export const halSvg = () => svg(1024, 1024, `<defs>${DEFS}</defs><rect width="1024" height="1024" fill="#1a0c09"/><g transform="translate(12 390) scale(2)">${A.hal({ bord: true, vlam: false })}</g>
  <g transform="translate(0 420)"><rect width="700" height="280" fill="#3a1712"/><g stroke="#220b08" stroke-width="4">${Array.from({ length: 13 }, (_, i) => `<path d="M0 ${i * 22}H700"/>`).join("")}</g>${[40, 260, 480].map((x) => `<rect x="${x}" y="60" width="170" height="130" fill="#ffb81c" stroke="#0b0504" stroke-width="12"/><path d="M${x} 190C${x + 30} 90 ${x + 60} 160 ${x + 85} 84C${x + 110} 160 ${x + 140} 100 ${x + 170} 190Z" fill="#e11d0c"/><path d="M${x + 85} 60V190M${x} 125H${x + 170}" stroke="#0b0504" stroke-width="9"/>`).join("")}</g>
  <g transform="translate(0 720)"><rect width="700" height="300" fill="#2b2523"/>${Array.from({ length: 24 }, (_, i) => `<path d="M${i * 30} 0V300" stroke="#0f0b0a" stroke-width="6"/><path d="M${i * 30 + 8} 0V300" stroke="#4b4340" stroke-width="3"/>`).join("")}<path d="M280 60C330 40 420 70 430 140S350 260 290 230 220 90 280 60Z" fill="#050202"/><path d="M290 76C330 60 404 84 412 142S346 240 296 216 240 98 290 76Z" fill="#ff6a00"/><path d="M306 104C336 92 380 110 386 146S342 208 310 192 274 122 306 104Z" fill="#fff0b8"/></g><rect x="720" y="420" width="304" height="604" fill="url(#baksteen)"/>`);
/** Uitslag van de ladderwagen. 1024 x 512: zijkant boven, voorkant en achterkant eronder. */
export const wagenSvg = () => svg(1024, 512, `<rect width="1024" height="512" fill="#c4160a"/><g><rect y="0" width="1024" height="256" fill="#c4160a"/><rect y="150" width="1024" height="38" fill="#fff1d0"/>${Array.from({ length: 22 }, (_, i) => `<path d="M${i * 48} 150h24l-18 38h-24Z" fill="#e11d0c"/>`).join("")}<rect x="250" y="18" width="760" height="118" fill="#8f0f06" stroke="#050202" stroke-width="8"/>${[262, 450, 638, 826].map((x) => `<rect x="${x}" y="30" width="172" height="94" fill="#b9b5af" stroke="#23201f" stroke-width="6"/>${[44, 60, 76, 92, 108].map((y) => `<path d="M${x + 8} ${y}h156" stroke="#6b6662" stroke-width="5"/>`).join("")}`).join("")}<path d="M36 26H128V120H20Z" fill="#bfe6ff" stroke="#050202" stroke-width="9"/><rect x="146" y="26" width="76" height="94" fill="#8fbfe0" stroke="#050202" stroke-width="9"/>${tekst("BRANDWEER WEERT", { x: 620, y: 232, h: 30, kleur: "#fff1d0" })}</g>
  <g transform="translate(0 256)"><rect width="400" height="256" fill="#c4160a"/><rect x="30" y="20" width="340" height="110" rx="10" fill="#bfe6ff" stroke="#050202" stroke-width="10"/><path d="M200 20V130" stroke="#050202" stroke-width="7"/><rect y="146" width="400" height="34" fill="#fff1d0"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 48} 146h24l-18 34h-24Z" fill="#e11d0c"/>`).join("")}<circle cx="56" cy="216" r="24" fill="#fff3c4" stroke="#050202" stroke-width="8"/><circle cx="344" cy="216" r="24" fill="#fff3c4" stroke="#050202" stroke-width="8"/><rect x="110" y="196" width="180" height="44" fill="#23201f"/></g><g transform="translate(400 256)"><rect width="300" height="256" fill="#7d0d06"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 ${16 + i * 32}H300" stroke="#4a0703" stroke-width="8"/>`).join("")}</g><rect x="700" y="256" width="324" height="256" fill="#c9c5bf"/>`);

/** Zachte gloed en losse sprites voor flitsers. */
export const gloedSvg = () => svg(256, 256, `<defs>${A.rg("g", [[0, "#fff", 1], [0.18, "#fff", 0.62], [0.45, "#fff", 0.2], [0.75, "#fff", 0.05], [1, "#fff", 0]])}</defs><rect width="256" height="256" fill="#000"/><circle cx="128" cy="128" r="128" fill="url(#g)"/>`);
/** Achtergrond voor bureaustand, 1920 x 1080. */
export const achtergrondSvg = () => svg(1920, 1080, `<defs>${DEFS}${A.rg("bg", [[0, "#5a1208", 1], [0.5, "#1d0705", 1], [1, "#070403", 1]], 'cx=".5" cy=".35" r=".8"')}</defs><rect width="1920" height="1080" fill="url(#bg)"/><rect width="1920" height="1080" fill="url(#ras)" opacity=".12"/><g opacity=".9"><g transform="translate(0 1090) scale(1.9)">${A.skyline(420, "#0b0405", "#ffb81c", 21, false)}</g><g transform="translate(1180 1090) scale(1.9)">${A.skyline(420, "#0b0405", "#ffb81c", 12)}</g></g>${A.vuurband([-30, 1110], [560, 1110], { n: 8, hoog: 330, zaad: 91 })}${A.vuurband([1360, 1110], [1950, 1110], { n: 8, hoog: 330, zaad: 92 })}`);
/** Wielplaatje voor menu's. */
export const wielSvg = (logo) => svg(1000, 1000, `${A.vuur([-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => ({ x: 500 + i * 84, y: 560 - (16 - i * i) * 5, hoek: -90 + i * 13, lang: 430 - Math.abs(i) * 34, dik: 190, krul: i < 0 ? -0.5 : 0.5 })))}<image href="${logo}" x="190" y="18" width="620" height="632"/>${titel("BLUS HET", { x: 500, y: 772, h: 112 })}${titel("VUUR", { x: 500, y: 936, h: 126 })}`);
