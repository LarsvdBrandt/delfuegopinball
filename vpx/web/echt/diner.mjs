// Diner: de glazen kop waar de bal in rondtolt, de kassa boven de linker helling, een broodrooster rechtsboven en de geblokte loper op de rechter helling.
import { VORMEN } from "../../../components/game/echt/diner/kunst";

export function speelgoed({ zet, lamp, kaart, schroef, staand, tekst, beelden, doek, Vorm, TAU, PLAAT, boog, l }) {
  for (const [naam, p] of Object.entries(VORMEN)) kaart(`plaat-${naam}`, p, { op: 9, h0: PLAAT, h1: PLAAT + 2.4 });
  for (const [x, y] of [[36, 424], [36, 612], [88, 476], [258, 440], [332, 466], [340, 414], [538, 366], [538, 480]]) schroef(x, y, PLAAT + 2.4);

  // De kop: glazen kom met een chromen rand, koffie op de bodem en een gat in het midden
  const op = { x: 286, y: 92 }, z = 34;
  zet("kop-voet", new Vorm().draai([[16, z - 4], [30, z - 3], [32, z], [0.01, z]], 48), "Chroom", op);
  zet("kop-koffie", new Vorm().draai([[56, z + 6], [40, z + 2], [15, z + 1], [15, z]], 56), "lak:#6b3417", op);
  zet("kop-schuim", new Vorm().draai([[57, z + 7], [53, z + 6.6], [50, z + 5]], 56), "dof:#d9a872", op);
  zet("kop-gat", new Vorm().draai([[15, z + 1.4], [0.01, z + 1.4]], 32), "Zwart", op);
  zet("kop-gatrand", new Vorm().buis(boog(0, 0, 15, 15, 0, TAU, 36).map(([a, b]) => [a, b, z + 1.6]), 1.4, 8), "Chroom", op);
  zet("kop-glas", new Vorm().draai([[34, z - 1], [56, z + 5], [66, z + 20], [70, z + 40]], 64), "glas:#ffe9cf", op);
  for (const [r, h, d] of [[70.5, z + 40.5, 2], [63, z + 14, 1.1]]) zet("kop-rand", new Vorm().buis(boog(0, 0, r, r, 0, TAU, 64).map(([a, b]) => [a, b, h]), d, 10), "Chroom", op);
  zet("kop-oor", new Vorm().buis(boog(0, 0, 17, 15, 1.7, 4.58, 16).map(([u, v]) => [-73 + u, 6, z + 22 + v]), 3.6, 12), "Chroom", op);
  lamp("gi", 286, 132, 120, "#ffd9a0", 0.6);

  // De kassa: een schuin paneel met toetsen, achter de lampjes met de bedragen
  staand("kassa-kap", { x: 88, y: 262, z: 34, b: 124, h: 50, draai: -0.09, helt: 42, dik: 3, rand: "Goud", teken(c) {
    c.fillStyle = "#17110d"; c.fillRect(0, 0, 124, 50); c.fillStyle = "#2a5a2e"; c.fillRect(8, 6, 108, 18); tekst(c, "CASH", 62, 15.8, 17, "#ffd54a");
    for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) { c.fillStyle = ["#e02a1c", "#ffc424", "#fff6e6"][(i + j) % 3]; c.beginPath(); c.arc(15 + i * 11.8, 32 + j * 10.4, 4, 0, 7); c.fill(); }
  } });
  zet("kassa-rol", new Vorm().buis([[28, 260, 78], [148, 249, 78]], 6, 14), "Goud");

  // Broodrooster rechtsboven, met twee sneetjes
  const rooster = { x: 548, y: 52, z: PLAAT, draai: 0.5 };
  zet("rooster", new Vorm().draai([[25, 0], [26, 3], [26, 20], [23, 26], [16, 29], [0.01, 29.5]], 40), "Chroom", rooster);
  for (const s of [-1, 1]) { zet("sleuf", new Vorm().blok(-15, s * 7 - 3.6, 28, 15, s * 7 + 3.6, 30.4), "Zwart", rooster); zet("brood", new Vorm().blok(-12, s * 7 - 2.2, 28, 12, s * 7 + 2.2, 45), "dof:#d08a3c", rooster); }

  // Paarse kapjes op de palen
  for (const [x, y] of [[166, 92], [504, 300], [434, 128]]) { zet("paars-voet", new Vorm().draai([[9, 0], [9, 4], [0.01, 4]], 24), "Chroom", { x, y, z: PLAAT }); zet("paars", new Vorm().draai([[8.5, 4], [8.5, 13], [7, 17], [0.01, 18]], 28), "glas:#8a2fc0", { x, y, z: PLAAT }); }

  // Zwart-wit geblokte loper op de rechter helling
  const pad = l.ramps.find((r) => r.id === "kop").path.slice(0, 7), v = new Vorm(), b = 21, glad = [];
  for (let i = 0; i < pad.length - 1; i++) for (let k = 0; k < 6; k++) { const q = (j) => pad[Math.max(0, Math.min(pad.length - 1, j))], t = k / 6, [A, B, C, D] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; glad.push([0, 1, 2].map((j) => 0.5 * (2 * B[j] + (C[j] - A[j]) * t + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * t * t + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * t ** 3))); }
  let lang = 0;
  const rand = glad.map((p, i) => { const a = glad[Math.max(0, i - 1)], c = glad[Math.min(glad.length - 1, i + 1)], d = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = -(c[1] - a[1]) / d, ny = (c[0] - a[0]) / d; if (i) lang += Math.hypot(p[0] - a[0], p[1] - a[1]) / (i > 0 && i < glad.length - 1 ? 1 : 1); return { l: [p[0] - nx * b, p[1] - ny * b, p[2] + 1.6], r: [p[0] + nx * b, p[1] + ny * b, p[2] + 1.6], s: lang }; });
  beelden.loper = doek(48, 400, (c) => { c.fillStyle = "#fff6e6"; c.fillRect(0, 0, 48, 400); c.fillStyle = "#120c0b"; for (let j = 0; j < 50; j++) for (let i = 0; i < 6; i++) if ((i + j) % 2) c.fillRect(i * 8, j * 8, 8, 8); }, 6);
  for (let i = 0; i < rand.length - 1; i++) { const [p, q] = [rand[i], rand[i + 1]], h = (s) => 1 - Math.min(1, s / 440); v.vlak(p.l, p.r, q.r, q.l, [[0, h(p.s)], [1, h(p.s)], [1, h(q.s)], [0, h(q.s)]]); }
  zet("loper", v, "Plaat", { beeld: "loper", tweezijdig: true });

  lamp("gi", 300, 330, 80, "#ffb890", 0.5); lamp("gi", 284, 640, 100, "#ffe0b0", 0.35); lamp("gi", 284, 900, 80, "#ffd9a8", 0.35); lamp("gi", 90, 330, 80, "#ffd9a8", 0.35);
}
