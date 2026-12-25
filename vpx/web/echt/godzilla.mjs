// Godzilla (Pro): het hoge gebouw waar de draadbanen doorheen lopen, de stalen helling, de hangbrug, een robot, de schotelantenne van de maser en een vliegende schotel. Alles van onszelf.
const bol = (r, n = 14, k = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [Math.max(0.01, r * Math.cos(a)), r * k * Math.sin(a)]; });
const glad = (p, n = 8) => { const uit = [], at = (i) => p[Math.max(0, Math.min(p.length - 1, i))]; for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; uit.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } uit.push(p.at(-1)); return uit; };

export function speelgoed({ zet, lamp, Vorm, doek, beelden, schoten }) {
  // Eén plaatje voor alle flats: links de gevel, rechts het dak
  beelden.flat = doek(200, 140, (c) => {
    c.fillStyle = "#33507f"; c.fillRect(0, 0, 100, 140); c.fillStyle = "#1d2c52"; for (let y = 0; y < 140; y += 20) c.fillRect(0, y, 100, 4);
    const aan = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1];
    for (let r = 0; r < 7; r++) for (let k = 0; k < 5; k++) { c.fillStyle = aan[r * 5 + k] ? "#ffd45a" : "#8fc4ee"; c.fillRect(7 + k * 18, r * 20 + 7, 13, 10); }
    c.fillStyle = "#222b45"; c.fillRect(100, 0, 100, 140); c.strokeStyle = "#4c5c85"; c.lineWidth = 4; c.strokeRect(105, 5, 90, 130);
    c.strokeStyle = "#ffd02e"; c.lineWidth = 5; c.beginPath(); c.arc(150, 92, 27, 0, 7); c.stroke(); c.beginPath(); c.moveTo(140, 79); c.lineTo(140, 105); c.moveTo(160, 79); c.lineTo(160, 105); c.moveTo(140, 92); c.lineTo(160, 92); c.stroke();
  });
  const zij = [0.01, 0, 0.49, 1], toren = (n, x0, y0, x1, y1, h, dak = [0.52, 0.6, 0.6, 0.98]) => zet(n, new Vorm().blok(x0, y0, 0, x1, y1, h, { voor: zij, links: zij, rechts: zij, boven: dak }), "Beeld", { beeld: "flat" });
  toren("gebouw", 190, 206, 276, 318, 122, [0.5, 0, 1, 1]);
  const vak = (n, a, mat) => zet(n, new Vorm().blok(...a), mat);
  vak("gebouw-luifel", [186, 312, 40, 280, 322, 45], "lak:#d9341c"); vak("gebouw-tank", [200, 214, 122, 222, 232, 134], "metaal:#9fb0c4"); vak("gebouw-kast", [240, 216, 122, 266, 230, 130], "metaal:#7c8ca3");
  zet("gebouw-mast", new Vorm().buis([[232, 222, 122], [232, 222, 152]], 1.2, 8), "Chroom"); zet("gebouw-licht", new Vorm().draai(bol(3.4), 14), "gloei:#ff3b28", { x: 232, y: 222, z: 154 });
  toren("flat-l", 122, 200, 162, 238, 56); toren("flat-r", 286, 150, 316, 214, 62);
  lamp("gi", 233, 352, 34, "#ffcf80", 0.7); lamp("gi", 300, 250, 100, "#bfe0ff", 0.35);

  // De stalen helling rechts
  const T = schoten["trap-r"], s = Math.sin(0.35), k = Math.cos(0.35), op = (d, z) => [428 + s * d, 325 - k * d, z], pad = glad([op(0, 0), op(56, 14.5), op(112, 34.8), op(170, 52.2), [508, 104, 64], [526, 52, 72]]), staal = new Vorm(), rand = new Vorm();
  const kant = (i, u, dz) => { const a = pad[Math.max(0, i - 1)], b = pad[Math.min(pad.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [pad[i][0] - ((b[1] - a[1]) / l) * u, pad[i][1] + ((b[0] - a[0]) / l) * u, pad[i][2] + dz]; };
  for (let i = 0; i < pad.length - 1; i++) { staal.vlak(kant(i, -25, 2.6), kant(i, 25, 2.6), kant(i + 1, 25, 2.6), kant(i + 1, -25, 2.6)); for (const q of [-1, 1]) { const w = [kant(i, 25.6 * q, 2), kant(i + 1, 25.6 * q, 2), kant(i + 1, 25.6 * q, 16), kant(i, 25.6 * q, 16)]; rand.vlak(...w).vlak(...[...w].reverse()); } }
  if (T) { zet("staal-bodem", staal, "metaal:#dde3e9"); zet("staal-rand", rand, "metaal:#dfe5ea"); }

  // De hangbrug achter zijn doel
  const B = [156, 372], rood = "lak:#e0381f", b = (n, x0, y0, z0, x1, y1, z1, mat) => zet(n, new Vorm().blok(x0, y0, z0, x1, y1, z1), mat, { x: B[0], y: B[1], draai: -14 });
  b("brug-dek", -34, -7, 22, 34, 7, 26, "lak:#4a4f5e"); for (const y of [-8, 6]) b(`brug-rand${y}`, -35, y, 24, 35, y + 2, 28, rood);
  for (const x of [-17, 17]) { for (const y of [-8, 5]) b(`brug-poot${x}${y}`, x - 2.2, y, 0, x + 2.2, y + 3.4, 52, rood); for (const z of [34, 47]) b(`brug-balk${x}${z}`, x - 2, -8, z, x + 2, 8, z + 4, rood); }
  for (const y of [-6.4, 6.6]) {
    const kabel = [[-35, y, 28], [-17, y, 51], [-8, y, 36], [0, y, 31], [8, y, 36], [17, y, 51], [35, y, 28]]; zet(`brug-kabel${y}`, new Vorm().buis(glad(kabel, 5), 1, 6), "Chroom", { x: B[0], y: B[1], draai: -14 });
    for (const [x, z] of [[-26, 39], [-8, 36], [0, 31], [8, 36], [26, 39]]) zet(`brug-hang${y}${x}`, new Vorm().buis([[x, y, 26], [x, y, z]], 0.6, 5), "Chroom", { x: B[0], y: B[1], draai: -14 });
  }

  // De robot: hoekig, met één rood oog en een kanon, op een sokkel in de rode hoek
  const R = [517, 404], G = 1.4, blik = "lak:#c3cfdb", donker = "lak:#56637c", rd = { x: R[0], y: R[1], z: 6, draai: 10 }, r = (n, a, mat) => zet(n, new Vorm().blok(...a.map((q) => q * G)), mat, rd);
  for (const q of [-1, 1]) { r(`rob-voet${q}`, [q * 10 - 7, -8, 0, q * 10 + 7, 10, 7], donker); r(`rob-been${q}`, [q * 10 - 4, -4, 7, q * 10 + 4, 4, 20], blik); r(`rob-schouder${q}`, [q * 20 - 5, -7, 38, q * 20 + 5, 7, 50], donker); }
  r("rob-lijf", [-15, -9, 18, 15, 9, 50], blik); r("rob-borst", [-10, 8, 24, 10, 10.4, 44], donker); r("rob-kop", [-10, -8, 52, 10, 9, 70], blik); r("rob-kin", [-7, 8, 53, 7, 12, 59], donker);
  r("rob-oog", [-8.4, 8.4, 62, 8.4, 10.4, 67], "gloei:#ff3b28"); r("rob-arm", [-24, -4, 20, -16, 4, 40], blik); r("rob-kam", [-2, -8, 70, 2, 7, 75], "lak:#ffd02e");
  zet("rob-kanon", new Vorm().buis([[20, 0, 36], [20, 17, 33]].map((p) => p.map((q) => q * G)), 6, 14), blik, rd); zet("rob-loop", new Vorm().buis([[20, 17, 33], [20, 21, 32.4]].map((p) => p.map((q) => q * G)), 8, 14), donker, rd);
  zet("rob-hart", new Vorm().draai([[0.01, 2.4], [6.4, 1.6], [7, 0]], 20).draaiX(-90).verplaats(0, 10.6 * G, 34 * G), "gloei:#ffd02e", rd);
  lamp("gi", R[0] - 30, R[1] + 50, 90, "#ffffff", 0.7);

  // De vliegende schotel boven het rode eiland
  const U = [420, 172, 66]; zet("ufo-paal", new Vorm().buis([[U[0], U[1], 0], U], 1.4, 8), "Chroom");
  const u = (n, profiel, mat, z = 0, aantal = 40) => zet(n, new Vorm().draai(profiel, aantal).draaiX(10), mat, { x: U[0], y: U[1], z: U[2] + z });
  u("ufo-onder", [[0.01, -7], [12, -6], [30, -0.5], [30.6, 1]], "metaal:#7f93aa"); u("ufo-boven", [[30.6, 1], [28, 3], [14, 8], [0.01, 9]], "metaal:#cfdae5"); u("ufo-koepel", [[13, 7.4], [12, 13], [8, 18], [0.01, 20]], "glas:#7fe0ff");
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; zet(`ufo-lamp${i}`, new Vorm().draai(bol(2.5, 8), 10), "gloei:#ffd02e", { x: U[0] + Math.cos(a) * 23, y: U[1] + Math.sin(a) * 22.6, z: U[2] + 5 + Math.sin(a) * 4 }); }

  // De maser: een schotelantenne op zijn wagen, naast het doel links
  const S = [44, 690]; zet("maser-wagen", new Vorm().blok(-13, -10, 0, 13, 10, 14), "lak:#4f6b34", { x: S[0], y: S[1], draai: -38 }); zet("maser-arm", new Vorm().buis([[S[0], S[1], 14], [S[0] + 2, S[1] - 2, 35]], 3, 10), "metaal:#5a6880");
  const D = { x: S[0] + 3, y: S[1] - 3, z: 36, draai: 42 }, schaal = (v) => v.draaiX(-24);
  zet("maser-schaal", schaal(new Vorm().draai([[0.01, 0], [9, 2.4], [17, 8.6], [17.8, 8.2], [9.4, 1], [0.01, -1.6]], 32)), "lak:#e6edf4", D); zet("maser-naald", schaal(new Vorm().buis([[0, 0, 0], [0, 0, 17]], 1.1, 8)), "Chroom", D); zet("maser-punt", schaal(new Vorm().draai(bol(3), 14).verplaats(0, 0, 18)), "gloei:#46c8ff", D);
}
