// Pirates of the Caribbean: de draaischijf op zijn verdieping, de plaat water waar het schip op vaart, de kist, de wegwijzers, het kanon en de lantaarns.
import { DEK, SCHIJF, ZEE } from "../../../components/game/echt/pirates/indeling";

export function speelgoed({ zet, wand, lamp, schroef, Vorm, TAU, PLAAT, boog, doek, beelden, staand, tekst }) {
  const rond = (x, y, r, n = 48) => boog(x, y, r, r, 0, TAU * (1 - 1 / n), n - 1), INKT = "#1d0f08";
  /** Plaat met een eigen tekening erop, in de maten van het veld. */
  const plaat = (naam, p, h0, h1, zij, teken) => {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), b = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
    beelden[naam] = doek(b, h, (c) => { c.translate(-x0, -y0); teken(c); }, 5);
    wand(naam, p, { h0, h1, zij, boven: "Beeld", beeldBoven: naam, uv: (x, y) => [(x - x0) / b, (y - y0) / h] });
  };
  // ---------- De draaischijf ----------
  const { x: SX, y: SY, r: R } = SCHIJF;
  wand("dek", rond(SX, SY, R + 6), { h0: DEK - 6, h1: DEK, zij: "metaal:#aab2bc", boven: "lak:#14262a" });
  zet("dek-rand", new Vorm().buis([...rond(SX, SY, R + 4.5), [SX + R + 4.5, SY]].map(([x, y]) => [x, y, DEK + 1]), 2.4, 8), "metaal:#d8a84a");
  // Doorzichtige rand rond de schijf, open bij de uitgang
  const boogje = Array.from({ length: 50 }, (_, i) => { const a = ((143 + 30 + (i / 49) * 296) * Math.PI) / 180; return [SX + (R + 3) * Math.cos(a), SY + (R + 3) * Math.sin(a), DEK + 22]; });
  zet("dek-reling", new Vorm().buis(boogje, 1.7, 8), "Chroom");
  for (const i of [0, 8, 16, 24, 32, 41, 49]) zet(`dek-post${i}`, new Vorm().draai([[1.5, 0], [1.5, 22]], 10), "Chroom", { x: boogje[i][0], y: boogje[i][1], z: DEK });
  for (const [i, [x, y]] of [[150, 231], [112, 250]].entries()) zet(`dek-poot${i}`, new Vorm().draai([[3.4, 0], [3.4, DEK - 6]], 14), "Chroom", { x, y });
  lamp("gi", SX, SY - 18, DEK + 40, "#ffe0b0", 0.5);
  // ---------- De plaat water onder het schip ----------
  const co = Math.cos(ZEE.hoek), si = Math.sin(ZEE.hoek), zee = (x, z) => [ZEE.x + x * co + z * si, ZEE.y - x * si + z * co];
  const kust = [...Array.from({ length: 29 }, (_, i) => zee(-100 + (i / 28) * 198, 25 + Math.sin(i * 1.55) * 3.2)), ...Array.from({ length: 15 }, (_, i) => zee(98 - (i / 14) * 198, -25))];
  plaat("zee", kust, ZEE.z - 9, ZEE.z, "plastic:#1f7fd0", (c) => {
    const g = c.createLinearGradient(ZEE.x - 90, 0, ZEE.x + 90, 0); g.addColorStop(0, "#0f4fa0"); g.addColorStop(0.5, "#2a86dc"); g.addColorStop(1, "#0f4fa0"); c.fillStyle = g; c.fillRect(0, 0, 600, 1100);
    c.lineWidth = 2.4; c.lineCap = "round"; for (let r = -2; r < 4; r++) for (let i = -5; i < 5; i++) { const [x, y] = zee(i * 21 + (r % 2) * 9, r * 9 + 3); c.strokeStyle = r === 3 ? "#ffffff" : "#8fd0ff"; c.save(); c.translate(x, y); c.rotate(-ZEE.hoek); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(4, -5, 8, 0); c.quadraticCurveTo(12, 3, 16, 0); c.stroke(); c.restore(); }
  });
  zet("zee-schuim", new Vorm().buis(kust.slice(0, 29).map(([x, y]) => [x, y + 0.5, ZEE.z - 0.5]), 1.8, 8), "dof:#e8f6ff");
  for (const [i, [x, y]] of [[205, 262], [255, 238], [160, 300], [306, 236]].entries()) zet(`zee-poot${i}`, new Vorm().draai([[3, 0], [3, ZEE.z - 9]], 12), "Chroom", { x, y, z: 0 });
  lamp("gi", ...zee(-40, 34), ZEE.z + 30, "#a8ffce", 0.55); lamp("gi", ...zee(50, 34), ZEE.z + 34, "#ffe7b0", 0.6);
  // ---------- De kist ----------
  const K = [437, 424], H = 0.26, kc = Math.cos(H), ks = Math.sin(H), kist = (x, y) => [K[0] + x * kc - y * ks, K[1] + x * ks + y * kc], blok = (b, d) => [kist(-b, -d), kist(b, -d), kist(b, d), kist(-b, d)];
  wand("kist", blok(36, 27), { h0: 0, h1: 50, zij: "dof:#3a2114", boven: "dof:#1a0f0a" });
  for (const [n, x] of [["a", -30], ["b", 0], ["c", 30]]) wand(`kist-band-${n}`, [kist(x - 4, -28.4), kist(x + 4, -28.4), kist(x + 4, 28.4), kist(x - 4, 28.4)], { h0: 0, h1: 50.6, zij: "metaal:#8f979f", boven: "metaal:#8f979f" });
  // Deksel: een halve ton van planken, op een kier zodat het hart eronder gloeit
  const ton = (x0, x1, r, extra = 0) => { const v = new Vorm(), n = 14, p = (x, a) => { const [u, w] = kist(x, -4 - Math.cos(a) * r); return [u, w, 57 + extra + Math.sin(a) * r * 0.62 + (Math.cos(a) < 0 ? 5 * -Math.cos(a) : 0)]; }; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI, b = ((i + 1) / n) * Math.PI; v.vlak(p(x1, a), p(x0, a), p(x0, b), p(x1, b)); v.vlak(p(x0, a), p(x1, a), p(x1, b), p(x0, b)); } for (const x of [x0, x1]) for (let i = 1; i < n - 1; i++) { const q = [p(x, 0), p(x, (i / n) * Math.PI), p(x, ((i + 1) / n) * Math.PI)]; v.vlak(q[0], q[1], q[2], q[2]); v.vlak(q[2], q[1], q[0], q[0]); } return v; };
  zet("kist-deksel", ton(-37, 37, 29), "dof:#4a2b18"); for (const [n, x] of [["a", -30], ["b", 0], ["c", 30]]) zet(`kist-beugel-${n}`, ton(x - 4, x + 4, 30.4, 0.6), "metaal:#a4acb4");
  { const [x, y] = kist(0, 28); zet("kist-gloed", new Vorm().buis([kist(-32, 26), kist(32, 26)].map(([a, b]) => [a, b, 53]), 2.6, 8), "gloei:#ff3a2a"); zet("kist-slot", new Vorm().draai([[0.01, 0], [8, 0], [8, 4], [0.01, 4]], 20), "metaal:#d8a84a", { x, y: y + 3, z: 40 }); lamp("gi", x, y + 16, 58, "#ff6a50", 0.35); }
  // ---------- Wegwijzers links ----------
  const wijzer = (naam, t, x, y, z, draai, kleur, letter, kant) => staand(naam, { x, y, z, b: 74, h: 21, draai, helt: 26, dik: 2.6, rand: "dof:#5a3318", vorm: kant < 0 ? [[0, 10.5], [11, 0], [74, 2], [71, 20], [11, 21]] : [[74, 10.5], [63, 21], [0, 20], [3, 1], [63, 0]], teken(c) { c.fillStyle = kleur; c.fillRect(0, 0, 74, 21); c.strokeStyle = "#7a3a10"; c.lineWidth = 0.9; for (const h of [6, 14]) { c.beginPath(); c.moveTo(4, h); c.lineTo(70, h + 0.8); c.stroke(); } tekst(c, t, kant < 0 ? 41 : 35, 11.4, t.length > 8 ? 11 : 14, letter); } });
  zet("wijzer-paal", new Vorm().draai([[3, 0], [3, 146]], 12), "dof:#5a3318", { x: 27, y: 252 });
  wijzer("wijzer-1", "TORTUGA", 62, 263, 129, 6, "#f0762a", INKT, 1); wijzer("wijzer-2", "PORT ROYAL", 60, 264, 94, -5, "#ffc93a", INKT, 1);
  // ---------- Kanon rechtsboven, naast het plein ----------
  const kanon = (n, x, y, z, a, k = 1) => {
    const as = [Math.cos(a), Math.sin(a)], q = (d, h) => [x + as[0] * d * k, y + as[1] * d * k, z + h * k];
    zet(`${n}-loop`, new Vorm().buis([q(-20, 14), q(28, 17)], 6.4 * k, 18), "metaal:#5a6068"); zet(`${n}-mond`, new Vorm().buis([q(26, 16.9), q(33, 17.3)], 8 * k, 18), "metaal:#d8a84a"); zet(`${n}-band`, new Vorm().buis([q(2, 15.4), q(6, 15.6)], 7.4 * k, 18), "metaal:#d8a84a"); zet(`${n}-gat`, new Vorm().buis([q(33, 17.3), q(33.6, 17.3)], 4.6 * k, 14), "dof:#0a0807"); zet(`${n}-knop`, new Vorm().buis([q(-26, 13.6), q(-20, 14)], 3.4 * k, 12), "metaal:#5a6068");
    for (const s of [-1, 1]) for (const d of [-10, 9]) { const [u, w, h] = q(d, 6), v = [-as[1] * s, as[0] * s]; zet(`${n}-wiel${s}${d}`, new Vorm().buis([[u + v[0] * 6 * k, w + v[1] * 6 * k, h], [u + v[0] * 9.5 * k, w + v[1] * 9.5 * k, h]], 6 * k, 16), "dof:#8a5a2c"); }
  };
  kanon("kanon-l", 128, 846, PLAAT + 1, 1.05, 0.62); kanon("kanon-r", 440, 846, PLAAT + 1, Math.PI - 1.05, 0.62);
  // Twee lantaarns bij het plein
  for (const [i, [x, y]] of [[349, 113], [516, 157]].entries()) { zet(`lamp-paal${i}`, new Vorm().draai([[2.6, 0], [2.6, 62]], 12), "dof:#22262c", { x, y }); zet(`lamp-glas${i}`, new Vorm().draai([[4.6, 0], [7, 14], [4.6, 17]], 6), "gloei:#ffc45a", { x, y, z: 62 }); zet(`lamp-dak${i}`, new Vorm().draai([[8.6, 0], [2, 7], [1.4, 10], [0.01, 11]], 6), "lak:#22262c", { x, y, z: 79 }); lamp("gi", x, y + 12, 74, "#ffc870", 0.55); }
}
