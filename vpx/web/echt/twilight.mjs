// Twilight Zone: het kleine veld met de piramide op zijn verdieping, de ballenautomaat, de klok, de raket, een piano en een gokkast.
export function speelgoed({ zet, wand, lamp, Vorm, TAU, PLAAT, HOOG, boog, cirkel, beelden, doek, staand, tekst, dek }) {
  const bol = (r, n = 14, k = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [Math.max(0.01, r * Math.cos(a)), r * k * Math.sin(a)]; });
  const WIT = "#f4f2ff", INKT = "#060818", ROOD = "#ff3f4c", GEEL = "#ffd21e", GROEN = "#2fb56a";
  const disc = (c, x, y, r, k) => { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, vlak = (c, p, k, lijn, dik = 2) => { c.beginPath(); p.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); if (k) { c.fillStyle = k; c.fill(); } if (lijn) { c.lineJoin = "round"; c.strokeStyle = lijn; c.lineWidth = dik; c.stroke(); } };
  const bliksem = (c, x, y, s, k) => vlak(c, [[5, -17], [-9, 3], [-1, 3], [-6, 17], [9, -4], [1, -4]].map(([a, b]) => [x + a * s, y + b * s]), k, INKT, 2.4 * s);

  // Het kleine veld: een plaat op poten, een groene piramide van stenen met een sleutelgat in de top, en twee magneten
  const vorm = [[90, 372], [110, 372], [118, 384], [151, 428], [153, 352], [192, 352], [192, 506], [127, 554], [125, 572], [73, 572], [71, 554], [20, 506], [20, 464], [42, 446], [82, 384]];
  const M = [[62, 487], [136, 487]];
  beelden.kleinveld = doek(180, 224, (c) => {
    c.translate(-16, -350);
    c.fillStyle = "#0c2a2a"; c.fillRect(16, 350, 180, 224);
    // Piramide
    c.save(); vlak(c, [[100, 366], [160, 462], [40, 462]], "#8fd257"); c.clip();
    c.strokeStyle = "rgba(20,70,40,.75)"; c.lineWidth = 1.5;
    for (let y = 372, r = 0; y < 464; y += 9, r++) { c.beginPath(); c.moveTo(30, y); c.lineTo(170, y); c.stroke(); for (let x = 30 + (r % 2) * 9; x < 172; x += 18) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 9); c.stroke(); } }
    const g = c.createLinearGradient(0, 380, 0, 464); g.addColorStop(0, "rgba(255,255,190,.5)"); g.addColorStop(1, "rgba(10,60,50,.55)"); c.fillStyle = g; c.fillRect(30, 360, 140, 110); c.restore();
    // Sleutelgat in de top: daar moet de bal heen
    disc(c, 100, 402, 12.5, GEEL); disc(c, 100, 402, 10, INKT); vlak(c, [[96, 404], [104, 404], [108, 424], [92, 424]], INKT, GEEL, 1.6); disc(c, 100, 402, 9.4, INKT);
    // De uitgang onderin
    vlak(c, [[79, 548], [119, 548], [119, 574], [79, 574]], "#c9ccdc"); c.fillStyle = "#7f849c"; for (let y = 552; y < 574; y += 6) c.fillRect(79, y, 40, 1.6);
    for (const [x, y] of M) { disc(c, x, y, 33, INKT); for (const [r, k] of [[31.5, WIT], [27, ROOD], [22.5, WIT], [18, ROOD]]) disc(c, x, y, r, k); }
  }, 8);
  beelden.bovenaan = doek(600, 1100, (c) => { for (const [x, y] of M) { disc(c, x, y, 20, "#ffb0a8"); disc(c, x, y, 14, "#fff4ea"); } }, 2);
  wand("kleinveld", vorm, { h0: dek - 6, h1: dek, zij: "lak:#1f8f55", boven: "Plaat", beeldBoven: "kleinveld", uv: (x, y) => [(x - 16) / 180, (y - 350) / 224] });
  M.forEach(([x, y], i) => zet(`magneet${i}`, new Vorm().draai([[11, 0], [11, 1.2], [9.6, 2], [0.01, 2]], 36), "Chroom", { x, y, z: dek }));
  zet("veldpoten", [[86, 380], [114, 380], [187, 357], [187, 500], [26, 500], [26, 468]].reduce((v, [x, y]) => v.buis([[x, y, 0], [x, y, dek - 5]], 2.2, 10), new Vorm()), "Chroom");
  lamp("gi", 100, 436, dek + 34, "#9affc4", 0.55);
  // Twee gele borden aan de voorkant
  for (const [i, x] of [42, 160].entries()) staand(`veldbord${i}`, { x, y: 556, z: dek - 22, b: 46, h: 40, helt: 48, dik: 2, rand: `lak:${ROOD}`, scherp: 10, vorm: [[4, 0], [42, 0], [46, 4], [46, 40], [0, 40], [0, 4]], teken(c) {
    c.fillStyle = ROOD; c.fillRect(0, 0, 46, 40); c.fillStyle = GEEL; c.beginPath(); c.roundRect(3.500, 3.500, 39, 33, 2); c.fill(); bliksem(c, 23, 20, 0.86, ROOD);
  } });

  // De ballenautomaat linksachter: een glazen bol vol gekleurde ballen, en één witte
  const A = [96, 168], z = PLAAT;
  zet("automaatvoet", new Vorm().draai([[0.01, 0], [30, 0], [30, 3], [24, 6], [21, 20], [27, 26], [27, 29], [0.01, 29]], 44), `lak:${ROOD}`, { x: A[0], y: A[1], z });
  zet("automaatring", new Vorm().buis(boog(0, 0, 27, 27, 0, TAU, 44).map(([x, y]) => [x, y, 28.5]), 1.8, 8), "Chroom", { x: A[0], y: A[1], z });
  const kleur = ["#ff4f4a", "#ffd84a", "#4bb8ff", "#5fe6a0", "#ff9a3a", "#c57bff"], lijst = [];
  for (const [n, r, h] of [[8, 18, 37], [9, 20, 47], [8, 16, 56], [4, 7, 62]]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + h * 0.7; lijst.push([r * Math.cos(a), r * Math.sin(a), h]); }
  lijst.forEach(([x, y, h], i) => zet(`gom${i}`, new Vorm().draai(bol(6.2, 12), 18), i === 21 ? "lak:#ffffff" : `lak:${kleur[(i * 5 + (i >> 2)) % 6]}`, { x: A[0] + x, y: A[1] + y, z: z + h }));
  zet("automaatdeksel", new Vorm().draai([[15, 0], [15, 3], [9, 8], [0.01, 9]], 36), `lak:${ROOD}`, { x: A[0], y: A[1] - 6, z: z + 70 });
  zet("automaatbeugel", [-1, 1].reduce((v, s) => v.buis(boog(0, 0, 27, 44, s < 0 ? Math.PI : 0, s < 0 ? Math.PI * 1.36 : -Math.PI * 0.36, 16).map(([x, y]) => [x, 0, 29 - y]), 1.4, 8), new Vorm()), "Chroom", { x: A[0], y: A[1], z });
  lamp("gi", A[0], A[1] + 42, z + 80, "#fff0d8", 0.55);

  // De klok achterin tussen de hellingen
  const K = 78;
  staand("klok", { x: 316, y: 214, z: PLAAT, b: K, h: K, helt: 50, dik: 6, rand: "Goud", vorm: Array.from({ length: 48 }, (_, i) => { const a = -Math.PI / 2 + (i / 48) * TAU; return [K / 2 + (K / 2) * Math.cos(a), K / 2 + (K / 2) * Math.sin(a)]; }), scherp: 8, teken(c) {
    c.scale(K / 80, K / 80); const m = 40; disc(c, m, m, m + 1, "#d9a93a"); disc(c, m, m, m - 4.500, INKT); disc(c, m, m, m - 6, "#fff6df");
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU - Math.PI / 2, r = m - 12.6; tekst(c, String(i || 12), m + r * Math.cos(a), m + r * Math.sin(a) + 0.4, 10.4, INKT); }
    c.lineCap = "round"; for (const [a, l, b] of [[-0.98, 13, 4.2], [0.9, 19, 2.9]]) { c.strokeStyle = INKT; c.lineWidth = b; c.beginPath(); c.moveTo(m, m); c.lineTo(m + l * Math.sin(a), m - l * Math.cos(a)); c.stroke(); }
    disc(c, m, m, 4, ROOD);
  } });
  lamp("gi", 316, 262, PLAAT + 70, "#fff0d8", 0.45);

  // Blauwe plaat rechts, met daarop de raket en een rood zwaailicht
  const blauw = [[459, 600], [497, 520], [517, 464], [517, 334], [546, 294], [546, 714], [452, 688], [472, 612]];
  beelden.blauw = doek(92, 424, (c) => {
    c.translate(-456, -292); const g = c.createLinearGradient(456, 0, 548, 0); g.addColorStop(0, "#2f8cff"); g.addColorStop(1, "#1246c8"); c.fillStyle = g; c.fillRect(456, 292, 92, 424);
    vlak(c, blauw, null, WIT, 5);
    for (const [x, y, r] of [[506, 560, 2.4], [530, 610, 3], [500, 628, 2], [522, 668, 2.6], [482, 660, 2.2], [536, 500, 2.2]]) disc(c, x, y, r, WIT);
  }, 6);
  wand("blauw", blauw, { h0: HOOG + 1, h1: PLAAT, zij: "RandPlastic", boven: "Plaat", beeldBoven: "blauw", uv: (x, y) => [(x - 456) / 92, (y - 292) / 424] });
  const raket = new Vorm().draai([[0.01, 0], [7, 0], [9.500, 6], [11, 22], [10, 40], [6, 56], [0.01, 68]], 32).draaiX(90);
  zet("raket", raket, "lak:#e8ebf5", { x: 531, y: 560, z: PLAAT + 13 });
  zet("raketneus", new Vorm().draai([[0.01, 0], [8.500, 0], [6.2, 12], [0.01, 24]], 32).draaiX(90), `lak:${ROOD}`, { x: 531, y: 515, z: PLAAT + 13 });
  zet("raketraam", new Vorm().draai([[4.500, 0], [4.500, 1.4], [0.01, 2]], 24), "lak:#4aa8ff", { x: 531, y: 532, z: PLAAT + 23.500 });
  for (const s of [-1, 1]) zet(`raketvin${s}`, new Vorm().plaat([[0, 0], [s * 11, 14], [s * 11, 24], [0, 18]].map(([a, b]) => [a, b]), -1.2, 1.2), `lak:${ROOD}`, { x: 531 + s * 8, y: 540, z: PLAAT + 13 });
  zet("zwaaivoet", new Vorm().draai([[13, 0], [13, 5], [0.01, 5]], 32), "Zwart", { x: 531, y: 372, z: PLAAT });
  zet("zwaailicht", new Vorm().draai([[11.500, 0], [11.500, 12], [8, 20], [0.01, 23]], 32), "glas:#ff2a3c", { x: 531, y: 372, z: PLAAT + 5 });

  // Het dak van het pianogat is een klavier
  beelden.toetsen = doek(56, 20, (c) => { c.fillStyle = "#fffdf4"; c.fillRect(0, 0, 56, 20); c.fillStyle = "#15131f"; for (let i = 1; i < 10; i++) { c.fillRect(5.6 * i - 0.35, 0, 0.7, 20); if (![3, 7].includes(i)) c.fillRect(5.6 * i - 1.8, 0, 3.6, 12); } }, 12);
  const P = [446, 440, 470, 500];
  zet("piano", new Vorm().blok(P[0] + 1, P[1], HOOG, P[2], P[3], HOOG + 7).blok(P[2] - 5, P[1], HOOG + 7, P[2], P[3], HOOG + 24), "lak:#10101c");
  zet("toetsen", new Vorm().vlak([P[0] + 1, P[1] + 2, HOOG + 7.2], [P[0] + 1, P[3] - 2, HOOG + 7.2], [P[2] - 5, P[3] - 2, HOOG + 7.2], [P[2] - 5, P[1] + 2, HOOG + 7.2]), "Beeld", { beeld: "toetsen" });

  // Gokkast boven zijn gat
  staand("gokkast", { x: 410, y: 566, z: HOOG + 1, b: 50, h: 34, helt: 50, dik: 6, rand: "Chroom", vorm: [[8, 0], [42, 0], [50, 8], [50, 34], [0, 34], [0, 8]], scherp: 10, teken(c) {
    c.fillStyle = ROOD; c.fillRect(0, 0, 50, 34); c.fillStyle = GEEL; c.beginPath(); c.roundRect(4, 6, 42, 23, 3); c.fill();
    for (let i = 0; i < 3; i++) { c.fillStyle = "#fffdf4"; c.beginPath(); c.roundRect(6.4 + i * 12.8, 8.500, 11.6, 18, 2); c.fill(); tekst(c, "7", 12.2 + i * 12.8, 18.2, 15, "#e0202c"); }
  } });

  // De linker helling is blauw met gele randen, tot waar de draadbaan begint
  const pad = [[255, 410, 0], [255, 360.5, 15.5], [255, 311, 37.2], [255, 260, 55.8], [255, 200, 62], [268, 140, 64], [305, 98, 66], [370, 74, 66]], fijn = [], q = (j) => pad[Math.max(0, Math.min(pad.length - 1, j))];
  for (let i = 0; i < 6; i++) for (let k = i ? 0 : 1; k < 10; k++) { const t = k / 10, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; fijn.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
  const haaks = fijn.map((_, i) => { const a = fijn[Math.max(0, i - 1)], b = fijn[Math.min(fijn.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), v = new Vorm(), g = new Vorm();
  const p = (i, u, h) => [fijn[i][0] + haaks[i][0] * u, fijn[i][1] + haaks[i][1] * u, fijn[i][2] + h];
  for (let i = 1; i < fijn.length; i++) { v.vlak(p(i - 1, -22, 1.6), p(i - 1, 22, 1.6), p(i, 22, 1.6), p(i, -22, 1.6)); for (const s of [-1, 1]) g.vlak(p(i - 1, s * 20 - 3, 1.9), p(i - 1, s * 20 + 3, 1.9), p(i, s * 20 + 3, 1.9), p(i, s * 20 - 3, 1.9)); }
  zet("loper", v, "dof:#2458d8"); zet("loperrand", g, `dof:${GEEL}`);
}
