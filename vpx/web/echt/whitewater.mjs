// White Water: het schuine bovenveld met waterval en draaikolk, doorzichtige banen met een grote lus linksonder, en rotsen op de plek van de echte kast.
import { insert } from "../../../components/game/paint";
import { buildTrack } from "../../../components/game/ramp";
import { voetstap } from "../../../components/game/echt/whitewater/kunst";
import { DEK, FLIP, HOEK, KOLK, RAND, ZOOM } from "../../../components/game/echt/whitewater/tafel";
import { hellingVorm } from "../vormen.mjs";

const INKT = "#0c1a3a", WATER = "#2f9fbd", LICHT = "#7fd6de", SCHUIM = "#f6fbfa", GEEL = "#ffd21f", ROOD = "#d8321f";

export function speelgoed({ doos, zet, wand, lamp, Vorm, TAU, PLAAT, boog, doek, beelden, l, m, W, H, schroef, staand, tekst }) {
  // ---------- Banen ----------
  const ids = ["insanity", "uitval", "afschot", "spine"], pad = (id) => { const t = buildTrack(l.ramps.find((r) => r.id === id)); return Array.from({ length: t.n + 1 }, (_, i) => [t.x[i], t.y[i], t.z[i]]); };
  for (let i = doos.lijst.length - 1; i >= 0; i--) if (ids.some((id) => doos.lijst[i].naam.startsWith(`${id}-`))) doos.lijst.splice(i, 1);
  beelden.glans = doek(64, 64, (g) => { for (const [x, w, a] of [[0, 64, 0.05], [0, 7, 0.32], [57, 7, 0.32], [12, 3, 0.2]]) { g.fillStyle = `rgba(240,250,255,${a})`; g.fillRect(x, 0, w, 64); } }, 2);
  const buis = (naam, p, b0, b1, hoog, klep) => {
    hellingVorm(doos, naam, p, b0, b1, m, hoog);
    for (let i = doos.lijst.length - 1; i >= 0; i--) {
      const d = doos.lijst[i], deel = d.naam.startsWith(`${naam}-`) && d.naam.slice(naam.length + 1);
      if (deel === "goud") d.mat = "plastic:#e6f1f8"; if (deel === "rand") d.mat = "glas:#d5e9f5"; if (deel === "pijlen") d.beeld = "glans"; if (deel === "klep" && !klep) doos.lijst.splice(i, 1);
    }
  };
  /** Plaatje op de bodem van een baan, van punt `van` tot `tot`. */
  const legOp = (naam, p, van, tot, half, lang) => {
    const v = new Vorm(), s = [0]; for (let i = van + 1; i <= tot; i++) s.push(s.at(-1) + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const op = (q, u) => { const [x, y, z] = p[q], [px, py] = p[Math.max(0, q - 1)], [nx, ny] = p[Math.min(p.length - 1, q + 1)], n = Math.hypot(nx - px, ny - py); return [x - ((ny - py) / n) * u, y + ((nx - px) / n) * u, z + 1.6]; };
    for (let i = van; i < tot; i += 2) { const j = Math.min(tot, i + 2), t0 = (s[i - van] / lang) % 1, t1 = Math.min(1, t0 + (s[j - van] - s[i - van]) / lang); v.vlak(op(i, -half), op(i, half), op(j, half), op(j, -half), [[0, 1 - t0], [1, 1 - t0], [1, 1 - t1], [0, 1 - t1]]); }
    zet(naam, v, "Beeld", { beeld: naam });
  };
  const val = pad("insanity"), uit = pad("uitval"), rug = pad("spine"), waar = (p, f) => p.findIndex(f);
  const top = waar(val, (q) => q[1] < 60), links = waar(val, (q, i) => i > top && q[1] > 78), voet = waar(val, (q, i) => i > links && q[1] > 436);
  buis("val-a", val.slice(0, links + 1), 44, 40, 24); buis("val-b", val.slice(links, voet + 1), 40, 36, 24); buis("val-c", val.slice(voet), 36, 32, 22);
  const kruin = waar(rug, (q) => q[1] < 232), over = waar(rug, (q, i) => i > kruin + 6 && q[1] > 262), eind = waar(rug, (q, i) => i > over && q[0] > 352);
  buis("rug-a", rug.slice(0, kruin + 1), 54, 44, 24, true); buis("rug-b", rug.slice(kruin, over + 1), 44, 38, 22); buis("rug-c", rug.slice(over, eind + 1), 38, 36, 20);
  buis("uit-a", uit.slice(0, 34), 60, 36, 22); buis("uit-b", uit.slice(33), 36, 32, 20);
  // Afschieten: twee draden langs de rechterwand, en onder de achterrand door naar het bovenveld
  const schiet = pad("afschot"), rails = new Vorm(); for (const u of [-13, 13]) rails.buis(schiet.filter((_, i) => i % 4 === 0).map(([x, y, z], i, a) => { const [px, py] = a[Math.max(0, i - 1)], [nx, ny] = a[Math.min(a.length - 1, i + 1)], n = Math.hypot(nx - px, ny - py); return [x - ((ny - py) / n) * u, y + ((nx - px) / n) * u, z + 9]; }), 1.7, 8);
  zet("afschot-rails", rails, "Chroom", { dun: true });

  // Water op de waterval, wervels op Spine Chiller
  beelden.water = doek(40, 120, (c) => { c.fillStyle = WATER; c.fillRect(0, 0, 40, 120); c.lineCap = "round"; for (const [x, d, k, f] of [[5, 4, LICHT, 0], [14, 3, SCHUIM, 1.4], [22, 5, LICHT, 2.6], [30, 3, SCHUIM, 0.6], [36, 4, LICHT, 3.4]]) { c.strokeStyle = k; c.lineWidth = d; c.beginPath(); for (let y = -4; y <= 124; y += 4) c[y < 0 ? "moveTo" : "lineTo"](x + Math.sin((y / 120) * TAU * 2 + f) * 2, y); c.stroke(); } }, 5);
  legOp("water", val, links, voet, 15, 120);
  beelden.wervel = doek(36, 140, (c) => {
    c.fillStyle = "#efe2bd"; c.fillRect(0, 0, 36, 140); c.strokeStyle = INKT; c.lineWidth = 2; c.strokeRect(1, 1, 34, 138);
    for (let i = 0; i < 9; i++) { const y = 10 + i * 15, k = 1 - Math.abs(i - 5) * 0.04; c.fillStyle = i % 2 ? "#e0701f" : "#c8481a"; c.beginPath(); c.moveTo(18, y - 6); c.lineTo(18 + 13 * k, y - 1); c.lineTo(18 + 5, y + 3); c.lineTo(18, y + 7); c.lineTo(18 - 5, y + 3); c.lineTo(18 - 13 * k, y - 1); c.closePath(); c.fill(); c.lineWidth = 1.6; c.stroke(); }
  }, 5);
  legOp("wervel", rug, 9, Math.min(kruin, 34), 17, 140);
  // Roestige balk over de helling, en de stalen plaat bij Disaster Drop
  zet("balk", new Vorm().blok(122, 356, 46, 188, 368, 55), "lak:#7a4522"); zet("balkpoot", new Vorm().buis([[124, 362, 0], [124, 362, 48]], 2, 8).buis([[186, 362, 0], [186, 362, 48]], 2, 8), "Chroom");
  zet("dropplaat", new Vorm().vlak([292, 398, 0.6], [333, 398, 0.6], [333, 360, 3], [292, 360, 3]), "Staal"); for (const [x, y] of [[297, 391], [328, 391], [297, 368], [328, 368]]) schroef(x, y, 1.2);

  /** Vlak dat altijd van het midden af kijkt. */

  // ---------- Bovenveld ----------
  const onder = [[412, 408], [424, 428], [452, 444], [488, 408], [488, 350], [474, 302], [438, 272], [396, 226], [377, 196]], kom = boog(KOLK.x, KOLK.y, KOLK.r + 5, KOLK.r + 5, (150 / 360) * TAU, 0, 20), kap = boog(KOLK.x, KOLK.y, KOLK.r + 5, 73, 0, -TAU / 4, 14);
  const veld = [[212, 266], ...RAND, ...onder.slice(1), ...kom, ...kap, [394, 80], [350, 87], [314, 106], [291, 136], [284, 172], [288, 202], [232, 221]];
  const x0 = 206, y0 = 76, b = 294, h = 376;
  beelden.boven = doek(b, h, (c) => {
    c.translate(-x0, -y0); c.fillStyle = "#dff0ec"; c.fillRect(x0, y0, b, h);
    const lijn = (kleur, dik, ...p) => { c.strokeStyle = kleur; c.lineWidth = dik; c.lineCap = "round"; c.beginPath(); c.moveTo(...p[0]); c.bezierCurveTo(...p[1], ...p[2], ...p[3]); c.stroke(); };
    // Stroomversnelling van de twee ingangen naar de flipper
    for (const [k, d] of [[INKT, 46], [WATER, 40]]) { lijn(k, d, [470, 398], [400, 352], [330, 310], [226, 246]); lijn(k, d, [470, 398], [410, 330], [350, 270], [326, 186]); }
    c.fillStyle = WATER; c.beginPath(); c.moveTo(300, 206); c.lineTo(292, 172); c.quadraticCurveTo(300, 118, 352, 94); c.lineTo(438, 84); c.lineTo(400, 180); c.lineTo(362, 192); c.fill();
    for (const [o, k, d] of [[-13, LICHT, 4], [-4, SCHUIM, 3], [7, LICHT, 5], [14, SCHUIM, 2.5]]) { lijn(k, d, [462, 392 + o], [396, 346 + o], [326, 304 + o], [232, 246 + o]); lijn(k, d, [462 + o, 384], [402 + o, 324], [342 + o, 262], [326 + o * 0.8, 190]); }
    // Draaikolk
    c.fillStyle = "#1c7fa3"; c.beginPath(); c.arc(KOLK.x, KOLK.y, KOLK.r, 0, TAU); c.fill(); c.lineCap = "round";
    for (let a = 0; a < 4; a++) { c.strokeStyle = a % 2 ? LICHT : SCHUIM; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, g = (a / 4) * TAU + t * 4.4, q = 15 + t * (KOLK.r - 18); c[i ? "lineTo" : "moveTo"](KOLK.x + Math.cos(g) * q, KOLK.y + Math.sin(g) * q); } c.stroke(); }
    // Rotspunten langs de randen
    for (const p of [[[232, 221], [288, 202], [300, 214], [276, 232], [250, 228], [236, 238]], [[377, 196], [396, 226], [438, 272], [474, 302], [488, 350], [462, 330], [440, 300], [410, 268], [392, 252], [368, 214]]]) { c.beginPath(); p.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); c.closePath(); c.fillStyle = "#b06a22"; c.fill(); c.strokeStyle = INKT; c.lineWidth = 2.5; c.lineJoin = "round"; c.stroke(); }
    for (const x of l.lamps) if (x.layer) { c.beginPath(); c.arc(x.x, x.y, x.size + 5, 0, TAU); c.fillStyle = INKT; c.fill(); insert(c, x, false); }
  }, 6);
  beelden.bovenaan = doek(W, H, (c) => { for (const x of l.lamps) if (x.layer) insert(c, x, true); });
  wand("bovenveld", veld, { h0: DEK - 5, h1: DEK, zij: "lak:#6f452d", boven: "Plaat", beeldBoven: "boven", uv: (x, y) => [(x - x0) / b, (y - y0) / h] });
  zet("bovenpoten", [[288, 322], [356, 380], [480, 408], [484, 300], [492, 150], [292, 150]].reduce((v, [x, y]) => v.buis([[x, y, 0], [x, y, DEK - 4]], 2.4, 10), new Vorm()), "Chroom");
  zet("kolkrand", new Vorm().buis([...boog(KOLK.x, KOLK.y, KOLK.r + 1, KOLK.r + 1, (150 / 360) * TAU, 0, 30), ...boog(KOLK.x, KOLK.y, KOLK.r + 1, 69, 0, -TAU / 4, 16)].map(([x, y]) => [x, y, DEK + 19]), 3, 10), "glas:#6fd3f2");
  // Gele strook langs de onderrand
  const [[ax, ay], [bx, by]] = RAND, sl = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / sl, ny = (bx - ax) / sl, S = (t, o) => [ax + (bx - ax) * t + nx * o, ay + (by - ay) * t + ny * o];
  beelden.strook = doek(sl, 15, (c) => { c.fillStyle = GEEL; c.fillRect(0, 0, sl, 15); c.strokeStyle = INKT; c.lineWidth = 2; c.strokeRect(1, 1, sl - 2, 13); tekst(c, "INSANITY FALLS LIGHTS WHIRLPOOL", sl / 2, 8, 10, INKT); }, 7);
  wand("strook", [S(0.01, 4), S(0.99, 4), S(0.99, 19), S(0.01, 19)], { h0: DEK + 17, h1: DEK + 19, zij: "RandPlastic", boven: "Beeld", beeldBoven: "strook", uv: (x, y) => [((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / sl / sl, ((x - ax) * nx + (y - ay) * ny - 4) / 15] });
  lamp("gi", 330, 300, DEK + 70, "#ffe9c4", 0.7); lamp("gi", KOLK.x, KOLK.y + 20, DEK + 60, "#d9f3ff", 0.5);

  // Bord boven de twee ingangen
  staand("bord-kolk", { x: 262, y: 206, z: DEK + 26, b: 104, h: 44, draai: -17, helt: 46, rand: "lak:#22536a", vorm: [[2, 0], [102, 0], [104, 2], [104, 42], [102, 44], [2, 44], [0, 42], [0, 2]], teken(c) {
    c.fillStyle = "#3a87a0"; c.fillRect(0, 0, 104, 44); c.strokeStyle = "rgba(12,26,58,.35)"; c.lineWidth = 1.5; for (const y of [11, 22, 33]) { c.beginPath(); c.moveTo(0, y); c.lineTo(104, y); c.stroke(); } c.strokeStyle = INKT; c.lineWidth = 3; c.strokeRect(1.5, 1.5, 101, 41);
    for (const [x, k, r1, r2] of [[27, GEEL, "LIGHTS", "WHIRLPOOL"], [77, ROOD, "WHIRLPOOL", "IS LIT"]]) { tekst(c, r1, x, 9, 9, SCHUIM); tekst(c, r2, x, 18, 9, SCHUIM); c.beginPath(); c.arc(x, 32, 7.5, 0, TAU); c.fillStyle = INKT; c.fill(); c.beginPath(); c.arc(x, 32, 5.6, 0, TAU); c.fillStyle = k; c.fill(); }
  } });
  for (const [x, y] of [[222, 219], [303, 194]]) zet("bordpoot", new Vorm().buis([[x, y, 0], [x, y, DEK + 34]], 1.8, 8), "Chroom");
  // Drie beugels boven de draaikolk
  zet("beugels", [[62, 0], [52, 10], [42, 20]].reduce((v, [r, d]) => v.buis(Array.from({ length: 25 }, (_, i) => { const a = Math.PI * (i / 24); return [KOLK.x - 8 - Math.cos(a) * r, 104 + d * 0.8 - Math.sin(a) * 10, DEK + 14 + Math.sin(a) * (r * 0.72)]; }), 1.8, 8), new Vorm()), "Chroom", { dun: true });
  // ---------- Rotsen ----------
  const ruis = (i) => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };
  /** Bolle rots van gevormd plastic: van een omtrek onderaan naar een rug in het midden. */
  const rots = (naam, omtrek, z0, z1, { zaad = 1, ruig = 1, bol = 0.9 } = {}) => {
    const opp = omtrek.reduce((q, [x, y], i) => { const [u, v] = omtrek[(i + 1) % omtrek.length]; return q + x * v - u * y; }, 0), om = opp > 0 ? omtrek : [...omtrek].reverse(), p = [];
    om.forEach((P1, i) => { const n = om.length, P0 = om[(i + n - 1) % n], P2 = om[(i + 1) % n], P3 = om[(i + 2) % n], k = Math.max(2, Math.round(Math.hypot(P2[0] - P1[0], P2[1] - P1[1]) / 5)); for (let j = 0; j < k; j++) { const t = j / k; p.push([0, 1].map((h) => 0.5 * (2 * P1[h] + (P2[h] - P0[h]) * t + (2 * P0[h] - 5 * P1[h] + 4 * P2[h] - P3[h]) * t * t + (3 * P1[h] - P0[h] - 3 * P2[h] + P3[h]) * t ** 3))); } });
    const ys = p.map((q) => q[1]), xs = p.map((q) => q[0]), y0 = Math.min(...ys), y1 = Math.max(...ys), x0 = Math.min(...xs), x1 = Math.max(...xs), hw = Math.min(x1 - x0, y1 - y0) / 2, mx = (x0 + x1) / 2, N = 14, L = p.length;
    const golf = (x, y) => Math.sin(x * 0.15 + zaad * 2.1 + Math.sin(y * 0.09 + zaad) * 1.6) * Math.sin(y * 0.13 + zaad * 1.3 + Math.sin(x * 0.11) * 1.4) + 0.45 * Math.sin(x * 0.33 + y * 0.21 + zaad) * Math.sin(y * 0.37 - x * 0.12);
    const P = (j, i) => { const [x, y] = p[(i + L) % L], t = j / N, my = Math.max(y0 + hw, Math.min(y1 - hw, y)), k = 1 - t ** 1.25, qx = mx + (x - mx) * k, qy = my + (y - my) * k, g = Math.min(1, t * 3); return [qx, qy, z0 + (z1 - z0) * Math.pow(Math.sin((t * Math.PI) / 2), bol) + golf(qx, qy) * 4.2 * ruig * g]; };
    const v = new Vorm(), af = (a, b) => a.map((q, h) => q - b[h]);
    for (let j = 0; j <= N; j++) for (let i = 0; i <= L; i++) { const q = P(j, i), T = af(P(j, i + 1), P(j, i - 1)), U = j === N ? af(q, P(j - 1, i)) : af(P(j + 1, i), P(Math.max(0, j - 1), i)); let n = [T[1] * U[2] - T[2] * U[1], T[2] * U[0] - T[0] * U[2], T[0] * U[1] - T[1] * U[0]]; if (j === N) n = [0, 0, 1]; v.punt(...q, ...n, q[0] / 90, q[1] / 90); }
    for (let j = 0; j < N; j++) for (let i = 0; i < L; i++) { const o = j * (L + 1) + i, q = o + L + 1; v.driehoeken.push([o, q + 1, o + 1], [o, q, q + 1]); }
    zet(naam, v, "lak:#d07a26");
  };
  const rond = (x, y, rx, ry, n = 11, zaad = 1) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, k = 0.9 + ruis(zaad * 13 + i) * 0.22; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });
  rots("rots-links", [[24, 404], [58, 410], [78, 428], [82, 520], [100, 546], [101, 668], [84, 682], [40, 676], [24, 690]], 0, 32, { zaad: 3 });
  rots("rots-tuin", rond(394, 558, 33, 33, 10, 2), 43, 72, { zaad: 5 }); rots("rots-tuin2", rond(464, 644, 26, 30, 9, 4), 43, 68, { zaad: 8 });
  rots("rots-grot", [[500, 392], [524, 384], [545, 390], [545, 452], [528, 462], [506, 450], [500, 424]], 30, 66, { zaad: 11 }); rots("rots-kolk", rond(262, 150, 24, 34, 9, 7), 40, 104, { zaad: 13 });
  rots("rots-rechts", [[522, 700], [545, 694], [545, 772], [530, 768], [520, 736]], 26, 46, { zaad: 17 });
  // Rots met dennen naast de draaikolk, waar op de echte kast Bigfoot staat
  rots("rots-voet", rond(520, 150, 25, 30, 9, 9), 0, 58, { zaad: 21 });
  const den = (n, x, y, z, k) => { zet(`${n}-stam`, new Vorm().draai([[3 * k, 0], [2 * k, 12 * k]], 10), "lak:#5b3a1c", { x, y, z }); zet(n, [[17, 8, 26], [13.5, 22, 40], [9.5, 36, 54]].reduce((v, [r, h0, h1]) => v.draai([[r * k, h0 * k], [r * 0.9 * k, (h0 + 1.5) * k], [0.01, h1 * k]], 18, (q) => 1 + 0.09 * Math.cos(q * 9)), new Vorm()), "lak:#1f6b45", { x, y, z }); };
  den("den-1", 520, 142, 46, 1); den("den-2", 504, 166, 26, 0.72); den("den-3", 535, 168, 24, 0.66);
  // Vlakke rotsplaten tussen de banen
  beelden.steen = doek(120, 120, (c) => { c.fillStyle = "#c98431"; c.fillRect(0, 0, 120, 120); for (let i = 0; i < 20; i++) { const x = ruis(i) * 120, y = ruis(i + 40) * 120, r = 9 + ruis(i + 80) * 13; c.fillStyle = i % 2 ? "#dd9c43" : "#b06a22"; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r * 0.3, y - r * 0.8); c.lineTo(x + r, y - r * 0.2); c.lineTo(x + r * 0.4, y + r * 0.7); c.closePath(); c.fill(); } }, 5);
  const plaat = (n, p) => wand(n, p, { h0: PLAAT - 2, h1: PLAAT, zij: "RandPlastic", boven: "Beeld", beeldBoven: "steen", uv: (x, y) => [((x % 120) + 120) % 120 / 120, ((y % 120) + 120) % 120 / 120] });
  plaat("plaat-a", [[192, 330], [214, 330], [215, 400], [190, 400]]); plaat("plaat-b", [[264, 330], [289, 330], [289, 400], [263, 400]]); plaat("plaat-c", [[104, 256], [114, 320], [126, 398], [124, 438], [120, 404], [102, 340], [92, 270]]);
  plaat("plaat-d", [[430, 690], [452, 702], [544, 664], [544, 690], [478, 726], [460, 738], [440, 710]]);
  for (const [x, y] of [[203, 392], [277, 392], [448, 712], [536, 676]]) schroef(x, y);
  // Rood plastic achter de drie doelen
  wand("roodplastic", [[338, 454], [352, 446], [384, 424], [388, 470], [382, 540], [364, 532]], { h0: PLAAT - 2, h1: PLAAT, zij: "RandPlastic", boven: "plastic:#d42a3a" }); for (const [x, y] of [[374, 440], [374, 524]]) schroef(x, y);
  // Blauwe plaat boven RIVER, rood zwaailicht op de rots
  wand("rivierplaat", [[98, 546], [108, 546], [108, 672], [98, 672]], { h0: 27, h1: 29, zij: "lak:#1b3fb4", boven: "lak:#2a56d8" });
  zet("zwaaivoet", new Vorm().draai([[14, 0], [14, 4], [12, 5]], 32), "Chroom", { x: 78, y: 622, z: 31 }); zet("zwaailicht", new Vorm().draai([[12, 4], [12, 14], [10, 20], [5, 24], [0.01, 25]], 32, (a) => 1 + 0.035 * Math.cos(a * 14)), "glas:#ff1f1f", { x: 78, y: 622, z: 31 });

  // ---------- Bordjes op de rotsen ----------
  const bordje = (n, x, y, z, br, r1, r2, draai, pijl) => staand(n, { x, y, z, b: br, h: 25, draai, helt: 48, rand: "lak:#22536a", teken(c) { c.fillStyle = "#3a87a0"; c.fillRect(0, 0, br, 25); c.strokeStyle = INKT; c.lineWidth = 2.5; c.strokeRect(1.2, 1.2, br - 2.4, 22.6); tekst(c, r1, br / 2, 8.5, 10, SCHUIM); tekst(c, r2, br / 2 + (pijl ? 4 : 0), 18, 10, SCHUIM); if (pijl) { c.fillStyle = GEEL; c.beginPath(); c.moveTo(5, 18); c.lineTo(12, 13.5); c.lineTo(12, 22.5); c.fill(); } } });
  bordje("bord-tuin", 396, 606, 62, 54, "BOULDER", "GARDEN", -10); bordje("bord-mijn", 84, 678, 34, 42, "LOST", "MINE", 0); bordje("bord-grot", 518, 482, 58, 50, "BIGFOOT'S", "CAVE", 4, true);
  staand("bord-voet", { x: 392, y: 66, z: DEK + 12, b: 92, h: 30, helt: 36, rand: "lak:#22536a", teken(c) { c.fillStyle = "#3a87a0"; c.fillRect(0, 0, 92, 30); c.strokeStyle = INKT; c.lineWidth = 3; c.strokeRect(1.5, 1.5, 89, 27); c.save(); c.translate(14, 17); c.scale(0.21, 0.21); voetstap(c, SCHUIM); c.restore(); tekst(c, "BIGFOOT", 56, 10, 12, SCHUIM); tekst(c, "BLUFF", 56, 21.500, 12, GEEL); } });
  void FLIP; void HOEK; void ZOOM;
}
