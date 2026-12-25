// Maverick: de witte raderboot met zijn rode rad over de vijf kaarten, de gevangen bal eronder, en het bord boven de helling.
export function speelgoed({ zet, lamp, Vorm, TAU, doek, beelden, staand, tekst }) {
  const WIT = "lak:#f4f3ee", BRUIN = "lak:#4a2c22", GRIJS = "lak:#c9ccd0", ROOD = "lak:#d42318";
  // ---------- De boot, van achteren (rad) naar voren (boeg linksonder) ----------
  const A = [100, 316], HOEK = 14; // midden en draaiing
  const deel = (naam, v, mat, z, o = {}) => zet(naam, v, mat, { x: A[0], y: A[1], z, draai: HOEK, ...o });
  /** Omtrek met een ronde boeg; b is de halve breedte, van y0 tot y1. */
  const omtrek = (b, y0, y1, boeg = 0.8) => [[-b, y0], [b, y0], ...Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [Math.cos(a) * b, y1 - b * boeg + Math.sin(a) * b * boeg]; })];
  const laag = (naam, b, y0, y1, z0, z1, dek, boeg) => { deel(naam, new Vorm().plaat(omtrek(b, y0, y1, boeg), 0, z1 - z0), WIT, z0); if (dek) deel(`${naam}-dek`, new Vorm().plaat(omtrek(b - 5, y0 + 5, y1 - 5, boeg), 0, 1), BRUIN, z1); };
  laag("romp", 29, -84, 104, 34, 46, true, 1.5); deel("rand", new Vorm().plaat(omtrek(30.5, -85, 106, 1.5), 0, 2.4), GRIJS, 43);
  laag("dek", 28, -86, 62, 46, 60, true, 1); deel("rand", new Vorm().plaat(omtrek(29.5, -87, 64, 1), 0, 2.2), GRIJS, 58);
  laag("salon", 22, -80, 30, 60, 72, true, 0.35);
  // Raampjes langs de voorkant van elke laag
  for (const [b, y, z, n, boeg] of [[28, 62, 49, 9, 1], [22, 30, 63, 7, 0.35]]) for (let i = 1; i < n; i++) { const a = (i / n) * Math.PI; deel("raam", new Vorm().blok(-2, -1, 0, 2, 1, 6).draaiZ((a * 180) / Math.PI - 90).verplaats(Math.cos(a) * (b + 0.3), y - b * boeg + Math.sin(a) * (b * boeg + 0.3), 0), "gloei:#ffd27a", z); }
  deel("stuurhut", new Vorm().blok(-11, -44, 0, 11, -18, 12), WIT, 73); deel("stuurdak", new Vorm().blok(-13, -47, 0, 13, -15, 2), BRUIN, 85); for (const x of [-6, 0, 6]) deel("raam", new Vorm().blok(x - 2, -18, 3, x + 2, -17.2, 9), "gloei:#ffd27a", 73);
  for (const x of [-13, 13]) { deel("pijp", new Vorm().draai([[3.4, 0], [3.4, 26], [5.4, 32], [4.2, 32], [2.8, 26]], 18).verplaats(x, 8, 0), "lak:#1f1a1c", 73); }
  // Het rode rad achterop
  const R = 24, rad = (v) => v.draaiX(90).draaiZ(90).verplaats(0, -108, 0);
  for (const x of [-20, 20]) deel("velg", rad(new Vorm().buis(Array.from({ length: 33 }, (_, i) => [Math.cos((i / 32) * TAU) * (R - 2), Math.sin((i / 32) * TAU) * (R - 2), x]), 1.8, 8)), ROOD, 52);
  for (let i = 0; i < 12; i++) deel("schoep", rad(new Vorm().blok(7, -1.4, -23, R + 1, 1.4, 23).draaiZ(i * 30)), i % 2 ? ROOD : "lak:#ee4230", 52);
  deel("as", rad(new Vorm().draai([[0.01, -25], [5, -25], [5, 25], [0.01, 25]], 18)), "metaal:#e8a92e", 52);
  for (const [x, y] of [[-22, -76], [22, -76], [0, 78]]) deel("steun", new Vorm().draai([[3, 0], [3, 34]], 12).verplaats(x, y, 0), "Chroom", 0);
  lamp("gi", 176, 330, 70, "#fff0d0", 0.55);
  // De gevangen bal ligt voor de boeg
  zet("vangbal", new Vorm().draai(Array.from({ length: 19 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / 18; return [Math.max(0.01, 11 * Math.cos(a)), 12 + 11 * Math.sin(a)]; }), 32), "Chroom", { x: 98, y: 430 });
  // ---------- Bord over de helling, met twee rode lampen ----------
  staand("bord", { x: 487, y: 214, z: 58, b: 94, h: 34, draai: 14, helt: 32, dik: 2.4, rand: "lak:#c98a12", teken(c) {
    c.fillStyle = "#58b7e6"; c.fillRect(0, 0, 94, 34); c.fillStyle = "#f3b21f"; c.beginPath(); c.moveTo(0, 13); c.bezierCurveTo(26, 5, 60, 17, 94, 9); c.lineTo(94, 34); c.lineTo(0, 34); c.fill();
    c.strokeStyle = "#17100e"; c.lineWidth = 3; c.strokeRect(1.5, 1.5, 91, 31); tekst(c, "POKER SALOON", 47, 22, 12, "#17100e");
  } });
  for (const [x, y] of [[463, 199], [506, 210]]) zet("lampje", new Vorm().draai([[5.4, 0], [5.4, 5], [4, 9], [0.01, 10.5]], 20), "glas:#ff2a1c", { x, y, z: 74 });
  // ---------- Rode zwaailampen op de plaat linksonder ----------
  beelden.blik = doek(24, 126, (c) => { const g = c.createLinearGradient(0, 0, 24, 0); g.addColorStop(0, "#9aa0a8"); g.addColorStop(0.5, "#d6dade"); g.addColorStop(1, "#8b9098"); c.fillStyle = g; c.fillRect(0, 0, 24, 126); }, 3);
  zet("blik", new Vorm().plaat([[23, 522], [42, 526], [34, 654], [23, 664]], null, 0, (x, y) => [(x - 22) / 24, (y - 520) / 146]), "Plaat", { z: 30, beeld: "blik" });
  for (const y of [560, 622]) { zet("voet", new Vorm().draai([[9.6, 0], [9.6, 3], [0.01, 3]], 24), "Chroom", { x: 32.5, y, z: 30 }); zet("zwaai", new Vorm().draai([[8.4, 0], [8.4, 6], [6, 11], [0.01, 13]], 24), "glas:#e01c14", { x: 32.5, y, z: 33 }); }
}
