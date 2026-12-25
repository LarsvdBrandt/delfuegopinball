// The Addams Family: de boekenkast, de elektrische stoel, de rode doos, een stoomlocomotief en trappen op de hellingen.
export function speelgoed({ zet, wand, lamp, Vorm, TAU, PLAAT, beelden, doek, staand }) {
  const INKT = "lak:#1a1220", HOUT = "dof:#7a4520", LICHT = "dof:#a4632c", GOUD = "Goud", ROOD = "lak:#c4222d";
  const bol = (r, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [Math.max(0.01, r * Math.cos(a)), r * Math.sin(a)]; });

  // De boekenkast, achterover zodat je de boeken ziet. De deur eronder is het doel zelf.
  const BOEK = ["#c4222d", "#d9a531", "#2f8a45", "#3f6fc4", "#e9dfc4", "#7d3a8a", "#e07a28"];
  staand("boekenkast", { x: 416, y: 326, z: PLAAT, b: 74, h: 72, draai: 19, helt: 34, dik: 12, rand: HOUT, scherp: 8, teken(c) {
    c.fillStyle = "#7a4520"; c.fillRect(0, 0, 74, 72); c.fillStyle = "#955728"; c.fillRect(1.5, 1.5, 71, 3); c.fillRect(1.5, 1.5, 3, 69);
    for (let rij = 0; rij < 3; rij++) { const y = 6 + rij * 22; c.fillStyle = "#24140e"; c.fillRect(6, y, 62, 18.5); let x = 7; for (let i = 0; x < 64; i++) { const k = (i * 5 + rij * 3) % 7, b = 4 + ((i * 7 + rij * 5) % 4), h = 13 + ((i * 3 + rij) % 4); if (rij === 1 && i === 6) { x += 7; continue; } if (x + b > 67.5) break; c.fillStyle = BOEK[k]; c.fillRect(x, y + 18.5 - h, b - 0.6, h); c.fillStyle = "rgba(255,240,200,.75)"; c.fillRect(x + 0.8, y + 18.5 - h + 3, b - 2.2, 1.4); x += b; } }
    c.fillStyle = "#d9a531"; c.fillRect(0, 69.4, 74, 2.6);
  } });
  lamp("gi", 418, 356, 78, "#ffdca0", 0.7);

  // De elektrische stoel, met niemand erin
  const S = { x: 231, y: 566, z: PLAAT };
  zet("zit", new Vorm().blok(-19, -14, 12, 19, 13, 16), LICHT, S); zet("kussen", new Vorm().blok(-14, -12, 16, 14, 10, 18), "dof:#3a1c10", S);
  for (const x of [-19, 19]) { zet("poot", new Vorm().blok(x - 2.4, 9, 0, x + 2.4, 13.5, 29), HOUT, S); zet("leuning", new Vorm().blok(x - 3.6, -14, 29, x + 3.6, 16, 32.5), LICHT, S); zet("riem", new Vorm().blok(x - 4.2, 4, 28.5, x + 4.2, 9, 33.4), INKT, S); }
  staand("rug", { x: S.x, y: S.y - 13, z: S.z + 6, b: 44, h: 58, helt: 28, dik: 5, rand: HOUT, scherp: 8, vorm: [[2, 6], [12, 0], [32, 0], [42, 6], [44, 58], [0, 58]], teken(c) {
    c.fillStyle = "#a4632c"; c.fillRect(0, 0, 44, 58); c.fillStyle = "#7a4520"; for (const x of [6, 36.5]) c.fillRect(x, 0, 1.5, 58); c.fillRect(0, 12, 44, 2);
    c.fillStyle = "#3a1c10"; c.beginPath(); c.roundRect(9.5, 17, 25, 30, 3); c.fill(); c.fillStyle = "#e2b23c"; for (const [x, y] of [[12, 19.5], [32, 19.5], [12, 44.5], [32, 44.5]]) { c.beginPath(); c.arc(x, y, 1.3, 0, 7); c.fill(); }
    c.fillStyle = "#ffd23e"; c.beginPath(); for (const [x, y] of [[25, 20], [16, 33], [21.5, 33], [18.5, 44], [28.5, 29.5], [23, 29.5], [27.5, 20]]) c.lineTo(x, y); c.fill();
  } });
  zet("helm", new Vorm().draai([[9, 0], [9.6, 1.4], [8.6, 6], [5.4, 9.5], [0.01, 11]], 30), "Chroom", { x: S.x, y: S.y - 33, z: S.z + 58 });
  zet("knop", new Vorm().draai([[0.01, 0], [2.2, 0], [2.2, 4], [0.01, 5]], 14), ROOD, { x: S.x, y: S.y - 33, z: S.z + 68 });

  // De rode doos waar de afgeschoten bal onderdoor gaat, met het deksel op een kier
  const D = { x: 448, y: 112, z: PLAAT + 4, draai: 36 };
  zet("doos", new Vorm().blok(-42, -30, 0, 42, 30, 34), ROOD, D); zet("binnen", new Vorm().blok(-38, -26, 33.5, 38, 26, 34.6), "lak:#120812", D);
  for (const [x, y] of [[-42, -30], [42, -30], [42, 30], [-42, 30]]) zet("hoek", new Vorm().blok(x - 3.4, y - 3.4, -0.5, x + 3.4, y + 3.4, 34.8), GOUD, D);
  zet("lijst", new Vorm().blok(-43.5, 28, 15, 43.5, 31.6, 19), GOUD, D); zet("slot", new Vorm().draai([[0.01, 0], [7, 0], [7, 2.6], [0.01, 3]], 24).draaiX(-90).verplaats(0, 31, 17), GOUD, D);
  zet("deksel", new Vorm().blok(-44, 0, 0, 44, 62, 6).draaiX(38).verplaats(0, -31, 34), ROOD, D); zet("dekselrand", new Vorm().blok(-45, 57, -1, 45, 63.5, 7).draaiX(38).verplaats(0, -31, 34), GOUD, D);
  lamp("gi", 452, 128, 96, "#ffd2a0", 0.6);

  // Stoomlocomotief achter het doel van de trein
  const T = { x: 199, y: 260, z: 3, draai: 33.5 }, wiel = (x, y, r) => zet("wiel", new Vorm().draai([[0.01, 0], [r, 0], [r, 2.4], [r - 2, 3], [0.01, 3]], 22).draaiX(-90).verplaats(x, y, r), ROOD, T);
  zet("onderstel", new Vorm().blok(-26, -9, 5, 27, 9, 10), INKT, T); zet("ketel", new Vorm().draai([[0.01, 0], [9, 0], [10, 1], [10, 38], [8, 41], [0.01, 42]], 28).draaiX(-90).draaiZ(-90).verplaats(-13, 0, 19), "lak:#343a4a", T);
  zet("hut", new Vorm().blok(-27, -11, 9, -11, 11, 36), ROOD, T); zet("hutdak", new Vorm().blok(-30, -13, 36, -9, 13, 39), INKT, T);
  zet("pijp", new Vorm().draai([[4, 0], [4, 9], [7, 15], [7, 17], [5, 17], [0.01, 16]], 22).verplaats(18, 0, 27), INKT, T); zet("koepel", new Vorm().draai([[4.6, 0], [4.6, 3], [3, 6], [0.01, 7]], 20).verplaats(3, 0, 27.5), GOUD, T);
  zet("koplamp", new Vorm().draai(bol(4)).verplaats(28, 0, 24), "gloei:#ffe6a0", T); zet("banden", [0, 14].reduce((v, x) => v.buis(Array.from({ length: 25 }, (_, i) => [x, 10.2 * Math.cos((i / 24) * TAU), 19 + 10.2 * Math.sin((i / 24) * TAU)]), 0.8, 6), new Vorm()), GOUD, T);
  for (const x of [-16, 0, 14]) { wiel(x, 12, 6.5); wiel(x, -9, 6.5); }
  zet("ruimer", new Vorm().plaat([[27, -9], [36, 0], [27, 9]], 2, 9), ROOD, T);

  // Leien dak over het eind van de middelste baan
  const dak = [[226, 164], [258, 134], [290, 164], [290, 216], [226, 216]];
  beelden.leien = doek(70, 90, (c) => { c.translate(-223, -130); c.fillStyle = "#1c5a37"; c.fillRect(220, 128, 80, 94); c.strokeStyle = "#48a566"; c.lineWidth = 1.5; for (let j = 0; j < 12; j++) for (let x = 218 + (j % 2) * 6; x < 300; x += 12) { c.beginPath(); c.arc(x, 134 + j * 8, 6, 0.15, Math.PI - 0.15); c.stroke(); } c.fillStyle = "#120d1a"; c.beginPath(); c.arc(258, 180, 13, 0, 7); c.fill(); c.fillStyle = "#ffd98a"; c.beginPath(); c.arc(258, 180, 10, 0, 7); c.fill(); c.fillStyle = "#120d1a"; c.fillRect(257, 169, 2, 22); c.fillRect(247, 179, 22, 2); c.fillStyle = "#fff6e4"; c.fillRect(224, 212, 70, 5); }, 8);
  wand("leien", dak, { h0: PLAAT + 1, h1: PLAAT + 6, zij: "lak:#120d1a", boven: "Plaat", beeldBoven: "leien", uv: (x, y) => [(x - 223) / 70, (y - 130) / 90] });

  // Traptreden op de twee hellingen: rood opzij, goud in het midden
  const trap = (naam, pad, half, mat) => {
    let over = 0; const v = new Vorm();
    for (let i = 1; i < pad.length; i++) { const [a, b] = [pad[i - 1], pad[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), [tx, ty] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      for (; over < l; over += 13) { const t = over / l, t2 = Math.min(1.1, (over + 6.5) / l), p = (q, u) => [a[0] + (b[0] - a[0]) * q - ty * u, a[1] + (b[1] - a[1]) * q + tx * u, a[2] + (b[2] - a[2]) * q + 2.6]; v.vlak(p(t, -half), p(t, half), p(t2, half), p(t2, -half)); }
      over -= l; }
    zet(naam, v, mat);
  };
  trap("trap-zij", [[185, 342, 14], [172, 324, 23], [162, 306, 32], [152, 286, 38], [145, 266, 42], [139, 247, 44.500], [135, 230, 46], [131, 215, 46.800]], 18, ROOD);
  trap("trap-midden", [[330, 316, 5], [330, 292, 12.500], [330, 270, 22], [330, 249, 30], [330, 205, 45], [328, 178, 50], [326, 158, 54]], 24, "lak:#d9a531");
}
