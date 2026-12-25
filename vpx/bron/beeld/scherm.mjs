// Beeldmateriaal voor het puntjesscherm van 128 x 32: pixelletters en plaatjes, als gegevens voor het script.
import { teken } from "../beeld.mjs";
import * as A from "./kunst.mjs";

/** Kleine letter, 5 x 7, met de hand gezet. Elke rij is een getal van 5 bits. */
const K5 = {
  A: "0E11111F111111", B: "1E11111E11111E", C: "0E11101010110E", D: "1E11111111111E", E: "1F10101E10101F", F: "1F10101E101010", G: "0E11101711110F", H: "1111111F111111", I: "07020202020207", J: "0101010111110E",
  K: "11121418141211", L: "1010101010101F", M: "111B1515111111", N: "11191513111111", O: "0E11111111110E", P: "1E11111E101010", Q: "0E11111115120D", R: "1E11111E141211", S: "0F10100E01011E", T: "1F040404040404", U: "1111111111110E",
  V: "11111111110A04", W: "11111115151B11", X: "11110A040A1111", Y: "11110A04040404", Z: "1F01020408101F", 0: "0E11131519110E", 1: "040C040404040E", 2: "0E11010608101F", 3: "1F02040201110E", 4: "02060A121F0202", 5: "1F101E0101110E",
  6: "0608101E11110E", 7: "1F010204080808", 8: "0E11110E11110E", 9: "0E11110F01020C", ".": "00000000000C0C", ",": "000000000C0408", ":": "000C0C000C0C00", "!": "04040404040004", "?": "0E110102040004", "-": "0000000E000000", "+": "0004041F040400",
  "/": "01010204081010", "%": "18190204081303", "'": "0C040800000000", "&": "0C12140815120D", "(": "02040808080402", ")": "08040202020408", "=": "00001F001F0000", ">": "10080402040810", "<": "01020408040201", "*": "000A041F040A00", "#": "0A0A1F0A1F0A0A",
};
/** Grote letters: de 5 x 7 vorm uitgerekt naar b x h met dikke lijnen. Zo blijft alles één familie. */
function groot(rijen, b, h, dik) {
  const raak = (x, y) => (rijen[y] >> (4 - x)) & 1, uit = Array.from({ length: h }, () => Array(b).fill(0));
  const px = (x) => Math.round((x * (b - dik)) / 4), py = (y) => Math.round((y * (h - dik)) / 6);
  const blok = (x, y) => { for (let i = 0; i < dik; i++) for (let j = 0; j < dik; j++) if (uit[y + i]?.[x + j] !== undefined) uit[y + i][x + j] = 1; };
  const lijn = (x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) blok(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n)); };
  for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) if (raak(x, y)) {
    blok(px(x), py(y));
    if (x < 4 && raak(x + 1, y)) lijn(px(x), py(y), px(x + 1), py(y));
    if (y < 6 && raak(x, y + 1)) lijn(px(x), py(y), px(x), py(y + 1));
    if (x < 4 && y < 6 && raak(x + 1, y + 1) && !raak(x + 1, y) && !raak(x, y + 1)) lijn(px(x), py(y), px(x + 1), py(y + 1));
    if (x > 0 && y < 6 && raak(x - 1, y + 1) && !raak(x - 1, y) && !raak(x, y + 1)) lijn(px(x), py(y), px(x - 1), py(y + 1));
  }
  return uit;
}
export function letters() {
  const smal = { I: 3, 1: 5, ".": 0, ",": 0, ":": 0, "!": 0, "'": 0 }, uit = [];
  const maten = [[5, 7, 1], [7, 11, 2], [9, 15, 2]];
  maten.forEach(([b, h, dik], nr) => {
    for (const [t, hex] of Object.entries(K5)) {
      const rijen = hex.match(/../g).map((x) => parseInt(x, 16));
      let g = nr ? groot(rijen, b, h, dik) : rijen.map((r) => Array.from({ length: 5 }, (_, x) => (r >> (4 - x)) & 1));
      if (".,:!'I(1".includes(t) || t === ")") { // smalle tekens: lege kolommen eraf
        const kol = (x) => g.some((r) => r[x]); let l = 0, e = g[0].length - 1; while (l < e && !kol(l)) l++; while (e > l && !kol(e)) e--; g = g.map((r) => r.slice(l, e + 1));
      }
      uit.push(`Glief ${nr}, ${t.charCodeAt(0)}, ${g[0].length}, "${g.map((r) => { const s = r.join("").padEnd(12, "0"); return parseInt(s, 2).toString(16).padStart(3, "0"); }).join("")}"`);
    }
  });
  return uit;
}

// Zestien kleuren van het scherm, oplopend van zwart via gloed naar wit, en blauw alleen voor water.
export const PALET = [[0, 0, 0], [60, 18, 0], [130, 42, 0], [210, 78, 0], [255, 118, 8], [255, 176, 40], [255, 232, 150], [90, 6, 0], [170, 16, 4], [255, 40, 12], [4, 26, 70], [10, 70, 160], [40, 150, 255], [170, 225, 255], [70, 66, 64], [255, 255, 255]];
const doos = (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 32"><rect width="128" height="32" fill="#000"/>${s}</svg>`;
const op = (x, y, s, w) => `<g transform="translate(${x} ${y}) scale(${s})">${w}</g>`;
export const PLAATJES = {
  geest: doos(op(20, 17, 0.125, A.geest())), helm: doos(op(20, 17, 0.12, A.helm("sh"))), wagen: doos(op(1, 25, 0.135, A.ladderwagen())), kraan: doos(op(20, 30, 0.19, A.kraan())), hal: doos(op(0, 31, 0.135, A.hal({ bord: false }))),
  druppel: doos(op(20, 19, 0.09 * 10, `<path d="M0 -17C5 -7 10 -2 10 4A10 10 0 0 1 -10 4C-10 -2 -5 -7 0 -17Z" fill="#2ea8ff"/><path d="M-6 4A6 6 0 0 0 0 10" stroke="#d9f1ff" stroke-width="2" fill="none"/>`)),
  geestgroot: doos(op(64, 14, 0.22, A.geest())), toren: doos(`<rect width="128" height="32" fill="#2a0a00"/>${op(0, 32, 0.075, A.skyline(1700, "#000000", "#ffb028", 11))}`),
  bal: doos(`<circle cx="20" cy="16" r="13" fill="#464240"/><circle cx="20" cy="16" r="11.5" fill="#ff7608"/><circle cx="19" cy="14" r="9" fill="#ffb028"/><circle cx="16" cy="11" r="4" fill="#fff"/>`),
  bijl: doos(op(20, 16, 0.09, `<g transform="rotate(38)"><path d="M-10 -150H10V150H-10Z" fill="#824200"/><path d="M-10 -146H22C40 -150 58 -166 62 -172V-74C54 -94 40 -104 22 -106H-10Z" fill="#fff"/></g><g transform="rotate(-38) scale(-1 1)"><path d="M-10 -150H10V150H-10Z" fill="#824200"/><path d="M-10 -146H22C40 -150 58 -166 62 -172V-74C54 -94 40 -104 22 -106H-10Z" fill="#fff"/></g>`)),
};
async function omzetten(svg) {
  const { data, info } = await teken(svg, 128, 32).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let s = "";
  for (let i = 0; i < 4096; i++) {
    const c = [0, 1, 2].map((k) => data[i * info.channels + k]); let b = 0, best = 1e9;
    PALET.forEach((p, k) => { const d = (p[0] - c[0]) ** 2 * 0.9 + (p[1] - c[1]) ** 2 * 1.4 + (p[2] - c[2]) ** 2; if (d < best) { best = d; b = k; } });
    s += b.toString(16);
  }
  return s;
}
/** Vlammen onder in beeld, zes beelden die rondlopen. */
function vlammen() {
  const uit = [];
  for (let b = 0; b < 6; b++) {
    let s = "";
    for (let y = 0; y < 32; y++) for (let x = 0; x < 128; x++) {
      const t = (b / 6) * 6.2832, h = 7 + 3.4 * Math.sin(x * 0.42 + t) + 3 * Math.sin(x * 0.19 - t * 2 + 1) + 2.4 * Math.sin(x * 0.83 + t * 3) + (Math.abs(x - 63.5) / 64) ** 2 * 9, v = (h - (31 - y)) / 9;
      s += (v <= 0 ? 0 : v < 0.18 ? 7 : v < 0.38 ? 8 : v < 0.6 ? 3 : v < 0.85 ? 4 : v < 1.2 ? 5 : 6).toString(16);
    }
    uit.push([`vuur${b}`, s]);
  }
  for (let b = 0; b < 6; b++) { // water: golven
    let s = "";
    for (let y = 0; y < 32; y++) for (let x = 0; x < 128; x++) {
      const t = (b / 6) * 6.2832, h = 6 + 2 * Math.sin(x * 0.2 + t) + 1.4 * Math.sin(x * 0.33 - t), d = h - (31 - y);
      s += (d <= 0 ? 0 : d < 1 ? 13 : d < 2.4 ? 12 : d < 5 ? 11 : 10).toString(16);
    }
    uit.push([`water${b}`, s]);
  }
  return uit;
}
/** Maakt het stuk script met alle schermgegevens. Rijen worden ingekort tot [aantal][kleur]. */
export async function schermScript() {
  const kort = (s) => s.replace(/(.)\1*/g, (m, c) => { let u = ""; for (let n = m.length; n > 0; n -= 35) u += Math.min(n, 35).toString(36) + c; return u; });
  const pl = [...(await Promise.all(Object.entries(PLAATJES).map(async ([n, s]) => [n, await omzetten(s)]))), ...vlammen()];
  const stuk = (n, s) => { const d = kort(s).match(/.{1,900}/g); return `  Case "${n}" : ${d.map((x, i) => `s = ${i ? "s & " : ""}"${x}"`).join(" : ")}`; };
  return `' Gemaakt door bron/beeld/scherm.mjs, niet met de hand aanpassen.
Sub LaadLetters
  ${letters().join(" : ").match(/(?:Glief [^:]*?"[0-9a-f]+"(?: : )?){1,6}/g).map((r) => r.replace(/ : $/, "")).join("\n  ")}
End Sub
Function PlaatjesTekst(naam)
  Dim s : s = ""
  Select Case naam
${pl.map(([n, s]) => "  " + stuk(n, s)).join("\n")}
  End Select
  PlaatjesTekst = s
End Function
Sub LaadKleuren
${PALET.map(([r, g, b], i) => `  kl(${i}) = RGB(${r}, ${g}, ${b})`).join("\n")}
End Sub
`;
}
