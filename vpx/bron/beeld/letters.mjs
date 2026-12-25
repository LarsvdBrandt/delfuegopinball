// Eigen blokletter, getekend als hartlijnen met afgeschuinde hoeken. Zo is er geen lettertype van de computer nodig.
// Raster: 10 hoog, breedte per teken. Een punt is [x, y]; een lijst punten is één haal, "z" sluit hem.
const G = {
  A: [6, "0,10 0,2.4 2,0 4,0 6,2.4 6,10|0,6.3 6,6.3"], B: [6, "0,0 4.4,0 5.7,1.3 5.7,3.8 4.6,5 6,6.3 6,8.7 4.6,10 0,10 0,0z|0,5 4.6,5"],
  C: [6, "6,2.6 6,1.6 4.4,0 1.6,0 0,1.6 0,8.4 1.6,10 4.4,10 6,8.4 6,7.4"], D: [6, "0,0 4,0 6,2 6,8 4,10 0,10z"], E: [5.4, "5.4,0 0,0 0,10 5.4,10|0,5 4.4,5"], F: [5.4, "5.4,0 0,0 0,10|0,5 4.4,5"],
  G: [6, "6,2.6 6,1.6 4.4,0 1.6,0 0,1.6 0,8.4 1.6,10 4.4,10 6,8.4 6,5.4 3.4,5.4"], H: [6, "0,0 0,10|6,0 6,10|0,5 6,5"], I: [0, "0,0 0,10"], J: [5, "5,0 5,8.4 3.4,10 1.6,10 0,8.4 0,7"],
  K: [6, "0,0 0,10|5.8,0 0.7,5.4|2.4,4.2 6,10"], L: [5, "0,0 0,10 5,10"], M: [7.6, "0,10 0,0 3.8,5.6 7.6,0 7.6,10"], N: [6.2, "0,10 0,0 6.2,10 6.2,0"], O: [6, "1.6,0 4.4,0 6,1.6 6,8.4 4.4,10 1.6,10 0,8.4 0,1.6z"],
  P: [6, "0,10 0,0 4.4,0 6,1.6 6,4.4 4.4,6 0,6"], Q: [6, "1.6,0 4.4,0 6,1.6 6,8.4 4.4,10 1.6,10 0,8.4 0,1.6z|3.6,7.2 6.5,10.6"], R: [6, "0,10 0,0 4.4,0 6,1.6 6,4.2 4.4,5.8 0,5.8|3,5.8 6,10"],
  S: [6, "6,2.2 6,1.6 4.4,0 1.6,0 0,1.6 0,3.7 1.4,5 4.6,5 6,6.3 6,8.4 4.4,10 1.6,10 0,8.4 0,7.8"], T: [6, "0,0 6,0|3,0 3,10"], U: [6, "0,0 0,8.4 1.6,10 4.4,10 6,8.4 6,0"], V: [6.4, "0,0 3.2,10 6.4,0"],
  W: [9, "0,0 2,10 4.5,3 7,10 9,0"], X: [6.2, "0,0 6.2,10|6.2,0 0,10"], Y: [6.4, "0,0 3.2,5 6.4,0|3.2,5 3.2,10"], Z: [6, "0,0 6,0 0,10 6,10"],
  0: [6, "1.6,0 4.4,0 6,1.6 6,8.4 4.4,10 1.6,10 0,8.4 0,1.6z"], 1: [2.4, "0,1.8 2.4,0 2.4,10"], 2: [6, "0,2.4 0,1.6 1.6,0 4.4,0 6,1.6 6,3.9 0,10 6,10"], 3: [6, "0,1.6 1.6,0 4.4,0 6,1.6 6,3.6 4.6,5 6,6.4 6,8.4 4.4,10 1.6,10 0,8.4|2.4,5 4.6,5"],
  4: [6, "4.6,10 4.6,0 0,6.8 6,6.8"], 5: [6, "5.6,0 0.4,0 0.2,4.4 4.4,4.4 6,6 6,8.4 4.4,10 1.6,10 0,8.6"], 6: [6, "5.4,0.6 4.4,0 1.6,0 0,1.6 0,8.4 1.6,10 4.4,10 6,8.4 6,6.2 4.6,4.8 0,4.8"], 7: [6, "0,0 6,0 2.4,10"],
  8: [6, "1.4,5 0.3,3.9 0.3,1.4 1.7,0 4.3,0 5.7,1.4 5.7,3.9 4.6,5 6,6.4 6,8.4 4.4,10 1.6,10 0,8.4 0,6.4 1.4,5 4.6,5"], 9: [6, "0.6,9.4 1.6,10 4.4,10 6,8.4 6,1.6 4.4,0 1.6,0 0,1.6 0,3.8 1.4,5.2 6,5.2"],
  ".": [0.2, "0,9.8 0.2,10"], ",": [0.6, "0.6,9.4 0,11.4"], ":": [0.2, "0,3 0.2,3.2|0,8 0.2,8.2"], "!": [0.2, "0,0 0,6.4|0,9.8 0.2,10"], "?": [5.4, "0,2.2 0,1.6 1.6,0 3.8,0 5.4,1.6 5.4,3.4 2.7,5.6 2.7,6.8|2.7,9.8 2.8,10"],
  "-": [3.6, "0,5.2 3.6,5.2"], "+": [4.6, "0,5.2 4.6,5.2|2.3,2.9 2.3,7.5"], "/": [4.4, "0,10.6 4.4,-0.6"], "'": [0, "0,0 0,2"], "&": [6.6, "6.4,10 1.2,3 1.2,1.4 2.4,0 3.6,0 4.6,1.2 4.6,2.6 0,6.4 0,8.6 1.4,10 3.6,10 6.4,6.4"],
  "%": [6.6, "0.2,10 6.4,0|0,0.6 1.8,0.6 1.8,3 0,3z|4.8,7 6.6,7 6.6,9.4 4.8,9.4z"], "(": [1.6, "1.6,-0.4 0,1.8 0,8.2 1.6,10.4"], ")": [1.6, "0,-0.4 1.6,1.8 1.6,8.2 0,10.4"], "=": [4.6, "0,3.7 4.6,3.7|0,6.7 4.6,6.7"], ">": [4, "0,2 4,5.2 0,8.4"], "*": [4, "2,1 2,5|0.2,2 3.8,4|0.2,4 3.8,2"], " ": [2.6, ""],
};

/**
 * Zet tekst om naar een pad. h = letterhoogte (van hartlijn tot hartlijn), dik = lijndikte, spat = ruimte tussen de letters (in rastereenheden bovenop de dikte).
 * Geeft { d, b, h } terug, met de oorsprong op het ankerpunt en de basislijn op y.
 */
export function pad(tekst, { x = 0, y = 0, h = 20, dik = h * 0.24, anker = "midden", spat = 0.9, schuin = 0, breed = 1 } = {}) {
  const s = h / 10, tussen = dik / s + spat; let cx = 0; const halen = [];
  for (const t of tekst.toUpperCase()) {
    const [b, g] = G[t] ?? G["?"];
    if (g) for (const haal of g.split("|")) {
      const dicht = haal.endsWith("z");
      halen.push([haal.replace("z", "").split(" ").map((p) => p.split(",").map(Number)).map(([px, py]) => [cx + px * breed, py]), dicht]);
    }
    cx += b * breed + (t === " " ? spat : tussen);
  }
  const totaal = (cx - tussen) * s, x0 = anker === "midden" ? x - totaal / 2 : anker === "rechts" ? x - totaal : x;
  const f = (n) => +n.toFixed(2);
  const d = halen.map(([p, z]) => p.map(([px, py], i) => `${i ? "L" : "M"}${f(x0 + px * s + (10 - py) * s * schuin)} ${f(y - h + py * s)}`).join("") + (z ? "Z" : "")).join("");
  return { d, b: totaal + dik, h };
}
const lijn = (d, kleur, dik) => `<path d="${d}" fill="none" stroke="${kleur}" stroke-width="${dik}" stroke-linejoin="miter" stroke-miterlimit="3" stroke-linecap="square"/>`;

/** Gewone tekst in één kleur, eventueel met rand. */
export function tekst(t, o = {}) {
  const h = o.h ?? 20, dik = o.dik ?? h * 0.24, p = pad(t, { ...o, dik });
  return (o.rand ? lijn(p.d, o.rand, dik + (o.randDik ?? h * 0.22)) : "") + lijn(p.d, o.kleur ?? "#fff1d0", dik);
}
/** Titel in de stijl van het logo: wit boven, grijs onder, rode diepte, zwarte en oranje rand. */
let teller = 0;
export function titel(t, o = {}) {
  const h = o.h ?? 60, dik = o.dik ?? h * 0.28, p = pad(t, { ...o, dik }), y = o.y ?? 0, id = `ti${teller++}`;
  const stops = o.stops ?? [[0, "#ffffff"], [0.5, "#f3efe8"], [0.52, "#8d8984"], [1, "#5d5955"]];
  const L = (k, dd, dy = 0) => `<g transform="translate(0 ${dy})">${lijn(p.d, k, dd)}</g>`;
  return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y - h - dik / 2}" y2="${y + dik / 2}">${stops.map(([a, b]) => `<stop offset="${a}" stop-color="${b}"/>`).join("")}</linearGradient></defs>`
    + (o.buiten === null ? "" : L(o.buiten ?? "#ff6a00", dik + h * 0.36, h * 0.045)) + L(o.rand ?? "#0b0504", dik + h * 0.25, h * 0.045)
    + L(o.diep ?? "#c4140a", dik + h * 0.07, h * 0.075) + L("#0b0504", dik + h * 0.07) + L(`url(#${id})`, dik);
}
