// NBA (Stern): het bord met de ring waar de bal echt doorheen valt, de stalen helling, de draaischijf als basketbal, de zwarte kast met de klok op de wissel en de grote basketbal rechts achterin.
import { basketbal, BLAUW, GOUD, INKT, ROOD, sterren, WIT } from "../../../components/game/echt/nba/kunst";
import { RING, SCHIJF } from "../../../components/game/echt/nba/indeling";
import { buildTrack } from "../../../components/game/ramp";

export function speelgoed({ doos, zet, wand, lamp, schroef, staand, tekst, Vorm, TAU, PLAAT, boog, doek, beelden, dek, l }) {
  beelden.helling = doek(64, 64, (c) => { for (const [x, b, k] of [[0, 64, 0.07], [0, 4, 0.55], [60, 4, 0.55]]) { c.fillStyle = `rgba(255,250,238,${k})`; c.fillRect(x, 0, b, 64); } });
  // De vrije worp vliegt los door de lucht, en onder de ring door ligt maar een helling
  for (let i = doos.lijst.length; i--;) if (/^(worp|terug)-|^links-(draad|bodem|pijlen|rand|goud)/.test(doos.lijst[i].naam)) doos.lijst.splice(i, 1);
  const rond = (x, y, r, n = 40) => boog(x, y, r, r, 0, TAU * (1 - 1 / n), n - 1), cirkel = (x, y, z, r, dik) => new Vorm().buis([...rond(x, y, r), [x + r, y]].map(([a, b]) => [a, b, z]), dik, 8);
  const koepel = (r, k = 1, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = (Math.PI / 2) * (i / n); return [Math.max(0.01, r * Math.cos(a)), r * k * Math.sin(a)]; });
  const plaat = (naam, p, teken, { h0 = PLAAT - 3, h1 = PLAAT, zij = `lak:${ROOD}`, schroeven = [], rand = WIT } = {}) => {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), b = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
    beelden[naam] = doek(b, h, (c) => { c.translate(-x0, -y0); teken(c, x0, y0, b, h); if (!rand) return; c.strokeStyle = rand; c.lineWidth = 4; c.lineJoin = "round"; c.beginPath(); for (const [x, y] of p) c.lineTo(x, y); c.closePath(); c.stroke(); }, 4);
    wand(naam, p, { h0, h1, zij, boven: "Beeld", beeldBoven: naam, uv: (x, y) => [(x - x0) / b, (y - y0) / h] });
    for (const [x, y] of schroeven) schroef(x, y, h1);
  };
  const rood = (c, x, y, b, h) => sterren(c, x, y, b, h, ROOD, 19), blauw = (c, x, y, b, h) => sterren(c, x, y, b, h, BLAUW, 19);
  const kap = (naam, x, y, kleur, licht, z = PLAAT, r = 13) => { zet(naam, new Vorm().draai([[r + 2, 0], [r + 2, 4], ...koepel(r, 0.9).map(([a, b]) => [a, b + 4])], 32), `glas:${kleur}`, { x, y, z }); zet(`${naam}-rand`, cirkel(x, y, z + 1.5, r + 2.5, 1.6), "Chroom"); lamp("gi", x, y, z + 8, licht, 0.25); };

  // Platen met sterren langs de rand en tussen de hellingen
  plaat("bult", [[22, 288], [40, 300], [50, 322], [50, 348], [40, 370], [22, 384]], rood, { schroeven: [[29, 300], [29, 372]] });
  plaat("vlak1", [[70, 268], [70, 228], [84, 170], [122, 128], [136, 152], [146, 190], [124, 214], [114, 258]], rood, { schroeven: [[78, 258], [118, 140], [136, 186]] });
  plaat("vlak2", [[152, 150], [196, 98], [214, 104], [214, 150], [196, 182], [190, 226], [178, 226], [162, 186]], rood, { schroeven: [[202, 106], [182, 216]] });
  plaat("vlak3", [[322, 281], [383, 239], [394, 196], [364, 176], [374, 198], [372, 232], [346, 252], [324, 270]], rood, { schroeven: [[330, 272], [384, 200]], h1: PLAAT + 1 });
  plaat("vlak4", [[442, 152], [402, 150], [364, 168], [358, 120], [386, 100], [428, 95], [468, 114], [497, 152], [500, 196], [462, 206], [438, 214]], rood, { schroeven: [[366, 126], [430, 104], [488, 160]] });
  plaat("hoek-l", [[22, 648], [38, 650], [38, 664], [63, 699], [40, 716], [22, 732]], rood, { schroeven: [[27, 656], [27, 722]] }); kap("geel-l", 40, 690, "#ffc81e", "#ffd060");
  plaat("hoek-r", [[546, 660], [532, 660], [532, 668], [507, 697], [530, 716], [546, 732]], rood, { schroeven: [[541, 668], [541, 722]] }); kap("geel-r", 529, 692, "#ffc81e", "#ffd060");
  plaat("wig-r", [[546, 438], [530, 510], [514, 556], [526, 561], [546, 560]], blauw, { schroeven: [[539, 486], [538, 548]] });
  plaat("wig-l", [[22, 480], [50, 510], [60, 526], [46, 534], [22, 534]], rood, { schroeven: [[29, 502]] });

  // De stalen helling naar de ring, met ronde gaten
  const r = l.ramps.find((x) => x.id === "links"), t = buildTrack(r), tot = Math.round(t.n * 0.74), breed = (i) => r.half + ((r.end - r.half) * i) / tot, rand = (i, u, dz) => [t.x[i] - t.ty[i] * breed(i) * u, t.y[i] + t.tx[i] * breed(i) * u, t.z[i] + dz];
  beelden.staal = doek(64, 220, (c) => {
    const g = c.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, "#8f949e"); g.addColorStop(0.4, "#d9dde4"); g.addColorStop(1, "#9297a2"); c.fillStyle = g; c.fillRect(0, 0, 64, 220); c.fillStyle = "rgba(255,255,255,.14)"; for (let i = 0; i < 70; i++) c.fillRect((i * 37) % 64, 0, 0.8, 220);
    c.fillStyle = "#4c5a56"; c.fillRect(0, 190, 64, 30); for (const y of [56, 92, 128, 160]) { c.beginPath(); c.ellipse(32, y, 9, 8, 0, 0, 7); c.fillStyle = "#23262c"; c.fill(); c.strokeStyle = "#eef1f5"; c.lineWidth = 2; c.stroke(); }
  }, 4);
  const vloer = new Vorm(), zijden = new Vorm(), randen = new Vorm();
  for (let i = 0; i < tot; i += 2) { const j = Math.min(tot, i + 2), v0 = i / tot, v1 = j / tot; vloer.vlak(rand(i, -1, 1.2), rand(i, 1, 1.2), rand(j, 1, 1.2), rand(j, -1, 1.2), [[0, 1 - v0], [1, 1 - v0], [1, 1 - v1], [0, 1 - v1]]); for (const s of [-1, 1]) { const q = [rand(i, s, 0), rand(j, s, 0), rand(j, s, 24), rand(i, s, 24)]; zijden.vlak(...q).vlak(...[...q].reverse()); } }
  for (const s of [-1, 1]) randen.buis(Array.from({ length: Math.ceil(tot / 3) + 1 }, (_, i) => rand(Math.min(tot, i * 3), s, 24)), 1.3, 8);
  zet("stalen-vloer", vloer, "Beeld", { beeld: "staal" }); zet("stalen-zij", zijden, "metaal:#c4c9d2"); zet("stalen-rand", randen, "Chroom");

  // Het bord en de ring met een net van touw
  const [X, Y] = RING, Z = dek + 3, R = 25;
  zet("ring", cirkel(X, Y, Z, R, 2.8), "lak:#f0581c");
  const net = new Vorm(), n = 14, knoop = (i, j) => { const a = ((i + (j % 2) / 2) / n) * TAU, q = R - 1 - j * 2.8 + (j > 2 ? 1.2 : 0); return [X + Math.cos(a) * q, Y + Math.sin(a) * q, Z - j * 7]; };
  for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { net.buis([knoop(i, j), knoop(i, j + 1)], 0.8, 5); net.buis([knoop(i, j), knoop(i - 1 + (j % 2) * 2, j + 1)], 0.8, 5); }
  zet("net", net, "lak:#fffdf4", { dun: true });
  staand("bord", { x: X - 2, y: Y - R - 3, z: Z - 12, b: 100, h: 50, draai: -9, helt: 20, dik: 3, rand: "lak:#e8ecf2", teken(c) { c.fillStyle = "#f6f8fb"; c.fillRect(0, 0, 100, 50); c.strokeStyle = INKT; c.lineWidth = 2; c.strokeRect(4, 4, 92, 42); c.lineWidth = 4; c.strokeRect(34, 16, 32, 24); } });
  for (const s of [-1, 1]) zet("bordpaal", new Vorm().draai([[2.4, 0], [2.4, Z]], 12), "Chroom", { x: X - 4 + s * 40, y: Y - R - 8 - s * 6 });
  lamp("gi", X, Y - 8, 120, "#ffe6c4", 0.45);

  // De draaischijf: een platte basketbal, net boven het hout
  const { x: sx, y: sy, r: sr } = SCHIJF;
  beelden.schijf = doek(sr * 2, sr * 2, (c) => { c.translate(sr, sr); basketbal(c, sr / 1.09, 0.35, ["#f58a2a", "#d9601a", "#8f360c"]); }, 5);
  wand("schijf", rond(sx, sy, sr - 0.5, 64), { h0: 0, h1: 1, zij: "Zwart", boven: "Beeld", beeldBoven: "schijf", uv: (x, y) => [(x - sx + sr) / (2 * sr), (y - sy + sr) / (2 * sr)] }); zet("schijfrand", cirkel(sx, sy, 0.8, sr + 0.6, 1.1), "Chroom");

  // De zwarte kast op de wissel, met een schotklok
  const seg = { 2: "abged", 4: "fgbc" }, op = { a: [[2, 0], [12, 0]], b: [[14, 2], [14, 11]], c: [[14, 15], [14, 24]], d: [[2, 26], [12, 26]], e: [[0, 15], [0, 24]], f: [[0, 2], [0, 11]], g: [[2, 13], [12, 13]] };
  plaat("kast", [[24, 418], [88, 418], [88, 486], [24, 486]], (c, x, y, b, h) => {
    c.fillStyle = "#15131a"; c.fillRect(x, y, b, h); c.fillStyle = "#2a0a10"; c.fillRect(x + 8, y + 8, b - 16, 36);
    c.lineCap = "round"; for (const [k, dik] of [["rgba(255,60,40,.35)", 6.5], ["#ff4a34", 3.6]]) { c.strokeStyle = k; c.lineWidth = dik; for (const [d, u] of [[2, 14], [4, 36]]) for (const s of seg[d]) { c.beginPath(); c.moveTo(x + u + op[s][0][0], y + 13 + op[s][0][1]); c.lineTo(x + u + op[s][1][0], y + 13 + op[s][1][1]); c.stroke(); } }
    tekst(c, "SHOT CLOCK", x + b / 2, y + 55, 9.5, WIT);
  }, { h0: 28, h1: 76, zij: "lak:#15131a", rand: "#3a3644", schroeven: [[30, 480], [82, 480]] });

  // Gele plaatjes op de doelen links en rechts, en een ster op het doel tussen de bumpers
  const geel = (naam, a, b, n, kant, mat = "plastic:#ffd21e") => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), N = [((a[1] - b[1]) / L) * kant, ((b[0] - a[0]) / L) * kant]; for (let i = 0; i < n; i++) { const f = (k, d) => [a[0] + (b[0] - a[0]) * k + N[0] * d, a[1] + (b[1] - a[1]) * k + N[1] * d], u = (i + 0.1) / n, v = (i + 0.9) / n; wand(`${naam}${i}`, [f(u, 3.4), f(v, 3.4), f(v, 6), f(u, 6)], { h0: 4, h1: 28, zij: mat, boven: mat }); } };
  geel("all", [41, 642], [63, 530], 3, -1); geel("star", [512, 563], [531, 654], 4, 1); geel("super", [290, 109], [316, 113], 1, 1, "plastic:#e0261c");

  // De vaste bal voor zijn doel, en de grote basketbal rechts achterin
  zet("vaste-bal", new Vorm().draai([...koepel(12).map(([a, b]) => [a, -b]).reverse(), ...koepel(12).slice(1)], 28), "Chroom", { x: 123, y: 377, z: 12 });
  beelden.grotebal = doek(120, 120, (c) => { c.fillStyle = ROOD; c.translate(60, 60); basketbal(c, 56, 0.5); }, 5);
  const G = [528, 76], S = 41, bol = new Vorm();
  for (let j = 0; j < 14; j++) for (let i = 0; i < 40; i++) { const p = (u, v) => { const a = (u / 40) * TAU, b = (v / 14) * 1.555; return [G[0] + Math.cos(a) * Math.cos(b) * S, G[1] + Math.sin(a) * Math.cos(b) * S, PLAAT + Math.sin(b) * S * 0.72]; }, q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], uv = q.map(([x, y]) => [0.5 + ((x - G[0]) / S) * 0.46, 0.5 - ((y - G[1]) / S) * 0.46]); bol.vlak(...[...q].reverse(), [...uv].reverse()); }
  zet("grote-bal", bol, "Beeld", { beeld: "grotebal" });

  // Rode basketbalkappen op de driehoeken, en schildjes bij de flippers
  for (const s of [-1, 1]) { kap(`sling${s}`, 284 + s * 158, 852, "#d8180c", "#ff6a3a", PLAAT, 11); }
  for (const s of [-1, 1]) { const x = 284 + s * 166; beelden.zijbal = doek(44, 44, (c) => { c.fillStyle = BLAUW; c.fillRect(0, 0, 44, 44); c.translate(22, 22); basketbal(c, 16, 0.5); }, 6); wand(`zijbal${s}`, rond(x, 946, 17), { h0: 25, h1: 28, zij: `lak:${GOUD}`, boven: "Beeld", beeldBoven: "zijbal", uv: (u, v) => [(u - x + 22) / 44, (v - 946 + 22) / 44] }); }
}
