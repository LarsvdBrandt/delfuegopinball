// The Party Zone: de rode raket boven zijn helling, het paarse dak van het huisje, een discobal bij de dj en de microfoon van de komiek. Alles zelf bedacht.
import { VORMEN } from "../../../components/game/echt/partyzone/kunst";

export function speelgoed({ zet, lamp, kaart, schroef, doos, Vorm, TAU, PLAAT, boog }) {
  const ROOD = "lak:#e01c18", GEEL = "lak:#ffcb1f", PAARS = "lak:#7a1fd6";
  for (const [naam, p] of Object.entries(VORMEN)) kaart(`plaat-${naam}`, p, { op: 9, h0: PLAAT, h1: PLAAT + 2.4 });
  for (const [x, y] of [[36, 456], [72, 450], [36, 716], [534, 348], [482, 430], [534, 516], [534, 590], [496, 700], [462, 505], [476, 572], [450, 178], [444, 316]]) schroef(x, y, PLAAT + 2.4);

  // De raketbaan is rood plastic, de andere twee zijn helder met zilveren randen
  for (const v of doos.lijst) { if (/^raket-(rand|bodem)$/.test(v.naam)) v.mat = "glas:#ff2418"; if (/-goud$/.test(v.naam)) v.mat = v.naam === "raket-goud" ? "lak:#ff3a2a" : "Chroom"; }
  for (let i = doos.lijst.length - 1; i >= 0; i--) if (/^(krul|draad)-klep$/.test(doos.lijst[i].naam)) doos.lijst.splice(i, 1);

  // De raket ligt boven de baan, met de neus van je af
  const R = { x: 78, y: 262, z: 104, draai: 9 }, lijf = (prof, n = 40) => new Vorm().draai(prof.map(([y, r]) => [Math.max(0.01, r), y]), n).draaiX(90), stuk = (naam, vorm, mat, o = {}) => zet(naam, vorm, mat, { ...R, ...o });
  stuk("raket-romp", lijf([[-62, 13], [-56, 18], [-30, 25], [0, 27], [34, 23], [62, 14], [82, 4], [88, 0.01]]), ROOD); stuk("raket-punt", lijf([[64, 13.6], [82, 5], [90, 0.01]]), GEEL); stuk("raket-band", lijf([[-40, 23.6], [-39, 24.6], [-33, 25.6], [-32, 25]]), GEEL);
  stuk("raket-uitlaat", lijf([[-62, 12], [-70, 16], [-71, 14], [-64, 0.01]]), "Chroom"); stuk("raket-vuur", lijf([[-68, 12], [-78, 13], [-92, 7], [-104, 0.01]], 28), "gloei:#ff9a2e");
  for (const s of [-1, 1]) { stuk(`raket-vin${s}`, new Vorm().plaat([[s * 18, 14], [s * 44, 44], [s * 46, 76], [s * 34, 66], [s * 14, 60]], -2, 2), ROOD); stuk(`raket-bies${s}`, new Vorm().plaat([[s * 26, 27], [s * 40, 44], [s * 42, 66], [s * 34, 58]], -2.4, 2.6), "lak:#2f9c4c"); }
  stuk("raket-staart", new Vorm().plaat([[0, 10], [26, 44], [26, 72], [0, 60]].map(([x, y]) => [x, y]), -1.6, 1.6).draaiX(0), "lak:#e01c18", { z: 104 });
  for (const [y, r] of [[-24, 9], [2, 7.5]]) { const top = 104 + (y < -10 ? 23 : 25.5); zet("raam-rand", new Vorm().draai([[r, 0], [r + 2.6, 1], [r + 2.6, 3.4], [r, 4]], 28), GEEL, { x: 78 + Math.sin(0.157) * -y, y: 262 + y, z: top - 1.5 }); zet("raam", new Vorm().draai([[r, 2], [r * 0.7, 4], [0.01, 4.6]], 24), "glas:#58c8ff", { x: 78 + Math.sin(0.157) * -y, y: 262 + y, z: top - 1.5 }); }
  zet("raket-poot", new Vorm().draai([[4, 0], [4, 82]], 16), "Chroom", { x: 44, y: 300 }); lamp("gi", 90, 372, 46, "#ff7a4a", 0.35);

  // Het paarse dak van het huisje: rond, met ribbels, en een schoorsteentje
  const H = { x: 503, y: 262 }, rib = (a) => 1 + 0.022 * Math.cos(a * 48);
  zet("dak-voet", new Vorm().draai([[60, 36], [62, 38], [62, 42], [57, 44]], 72), "metaal:#5b5470", H); zet("dak", new Vorm().draai([[56, 43], [57, 46], [44, 60], [26, 70], [11, 74], [0.01, 74]], 96, rib), PAARS, H); zet("dak-knop", new Vorm().draai([[10, 74], [10, 78], [6, 80], [6, 90], [8, 92], [0.01, 93]], 28), "Chroom", H);
  for (const a of [0.6, 2.7, 4.6]) zet("dak-poot", new Vorm().draai([[2.4, 0], [2.4, 38]], 12), "Chroom", { x: 503 + Math.cos(a) * 54, y: 262 + Math.sin(a) * 54 }); lamp("gi", 474, 356, 40, "#ff8ad0", 0.4);

  // De discobal van de dj, met twee luidsprekers
  const B = { x: 266, y: 384, z: 72 }, r = 27, bol = [new Vorm(), new Vorm(), new Vorm(), new Vorm()], rijen = 13;
  for (let j = 0; j < rijen; j++) { const p0 = -Math.PI / 2 + (j / rijen) * Math.PI, p1 = p0 + Math.PI / rijen, n = Math.max(6, Math.round(26 * Math.cos((p0 + p1) / 2))); for (let i = 0; i < n; i++) { const a0 = ((i + 0.06) / n) * TAU, a1 = ((i + 0.94) / n) * TAU, h0 = p0 + 0.012, h1 = p1 - 0.012, q = (a, h) => [Math.cos(a) * Math.cos(h) * r, Math.sin(a) * Math.cos(h) * r, Math.sin(h) * r]; bol[(i * 7 + j * 3) % 9 === 0 ? 1 : (i * 5 + j) % 11 === 0 ? 2 : (i + j * 5) % 13 === 0 ? 3 : 0].vlak(q(a0, h0), q(a1, h0), q(a1, h1), q(a0, h1)); } }
  ["Chroom", "metaal:#ff8ac4", "metaal:#6fe6ee", "metaal:#ffe07a"].forEach((mat, i) => zet(`disco${i}`, bol[i], mat, B)); zet("disco-kern", new Vorm().draai(boog(0, 0, r - 0.8, r - 0.8, -TAU / 4, TAU / 4, 18).map(([a, b]) => [Math.max(0.01, a), b]), 32), "metaal:#8f93a8", B); zet("disco-poot", new Vorm().draai([[12, 32], [12, 35], [4, 38], [4, 50]], 24), "Chroom", { x: B.x, y: B.y });
  for (const s of [-1, 1]) { const x = 266 + s * 39, y = 396; zet("box", new Vorm().blok(x - 15, y - 13, 32, x + 15, y + 9, 70), "dof:#1b1520"); for (const [z, q] of [[44, 9], [61, 5]]) { zet("conus", new Vorm().draai([[q, 0], [q + 1.6, 1.4], [q - 1, 1], [2.5, -2], [0.01, -1.4]], 24).draaiX(-90), "metaal:#b9bccb", { x, y: y + 9.6, z }); } }
  lamp("gi", 266, 440, 60, "#ffffff", 0.45);

  // Microfoon op het eiland van de komiek
  const m = { x: 447, y: 304, z: PLAAT + 2 }; zet("mic-voet", new Vorm().draai([[10, 0], [10, 2.5], [2, 5], [1.8, 30]], 26), "Zwart", m); zet("mic-greep", new Vorm().draai([[2.6, 30], [4.8, 44], [4.8, 47], [0.01, 47]], 24), "Zwart", m); zet("mic-kop", new Vorm().draai([[4.8, 47], [8.6, 51], [9.4, 57], [7.6, 63], [3.6, 66.4], [0.01, 67]], 28), "metaal:#d7dbe6", m); zet("mic-ring", new Vorm().buis(boog(0, 0, 9.4, 9.4, 0, TAU, 28).map(([a, b]) => [a, b, 56]), 1.2, 8), "Goud", m);

  // Ballonnen in de hoeken bovenin
  for (const [x, y, z, k, mat] of [[40, 92, 62, 1.05, "plastic:#ff3f6e"], [72, 66, 74, 1.1, "plastic:#ffcf2e"], [540, 70, 76, 1.1, "plastic:#2fd0dc"], [574, 108, 62, 1, "plastic:#ff8a2b"]]) { zet("ballon", new Vorm().draai([[0.01, -19], [3, -17], [10, -9], [14.5, 2], [14, 10], [9, 16.5], [0.01, 19]].map(([a, b]) => [a * k, b * k]), 32), mat, { x, y, z }); zet("touw", new Vorm().buis([[0, 0, z - 19 * k], [2, 3, z - 40], [0, 5, PLAAT]], 0.6, 6), "Chroom", { x, y }); }
  lamp("gi", 120, 200, 120, "#ff9ad0", 0.5); lamp("gi", 266, 108, 70, "#e8e0ff", 0.5); lamp("gi", 284, 700, 120, "#fff0d0", 0.35);
}
