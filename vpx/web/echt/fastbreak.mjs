// NBA Fastbreak: de ring met net en bord waar de bal echt doorheen gaat, de schotklok, de sterrenplaten met lampen, en het kraampje van Bob.
import { basketbal, BLAUW, GOUD, INKT, ROOD, sterren, WIT } from "../../../components/game/echt/fastbreak/kunst";
import { RING } from "../../../components/game/echt/fastbreak/indeling";

export function speelgoed({ zet, wand, lamp, schroef, staand, tekst, Vorm, TAU, PLAAT, boog, doek, beelden, dek }) {
  beelden.helling = doek(64, 64, (c) => { for (const [x, b, k] of [[0, 64, 0.08], [0, 4, 0.55], [60, 4, 0.55]]) { c.fillStyle = `rgba(255,250,238,${k})`; c.fillRect(x, 0, b, 64); } });
  const rond = (x, y, r, n = 40) => boog(x, y, r, r, 0, TAU * (1 - 1 / n), n - 1), cirkel = (x, y, z, r, dik) => new Vorm().buis([...rond(x, y, r), [x + r, y]].map(([a, b]) => [a, b, z]), dik, 8);
  const koepel = (r, k = 1, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = (Math.PI / 2) * (i / n); return [Math.max(0.01, r * Math.cos(a)), r * k * Math.sin(a)]; });
  const plaat = (naam, p, teken, { h0 = PLAAT - 3, h1 = PLAAT, zij = "lak:#e0242a", schroeven = [], rand = ROOD } = {}) => {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), b = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
    beelden[naam] = doek(b, h, (c) => { c.translate(-x0, -y0); teken(c, x0, y0, b, h); if (!rand) return; c.strokeStyle = rand; c.lineWidth = 6; c.lineJoin = "round"; c.beginPath(); for (const [x, y] of p) c.lineTo(x, y); c.closePath(); c.stroke(); }, 4);
    wand(naam, p, { h0, h1, zij, boven: "Beeld", beeldBoven: naam, uv: (x, y) => [(x - x0) / b, (y - y0) / h] });
    for (const [x, y] of schroeven) schroef(x, y, h1);
  };
  const vlag = (c, x, y, b, h) => sterren(c, x, y, b, h, 20);
  /** Ronde lamp met een kap van gekleurd glas. */
  const kap = (naam, x, y, kleur, licht, z = PLAAT, r = 15) => { zet(naam, new Vorm().draai([[r + 2, 0], [r + 2, 5], ...koepel(r, 0.95).map(([a, b]) => [a, b + 5])], 32), `glas:${kleur}`, { x, y, z }); zet(`${naam}-rand`, cirkel(x, y, z + 1.5, r + 2.5, 1.8), "Chroom"); lamp("gi", x, y, z + 8, licht, 0.28); };

  // Sterrenplaten langs de randen
  plaat("ster1", [[22, 296], [36, 340], [46, 380], [64, 450], [70, 470], [50, 483], [38, 505], [22, 505]], vlag, { schroeven: [[29, 330], [30, 492]] }); kap("rood", 40, 418, "#e8160c", "#ff5a3a");
  plaat("ster2", [[22, 520], [37, 520], [35, 568], [59, 648], [99, 704], [22, 721]], vlag, { schroeven: [[29, 540], [86, 698], [30, 710]] }); kap("helder", 50, 676, "#fff0c8", "#fff0d0");
  plaat("ster3", [[546, 452], [534, 492], [510, 554], [499, 578], [536, 658], [537, 722], [546, 722]], vlag, { schroeven: [[538, 520], [541, 700]] });
  plaat("ster4", [[430, 104], [455, 114], [486, 144], [500, 184], [496, 210], [448, 232], [453, 130]], vlag, { schroeven: [[452, 124], [488, 200]] });
  plaat("ster5", [[306, 304], [338, 312], [357, 310], [397, 270], [411, 252], [434, 250], [440, 262], [417, 266], [364, 326], [338, 327], [302, 318]], vlag, { schroeven: [[318, 314], [424, 257]] });
  kap("blauw", 56, 50, "#1f7af0", "#7ab8ff"); kap("wit", 552, 50, "#fff0c8", "#fff0d0");

  // Achter de linker helling: een vlammende basketbal
  plaat("vlambal", [[84, 260], [92, 256], [110, 257], [128, 272], [168, 309], [200, 314], [236, 307], [250, 312], [262, 338], [256, 404], [122, 404]], (c, x, y, b, h) => {
    c.fillStyle = ROOD; c.fillRect(x, y, b, h); c.save(); c.translate(198, 366); for (const [k, kleur] of [[1, "#f0801c"], [0.74, GOUD], [0.48, "#fff0a0"]]) { c.fillStyle = kleur; c.beginPath(); c.moveTo(24 * k, 20 * k); c.quadraticCurveTo(-20 * k, 40 * k, -62 * k, 8 * k); c.quadraticCurveTo(-52 * k, 4 * k, -50 * k, -6 * k); c.quadraticCurveTo(-74 * k, -12 * k, -96 * k, -44 * k); c.quadraticCurveTo(-60 * k, -30 * k, -46 * k, -34 * k); c.quadraticCurveTo(-50 * k, -44 * k, -60 * k, -52 * k); c.quadraticCurveTo(-14 * k, -46 * k, 22 * k, -20 * k); c.closePath(); c.fill(); } basketbal(c, 23, 0.4); c.restore();
  }, { schroeven: [[98, 266], [242, 318]], rand: WIT });
  plaat("wissel", [[100, 384], [116, 356], [150, 344], [180, 344], [186, 372], [166, 402], [118, 404]], (c, x, y, b, h) => { c.fillStyle = "#c9ced8"; c.fillRect(x, y, b, h); c.fillStyle = "#8f96a4"; for (let i = 0; i < 12; i++) c.fillRect(x, y + i * 6, b, 1.2); }, { h0: 41, h1: 44, zij: "metaal:#c9ced8", rand: null, schroeven: [[112, 384], [176, 352]] });

  // Het kraampje van Bob, een gestreept luifeltje boven het gat
  plaat("luifel", [[34, 474], [92, 474], [97, 500], [29, 500]], (c, x, y, b, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? WIT : ROOD; c.fillRect(x + (i * b) / 8, y, b / 8 + 0.5, h); } c.fillStyle = WIT; c.fillRect(x, y + 8, b, 12); tekst(c, "BOB'S", x + b / 2, y + 14.500, 12, INKT); }, { h0: 46, h1: 49, zij: "lak:#fff4da", rand: null });
  for (const x of [36, 90]) zet("luifelpaal", new Vorm().draai([[2, 0], [2, 46]], 12), "Chroom", { x, y: 480 });

  // De ring met een net van touw, en het bord erachter
  const [X, Y] = RING, Z = dek + 3, R = 25;
  zet("ring", cirkel(X, Y, Z, R, 2.6), "lak:#f0581c");
  const net = new Vorm(), n = 14, knoop = (i, j) => { const a = ((i + (j % 2) / 2) / n) * TAU, r = R - 1 - j * 2.7 + (j > 3 ? 1.4 : 0); return [X + Math.cos(a) * r, Y + Math.sin(a) * r, Z - j * 8]; };
  for (let j = 0; j < 5; j++) for (let i = 0; i < n; i++) { net.buis([knoop(i, j), knoop(i, j + 1)], 0.7, 5); net.buis([knoop(i, j), knoop(i - 1 + (j % 2) * 2, j + 1)], 0.7, 5); }
  zet("net", net, "lak:#fffdf4", { dun: true });
  staand("bord", { x: X, y: Y - R - 8, z: Z - 8, b: 96, h: 54, helt: 18, dik: 2, rand: "lak:#e0242a", teken(c) { c.fillStyle = "#f4f7fb"; c.fillRect(0, 0, 96, 54); c.strokeStyle = ROOD; c.lineWidth = 4; c.strokeRect(3, 3, 90, 48); c.lineWidth = 3; c.strokeRect(31, 19, 34, 27); } });
  for (const s of [-1, 1]) zet("bordpaal", new Vorm().draai([[2.4, 0], [2.4, Z - 4]], 12), "Chroom", { x: X + s * 36, y: Y - R - 10 });

  // De schotklok: 24 tellen
  staand("klok", { x: X, y: 98, z: 78, b: 92, h: 54, helt: 18, dik: 6, rand: "lak:#1a1a20", teken(c) {
    c.fillStyle = "#e9edf3"; c.fillRect(0, 0, 92, 54); c.fillStyle = "#17070c"; c.fillRect(7, 5, 78, 33);
    const seg = { 2: "abged", 4: "fgbc" }, op = { a: [[2, 0], [12, 0]], b: [[14, 2], [14, 11]], c: [[14, 15], [14, 24]], d: [[2, 26], [12, 26]], e: [[0, 15], [0, 24]], f: [[0, 2], [0, 11]], g: [[2, 13], [12, 13]] };
    c.lineCap = "round"; for (const [k, dik] of [["rgba(255,40,90,.35)", 6], ["#ff3a6a", 3.4]]) { c.strokeStyle = k; c.lineWidth = dik; for (const [d, x] of [[2, 25], [4, 52]]) for (const s of seg[d]) { c.beginPath(); c.moveTo(x + op[s][0][0], 8.500 + op[s][0][1]); c.lineTo(x + op[s][1][0], 8.500 + op[s][1][1]); c.stroke(); } }
    tekst(c, "SHOT CLOCK", 46, 46, 10.5, INKT);
  } });
  for (const s of [-1, 1]) zet("klokpaal", new Vorm().draai([[2.2, 0], [2.2, 80]], 12), "Chroom", { x: X + s * 40, y: 96 });
  lamp("gi", X, 120, 118, "#ffd9b0", 0.4);

  // De twee gele doelen
  for (const t of [0, 1]) { const f = (k) => [498 + 33 * k, 582 + 72 * k], [a, b] = [f(t * 0.5 + 0.06), f(t * 0.5 + 0.44)], q = ([x, y], d) => [x - 0.909 * d, y + 0.417 * d]; wand(`geel${t}`, [q(a, 3.4), q(b, 3.4), q(b, 5.2), q(a, 5.2)], { h0: 5, h1: 27, zij: "plastic:#ffd21e", boven: "plastic:#ffe460" }); }
  // Schildjes op de wanden bij de flippers
  for (const s of [-1, 1]) { const x = 284 + s * 168; beelden.zijbal = doek(44, 44, (c) => { c.fillStyle = "#b8181a"; c.fillRect(0, 0, 44, 44); c.translate(22, 22); basketbal(c, 17, 0.5); }, 6); wand(`zijbal${s}`, rond(x, 946, 18), { h0: 25, h1: 28, zij: `lak:${BLAUW}`, boven: "Beeld", beeldBoven: "zijbal", uv: (u, v) => [(u - x + 22) / 44, (v - 946 + 22) / 44] }); }
}
