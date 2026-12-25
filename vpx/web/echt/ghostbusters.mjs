// Ghostbusters (Pro): de paarse stad boven de bumpers, de rode brandweerkazerne, de rails op de linker helling, de zwarte slang, een slijmspook van onszelf, de drie ballen bij de bibliotheek en de losse bal bij de boeken.
const bol = (r, n = 14, k = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [Math.max(0.01, r * Math.cos(a)), r * k * Math.sin(a)]; });
const glad = (p, n = 8) => { const uit = [], at = (i) => p[Math.max(0, Math.min(p.length - 1, i))]; for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; uit.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } uit.push(p.at(-1)); return uit; };

export function speelgoed({ zet, lamp, kaart, schroef, Vorm, doek, beelden, PLAAT, tekst }) {
  beelden.helling = doek(64, 8, (c) => { c.fillStyle = "rgba(214,224,255,.2)"; c.fillRect(0, 0, 64, 8); c.fillStyle = "rgba(240,244,255,.5)"; c.fillRect(0, 0, 5, 8); c.fillRect(59, 0, 5, 8); }); // doorzichtig plastic, met lichte randen

  // De stad: paarse torens met gele ramen, op een plaat boven de bumpers
  beelden.stad = doek(200, 140, (c) => {
    c.fillStyle = "#5b45bf"; c.fillRect(0, 0, 100, 140); c.fillStyle = "#4a37a3"; for (let x = 0; x < 100; x += 25) c.fillRect(x, 0, 4, 140);
    const aan = [1, 0, 1, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0]; for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) { c.fillStyle = aan[r * 4 + k] ? "#ffd84a" : "#3a2b86"; c.fillRect(8 + k * 25, 10 + r * 26, 12, 14); }
    c.fillStyle = "#7a63dc"; c.fillRect(100, 0, 100, 140); c.strokeStyle = "#5b45bf"; c.lineWidth = 7; c.strokeRect(108, 8, 84, 124);
  });
  const toren = (n, x0, y0, x1, y1, z0, z1) => { const k = Math.min(1, (z1 - z0) / 60), zij = [0.01, 0, 0.49, k]; zet(`stad-${n}`, new Vorm().blok(x0, y0, z0, x1, y1, z1, { voor: zij, links: zij, rechts: zij, boven: [0.51, 0.02, 0.99, 0.98] }), "Beeld", { beeld: "stad" }); };
  const S = 46;
  zet("stad-plaat", new Vorm().plaat([[302, 186], [420, 170], [432, 186], [430, 246], [410, 252], [374, 252], [346, 238], [302, 234]], S - 4, S), "lak:#46349c");
  for (const [x, y] of [[312, 226], [420, 182], [420, 242]]) zet(`stad-poot${x}${y}`, new Vorm().buis([[x, y, 0], [x, y, S]], 2.4, 10), "Chroom");
  [[304, 190, 326, 208, 66], [328, 186, 350, 206, 60], [352, 182, 374, 202, 68], [378, 176, 402, 196, 58], [405, 174, 426, 196, 72], [306, 211, 324, 230, 82], [327, 209, 349, 232, 102], [352, 205, 370, 228, 80], [406, 199, 426, 218, 80], [376, 230, 392, 248, 66], [396, 222, 412, 246, 92], [415, 222, 429, 242, 74]].forEach(([x0, y0, x1, y1, z], i) => toren(i, x0, y0, x1, y1, S, z));
  // De hoge torens linksachter, achter de bumper langs
  zet("stad-plaat2", new Vorm().plaat([[238, 108], [312, 104], [316, 150], [304, 158], [302, 190], [318, 200], [306, 214], [292, 158], [246, 154]], S - 4, S - 0.2), "lak:#46349c"); for (const [x, y] of [[246, 114], [250, 150]]) zet(`stad-poot${x}${y}`, new Vorm().buis([[x, y, 0], [x, y, S]], 2.4, 10), "Chroom");
  [[242, 112, 262, 132, 122], [264, 108, 288, 130, 142], [290, 108, 311, 128, 112], [244, 134, 262, 152, 92], [264, 132, 284, 152, 106], [286, 130, 302, 150, 84], [303, 131, 314, 148, 70]].forEach(([x0, y0, x1, y1, z], i) => toren(`l${i}`, x0, y0, x1, y1, S, z)); toren("top3", 269, 112, 283, 125, 142, 156); toren("top4", 246, 116, 257, 127, 122, 132);
  toren("top", 332, 213, 344, 226, 102, 116); zet("stad-spits", new Vorm().buis([[338, 219, 116], [338, 219, 136]], 1.1, 8), "Chroom"); zet("stad-licht", new Vorm().draai(bol(2.8), 12), "gloei:#ffd84a", { x: 338, y: 219, z: 137 });
  toren("top2", 399, 226, 409, 238, 92, 103); lamp("gi", 366, 268, 60, "#d9c8ff", 0.6);

  // De oude brandweerkazerne linksachter
  beelden.kazerne = doek(260, 200, (c) => {
    c.fillStyle = "#c42a22"; c.fillRect(0, 0, 260, 200); c.fillStyle = "#a01f1c"; for (let y = 6; y < 200; y += 12) for (let x = (y / 12) % 2 < 1 ? 0 : 13; x < 260; x += 26) c.fillRect(x, y, 24, 1.6);
    c.fillStyle = "#f3e7d2"; c.fillRect(0, 0, 260, 13); c.fillRect(0, 84, 260, 24);
    for (const x of [24, 84, 144, 204]) { c.fillStyle = "#f3e7d2"; c.fillRect(x - 5, 22, 42, 56); c.fillStyle = "#ffdf7a"; c.fillRect(x, 27, 32, 46); c.fillStyle = "#5a2a1c"; c.fillRect(x + 14, 27, 4, 46); c.fillRect(x, 47, 32, 4); }
    tekst(c, "FIRE STATION", 130, 96, 19, "#7d1512");
    c.fillStyle = "#f3e7d2"; c.fillRect(66, 116, 128, 84); c.fillStyle = "#4a3a78"; c.fillRect(74, 123, 112, 77); c.strokeStyle = "#8f7bd0"; c.lineWidth = 3; for (const y of [142, 161, 180]) { c.beginPath(); c.moveTo(74, y); c.lineTo(186, y); c.stroke(); } c.fillStyle = "#ffdf7a"; for (let i = 0; i < 4; i++) c.fillRect(80 + i * 27, 127, 20, 11);
    for (const x of [18, 208]) { c.fillStyle = "#f3e7d2"; c.fillRect(x, 120, 34, 80); c.fillStyle = "#4a2418"; c.fillRect(x + 5, 126, 24, 74); }
  });
  zet("kazerne", new Vorm().blok(-42, -30, 0, 42, 30, 66, { voor: [0, 0, 1, 1], links: [0, 0, 0.25, 1], rechts: [0.75, 0, 1, 1], boven: [0.42, 0.75, 0.44, 0.77] }), "Beeld", { beeld: "kazerne", x: 53, y: 106, z: 40, draai: 4 });
  zet("kazerne-rand", new Vorm().blok(-44, -32, 66, 44, 32, 70), "lak:#e23a2e", { x: 53, y: 106, z: 40, draai: 4 }); zet("kazerne-dak", new Vorm().blok(-37, -25, 70, 37, 25, 70.6), "dof:#4a3a78", { x: 53, y: 106, z: 40, draai: 4 }); zet("kazerne-kast", new Vorm().blok(-28, -16, 70, -8, 2, 82), "metaal:#a9a3c4", { x: 53, y: 106, z: 40, draai: 4 });
  zet("kazerne-lamp", new Vorm().draai([[8, 0], [8, 7], [5.6, 12], [0.01, 14]], 22), "gloei:#ff4fb4", { x: 71, y: 100, z: 111 });

  // De rails op de linker helling
  const s = Math.sin(-0.17), k = Math.cos(-0.17), op = (d, z) => [185 + s * d, 330 - k * d, z], pad = glad([op(0, 0), op(56, 14), op(112, 33.6), op(170, 50.4), [142, 74, 68]], 7), kant = (i, u, dz) => { const a = pad[Math.max(0, i - 1)], b = pad[Math.min(pad.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [pad[i][0] - ((b[1] - a[1]) / l) * u, pad[i][1] + ((b[0] - a[0]) / l) * u, pad[i][2] + dz]; };
  for (const q of [-1, 1]) zet(`spoor${q}`, new Vorm().buis(pad.slice(1).map((_, i) => kant(i + 1, 8 * q, 3.4)), 1.3, 8), "lak:#ff9a3c");
  for (let i = 1; i < pad.length; i++) for (const t of [0, 0.5]) { const a = kant(i, -12, 2.2), b = kant(i, 12, 2.2), c = pad[i + 1] ?? pad[i], d = [0, 1, 2].map((j) => (c[j] - pad[i][j]) * t); zet(`biels${i}${t}`, new Vorm().buis([a, b].map((p) => p.map((v, j) => v + d[j])), 1.7, 6), "dof:#8a4a24"); }

  // De zwarte slang achter het spook
  const slang = glad([[196, 112, 44], [192, 146, 56], [204, 186, 60], [222, 224, 58], [234, 252, 52]], 9); zet("slang", new Vorm().buis(slang, 8, 18), "lak:#26232f");
  slang.forEach((p, i) => { if (i % 2) return; const b = slang[Math.min(slang.length - 1, i + 1)], a = slang[Math.max(0, i - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.7; zet(`slang-ring${i}`, new Vorm().buis([p, p.map((v, j) => v + (b[j] - a[j]) / l)], 9.6, 18), "lak:#4d4960"); });
  zet("slang-kast", new Vorm().blok(-15, -13, 0, 15, 13, 22), "lak:#1d1a26", { x: 240, y: 262, z: 40, draai: -14 }); zet("slang-kast2", new Vorm().blok(-11, -9, 22, 11, 9, 24), "metaal:#5c5870", { x: 240, y: 262, z: 40, draai: -14 });

  // Het slijmspook van onszelf: een druppel met twee grote ogen, twee armpjes en een sliert eronder
  const G = { x: 250, y: 296, z: 50, draai: -8 }, slijm = "plastic:#3fdc3a", g = (n, v, mat = slijm) => zet(`spook-${n}`, v, mat, G);
  zet("spook-arm", new Vorm().buis([[240, 268, 54], [246, 282, 62], [250, 292, 66]], 1.6, 8), "Chroom");
  g("lijf", new Vorm().draai([[0.01, -14], [5, -13], [11, -6], [15.5, 3], [17, 12], [15, 21], [9.5, 27.5], [0.01, 30]], 32));
  for (const q of [-1, 1]) { g(`hand${q}`, new Vorm().buis(glad([[14 * q, 2, 9], [21 * q, 7, 12], [26 * q, 10, 20]], 5), 4, 12)); g(`vuist${q}`, new Vorm().draai(bol(5.4), 16).verplaats(27 * q, 10.5, 22)); g(`oog${q}`, new Vorm().draai(bol(5.6), 18).verplaats(6.4 * q, 11.5, 19), "lak:#ffffff"); g(`pupil${q}`, new Vorm().draai(bol(2.5), 12).verplaats(6.4 * q, 16.4, 19.5), "Zwart"); }
  g("mond", new Vorm().draai(bol(6.6, 14, 0.62), 20).verplaats(0, 14.2, 7), "lak:#4a1040"); g("tong", new Vorm().draai(bol(3.6, 12, 0.5), 16).verplaats(0, 18.6, 5), "lak:#ff6f8f");
  for (const [x, y, r] of [[-8, 5, 3], [7, 6, 3.4], [0, -8, 3]]) g(`drup${x}`, new Vorm().draai(bol(r, 12, 1.8), 14).verplaats(x, y, -13));
  lamp("gi", 250, 330, 60, "#8dff8a", 0.7);

  // De drie ballen op rij links, en de losse bal in de gang bij de boeken
  for (const [x, y] of [[95, 526], [87.4, 503], [80, 480]]) zet(`bal${y}`, new Vorm().draai(bol(12, 24), 36), "Chroom", { x, y, z: 12 });
  zet("bal-boek", new Vorm().draai(bol(12, 24), 36), "Chroom", { x: 355.6, y: 378, z: 12 });
  const boek = (n, x, y, z, b, d, h, kleur, draai) => { const o = { x, y, z, draai }; zet(`boek${n}`, new Vorm().blok(-b / 2, -d / 2, 0, b / 2, d / 2, h), `lak:${kleur}`, o); zet(`boek${n}-blad`, new Vorm().blok(-b / 2 + 1, d / 2 - 1.6, 1.2, b / 2 - 1, d / 2 + 0.4, h - 1.2), "dof:#f6ecd4", o); };
  [["#c9443a", 0, 6], ["#e8b23c", -9, 5], ["#3f8f6a", 7, 6], ["#4b6fd0", -4, 5], ["#8d4fb8", 10, 6], ["#d97a34", -6, 5]].reduce((z, [kleur, draai, h], i) => (boek(i, 352, 350 - i * 2.2, z, 32 - i * 1.6, 22 - i * 1.4, h, kleur, draai), z + h), 0);

  // De rode zwaailamp links achterin
  const Z = { x: 108, y: 20, z: PLAAT }; zet("zwaai-voet", new Vorm().draai([[11, 0], [11, 5], [0.01, 5]], 24), "Chroom", Z); zet("zwaai-glas", new Vorm().draai([[9.6, 5], [9.6, 18], [7, 24], [0.01, 26]], 26), "glas:#ff2a22", Z); zet("zwaai-kern", new Vorm().draai(bol(4.4), 14).verplaats(0, 0, 13), "gloei:#ff5a3c", Z);
}
