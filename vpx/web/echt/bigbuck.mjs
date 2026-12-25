// Big Buck Hunter Pro: de schuilhut aan het eind van de rails, de ram boven zijn gang, de kop van de eland op de helling, het vogelbord, de koe en de veranda.
const bol = (r, n = 14, k = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [Math.max(0.01, r * Math.cos(a)), r * k * Math.sin(a)]; });
export function speelgoed({ zet, lamp, Vorm, schoten, staand, tekst, PLAAT }) {
  // Schuilhut van boomstammen, met een opening waar het hert uit komt
  const H = [428, 484], B = 78, hoog = 74;
  staand("hut", { x: H[0], y: H[1], z: 0, b: B, h: hoog, helt: 14, dik: 3, rand: "dof:#6e3f20", vorm: [[0, 22], [39, 0], [B, 22], [B, 30], [73, 30], [73, hoog], [65, hoog], [65, 40], [13, 40], [13, hoog], [5, hoog], [5, 30], [0, 30]], teken(c) {
    c.fillStyle = "#a8683a"; c.fillRect(0, 0, B, hoog); c.strokeStyle = "#6e3f20"; c.lineWidth = 1.6; for (let y = 36; y < hoog; y += 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(B, y); c.stroke(); }
    c.fillStyle = "#2f6b45"; c.beginPath(); c.moveTo(0, 22); c.lineTo(39, 0); c.lineTo(B, 22); c.lineTo(B, 30); c.lineTo(0, 30); c.fill(); c.strokeStyle = "#1b3a2b"; c.lineWidth = 1.6; for (const y of [9, 16, 23]) { c.beginPath(); c.moveTo(39 - y * 1.8, y); c.lineTo(39 + y * 1.8, y); c.stroke(); }
    c.fillStyle = "#ff8a1f"; c.beginPath(); c.roundRect(11, 21, 56, 14, 3); c.fill(); tekst(c, "DEER BLIND", 39, 28.6, 9.6, "#231a12");
  } });
  lamp("gi", H[0], H[1] - 24, 34, "#ffd890", 0.5);
  // De ram: kop met gekrulde hoorns boven zijn baan
  const R = [schoten.ram.x - 3, 262], q = (n, x, y, h, v, mat) => zet(n, v, mat, { x: R[0] + x, y: R[1] + y, z: h }), vacht = "dof:#c9b08a", hoorn = "lak:#e8c987";
  q("ram-nek", 0, -4, PLAAT, new Vorm().draai([[0.01, 0], [17, 0], [18, 10], [13, 22], [0.01, 24]], 24), "dof:#8a5630");
  q("ram-kop", 0, 3, PLAAT + 27, new Vorm().draai(bol(13, 14, 0.95), 24), vacht); q("ram-snuit", 0, 14, PLAAT + 21, new Vorm().draai(bol(8, 12, 0.85), 20), "dof:#e6d5b4"); q("ram-neus", 0, 20.5, PLAAT + 22, new Vorm().draai(bol(3, 8, 0.7), 14), "lak:#231a12");
  for (const s of [-1, 1]) {
    q(`ram-hoorn${s}`, 0, 0, PLAAT + 34, new Vorm().buis(Array.from({ length: 26 }, (_, i) => { const t = i / 25, a = -1.9 + t * 5.4, r = 13.5 - t * 6.5; return [s * (17 + r * Math.cos(a) + t * 5), 2 + t * 11, r * Math.sin(a) * -1 + 1]; }), 4.6, 10), hoorn);
    q(`ram-oog${s}`, s * 6.4, 12, PLAAT + 31, new Vorm().draai(bol(2.2), 12), "lak:#231a12");
  }
  lamp("gi", R[0], R[1] + 34, PLAAT + 44, "#ffe0b0", 0.4);
  // Kop van de eland, uitgesneden, boven de helling
  const M = [108, 300], K = 0.86;
  staand("eland", { x: M[0], y: M[1], z: 84, b: 118 * K, h: 74 * K, helt: 22, dik: 2.4, rand: "dof:#4a2d18", vorm: [[36, 30], [22, 34], [6, 26], [2, 10], [9, 14], [11, 2], [18, 11], [24, 0], [28, 12], [36, 6], [38, 18], [48, 22], [70, 22], [80, 18], [82, 6], [90, 12], [94, 0], [100, 11], [107, 2], [109, 14], [116, 10], [112, 26], [96, 34], [82, 30], [90, 36], [80, 40], [74, 40], [72, 58], [74, 68], [66, 74], [52, 74], [44, 68], [46, 58], [44, 40], [38, 40], [28, 36]].map(([x, y]) => [x * K, y * K]), teken(c) {
    c.scale(K, K);
    c.fillStyle = "#f0d9ac"; c.fillRect(0, 0, 118, 74); c.fillStyle = "#7a4a28"; c.beginPath(); c.moveTo(28, 36); c.lineTo(46, 28); c.lineTo(48, 21); c.lineTo(70, 21); c.lineTo(72, 28); c.lineTo(90, 36); c.lineTo(76, 42); c.lineTo(76, 74); c.lineTo(42, 74); c.lineTo(42, 42); c.fill();
    c.fillStyle = "#a3683c"; c.beginPath(); c.ellipse(59, 65, 15, 11, 0, 0, 7); c.fill(); c.fillStyle = "#231a12"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(59 + s * 6, 64, 2.4, 3.2, 0, 0, 7); c.fill(); c.beginPath(); c.arc(59 + s * 9, 41, 2.8, 0, 7); c.fill(); }
    c.strokeStyle = "#c9a56c"; c.lineWidth = 1.8; for (const s of [-1, 1]) for (const [a, b, d, f] of [[24, 26, 40, 24], [44, 22, 50, 8], [36, 24, 35, 8]]) { c.beginPath(); c.moveTo(59 + s * a, b); c.lineTo(59 + s * d, f); c.stroke(); }
  } });
  lamp("gi", M[0], M[1] + 40, 118, "#ffe0b0", 0.35);
  // Bord met de vier vogels, boven de middelste baan
  const vogel = (c, x, y, kleur) => { c.save(); c.translate(x, y); c.fillStyle = kleur; c.beginPath(); c.ellipse(0, 0, 11, 5.4, -0.12, 0, 7); c.fill(); c.beginPath(); c.arc(11, -4, 3.8, 0, 7); c.fill(); c.beginPath(); c.moveTo(14, -5); c.lineTo(19, -3.6); c.lineTo(14, -2.4); c.fill(); c.beginPath(); c.moveTo(-9, -1); c.lineTo(-19, -5); c.lineTo(-17, 2); c.fill(); c.beginPath(); c.moveTo(-5, -3); c.quadraticCurveTo(-4, -13, 6, -14); c.quadraticCurveTo(4, -6, 5, -2); c.fill(); c.restore(); };
  staand("vogels", { x: 264, y: 176, z: 34, b: 82, h: 84, helt: 26, dik: 2.4, rand: "dof:#5a3318", teken(c) {
    const g = c.createLinearGradient(0, 0, 0, 84); g.addColorStop(0, "#5a2f6e"); g.addColorStop(0.55, "#d8652a"); g.addColorStop(1, "#f2b23a"); c.fillStyle = g; c.fillRect(0, 0, 82, 84); c.strokeStyle = "#2a160b"; c.lineWidth = 5; c.strokeRect(0, 0, 82, 84);
    ["#ff3b2a", "#ff8a1f", "#ffd21f", "#5fe06a"].forEach((k, i) => { const y = 14 + i * 18.6; c.fillStyle = "#1a0f0a"; c.beginPath(); c.arc(16, y, 7.4, 0, 7); c.fill(); c.fillStyle = k; c.beginPath(); c.arc(16, y, 5.6, 0, 7); c.fill(); vogel(c, 50, y + 1.6, "#1a0f0a"); });
  } });
  // De koe boven de bovenbaantjes
  staand("koe", { x: 432, y: 150, z: 40, b: 74, h: 46, draai: 8, helt: 26, dik: 2.4, rand: "dof:#2a2420", vorm: [[2, 8], [8, 3], [12, 6], [18, 3], [22, 9], [30, 9], [66, 9], [71, 13], [73, 30], [70, 30], [69, 20], [66, 28], [66, 46], [59, 46], [57, 32], [38, 33], [36, 46], [29, 46], [27, 30], [22, 22], [16, 21], [6, 20], [2, 15]], teken(c) {
    c.fillStyle = "#f6f2ea"; c.fillRect(0, 0, 74, 46); c.fillStyle = "#1c1815"; for (const [x, y, a, b, h] of [[36, 15, 8, 6, 0.3], [56, 22, 9, 7, -0.4], [17, 9, 5, 6, 0.5], [48, 9, 5, 3, 0]]) { c.beginPath(); c.ellipse(x, y, a, b, h, 0, 7); c.fill(); }
    c.fillStyle = "#f0a8a0"; c.beginPath(); c.ellipse(5, 16, 5, 4.4, 0, 0, 7); c.fill(); c.fillStyle = "#1c1815"; for (const [x, y] of [[4, 16], [11, 10]]) { c.beginPath(); c.arc(x, y, 1.4, 0, 7); c.fill(); }
  } });
  // De veranda bij de drie doelen links
  staand("veranda", { x: 42, y: 536, z: 50, b: 50, h: 44, helt: 30, dik: 2.4, rand: "dof:#4a2d18", teken(c) {
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? "#a87a48" : "#b98a54"; c.fillRect(0, i * 11, 58, 11); c.fillStyle = "#5a3a22"; c.fillRect(0, i * 11, 58, 1.2); }
    tekst(c, "PAPPY'S", 25, 14.5, 11.5, "#231a12"); tekst(c, "PORCH", 25, 30, 13, "#231a12");
  } });
}
