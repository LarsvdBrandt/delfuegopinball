// Mousin' Around!: doorzichtige hellingen met blauwe hoekstukken, het kastje in het midden, het muizengat rechts en een punt kaas in de krul.
export function speelgoed({ zet, wand, lamp, kaart, schroef, beelden, doek, Vorm, TAU, PLAAT, boog, schoten, staand, tekst }) {
  const inkt = "#121a4d", rood = "lak:#df2b22", geel = "#ffcb2b", blauw = "lak:#2456c8";
  // De hellingen zijn van helder plastic: een lichte waas met witte randen, zonder pijlen
  beelden.helling = doek(64, 64, (c) => { for (const [x, b, k] of [[0, 64, 0.1], [0, 4, 0.6], [60, 4, 0.6], [12, 3, 0.22]]) { c.fillStyle = `rgba(255,250,238,${k})`; c.fillRect(x, 0, b, 64); } });
  const kaas = (c, k) => { c.save(); c.scale(k, k); c.lineJoin = "round"; c.lineWidth = 3; c.strokeStyle = inkt; for (const [p, kleur] of [[[[0, 22], [46, 0], [50, 14], [50, 30], [0, 30]], geel], [[[0, 22], [46, 0], [50, 14]], "#ffe58a"]]) { c.beginPath(); p.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fillStyle = kleur; c.fill(); c.stroke(); } c.fillStyle = "#f2901c"; for (const [x, y, r] of [[16, 25, 2.6], [30, 23, 4], [43, 22, 3]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.restore(); };
  /** Liggend bord met een eigen tekening op de bovenkant. */
  const bord = (naam, [x, y], b, h, z, teken, zij) => {
    beelden[naam] = doek(b, h, teken, 6);
    wand(naam, [[x - b / 2, y - h / 2], [x + b / 2, y - h / 2], [x + b / 2, y + h / 2], [x - b / 2, y + h / 2]], { h0: z - 3, h1: z, zij, boven: "Plaat", beeldBoven: naam, uv: (u, v) => [(u - x) / b + 0.5, (v - y) / h + 0.5] });
  };

  // Rode platen: over MOUSE en de baan van de duwer, achter TRAP, en naast de steeg
  for (const [n, p, s] of [["links", [[24, 502], [60, 497], [101, 549], [105, 701], [102, 711], [24, 711]], [[34, 516], [92, 700]]], ["rechts", [[421, 412], [430, 334], [505, 489], [460, 479], [420, 574]], [[433, 356], [492, 478]]], ["steeg", [[496, 572], [545, 550], [545, 647], [486, 616]], [[536, 562], [536, 636]]]]) { kaart(`plaat-${n}`, p); for (const [x, y] of s) schroef(x, y); }

  // De blauwe hoekstukken over de driehoeken, open aan de kant waar de helling binnenkomt
  for (const s of [1, -1]) {
    const op = (u, v) => [284 + (114 + u * 0.82 - v * 0.57 - 284) * s, 828 + u * 0.57 + v * 0.82];
    wand(`hoek${s}`, [[-6, -10], [72, -10], [72, 62], [-6, 62], [-6, 41], [51, 41], [51, 11], [-6, 11]].map(([u, v]) => op(u, v)), { h0: PLAAT + 3, h1: PLAAT + 7, zij: blauw, boven: blauw });
    for (const [u, v] of [[8, 0], [61, 0], [61, 51], [8, 51]]) schroef(...op(u, v), PLAAT + 7);
  }

  // Het kastje boven de middelste helling: de bal keert erin om en glijdt naar voren weer weg
  const M = [278, 449];
  bord("kastje", M, 84, 66, 92, (c) => { c.fillStyle = geel; c.fillRect(0, 0, 84, 66); c.strokeStyle = inkt; c.lineWidth = 4; c.strokeRect(3, 3, 78, 60); tekst(c, "100.000", 42, 50, 17, inkt); c.translate(22, 10); kaas(c, 0.82); }, blauw);
  for (const s of [-1, 1]) wand(`kastzij${s}`, [[0, -31], [3, -31], [3, 29], [0, 29]].map(([u, v]) => [M[0] + s * (38 + u), M[1] + v]), { h0: 20, h1: 89, zij: rood, boven: rood });

  // Het muizengat: een rood bord met een boog, over de rechter helling heen
  const { x, y, hoek: a } = schoten["trap-r"], C = [x + Math.sin(a) * 24, y - Math.cos(a) * 24], rond = boog(41, 50, 28, 27, Math.PI, TAU, 18);
  staand("muizengat", { x: C[0], y: C[1], z: 0, b: 82, h: 84, draai: (a * 180) / Math.PI, helt: 14, dik: 3, rand: "lak:#8f1a18", vorm: [[6, 0], [76, 0], [82, 6], [82, 84], [69, 84], ...[...rond].reverse(), [13, 84], [0, 84], [0, 6]], teken(c) {
    c.fillStyle = "#df2b22"; c.fillRect(0, 0, 82, 84); c.strokeStyle = geel; c.lineWidth = 6; c.beginPath(); c.moveTo(13, 84); c.lineTo(13, 50); c.ellipse(41, 50, 28, 27, 0, Math.PI, TAU); c.lineTo(69, 84); c.stroke();
    tekst(c, "MOUSE HOLE", 41, 11, 11.5, "#fff8e8");
  } });
  lamp("gi", C[0], C[1] - 26, 40, "#ffd060", 0.6);

  // Bordje op de linkerbaan, waar de twee hellingen samenkomen
  bord("plaket", [53, 424], 66, 72, 88, (c) => { c.fillStyle = "#eef3fa"; c.fillRect(0, 0, 66, 72); c.fillStyle = "#df2b22"; c.strokeStyle = inkt; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 28; i++) { const g = (i / 28) * TAU, r = i % 2 ? 22 : 31; c.lineTo(33 + Math.cos(g) * r, 36 + Math.sin(g) * r); } c.closePath(); c.fill(); c.stroke(); c.translate(11, 23); kaas(c, 0.86); }, "glas:#dfe8f5");
  for (const [u, v] of [[26, 394], [80, 394], [26, 454], [80, 454]]) schroef(u, v, 88);

  // De punt kaas in de krul van de linker helling
  const K = [186, 250], hoek = [[-40, 15], [34, -26], [36, 17]].map(([u, v]) => [K[0] + u, K[1] + v]);
  beelden.kaas = doek(120, 60, (c) => { c.fillStyle = "#ffc928"; c.fillRect(0, 0, 120, 60); for (const [u, v, r] of [[14, 18, 7], [40, 40, 10], [62, 14, 6], [84, 34, 11], [108, 16, 7], [22, 48, 5], [104, 50, 6]]) { c.fillStyle = "#e08a0c"; c.beginPath(); c.arc(u, v, r, 0, 7); c.fill(); c.fillStyle = "#f2a51c"; c.beginPath(); c.arc(u + r * 0.2, v + r * 0.25, r * 0.78, 0, 7); c.fill(); } }, 4);
  wand("kaas", hoek, { h0: PLAAT + 2, h1: PLAAT + 34, zij: "Beeld", beeldZij: "kaas", boven: "lak:#ffdb62" });
  wand("korst", hoek.map(([u, v]) => [K[0] + (u - K[0]) * 1.04, K[1] + (v - K[1]) * 1.06]), { h0: PLAAT - 1, h1: PLAAT + 3, zij: rood, boven: rood });

  // Het zwaailicht achter TRAP
  const Z = { x: 440, y: 470, z: PLAAT };
  zet("zwaai-voet", new Vorm().draai([[0.01, 0], [15, 0], [15, 4], [0.01, 4]], 28), "Chroom", Z);
  zet("zwaai", new Vorm().draai([[12.5, 4], [12.5, 16], [10.6, 23], [6, 27.5], [0.01, 29]], 28), "glas:#ffd860", Z);
  lamp("gi", Z.x, Z.y + 4, PLAAT + 16, "#ffd87a", 0.5);
}
