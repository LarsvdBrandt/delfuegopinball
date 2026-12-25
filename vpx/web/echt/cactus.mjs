// Cactus Canyon: twee revolvers onderin, de trein op zijn rails schuin over het veld, de rots van de goudmijn, de saloon met de bandiet en de bank.
const bol = (r, n = 14, k = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [Math.max(0.01, r * Math.cos(a)), r * k * Math.sin(a)]; });
const ruis = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

export function speelgoed({ zet, wand, lamp, kaart, schroef, beelden, doek, Vorm, TAU, PLAAT, schoten, staand, tekst }, { staal = "metaal:#30333c", greep = "lak:#d9ceb4", stoom = "lak:#24282f" } = {}) {
  const hout = "dof:#8a4b26", balk = "dof:#6b3a20", goud = "metaal:#d8a13a", rood = "lak:#c8321f", ligt = (r, l) => new Vorm().draai([[0.01, -l / 2], [r, -l / 2], [r, l / 2], [0.01, l / 2]], 24);
  beelden.helling = doek(4, 4, () => {}); // deze hellingen zijn kaal plastic, zonder pijlen

  // De stad op platen links en rechts, waar de Quick Draw-doelen onder zitten
  for (const [k, s] of [["l", 1], ["r", -1]]) {
    const p = [[23, 527], [73, 592], [91, 674], [90, 690], [23, 715]].map(([x, y]) => [284 + (x - 284) * s, y]);
    kaart(`stad-${k}`, p);
    for (const [x, y] of [[31, 546], [82, 680]]) schroef(284 + (x - 284) * s, y);
  }

  // Twee revolvers: u loopt langs de loop naar de mond, v naar de kolf
  for (const s of [1, -1]) {
    const A = [88, 948], U = [0.53, -0.848], V = [0.848, 0.53], z = PLAAT + 11, op = (u, v) => [284 + (A[0] + U[0] * u + V[0] * v - 284) * s, A[1] + U[1] * u + V[1] * v];
    const deel = (n, vorm, mat) => zet(`revolver${s}-${n}`, vorm, mat), staaf = (u0, u1, v, r, dz = 0) => new Vorm().buis([[...op(u0, v), z + dz], [...op(u1, v), z + dz]], r, 20);
    const plat = (p, d, dz = 0) => new Vorm().plaat(p.map(([u, v]) => op(u, v)), z + dz - d / 2, z + dz + d / 2);
    const schijf = (u, r, dz = 0) => { const a = Math.atan2(U[1], U[0] * s), v = new Vorm().draai([[0.01, -0.8], [r, -0.8], [r, 0.8], [0.01, 0.8]], 24); for (const p of v.punten) for (const i of [0, 3]) { const [x, , h] = [p[i], p[i + 1], p[i + 2]]; p[i] = h; p[i + 2] = x; } return v.draaiZ((a * 180) / Math.PI).verplaats(...op(u, 0), z + dz); };
    deel("loop", staaf(20, 122, 0, 8, 2), staal); deel("mond", schijf(122, 8, 2), staal); deel("ziel", schijf(123, 4.2, 2), "Gat"); deel("stang", staaf(20, 92, 11, 3.8, 0), staal); deel("korrel", plat([[114, -1.2], [121, -1.2], [121, 1.2], [114, 1.2]], 10, 9), staal);
    deel("trommel", staaf(-16, 17, 1, 15), staal); deel("trommelkap", schijf(17.4, 15), staal); deel("trommelkap2", schijf(-16.4, 15), staal);
    for (let i = 0; i < 5; i++) { const a = ((i - 2) * 32 * Math.PI) / 180; deel(`groef${i}`, staaf(0, 16, 1 + Math.sin(a) * 15, 2.6, Math.cos(a) * 15), "Zwart"); }
    deel("frame", plat([[24, 12], [22, 17], [-18, 17], [-26, 27], [-42, 24], [-40, 8], [-34, -6], [-22, -12], [-17, -12], [-17, 12]], 13), staal);
    deel("haan", plat([[-26, -8], [-34, -6], [-44, -19], [-39, -21]], 6), staal);
    deel("beugel", new Vorm().buis(Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (i / 12); return [...op(-8 - Math.cos(a) * 14, 17 + Math.sin(a) * 15), z]; }), 1.9, 8), staal); deel("trekker", new Vorm().buis([[...op(-10, 17), z], [...op(-12, 24), z], [...op(-9, 29), z]], 1.6, 8), staal);
    deel("kolf", plat([[-26, 25], [-42, 22], [-55, 34], [-66, 56], [-70, 80], [-60, 86], [-46, 82], [-42, 62], [-34, 44]], 12), greep); deel("kolfrand", plat([[-25, 24], [-43, 21], [-56, 33], [-68, 56], [-72.4, 81], [-60, 88.6], [-44, 84], [-39.6, 62], [-32, 44]], 7), staal);
    schroef(...op(-50, 54), z + 6);
  }

  // De rails van de trein: een rechte lijn schuin over het veld, met de locomotief bovenaan
  const R = [[538, 312, 82], [86, 599, 42]], t = (k) => R[0].map((v, i) => v + (R[1][i] - v) * k), dx = R[1][0] - R[0][0], dy = R[1][1] - R[0][1], lang = Math.hypot(dx, dy), d = [dx / lang, dy / lang], naast = [-d[1], d[0]];
  for (const s of [-9, 9]) zet(`rail-trein${s}`, new Vorm().buis([t(0), t(1)].map(([x, y, z]) => [x + naast[0] * s, y + naast[1] * s, z]), 3, 12), "Chroom");
  for (let i = 0; i <= 5; i++) { const [x, y, z] = t(0.01 + i * 0.196); zet(`biels${i}`, new Vorm().buis([[x - naast[0] * 11, y - naast[1] * 11, z - 2.4], [x + naast[0] * 11, y + naast[1] * 11, z - 2.4]], 1.3, 6), "Staal"); }
  for (const [k, z0] of [[0.02, PLAAT], [0.985, PLAAT]]) { const [x, y, z] = t(k); zet(`stut${k}`, new Vorm().buis([[x, y, z0 - 28], [x, y, z - 2]], 2.2, 10), "Chroom"); }
  const G = 1.36, L = t(0.13), draai = (Math.atan2(dy, dx) * 180) / Math.PI - 180, rij = (n, x, y, h, v, mat) => { const r = (draai * Math.PI) / 180, [a, b] = [x * G, y * G]; for (const p of v.punten) for (const i of [0, 1, 2]) p[i] *= G; zet(n, v, mat, { x: L[0] + a * Math.cos(r) - b * Math.sin(r), y: L[1] + a * Math.sin(r) + b * Math.cos(r), z: L[2] + 2 + a * 0.07 + h * G, draai }); };
  rij("lok-ketel", -10, 0, 16, new Vorm().buis([[-24, 0, 0], [18, 0, 0]], 10, 22), stoom); rij("lok-neus", -34, 0, 16, new Vorm().buis([[-2, 0, 0], [2, 0, 0]], 10.8, 22), goud); rij("lok-neus2", -36, 0, 16, new Vorm().draai(bol(8.8, 10, 0.4), 20), stoom);
  for (const x of [-22, -6]) rij(`lok-band${x}`, x, 0, 16, new Vorm().buis([[-1.4, 0, 0], [1.4, 0, 0]], 10.7, 22), goud);
  rij("lok-pijp", -27, 0, 23, new Vorm().draai([[3.6, 0], [3.6, 11], [8, 19], [8, 22], [5, 22], [0.01, 15]], 22), stoom); rij("lok-bel", -13, 0, 25, new Vorm().draai([[5, 0], [4.4, 5], [0.01, 8.6]], 18), goud);
  rij("lok-cabine", 17, 0, 2, new Vorm().blok(-11, -12, 0, 11, 12, 31), rood); rij("lok-dak", 17, 0, 33, new Vorm().blok(-14, -15, 0, 14, 15, 3), stoom); rij("lok-bak", -4, 0, 0, new Vorm().blok(-31, -8, 0, 32, 8, 5), rood);
  rij("lok-schuif", -38, 0, 0, new Vorm().plaat([[-9, 0], [4, -11], [4, 11]], 0, 7), rood);
  for (const x of [-26, -10, 12]) for (const s of [-1, 1]) rij(`lok-wiel${x}${s}`, x, s * 11, 5.4, ligt(x > 0 ? 8.4 : 6.2, 3).draaiX(90), goud);

  // Het stationnetje aan het eind van het spoor
  const S = { x: 86, y: 597, z: 40, draai };
  zet("station", new Vorm().blok(-15, -11, 0, 15, 11, 17), "dof:#e9c98a", S); zet("station-dak", new Vorm().vlak([-19, 14, 14], [19, 14, 14], [19, 0, 28], [-19, 0, 28]).vlak([19, -14, 14], [-19, -14, 14], [-19, 0, 28], [19, 0, 28]), "dof:#8f3a22", S);

  // De rots van de goudmijn, met een houten poort naar voren
  const M = schoten.mijn, rots = (n, x, y, z, a, b, h, nr, mat) => {
    const v = new Vorm(), N = 13, K = 5, p = (k, i) => { const w = (Math.PI / 2) * (k / K), g = (i / N) * TAU, s = 1 + (ruis(nr + k * 31 + (i % N) * 7) - 0.5) * 0.3; return [Math.cos(w) * a * s * Math.cos(g), Math.cos(w) * b * s * Math.sin(g), Math.sin(w) * h * (1 + (ruis(nr + 90 + k * 17 + (i % N) * 5) - 0.5) * 0.25)]; };
    for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) v.vlak(p(k, i + 1), p(k, i), p(k + 1, i), p(k + 1, i + 1));
    zet(n, v, mat, { x, y, z });
  };
  wand("rotsplaat", [[-38, -46], [-10, -60], [28, -54], [36, -18], [34, 4], [-34, 4]].map(([x, y]) => [M.x + x, M.y + y]), { h0: PLAAT - 2, h1: PLAAT + 1, zij: balk, boven: balk });
  rots("rots1", M.x - 3, M.y - 38, PLAAT, 44, 30, 46, 1, "dof:#8a5c34"); rots("rots2", M.x - 24, M.y - 23, PLAAT, 23, 18, 32, 2, "dof:#a06c3e"); rots("rots3", M.x + 21, M.y - 25, PLAAT, 21, 18, 34, 3, "dof:#7c5230");
  staand("mijn", { x: M.x, y: M.y + 4, z: PLAAT - 5, b: 74, h: 21, helt: 22, dik: 3, rand: balk, teken(c) { c.fillStyle = "#8a4b26"; c.fillRect(0, 0, 74, 21); c.strokeStyle = "#5a2c16"; c.lineWidth = 1.2; for (const y of [7, 14]) { c.beginPath(); c.moveTo(0, y); c.lineTo(74, y); c.stroke(); } tekst(c, "GOLD MINE", 37, 11, 12, "#ffd860"); } });
  for (const s of [-1, 1]) zet(`mijnpaal${s}`, new Vorm().blok(-3.4, -3.4, 0, 3.4, 3.4, PLAAT + 10), hout, { x: M.x + s * 30, y: M.y + 1 });
  lamp("vuur", M.x, M.y + 2, 20, "#ffb648", 0.5);

  // De saloon: de bandiet boven zijn klapdeuren
  const B = [381, 214], q = (n, x, y, h, v, mat) => zet(`bart-${n}`, v, mat, { x: B[0] + x, y: B[1] + y, z: h });
  wand("saloonvloer", [[331, 262], [331, 182], [342, 150], [381, 128], [420, 150], [431, 182], [431, 262]], { h0: PLAAT - 4, h1: PLAAT, zij: balk, boven: hout });
  staand("saloon", { x: B[0], y: 268, z: 12, b: 100, h: 34, helt: 12, dik: 3, rand: balk, vorm: [[0, 12], [14, 12], [14, 0], [86, 0], [86, 12], [100, 12], [100, 34], [0, 34]], teken(c) {
    c.fillStyle = "#c8321f"; c.fillRect(0, 0, 100, 34); c.fillStyle = "#e9b04a"; c.fillRect(0, 12, 100, 3); c.fillStyle = "#8f2114"; for (let x = 4; x < 100; x += 8) c.fillRect(x, 16, 1.6, 18);
    c.fillStyle = "#fff1d6"; c.beginPath(); c.roundRect(18, 2.6, 64, 17, 3); c.fill(); tekst(c, "SALOON", 50, 11.6, 14.5, "#8f2114");
  } });
  q("lijf", 0, 0, PLAAT, new Vorm().draai([[0.01, 0], [30, 0], [32, 12], [22, 25], [0.01, 27]], 28), "dof:#33262a");
  q("kop", 0, 3, 72, new Vorm().draai(bol(18, 14, 1.05), 28), "dof:#d99a68"); q("doek", 0, 4, 50, new Vorm().draai([[0.01, 0], [14, 0], [19.4, 9], [19.6, 20], [0.01, 20.6]], 28), "dof:#c8321f");
  for (const s of [-1, 1]) { q(`oog${s}`, s * 6.6, 19.6, 76, new Vorm().draai(bol(3.8), 14), "lak:#ffffff"); q(`pupil${s}`, s * 6.2, 22.6, 75.4, new Vorm().draai(bol(1.9), 12), "lak:#1a0c08"); }
  const hoed = (n, v, mat) => q(n, 0, -4, 82, v.draaiX(22), mat);
  hoed("rand", new Vorm().draai([[0.01, 0], [30, 2.4], [34, 6], [31.6, 7.4], [0.01, 4]], 36, (a) => 1 + 0.1 * Math.cos(2 * a)), "dof:#211b20"); hoed("bol", new Vorm().draai([[18, 2], [17, 20], [12, 26], [0.01, 22]], 30), "dof:#211b20"); hoed("lint", new Vorm().draai([[18.9, 4], [18.4, 10]], 30), rood);
  lamp("gi", B[0], B[1] + 60, 80, "#ffe0b0", 0.5);

  // De bank, op een plaat boven de rechter lus
  const K = { x: 466, y: 240, draai: 24 }, steen = beelden.steen = doek(60, 30, (c) => { c.fillStyle = "#7a5b16"; c.fillRect(0, 0, 60, 30); c.fillStyle = "#e2b13c"; for (let j = 0; j < 5; j++) for (let i = -1; i < 6; i++) c.fillRect(i * 12 + (j % 2) * 6 + 0.7, j * 6 + 0.7, 10.6, 4.6); }, 6), uv = Object.fromEntries(["voor", "achter", "links", "rechts"].map((z) => [z, [0, 0, 1, 1]]));
  if (steen) zet("bank", new Vorm().blok(-29, -20, PLAAT, 29, 20, PLAAT + 24, uv), "Beeld", { ...K, beeld: "steen" });
  zet("bankrand", new Vorm().blok(-32, -23, PLAAT + 24, 32, 23, PLAAT + 28), "lak:#f0c95a", K); zet("bankdak", new Vorm().blok(-26, -17, PLAAT + 28, 26, 17, PLAAT + 29.5), "lak:#7a4fa8", K);
  const a = (K.draai * Math.PI) / 180, voor = [K.x - Math.sin(a) * 22, K.y + Math.cos(a) * 22];
  staand("bankbord", { x: voor[0], y: voor[1], z: PLAAT + 6, b: 46, h: 17, helt: 10, draai: K.draai, dik: 2, rand: balk, teken(c) { c.fillStyle = "#1f5a34"; c.fillRect(0, 0, 46, 17); tekst(c, "BANK", 23, 9, 14, "#fff1d6"); } });

  // De bierpul achter zijn doel
  const P = { x: schoten.kroes.x, y: schoten.kroes.y - 18 }, pul = (n, v, mat, z, x = 0) => { for (const p of v.punten) for (const i of [0, 1, 2]) p[i] *= 1.3; zet(n, v, mat, { x: P.x + x, y: P.y, z: z * 1.3 }); };
  pul("pul", new Vorm().draai([[0.01, 0], [10.4, 0], [11, 3], [10, 6], [10.8, 28], [0.01, 28]], 24), "lak:#f0a21c", 4); pul("pul-schuim", new Vorm().draai([[11.6, 0], [12.6, 3.4], [9.4, 8], [0.01, 9.6]], 24), "dof:#fff6e4", 32);
  for (const z of [6, 28]) pul(`pul-band${z}`, new Vorm().draai([[10.8, 0], [12, 0.6], [12, 3], [10.8, 3.6]], 24), "metaal:#cfd6e0", z);
  pul("pul-oor", new Vorm().buis(Array.from({ length: 9 }, (_, i) => { const g = -1.4 + (i / 8) * 2.8; return [10 + 8 * Math.cos(g), 0, 9 * Math.sin(g)]; }), 1.9, 8), "metaal:#cfd6e0", 20);

  // De lasso rechtsboven, waar de afgeschoten bal langs komt
  const touw = Array.from({ length: 49 }, (_, i) => { const g = (i / 48) * TAU; return [506 + 32 * Math.cos(g), 166 + 32 * Math.sin(g), PLAAT + 6 + 4 * Math.sin(g * 2)]; });
  zet("lasso", new Vorm().buis(touw, 4, 10), "Touw");
}
