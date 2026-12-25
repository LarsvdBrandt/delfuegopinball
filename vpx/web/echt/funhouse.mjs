// FunHouse: een houten buiksprekerspop met een open mond, het valluik, het sterrenblok en ballonnen.
export function speelgoed({ zet, wand, lamp, Vorm, TAU, PLAAT, HOOG, beelden, doek, staand }) {
  const bol = (r, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [Math.max(0.01, r * Math.cos(a)), r * Math.sin(a)]; });
  /** Bol die in drie richtingen uitgerekt is. */
  const ei = (a, b, c, n = 28) => { const q = new Vorm().draai(bol(1, 18), n); for (const p of q.punten) { p[0] *= a; p[1] *= b; p[2] *= c; p[3] /= a; p[4] /= b; p[5] /= c; const l = Math.hypot(p[3], p[4], p[5]); p[3] /= l; p[4] /= l; p[5] /= l; } return q; };
  const HOUT = "dof:#d9a064", DONKER = "dof:#9c5f2c", INKT = "lak:#14101f";

  // De pop: rond houten hoofd, achterover, zodat zijn gezicht naar de speler kijkt
  const C = [402, 276, 62], op = (x, y, z) => ({ x: C[0] + x, y: C[1] + y, z: C[2] + z });
  zet("kop", ei(47, 44, 46, 40), HOUT, op(0, 0, 0));
  // Hoed: een hoge strohoed met strepen, achterover zodat je de band ziet
  const hoed = (naam, p, mat, o = {}) => zet(naam, new Vorm().draai(p, 48).draaiX(52), mat, { ...op(0, -20, 26), ...o });
  hoed("hoedrand", [[0.01, 0], [49, 0], [51, 2], [49, 4], [0.01, 4]], "lak:#1b4fb8"); hoed("hoedbol", [[33, 4], [31, 38], [28, 41], [0.01, 41]], "lak:#fff3d8");
  for (const [i, h] of [[0, 5], [1, 17], [2, 29]]) hoed(`hoedband${i}`, [[33.6 - h * 0.06, h], [33.4 - (h + 6) * 0.06, h + 6], [31, h + 6], [31, h]], "lak:#e02f35");
  for (const s of [-1, 1]) {
    zet(`oog${s}`, ei(9.5, 6, 9.5), "lak:#fffdf6", op(s * 16, 33, 20)); zet(`pupil${s}`, ei(4.6, 3.4, 4.6), INKT, op(s * 16 - 2, 38.4, 20.4));
    zet(`brauw${s}`, new Vorm().buis([[-9, 0, 0], [0, 1.6, 3.4], [9, 0, 0]], 2.1, 8), DONKER, op(s * 16.5, 30, 33));
    zet(`wang${s}`, ei(8.5, 4, 8), "dof:#e8604c", op(s * 27, 33.5, 1)); zet(`oor${s}`, ei(5, 9, 11), HOUT, op(s * 47, 2, 6));
    zet(`naad${s}`, new Vorm().buis([[s * 15, 41.6, -8], [s * 15.6, 39, -20], [s * 14.6, 33, -32]], 0.9, 6), DONKER, op(0, 0, 0));
  }
  zet("neus", ei(6.8, 6.8, 6.8), "lak:#e02f35", op(0, 45, 8));
  // Mond open, met een houten kaak die naar beneden klapt
  zet("mond", ei(15, 6, 10), INKT, op(0, 38.5, -14)); zet("lip", new Vorm().buis([[-15, 40, -8], [-8, 44, -5.500], [0, 45, -5], [8, 44, -5.500], [15, 40, -8]], 2, 8), "lak:#c5262f", op(0, 0, 0));
  zet("kaak", new Vorm().blok(-14, 28, -33, 14, 42, -22), HOUT, op(0, 0, 0)); zet("onderlip", new Vorm().buis([[-13, 42, -22.500], [0, 43.5, -21.5], [13, 42, -22.500]], 2, 8), "lak:#c5262f", op(0, 0, 0));
  lamp("gi", 372, 372, 74, "#ffe2b8", 0.55);

  // Het luik zelf staat open, achter het gat
  staand("luikdeur", { x: 452, y: 352, z: 4, b: 42, h: 34, draai: -24, helt: 30, dik: 3, rand: "lak:#6d3a14", scherp: 8, teken(c) { c.fillStyle = "#a9652c"; c.fillRect(0, 0, 42, 34); c.fillStyle = "#8a4d1e"; for (let i = 1; i < 5; i++) c.fillRect(i * 8.4 - 0.5, 0, 1, 34); c.fillStyle = "#e0a22b"; c.fillRect(3, 6, 36, 4); c.fillRect(3, 24, 36, 4); c.strokeStyle = "#ffcf33"; c.lineWidth = 2.4; c.beginPath(); c.arc(21, 17, 4.5, 0, 7); c.stroke(); } });

  // Het sterrenblok onder de bumpers
  const blok = [[442, 700], [458, 677], [491, 677], [483, 732], [450, 741]];
  beelden.sterren = doek(60, 74, (c) => { c.translate(-436, -672); c.fillStyle = "#1b4fb8"; c.fillRect(430, 666, 80, 90); for (const [x, y, r] of [[463, 692, 9], [479, 700, 6], [462, 718, 8], [476, 722, 5]]) { c.fillStyle = "#ffcf33"; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); } }, 8);
  wand("sterblok", blok, { h0: HOOG, h1: HOOG + 5, zij: "lak:#ffcf33", boven: "Plaat", beeldBoven: "sterren", uv: (x, y) => [(x - 436) / 60, (y - 672) / 74] });

  // Oranje paaltjes langs de trap
  for (const y of [291, 333, 375]) zet("trappaal", new Vorm().draai([[0.01, 0], [6.4, 0], [6.4, 12], [4.8, 18], [2.4, 21], [0.01, 21.600]], 24), "lak:#ff8a1f", { x: 77, y: y + 21, z: HOOG });

  // Ballonnen linksboven
  [[116, 172, "#e02f35", 56], [142, 150, "#ffcf33", 72], [128, 128, "#2f8dff", 62]].forEach(([x, y, k, h], i) => {
    zet(`ballon${i}`, ei(15, 15, 18.5), `lak:${k}`, { x, y, z: PLAAT + h }); zet(`knoop${i}`, new Vorm().draai([[2.6, 0], [0.8, 3.4], [0.01, 3.600]], 12), `lak:${k}`, { x, y, z: PLAAT + h - 20.500 });
    zet(`touw${i}`, new Vorm().buis([[x, y, PLAAT + h - 20], [(x + 128) / 2, (y + 190) / 2, PLAAT + h / 2 - 8], [128, 192, PLAAT - 20]], 0.7, 6), "Chroom");
  });
  lamp("gi", 130, 200, 110, "#ffe9cf", 0.4);
}
