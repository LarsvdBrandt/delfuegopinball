// De lampjes in het speelveld. Het beeld tekent ze, de tafel legt er een echte lamp op.
import { DEL, BANEN, PLEK, KELDER } from "./maten.mjs";

export const KLEUR = { geel: "#ffcc33", oranje: "#ff6a00", rood: "#ff2010", blauw: "#2ea8ff", wit: "#fff1d0", goud: "#ffb81c" };

const rad = (g) => (g * Math.PI) / 180;
export const VORMEN = {
  rond: (r) => Array.from({ length: 24 }, (_, i) => [r * Math.cos(rad(i * 15)), r * Math.sin(rad(i * 15))]),
  // Pijlpunt omhoog met rechte schouders.
  pijl: (r) => [[0, -r * 1.25], [r, r * 0.25], [r * 0.42, r * 0.25], [r * 0.42, r], [-r * 0.42, r], [-r * 0.42, r * 0.25], [-r, r * 0.25]],
  driehoek: (r) => [[0, -r], [r * 0.92, r * 0.7], [-r * 0.92, r * 0.7]],
  // Vlam met drie tongen, ronde buik.
  vlam: (r) => [[0.05, -1.5], [0.3, -1.12], [0.42, -0.72], [0.6, -0.98], [0.86, -0.42], [0.98, 0.12], [0.86, 0.58], [0.52, 0.92], [0, 1.04], [-0.52, 0.92], [-0.86, 0.58], [-0.98, 0.1],
    [-0.88, -0.36], [-0.62, -0.86], [-0.5, -0.5], [-0.34, -0.72], [-0.2, -1.12]].map(([x, y]) => [x * r, y * r]),
  druppel: (r) => [[0, -1.5], [0.32, -0.92], [0.7, -0.36], [0.92, 0.18], [0.78, 0.66], [0.42, 0.96], [0, 1.05], [-0.42, 0.96], [-0.78, 0.66], [-0.92, 0.18], [-0.7, -0.36], [-0.32, -0.92]].map(([x, y]) => [x * r, y * r]),
  balk: (r) => { const b = r * 2.1, h = r * 0.62, c = r * 0.3; return [[-b + c, -h], [b - c, -h], [b, -h + c], [b, h - c], [b - c, h], [-b + c, h], [-b, h - c], [-b, -h + c]]; },
};

const l = [];
const zet = (naam, vorm, x, y, r, kleur, tekst = "", hoek = 0, extra = {}) => l.push({ naam, vorm, x, y, r, kleur, tekst, hoek, ...extra });

// Vijf hoofdschoten: een vlam (stand 0 tot 3) en een pijl.
const schot = [["Ladder", 100, 1000, 137, 1062, 30.7], ["Slang", 268, 938, 297, 1008, 17.8], ["Haard", 512, 800, 511, 868, 0], ["Hydrant", 636, 926, 606, 994, -18.4], ["Sirene", 788, 1000, 751, 1062, -30.6]];
for (const [n, vx, vy, px, py, h] of schot) {
  zet(`lv${n}`, "vlam", vx, vy, 25, "oranje", "", -h);
  zet(`lp${n}`, "pijl", px, py, 23, "blauw", "", -h);
}
// Voor de Vuurhaard: wat er klaarstaat.
zet("lBlussen", "balk", 510, 922, 24, "blauw", "BLUSSEN");
zet("lBrand", "balk", 509, 960, 24, "rood", "BRAND");
zet("lExtra", "balk", 508, 998, 24, "goud", "EXTRA BAL");
zet("lKluis", "balk", 507, 1036, 24, "wit", "KLUIS");
// Kelder
DEL.x.forEach((x, i) => zet(`lDel${i + 1}`, "rond", x, 756, 15, "geel", "DEL"[i]));
KELDER.plekken.slice().reverse().forEach((_, i) => zet(`lSlot${i + 1}`, "rond", 372 + i * 6, 806 + i * 38, 14, "rood", String(i + 1)));
zet("lKelder", "pijl", 397, 930, 21, "rood", "", -9);
// F-U-E links, G-O rechts
[["F", 116, 1098], ["U", 126, 1160], ["E", 136, 1224]].forEach(([t, x, y], i) => zet(`lFuego${i + 1}`, "rond", x, y, 17, "oranje", t));
[["G", 768, 1118], ["O", 755, 1204]].forEach(([t, x, y], i) => zet(`lFuego${i + 4}`, "rond", x, y, 17, "oranje", t));
// B-L-U-S
BANEN.x.forEach((x, i) => zet(`lBlus${i + 1}`, "rond", x, 296, 17, "blauw", "BLUS"[i]));
// Tank
[[340, 1176], [391, 1148], [444, 1138], [497, 1148], [548, 1176]].forEach(([x, y], i) => zet(`lTank${i + 1}`, "druppel", x, y, 18, "blauw", String((i + 1) * 20)));
// De vijf branden rond Inferno
const ring = { x: 444, y: 1392, r: 122 };
["KEUKEN", "ZOLDER", "WERKPLAATS", "KELDER", "SPEELHAL"].forEach((t, i) => {
  const a = rad(-90 + i * 72);
  zet(`lMode${i + 1}`, "rond", ring.x + ring.r * Math.cos(a), ring.y + ring.r * Math.sin(a), 32, "oranje", t);
});
zet("lInferno", "vlam", ring.x, ring.y + 6, 44, "rood", "INFERNO");
// Bonus
[[332, 1580], [387, 1606], [444, 1615], [501, 1606], [556, 1580]].forEach(([x, y], i) => zet(`lBonus${i + 2}`, "rond", x, y, 17, "geel", `${i + 2}X`));
// Onderin
zet("lDoor", "rond", 444, 1912, 27, "rood", "SPEEL DOOR");
zet("lNood", "driehoek", 57, 1500, 20, "wit");
zet("lUit", "driehoek", 831, 1500, 20, "rood");
zet("lInL", "driehoek", 129, 1626, 17, "geel");
zet("lInR", "driehoek", 759, 1626, 17, "geel");

export const INSERTS = l;
export const RING = ring;
export const veelhoek = (i, schaal = 1) => {
  const a = rad(i.hoek), c = Math.cos(a), s = Math.sin(a);
  return VORMEN[i.vorm](i.r * schaal).map(([x, y]) => [i.x + x * c - y * s, i.y + x * s + y * c]);
};
export { PLEK };
