// Gilligan's Island: de vulkaan linksachter, het draaiende eiland vol palmen boven aan de helling, de groene oevers en de hut bij de kokosnoten.
import { BLAD, blad, DONKER, INKT, WIT, ZON } from "../../../components/game/echt/gilligan/kunst";
import { EILAND, HUT, LINKS, RECHTS } from "../../../components/game/echt/gilligan/indeling";

export function speelgoed({ zet, wand, lamp, schroef, Vorm, TAU, PLAAT, boog, doek, beelden, schoten, dek }) {
  const rond = (x, y, r, n = 48) => boog(x, y, r, r, 0, TAU * (1 - 1 / n), n - 1);
  /** Gekleurde plaat boven het veld, met een eigen tekening in de maten van het veld. */
  const plaat = (naam, p, teken, { h0 = PLAAT - 3, h1 = PLAAT, zij = "lak:#8ee04a", schroeven = [] } = {}) => {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), b = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
    beelden[naam] = doek(b, h, (c) => { c.translate(-x0, -y0); teken(c); }, 4);
    wand(naam, p, { h0, h1, zij, boven: "Beeld", beeldBoven: naam, uv: (x, y) => [(x - x0) / b, (y - y0) / h] });
    for (const [x, y] of schroeven) schroef(x, y, h1);
  };
  const bladeren = (c, l) => { for (const [x, y, maat, h, k] of l) { c.save(); c.translate(x, y); c.rotate(h); c.scale(maat, maat); blad(c, k ? BLAD : DONKER, 112); c.restore(); } };
  /** Palmboom: kromme stam en bladeren die omlaag buigen. */
  const palm = (n, x, y, z, h, scheef, maat = 1) => {
    const top = [x + scheef, y - 3, z + h], stam = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [x + scheef * t * t, y - 3 * t, z + h * t]; });
    zet(`${n}-stam`, new Vorm().buis(stam, 2.5 * maat, 10), "dof:#a8642c");
    for (let i = 1; i < 8; i++) zet(`${n}-ring${i}`, new Vorm().buis(rond(stam[i][0], stam[i][1], 2.8 * maat, 14).concat([[stam[i][0] + 2.8 * maat, stam[i][1]]]).map(([a, b]) => [a, b, stam[i][2]]), 0.5, 5), "dof:#6e3d18");
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.3, l = (24 + (i % 2) * 5) * maat, v = new Vorm(), p = (t, s) => { const b = Math.sin(Math.PI * (0.1 + t * 0.88)) * 5.4 * maat * s, d = l * t; return [top[0] + Math.cos(a) * d - Math.sin(a) * b, top[1] + Math.sin(a) * d + Math.cos(a) * b, top[2] + 5 * maat * Math.sin(t * 2.2) - 15 * maat * t * t - Math.abs(s) * 2 * maat]; };
      for (let k = 0; k < 7; k++) for (const s of [-1, 1]) { const q = [p(k / 7, 0), p((k + 1) / 7, 0), p((k + 1) / 7, s), p(k / 7, s)]; v.vlak(...(s > 0 ? q : [...q].reverse())); v.vlak(...(s > 0 ? [...q].reverse() : q)); }
      zet(`${n}-blad${i}`, v, i % 2 ? "dof:#2c9a3e" : "dof:#4cc04a");
    }
    for (const [a, b] of [[-3, 3], [3, 3.6], [0, 5]]) zet(`${n}-noot`, new Vorm().draai([[0.01, -2.6], [2, -1.8], [2.7, 0], [2, 1.8], [0.01, 2.6]], 14), "dof:#6b3a1c", { x: top[0] + a * maat, y: top[1] + b * maat, z: top[2] - 3 * maat });
  };

  // Groene oevers: links met de ananassen, rechts bij het touw
  plaat("oever-l", LINKS, (c) => {
    c.fillStyle = "#176b36"; c.fillRect(0, 0, 600, 1100); bladeren(c, [[24, 330, 0.66, 0.5, 0], [24, 400, 0.72, 0.2, 1], [24, 480, 0.8, -0.1, 0], [22, 560, 0.86, -0.35, 1], [22, 640, 0.86, -0.75, 0], [24, 690, 0.8, -0.95, 1]]);
    c.strokeStyle = "#a6ee4e"; c.lineWidth = 9; c.lineJoin = "round"; c.beginPath(); for (const [x, y] of LINKS) c.lineTo(x, y); c.closePath(); c.stroke();
  }, { schroeven: [[92, 420], [96, 612], [36, 692]] });
  plaat("oever-r", RECHTS, (c) => {
    c.fillStyle = "#176b36"; c.fillRect(0, 0, 600, 1100); bladeren(c, [[548, 560, 0.55, 2.4, 0], [548, 620, 0.62, 2.7, 1], [548, 690, 0.7, 3, 0], [548, 730, 0.66, 3.5, 1]]);
    c.strokeStyle = "#a6ee4e"; c.lineWidth = 9; c.lineJoin = "round"; c.beginPath(); for (const [x, y] of RECHTS) c.lineTo(x, y); c.closePath(); c.stroke();
  }, { schroeven: [[486, 688], [534, 728]] });
  // De hut: planken met een dak van palmblad, achter de kokosnoten
  plaat("hut", HUT, (c) => {
    c.fillStyle = "#e08a2a"; c.fillRect(0, 0, 600, 1100); c.save(); c.translate(440, 440); c.rotate(0.36);
    for (let i = -6; i < 7; i++) { c.fillStyle = i % 2 ? "#d97f22" : "#f0a23c"; c.fillRect(-140, i * 15, 280, 15); c.fillStyle = "#7a3f14"; c.fillRect(-140, i * 15, 280, 2.2); }
    c.restore(); bladeren(c, [[352, 306, 0.6, 0.75, 1], [410, 326, 0.55, 1.1, 0], [452, 336, 0.6, 1.25, 1], [380, 318, 0.5, 0.9, 0]]);
    c.save(); c.translate(462, 446); c.rotate(0.3); c.fillStyle = INKT; c.beginPath(); c.arc(0, 0, 19, 0, 7); c.fill(); c.fillStyle = ZON; c.beginPath(); c.arc(0, 0, 16, 0, 7); c.fill(); c.fillStyle = "#e8321f"; c.beginPath(); c.moveTo(0, -12); c.bezierCurveTo(11, -3, 8, 11, 0, 11); c.bezierCurveTo(-8, 11, -11, 0, -4, -3); c.fill(); c.restore();
    c.strokeStyle = "#5a2e10"; c.lineWidth = 8; c.lineJoin = "round"; c.beginPath(); for (const [x, y] of HUT) c.lineTo(x, y); c.closePath(); c.stroke();
  }, { zij: "lak:#8a4a18", schroeven: [[358, 316], [478, 398], [476, 518]] });

  // Het draaiende eiland: een groene schijf met een geul, op een poot
  const [EX, EY] = EILAND, R = 78;
  beelden.eiland = doek(156, 156, (c) => {
    c.translate(R, R); c.fillStyle = "#12602f"; c.fillRect(-R, -R, 2 * R, 2 * R); bladeren(c, [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [Math.cos(2.6 + i * 0.47) * 24, Math.sin(2.6 + i * 0.47) * 24 - 6, 0.6, 2.6 + i * 0.47, i % 2]));
    const geul = () => { c.beginPath(); c.moveTo(34, 78); c.lineTo(0, 0); c.moveTo(0, -2); c.lineTo(-30, 84); c.moveTo(0, -2); c.lineTo(90, 2); };
    c.lineCap = "butt"; geul(); c.strokeStyle = INKT; c.lineWidth = 36; c.stroke(); geul(); c.strokeStyle = "#c98a3c"; c.lineWidth = 29; c.stroke(); c.fillStyle = "#c98a3c"; c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fill();
    c.strokeStyle = WIT; c.lineWidth = 4; c.lineCap = c.lineJoin = "round"; for (const [x, y, a] of [[-20, 50, 1.9], [50, 0, 0.02]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-6, -7); c.lineTo(3, 0); c.lineTo(-6, 7); c.stroke(); c.restore(); }
  }, 5);
  wand("eiland", rond(EX, EY, R), { h0: dek - 7, h1: dek + 1.4, zij: "lak:#c98a3c", boven: "Beeld", beeldBoven: "eiland", uv: (x, y) => [(x - EX + R) / (2 * R), (y - EY + R) / (2 * R)] });
  zet("eiland-rand", new Vorm().buis([...rond(EX, EY, R + 0.6), [EX + R + 0.6, EY]].map(([x, y]) => [x, y, dek - 1]), 2.2, 8), "metaal:#e8b45a");
  zet("eiland-poot", new Vorm().draai([[8, 0], [8, dek - 16], [30, dek - 7]], 24), "metaal:#c9ced6", { x: EX + 14, y: EY });
  palm("palm1", EX - 44, EY - 8, dek + 2, 48, -8, 1.15); palm("palm2", EX - 6, EY - 42, dek + 2, 56, 7, 1.2); palm("palm3", EX + 40, EY - 36, dek + 2, 38, 9, 0.95);
  lamp("gi", EX + 10, EY + 44, dek + 46, "#ffe7b0", 0.55);

  // Het bos tussen de helling en de lagune, met een reddingsboei
  const BOS = [[304, 100], [311, 180], [313, 264], [283, 290], [272, 438], [261, 452], [250, 440], [219, 262], [219, 190], [232, 116]];
  plaat("bos", BOS, (c) => {
    c.fillStyle = "#176b36"; c.fillRect(0, 0, 600, 1100); bladeren(c, [[312, 100, 0.62, 2.5, 0], [314, 150, 0.7, 2.85, 1], [314, 196, 0.72, 3.2, 0], [300, 236, 0.66, 3.5, 1], [290, 330, 0.5, 2.6, 0], [286, 380, 0.46, 2.75, 1], [276, 424, 0.42, 2.9, 0]]);
    c.save(); c.translate(270, 283); for (const [r, k] of [[21, INKT], [18, WIT], [8.5, INKT]]) { c.fillStyle = k; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); } c.strokeStyle = "#e8321f"; c.lineWidth = 9; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, 13.2, i * 1.571 + 0.45, i * 1.571 + 1.12); c.stroke(); } c.fillStyle = "#46b4ee"; c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); c.restore();
    c.strokeStyle = "#a6ee4e"; c.lineWidth = 8; c.lineJoin = "round"; c.beginPath(); for (const [x, y] of BOS) c.lineTo(x, y); c.closePath(); c.stroke();
  }, { schroeven: [[298, 118], [262, 428]] });

  // De vulkaan in de hoek linksachter, met een gloeiende krater
  const V = [112, 84], bult = (a, i) => 1 + 0.06 * Math.sin(a * 4 + i * 0.6) + 0.035 * Math.sin(a * 7 + i);
  zet("vulkaan", new Vorm().draai([[60, 0], [56, 8], [44, 20], [33, 33], [24, 45], [19, 47], [15, 42]], 72, bult), "dof:#a8602f", { x: V[0], y: V[1], z: PLAAT + 2 });
  zet("bult1", new Vorm().draai([[46, 0], [41, 9], [29, 19], [14, 25], [0.01, 26]], 60, bult), "dof:#95522a", { x: V[0] + 66, y: V[1] - 20, z: PLAAT + 2 });
  zet("bult2", new Vorm().draai([[34, 0], [30, 9], [20, 17], [10, 22], [0.01, 23]], 60, bult), "dof:#8a4a26", { x: V[0] - 56, y: V[1] + 18, z: PLAAT + 2 });
  zet("krater", new Vorm().draai([[17.500, 43], [0.01, 44]], 30), "gloei:#ff6a1c", { x: V[0], y: V[1], z: PLAAT + 2 });
  for (const [i, a] of [1.35, 0.4, 2.3].entries()) { const pad = [[20, 48], [25, 44.500], [34.500, 32.500], [45.500, 19.500], [57.500, 8]].slice(0, i ? 4 : 5).map(([r, h], k) => { const b = a + Math.sin(k * 1.7 + i) * 0.14; return [V[0] + Math.cos(b) * r * bult(b, k), V[1] + Math.sin(b) * r * bult(b, k), PLAAT + 3 + h]; }); zet(`lava${i}`, new Vorm().buis(pad, i ? 2.6 : 3.6, 8), "gloei:#ff7a22"); }
  lamp("vuur", V[0], V[1] + 6, PLAAT + 74, "#ff7a2a", 1);

  // Boven de ketel een vuurtje
  const K = schoten.ketel; lamp("vuur", K.x, K.y + 2, 24, "#ff9a3a", 0.55);
}
