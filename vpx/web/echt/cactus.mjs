// Cactus Canyon: de ingang van de goudmijn, een locomotief op de draadbaan, de bandiet met zijn halsdoek, en de gevel van de bank.
const bol = (r, n = 14, k = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [Math.max(0.01, r * Math.cos(a)), r * k * Math.sin(a)]; });
export function speelgoed({ zet, lamp, Vorm, schoten, staand, tekst }) {
  const hout = "dof:#8a4b26";
  // De mijn: houten poort met een rotsrand
  const M = schoten.mijn;
  staand("mijn", { x: M.x, y: M.y - 14, z: 0, b: 78, h: 74, helt: 16, dik: 3, rand: "dof:#6e2f1c", vorm: [[4, 26], [14, 8], [30, 0], [50, 2], [68, 12], [76, 32], [78, 74], [60, 74], [60, 36], [18, 36], [18, 74], [0, 74]], teken(c) {
    c.fillStyle = "#b4472a"; c.fillRect(0, 0, 78, 74); c.fillStyle = "#d8703c"; for (const [x, y, b] of [[8, 14, 22], [44, 8, 20], [2, 44, 14], [62, 40, 14], [30, 4, 10]]) { c.beginPath(); c.roundRect(x, y, b, 6, 3); c.fill(); }
    c.fillStyle = "#6b3a20"; c.strokeStyle = "#2a1210"; c.lineWidth = 2; for (const [x, y, b, h] of [[10, 32, 9, 42], [59, 32, 9, 42], [5, 25, 68, 12]]) { c.beginPath(); c.rect(x, y, b, h); c.fill(); c.stroke(); }
    tekst(c, "GOLD MINE", 39, 31.6, 9.4, "#ffd860");
  } });
  lamp("vuur", M.x, M.y - 4, 20, "#ffb648", 0.5);
  // De locomotief rijdt over de draad van de middelste helling
  const T = [186, 184], a = 176, z = 74, deel = (n, x, y, h, v, mat) => { const r = ((a - 180) * Math.PI) / 180; zet(n, v, mat, { x: T[0] + x * Math.cos(r) - y * Math.sin(r), y: T[1] + x * Math.sin(r) + y * Math.cos(r), z: z + h, draai: a - 180 }); };
  const ligt = (r, l) => new Vorm().draai([[0.01, -l / 2], [r, -l / 2], [r, l / 2], [0.01, l / 2]], 24);
  deel("lok-ketel", -10, 0, 14, new Vorm().buis([[-22, 0, 0], [16, 0, 0]], 9, 20), "lak:#20313a");
  deel("lok-neus", -33, 0, 14, new Vorm().draai(bol(9, 10, 0.6), 20), "metaal:#d8a13a");
  deel("lok-band", -20, 0, 14, new Vorm().buis([[-1.5, 0, 0], [1.5, 0, 0]], 9.8, 20), "metaal:#d8a13a"); deel("lok-band2", -4, 0, 14, new Vorm().buis([[-1.5, 0, 0], [1.5, 0, 0]], 9.8, 20), "metaal:#d8a13a");
  deel("lok-pijp", -26, 0, 20, new Vorm().draai([[3.4, 0], [3.4, 12], [7, 20], [7, 22], [0.01, 22]], 20), "lak:#20313a"); deel("lok-bel", -12, 0, 22, new Vorm().draai([[4.6, 0], [4, 5], [0.01, 8]], 18), "metaal:#d8a13a");
  deel("lok-cabine", 14, 0, 2, new Vorm().blok(20, 22, 30), "lak:#c8321f"); deel("lok-dak", 14, 0, 32, new Vorm().blok(27, 28, 3), "lak:#ffc93c"); deel("lok-bak", -6, 0, 0, new Vorm().blok(58, 14, 4), "lak:#c8321f");
  for (const x of [-26, -12, 8]) for (const s of [-1, 1]) deel(`lok-wiel${x}${s}`, x, s * 10, 4, ligt(x === 8 ? 8 : 6, 3).draaiX(90), "lak:#ffc93c");
  // De bandiet: hoed, ogen boven een halsdoek
  const B = [schoten.bart.x, schoten.bart.y - 22], q = (n, x, y, h, v, mat) => zet(n, v, mat, { x: B[0] + x, y: B[1] + y, z: h });
  q("bart-lijf", 0, -2, 20, new Vorm().draai([[0.01, 0], [17, 0], [18, 12], [12, 26], [0.01, 28]], 24), "dof:#3a2a24");
  q("bart-kop", 0, 1, 54, new Vorm().draai(bol(12, 14, 1.05), 24), "dof:#d99a68");
  q("bart-doek", 0, 1.6, 40, new Vorm().draai([[0.01, 0], [9, 0], [12.8, 6], [13, 13], [0.01, 13.4]], 24), "dof:#c8321f");
  for (const s of [-1, 1]) { q(`bart-oog${s}`, s * 4.4, 11.6, 57, new Vorm().draai(bol(2.6), 12), "lak:#ffffff"); q(`bart-pupil${s}`, s * 4.2, 13.6, 56.6, new Vorm().draai(bol(1.3), 10), "lak:#1a0c08"); }
  const hoed = (n, v, mat) => zet(n, v.draaiX(24), mat, { x: B[0], y: B[1] - 5, z: 60 });
  hoed("bart-rand", new Vorm().draai([[0.01, 0], [19, 1.6], [21, 3.4], [19.6, 4.4], [0.01, 2.4]], 32), hout); hoed("bart-bol", new Vorm().draai([[12, 1], [11.4, 13], [8, 17], [0.01, 15]], 28), hout); hoed("bart-lint", new Vorm().draai([[12.6, 2], [12.4, 6]], 28), "lak:#ffc93c");
  lamp("gi", B[0], B[1] + 34, 74, "#ffe0b0", 0.45);
  // De bank: houten gevel boven de rechter helling
  const K = schoten.bank, C = [K.x + Math.sin(K.hoek) * 88, K.y - Math.cos(K.hoek) * 88];
  staand("bank", { x: C[0], y: C[1], z: 0, b: 92, h: 92, helt: 14, dik: 3, rand: "dof:#5a2c16", draai: (K.hoek * 180) / Math.PI, vorm: [[0, 24], [16, 24], [16, 8], [30, 0], [62, 0], [76, 8], [76, 24], [92, 24], [92, 92], [77, 92], [77, 46], [15, 46], [15, 92], [0, 92]], teken(c) {
    c.fillStyle = "#c98f4e"; c.fillRect(0, 0, 92, 92); c.strokeStyle = "#8a5426"; c.lineWidth = 1.4; for (let y = 6; y < 92; y += 7) { c.beginPath(); c.moveTo(0, y); c.lineTo(92, y); c.stroke(); }
    c.fillStyle = "#6b3a20"; c.fillRect(0, 22, 92, 4); c.fillRect(0, 42, 92, 5); c.fillStyle = "#c8321f"; c.beginPath(); c.roundRect(21, 5, 50, 16, 3); c.fill(); tekst(c, "BANK", 46, 13.6, 13, "#fff1d6");
    c.fillStyle = "#ffe08a"; for (const x of [22, 41, 60]) { c.beginPath(); c.roundRect(x, 29, 10, 11, 1.5); c.fill(); c.strokeStyle = "#5a2c16"; c.lineWidth = 1.6; c.stroke(); }
  } });
  lamp("gi", C[0], C[1] + 30, 40, "#ffd890", 0.5);
}
