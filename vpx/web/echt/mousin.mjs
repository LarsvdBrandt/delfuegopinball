// Mousin' Around!: een grote punt kaas, de muis die eraan komt, en het gat in de plint.
export function speelgoed({ zet, wand, lamp, Vorm, TAU, PLAAT, boog, doek, beelden, schoten, staand, tekst }) {
  const bol = (r, n = 14, k = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [Math.max(0.01, r * Math.cos(a)), r * k * Math.sin(a)]; });
  // Kaas linksboven op de rand
  const K = [112, 196], hoek = [[-58, 18], [50, -34], [50, 22]].map(([x, y]) => [K[0] + x, K[1] + y]);
  beelden.kaas = doek(120, 60, (c) => { c.fillStyle = "#ffc928"; c.fillRect(0, 0, 120, 60); for (const [x, y, r] of [[14, 18, 7], [40, 40, 10], [62, 14, 6], [84, 34, 11], [108, 16, 7], [22, 48, 5], [104, 50, 6]]) { c.fillStyle = "#e08a0c"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = "#f2a51c"; c.beginPath(); c.arc(x + r * 0.2, y + r * 0.25, r * 0.78, 0, 7); c.fill(); } }, 4);
  wand("kaas", hoek, { h0: PLAAT + 2, h1: PLAAT + 36, zij: "Beeld", beeldZij: "kaas", boven: "lak:#ffdb62" });
  wand("korst", hoek.map(([x, y]) => [K[0] + (x - K[0]) * 1.03, K[1] + (y - K[1]) * 1.05]), { h0: PLAAT - 1, h1: PLAAT + 3, zij: "lak:#d9341c", boven: "lak:#d9341c" });
  // De muis, zittend op de kaas
  const M = [K[0] + 20, K[1] - 3], z = PLAAT + 36, grijs = "dof:#8f98ab", roze = "dof:#f09bb0";
  const deel = (n, x, y, h, r, k, mat) => zet(n, new Vorm().draai(bol(r, 14, k), 24), mat, { x: M[0] + x, y: M[1] + y, z: z + h });
  deel("lijf", 0, 0, 15, 14, 1.15, grijs); deel("buik", 0, 5, 14, 10.5, 1.1, "dof:#d9dde6"); deel("kop", 0, 4, 38, 12, 0.92, grijs); deel("snuit", 0, 14, 35, 6.5, 0.8, "dof:#c3c9d6"); deel("neus", 0, 20, 37, 2.4, 1, "lak:#22151c");
  for (const s of [-1, 1]) {
    zet(`oor${s}`, new Vorm().draai([[0.01, -1.6], [9.5, -1.6], [10.4, 0], [9.5, 1.6], [0.01, 1.6]], 24).draaiX(90), grijs, { x: M[0] + s * 11.5, y: M[1] + 1, z: z + 52 });
    zet(`oorin${s}`, new Vorm().draai([[0.01, 0], [6.8, 0], [6.8, 2.2], [0.01, 2.4]], 24).draaiX(-90), roze, { x: M[0] + s * 11.5, y: M[1] + 1.4, z: z + 52 });
    deel(`oog${s}`, s * 4.6, 13.4, 42, 2.7, 1.2, "lak:#ffffff"); deel(`pupil${s}`, s * 4.4, 15.6, 42, 1.4, 1.2, "lak:#140d18"); deel(`poot${s}`, s * 8, 9, 3, 5.2, 0.6, roze); deel(`hand${s}`, s * 8.4, 11, 20, 3.6, 1, roze);
  }
  zet("staart", new Vorm().buis(Array.from({ length: 16 }, (_, i) => { const t = i / 15; return [M[0] - 12 - t * 34, M[1] - 6 + Math.sin(t * 5) * 9, z + 4 + Math.sin(t * 3) * 3]; }), 1.7, 8), roze);
  lamp("gi", M[0] + 4, M[1] + 46, z + 40, "#ffe2b0", 0.5);
  // Het muizengat: een stukje plint met een boog, over de rechter helling heen
  const { x, y, hoek: a } = schoten["trap-r"], C = [x + Math.sin(a) * 62, y - Math.cos(a) * 62], draai = (a * 180) / Math.PI, rond = boog(60, 46, 31, 28, Math.PI, TAU, 18);
  staand("plint", { x: C[0], y: C[1], z: 0, b: 120, h: 78, draai, helt: 14, dik: 3, rand: "lak:#b8854a", vorm: [[0, 0], [120, 0], [120, 78], [91, 78], ...[...rond].reverse(), [29, 78], [0, 78]], teken(c) {
    c.fillStyle = "#efd9a6"; c.fillRect(0, 0, 120, 78); c.fillStyle = "#c98f4e"; c.fillRect(0, 0, 120, 4);
    c.strokeStyle = "#7a4218"; c.lineWidth = 7; c.beginPath(); c.ellipse(60, 46, 31, 28, 0, Math.PI, TAU); c.lineTo(91, 78); c.moveTo(29, 78); c.lineTo(29, 46); c.stroke();
    c.fillStyle = "#d8322a"; c.beginPath(); c.roundRect(22, 3, 76, 14, 3); c.fill(); tekst(c, "MOUSE HOLE", 60, 10.6, 10.5, "#fff6e2");
  } });
  lamp("gi", C[0] + Math.sin(a) * 26, C[1] - Math.cos(a) * 26, 40, "#ffd060", 0.6);
}
