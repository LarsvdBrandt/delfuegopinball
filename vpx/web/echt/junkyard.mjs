// Junk Yard: de kraan met de sloopkogel, vijf autowrakken, de toiletpot waar de bal rondjes draait, de koelkast met zijn glijgoot, de blauwe bus en het hondenhok.
import { buildTrack } from "../../../components/game/ramp";
import { bot, tandwiel } from "../../../components/game/echt/junkyard/kunst";
import { KOGEL, POT } from "../../../components/game/echt/junkyard/tafel";
import { draadVorm, hellingVorm } from "../vormen.mjs";

const INKT = "#121018", GEEL = "#ffd21f", ROOD = "#cf2f22", WIT = "#f6f4ec", BLAUW = "#2f62c4", GROEN = "#8fd12e";

export function speelgoed({ doos, zet, wand, lamp, Vorm, TAU, PLAAT, doek, beelden, l, m, schroef, staand, tekst }) {
  // ---------- Banen ----------
  for (let i = doos.lijst.length - 1; i >= 0; i--) if (/^(toilet|bus|koel)-(bodem|rand|pijlen|goud|klep|draad)$/.test(doos.lijst[i].naam)) doos.lijst.splice(i, 1);
  const pad = (id) => { const t = buildTrack(l.ramps.find((r) => r.id === id)); return Array.from({ length: t.n + 1 }, (_, i) => [t.x[i], t.y[i], t.z[i]]); };
  const buis = (naam, p, b0, b1, hoog, beeld, klep, bodem) => {
    hellingVorm(doos, naam, p, b0, b1, m, hoog);
    for (let i = doos.lijst.length - 1; i >= 0; i--) {
      const d = doos.lijst[i], deel = d.naam.startsWith(`${naam}-`) && d.naam.slice(naam.length + 1);
      if (deel === "goud") d.mat = "plastic:#e6f1f8"; if (deel === "rand") d.mat = "glas:#d5e9f5"; if (deel === "pijlen") d.beeld = beeld; if (deel === "bodem" && bodem) d.mat = bodem; if (deel === "klep" && !klep) doos.lijst.splice(i, 1);
    }
  };
  // Water op de toiletbaan, sterren en ruiten op de busbaan, zoals op de echte kast
  beelden.golven = doek(64, 256, (g) => { g.fillStyle = "#cfe8f6"; g.fillRect(0, 0, 64, 256); g.lineCap = "round"; for (let i = 0; i < 9; i++) { g.strokeStyle = i % 2 ? "#2f7fc4" : "#6fb8e4"; g.lineWidth = i % 3 ? 3.500 : 6; g.beginPath(); for (let y = -8; y <= 264; y += 4) { const x = 5 + i * 6.8 + Math.sin((y / 256) * TAU * 3 + i * 0.8) * 5; g[y < 0 ? "moveTo" : "lineTo"](x, y); } g.stroke(); } }, 3);
  beelden.ruiten = doek(64, 256, (g) => { g.fillStyle = "#3a2f7c"; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { g.fillStyle = (i + j) % 2 ? "#e9e4d6" : "#c62f3a"; g.beginPath(); g.moveTo(8 + i * 16, 132 + j * 17); g.lineTo(16 + i * 16, 140.500 + j * 17); g.lineTo(8 + i * 16, 149 + j * 17); g.lineTo(i * 16, 140.500 + j * 17); g.fill(); } g.fillStyle = GEEL; for (const y of [118, 252]) g.fillRect(0, y, 64, 5); for (const [x, y, r] of [[16, 24, 6], [46, 44, 8], [20, 72, 8], [48, 96, 5]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - TAU / 4, q = i % 2 ? r * 0.45 : r; g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } }, 3);
  beelden.gootglans = doek(64, 64, (g) => { g.fillStyle = "rgba(255,120,70,.55)"; g.fillRect(0, 0, 64, 64); g.fillStyle = "rgba(255,240,220,.5)"; g.fillRect(8, 0, 7, 64); g.fillRect(48, 0, 4, 64); }, 2);
  const t = pad("toilet"), b = pad("bus"), k = pad("koel"), inPot = t.findIndex((q) => q[1] < 128), draad = b.findIndex((q, i) => i > 60 && q[0] > 396);
  buis("baan-t", t.slice(0, inPot + 1), 48, 44, 24, "golven", true); buis("baan-b", b.slice(0, draad + 1), 48, 42, 24, "ruiten", true); buis("goot", k, 38, 32, 15, "gootglans", false, "glas:#ff9a70");
  draadVorm(doos, "busdraad", b.slice(draad - 2).filter((_, i) => i % 6 === 0), 0.72, { beugel: 130 });
  zet("gootrand", new Vorm().buis(Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (i / 14), e = k.at(-6); return [e[0] + 4 - Math.cos(a) * 17, e[1] + 4 + Math.sin(a) * 12, e[2] + 8]; }), 4.500, 10), "Chroom");
  zet("baanpoten", [[70, 330, 18], [66, 220, 46], [118, 300, 26], [120, 190, 50], [206, 60, 58], [330, 50, 58], [430, 150, 58]].reduce((v, [x, y, z]) => v.buis([[x, y, 0], [x, y, z + 18]], 2.200, 10), new Vorm()), "Chroom");

  // ---------- De toiletpot ----------
  const P = { x: POT.x, y: POT.y }, z = POT.z;
  zet("pot-buiten", new Vorm().draai([[14, 0], [16, 4], [15, 24], [22, z - 26], [38, z - 12], [46, z + 1], [47, z + 6], [45, z + 8]], 48), "lak:#f7f7f4", P);
  beelden.kom = doek(92, 92, (g) => { const v = g.createRadialGradient(46, 46, 4, 46, 46, 46); v.addColorStop(0, "#0f3f6d"); v.addColorStop(0.32, "#3f9ad0"); v.addColorStop(0.62, "#bfe3f2"); v.addColorStop(0.9, "#f4f7f8"); g.fillStyle = v; g.fillRect(0, 0, 92, 92); g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 2.500; g.lineCap = "round"; for (let a = 0; a < 3; a++) { g.beginPath(); for (let i = 0; i <= 30; i++) { const s = i / 30, h = (a / 3) * TAU + s * 3.600, r = 7 + s * 25; g[i ? "lineTo" : "moveTo"](46 + Math.cos(h) * r, 46 + Math.sin(h) * r); } g.stroke(); } g.fillStyle = INKT; g.beginPath(); g.arc(46, 46, 6.500, 0, TAU); g.fill(); }, 6);
  const kom = new Vorm(), ringen = [[44.500, z + 7], [38, z + 0.500], [28, z - 4], [16, z - 10], [0.01, z - 14]];
  for (let j = 0; j < ringen.length - 1; j++) for (let i = 0; i < 48; i++) { const h = (n) => (n / 48) * TAU, q = (r, a, zz) => [Math.cos(a) * r, Math.sin(a) * r, zz], uv = (r, a) => [0.5 + (Math.cos(a) * r) / 92, 0.5 + (Math.sin(a) * r) / 92], [[r0, z0], [r1, z1]] = [ringen[j], ringen[j + 1]], a = h(i), c = h(i + 1); const o = [q(r0, a, z0), q(r0, c, z0), q(r1, c, z1), q(r1, a, z1)].map((v3, n) => kom.punt(...v3, -Math.cos(n === 1 || n === 2 ? c : a) * 0.5, -Math.sin(n === 1 || n === 2 ? c : a) * 0.5, 1, ...uv(n < 2 ? r0 : r1, n === 1 || n === 2 ? c : a))); kom.driehoeken.push([o[0], o[2], o[1]], [o[0], o[3], o[2]]); }
  zet("kom", kom, "Beeld", { ...P, beeld: "kom" });
  // Zwarte bril, open aan de kant waar de baan binnenkomt
  const bril = new Vorm(); for (const [r, h, d] of [[42, z + 11, 4.200], [46, z + 11.500, 4.800], [50, z + 10, 4.200]]) bril.buis(Array.from({ length: 49 }, (_, i) => { const a = 2.950 + (i / 48) * (TAU - 0.850); return [Math.cos(a) * r, Math.sin(a) * r, h]; }), d, 12);
  zet("bril", bril, "lak:#1c1a20", P);

  // ---------- De kraan en de sloopkogel ----------
  const Zk = 116, y0 = 24, y1 = 232, balk = new Vorm(), kruis = new Vorm();
  for (const [dx, dz] of [[-7, 0], [7, 0], [-7, 13], [7, 13]]) balk.buis([[KOGEL.x + dx, y0, Zk + dz], [KOGEL.x + dx, y1, Zk + dz * 0.8]], 2, 8);
  for (let y = y0; y < y1 - 12; y += 17) { kruis.buis([[KOGEL.x - 7, y, Zk + 12], [KOGEL.x + 7, y + 17, Zk + 12]], 1.200, 6).buis([[KOGEL.x + 7, y, Zk + 12], [KOGEL.x - 7, y + 17, Zk + 12]], 1.200, 6); for (const s of [-7, 7]) kruis.buis([[KOGEL.x + s, y, Zk], [KOGEL.x + s, y + 17, Zk + 12]], 1.200, 6); }
  zet("kraan-balk", balk, "lak:#ffc61a"); zet("kraan-kruis", kruis, "lak:#e8a80f");
  zet("kraan-kop", new Vorm().buis([[KOGEL.x - 11, KOGEL.y - 4, Zk + 5], [KOGEL.x + 11, KOGEL.y - 4, Zk + 5]], 7, 20), "lak:#c8241a"); zet("kraan-kopwang", new Vorm().blok(KOGEL.x - 11, y1 - 6, Zk - 2, KOGEL.x - 7.500, KOGEL.y, Zk + 12).blok(KOGEL.x + 7.500, y1 - 6, Zk - 2, KOGEL.x + 11, KOGEL.y, Zk + 12), "lak:#ffc61a");
  const schakel = new Vorm(); for (let i = 0; i < 9; i++) { const h = 53 + i * 7.200; schakel.buis(Array.from({ length: 13 }, (_, n) => { const a = (n / 12) * TAU, u = Math.cos(a) * 3.200, w = Math.sin(a) * 5; return i % 2 ? [KOGEL.x + u, KOGEL.y, h + w] : [KOGEL.x, KOGEL.y + u, h + w]; }), 1.150, 6); }
  zet("ketting", schakel, "Chroom"); const kogel = Array.from({ length: 21 }, (_, i) => { const a = -Math.PI / 2 + (i / 20) * Math.PI; return [Math.max(0.01, Math.cos(a) * 15), 40 + Math.sin(a) * 15]; }); zet("kogel", new Vorm().draai(kogel, 40), "Chroom", { x: KOGEL.x, y: KOGEL.y });
  zet("kogel-oog", new Vorm().draai([[5, 52], [5, 55.500], [3, 57], [0.01, 57]], 20), "Staal", { x: KOGEL.x, y: KOGEL.y });

  // ---------- Vijf autowrakken op een verhoging ----------
  beelden.beton = doek(132, 44, (g) => { g.fillStyle = "#6d6672"; g.fillRect(0, 0, 132, 44); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? GEEL : INKT; g.beginPath(); g.moveTo(i * 12 - 6, 44); g.lineTo(i * 12 + 6, 44); g.lineTo(i * 12 + 12, 36); g.lineTo(i * 12, 36); g.fill(); } }, 5);
  wand("verhoging", [[218, 92], [350, 92], [350, 133], [218, 133]], { h0: 0, h1: 17, zij: "lak:#4c4652", boven: "Beeld", beeldBoven: "beton", uv: (x, y) => [(x - 218) / 132, (y - 92) / 44] });
  [["#e9e6dc", -0.16], ["#2f6fc0", 0.1], ["#7fae8c", -0.04], ["#e07a1f", 0.14], ["#b8261d", -0.12]].forEach(([kleur, a], i) => {
    const O = { x: 284 + (i - 2) * 25.500, y: 112 + (i % 2) * 3, z: 17, draai: (a * 180) / Math.PI }, n = `auto-${i}`;
    zet(n, new Vorm().blok(-10, -16, 3.500, 10, 16, 10), `lak:${kleur}`, O);
    zet(`${n}-dak`, new Vorm().vlak([-8, 6, 10], [8, 6, 10], [6.800, 3, 17], [-6.800, 3, 17]).vlak([8, -10, 10], [-8, -10, 10], [-6.800, -7, 17], [6.800, -7, 17]).vlak([8, 6, 10], [8, -10, 10], [6.800, -7, 17], [6.800, 3, 17]).vlak([-8, -10, 10], [-8, 6, 10], [-6.800, 3, 17], [-6.800, -7, 17]), "lak:#20303c", O);
    zet(`${n}-top`, new Vorm().blok(-7, -7.500, 16.500, 7, 3.500, 18), `lak:${kleur}`, O);
    zet(`${n}-wiel`, new Vorm().buis([[-11, 9, 4], [11, 9, 4]], 4, 14).buis([[-11, -9, 4], [11, -9, 4]], 4, 14), "lak:#17151a", O);
    zet(`${n}-lamp`, new Vorm().blok(-8.500, 16, 6, -4.500, 16.800, 9).blok(4.500, 16, 6, 8.500, 16.800, 9), "gloei:#fff0b0", O); zet(`${n}-bumper`, new Vorm().buis([[-10, 17, 4], [10, 17, 4]], 1.300, 8), "Chroom", O);
  });

  // ---------- De koelkast: hier komt de bal weer tevoorschijn ----------
  const kast = [[48, 440], [112, 440], [118, 512], [54, 520]];
  wand("koelkast", kast, { h0: 40, h1: 98, zij: "lak:#d4d5ca", boven: "lak:#e6e7de" });
  staand("koelkast-deur", { x: 86, y: 520.500, z: 38, b: 64, h: 60, draai: -7, helt: 4, rand: "lak:#c3c4b9", teken(c) {
    c.fillStyle = "#dcddd2"; c.fillRect(0, 0, 64, 60); c.strokeStyle = INKT; c.lineWidth = 2.500; c.strokeRect(1.200, 1.200, 61.600, 57.600); c.fillStyle = "#b9baae"; c.fillRect(4, 4, 56, 14); c.fillStyle = "#8b8c82"; c.fillRect(47, 7, 9, 3); c.beginPath(); c.moveTo(1, 21); c.lineTo(63, 21); c.stroke();
    c.fillStyle = "#3a0b08"; c.fillRect(5, 25, 54, 34); const v = c.createLinearGradient(0, 25, 0, 60); v.addColorStop(0, "#2a0705"); v.addColorStop(1, "#ff4a2a"); c.fillStyle = v; c.fillRect(7, 27, 50, 33); } });
  lamp("gi", 86, 536, 60, "#ff5a36", 0.9);

  // ---------- Platen links en rechts ----------
  const vlakplaat = (n, p, x0, y0_, br, h, teken, hoog = PLAAT) => { beelden[n] = doek(br, h, (c) => { c.save(); c.translate(-x0, -y0_); teken(c); c.lineWidth = 7; c.strokeStyle = INKT; c.lineJoin = "round"; c.beginPath(); p.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); c.closePath(); c.stroke(); c.restore(); }, 5); wand(n, p, { h0: hoog - 2, h1: hoog, zij: "RandPlastic", boven: "Beeld", beeldBoven: n, uv: (x, y) => [(x - x0) / br, (y - y0_) / h] }); };
  vlakplaat("plaat-links", [[24, 548], [70, 540], [76, 640], [88, 692], [58, 718], [24, 738]], 22, 536, 70, 206, (c) => { c.fillStyle = "#3fb6e8"; c.fillRect(20, 530, 80, 220); c.fillStyle = "#8fdcf6"; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(46 + (i % 2) * 16, 566 + i * 36, 20, 6, -0.3, 0, TAU); c.fill(); } tandwiel(c, 44, 590, 17, "#f38b1d", INKT); tandwiel(c, 60, 634, 13, GEEL, INKT); });
  zet("zwaaivoet", new Vorm().draai([[19, 0], [19, 4], [16, 6]], 32), "Chroom", { x: 52, y: 690, z: PLAAT }); zet("zwaailicht", new Vorm().draai([[16, 5], [16, 18], [13.500, 26], [7, 31], [0.01, 32]], 40, (a) => 1 + 0.03 * Math.cos(a * 16)), "glas:#ff1f3a", { x: 52, y: 690, z: PLAAT }); zet("zwaaikern", new Vorm().draai([[6, 6], [6, 18], [0.01, 20]], 16), "gloei:#ff5a6a", { x: 52, y: 690, z: PLAAT });
  vlakplaat("plaat-rechts", [[432, 398], [470, 384], [544, 392], [544, 470], [478, 474], [466, 458], [430, 452]], 426, 380, 122, 100, (c) => { c.fillStyle = "#f0508a"; c.fillRect(420, 376, 130, 110); c.fillStyle = "#ff9a4a"; for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 9) * Math.PI; c.beginPath(); c.moveTo(500, 452); c.lineTo(500 + Math.cos(a) * 120, 452 + Math.sin(a) * 120); c.lineTo(500 + Math.cos(a + 0.170) * 120, 452 + Math.sin(a + 0.170) * 120); c.fill(); } c.fillStyle = GEEL; c.beginPath(); c.arc(500, 452, 27, 0, TAU); c.fill(); c.fillStyle = "#7a2f5e"; c.fillRect(420, 452, 130, 30); tekst(c, "SEWER", 513, 461.5, 11, GEEL); });
  vlakplaat("plaat-was", [[466, 500], [544, 482], [544, 648], [466, 650]], 462, 478, 86, 176, (c) => {
    c.fillStyle = "#e07a1f"; c.fillRect(460, 470, 90, 190); c.fillStyle = "#f3a04a"; c.beginPath(); c.moveTo(460, 560); c.lineTo(550, 500); c.lineTo(550, 540); c.lineTo(460, 610); c.fill();
    // Wasmachine
    c.save(); c.translate(505, 588); c.rotate(-0.08); c.lineWidth = 3.500; c.strokeStyle = INKT; c.fillStyle = WIT; c.beginPath(); c.roundRect(-30, -38, 60, 78, 6); c.fill(); c.stroke(); c.fillStyle = "#c9ccd6"; c.fillRect(-26, -34, 52, 14); c.fillStyle = ROOD; c.beginPath(); c.arc(17, -27, 4, 0, TAU); c.fill(); c.fillStyle = "#8fdcf6"; c.beginPath(); c.arc(0, 10, 20, 0, TAU); c.fill(); c.stroke(); c.fillStyle = "#2f7fc4"; c.beginPath(); c.arc(0, 10, 15, 0.200, Math.PI - 0.200); c.fill(); c.restore();
    tandwiel(c, 492, 524, 15, "#6d3614", "#e07a1f"); tandwiel(c, 520, 516, 11, "#6d3614", "#e07a1f"); });
  vlakplaat("plaat-slijm", [[466, 658], [544, 658], [544, 734], [508, 700]], 462, 654, 86, 86, (c) => { c.fillStyle = "#6d3614"; c.fillRect(460, 650, 90, 90); c.fillStyle = GROEN; c.beginPath(); c.moveTo(460, 650); c.lineTo(550, 650); c.lineTo(550, 684); for (let i = 0; i < 5; i++) c.quadraticCurveTo(541 - i * 18, 712 - (i % 2) * 22, 532 - i * 18, 676); c.fill(); c.fillStyle = "#c9f27a"; for (const [x, y] of [[486, 668], [510, 672], [532, 666]]) { c.beginPath(); c.ellipse(x, y, 6, 3, 0.3, 0, TAU); c.fill(); } });
  // Het laatste stukje wand boven de linker buitenbaan (in het spel een poortje dat een teruggerolde bal doorlaat)
  wand("wand-links", [[64, 719], [68, 725], [23, 755], [22, 748]], { h0: 0, h1: 25, zij: "Staal", boven: "Chroom" });
  for (const [x, y] of [[36, 560], [62, 552], [534, 402], [536, 460], [474, 510], [536, 492], [536, 640], [474, 640], [534, 668], [534, 716]]) schroef(x, y);
  // Blauwe platen boven de zes doelen onderin, oranje boven de broodrooster
  for (const [n, x, a, c] of [["l", 119, 548, 652], ["r", 464, 561, 652]]) wand(`blauw-${n}`, [[x, a], [x + 8, a], [x + 8, c], [x, c]], { h0: 26, h1: 29, zij: "lak:#1b52a8", boven: "lak:#3fa0ea" });
  wand("roosterplaat", [[366, 332], [396, 341], [392, 353], [363, 345]], { h0: 27, h1: 30, zij: "lak:#b85f0c", boven: "lak:#ffb52e" });

  // ---------- De driehoeken: hemel links, vuur rechts ----------
  vlakplaat("hemel", [[106, 784], [126, 782], [168, 888], [156, 901], [106, 868]], 100, 776, 74, 130, (c) => { c.fillStyle = "#3fb6e8"; c.fillRect(100, 776, 80, 130); c.fillStyle = WIT; for (const [x, y, r] of [[112, 872, 12], [128, 882, 13], [146, 892, 12], [160, 890, 9], [110, 790, 9], [122, 788, 7]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.strokeStyle = GEEL; c.lineWidth = 4; c.beginPath(); c.ellipse(120, 824, 11, 5, -0.2, 0, TAU); c.stroke(); c.fillStyle = WIT; c.strokeStyle = INKT; c.lineWidth = 2; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(121, 846); c.quadraticCurveTo(121 + s * 8, 832, 121 + s * 15, 836); c.quadraticCurveTo(121 + s * 14, 850, 121, 858); c.fill(); c.stroke(); } }, PLAAT + 4);
  vlakplaat("vuur", [[462, 784], [442, 782], [400, 888], [412, 901], [462, 868]], 394, 776, 74, 130, (c) => { c.fillStyle = "#a81f18"; c.fillRect(390, 776, 80, 130); for (const [k, s] of [["#f3701c", 1], [GEEL, 0.58]]) { c.fillStyle = k; for (const [x, y, r] of [[418, 896, 17], [438, 888, 20], [456, 872, 17]]) { c.beginPath(); c.moveTo(x - r * s, y); c.quadraticCurveTo(x - r * s, y - 26 * s, x - 3 * s, y - 62 * s); c.quadraticCurveTo(x + 4 * s, y - 36 * s, x + r * s, y - 28 * s); c.quadraticCurveTo(x + r * s, y, x + r * s, y + 8); c.lineTo(x - r * s, y + 8); c.fill(); } } }, PLAAT + 4);

  // ---------- De blauwe bus rechtsboven ----------
  const B = { x: 494, y: 134, z: 50, draai: -7 }, rondom = (b2, h2, r) => { const p = []; for (const [cx, cy, a0] of [[b2 - r, h2 - r, 0], [-b2 + r, h2 - r, 1], [-b2 + r, -h2 + r, 2], [b2 - r, -h2 + r, 3]]) for (let i = 0; i <= 5; i++) { const a = (a0 + i / 5) * (TAU / 4); p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; };
  const terug = (p) => p.map(([x, y]) => [x, y - 9.500]);
  const schuif = (p) => { const a = (B.draai * Math.PI) / 180; return p.map(([x, y]) => [B.x + x * Math.cos(a) - y * Math.sin(a), B.y + x * Math.sin(a) + y * Math.cos(a)]); };
  wand("busje-onder", schuif(rondom(25, 52, 8)), { h0: B.z + 5, h1: B.z + 22, zij: "lak:#2f8fc8", boven: "lak:#2f8fc8" }); wand("busje-raam", schuif(terug(rondom(23.500, 41, 6))), { h0: B.z + 22, h1: B.z + 33, zij: "lak:#16242e" }); wand("busje-dak", schuif(terug(rondom(25, 42.500, 8))), { h0: B.z + 33, h1: B.z + 39, zij: "lak:#3f9fd6", boven: "lak:#3f9fd6" }); wand("busje-goot", schuif(terug(rondom(26, 43.500, 8))), { h0: B.z + 32, h1: B.z + 34, zij: "lak:#eef2f2", boven: "lak:#eef2f2" });
  zet("busje-stijl", [-34, -14, 6].reduce((v, y) => v.blok(-24.600, y, 22, -23, y + 4, 33).blok(23, y, 22, 24.600, y + 4, 33), new Vorm()), "lak:#2f8fc8", B);
  // Schuine voorruit in twee delen, met blauwe stijlen
  const neus = (x, t, op = 0) => [x, 51 - 19 * t + op * 0.7, 22 + 14 * t + op * 0.9];
  zet("busje-neus", new Vorm().vlak(neus(-24.500, 0), neus(24.500, 0), neus(24, 1), neus(-24, 1)).vlak([24.500, 51, 22], [24.500, 30, 22], [24, 30, 36], [24, 32, 36]).vlak([-24.500, 30, 22], [-24.500, 51, 22], [-24, 32, 36], [-24, 30, 36]), "lak:#2f8fc8", B);
  zet("busje-ruit", [[-21.500, -1.800], [1.800, 21.500]].reduce((v, [a, b2]) => v.vlak(neus(a, 0.12, 1), neus(b2, 0.12, 1), neus(b2, 0.9, 1), neus(a, 0.9, 1)), new Vorm()), "lak:#16242e", B);
  zet("busje-wiel", new Vorm().buis([[-26, 34, 5], [26, 34, 5]], 8, 20).buis([[-26, -34, 5], [26, -34, 5]], 8, 20), "lak:#17151a", B); zet("busje-lamp", new Vorm().buis([[-16, 51, 14], [-16, 53.500, 14]], 4.500, 18).buis([[16, 51, 14], [16, 53.500, 14]], 4.500, 18), "gloei:#fff2c0", B); zet("busje-bumper", new Vorm().buis([[-24, 54, 7], [24, 54, 7]], 2, 10), "Chroom", B);
  zet("busje-poot", new Vorm().buis([[0, 0, -50], [0, 0, 6]], 4, 12), "Chroom", B);
  // Rode koepel ernaast
  zet("koepel", new Vorm().draai(Array.from({ length: 10 }, (_, i) => { const a = (i / 9) * (Math.PI / 2); return [Math.max(0.01, Math.cos(a) * 26), 34 + Math.sin(a) * 23]; }), 32), "plastic:#e2241c", { x: 452, y: 236 }); zet("koepel-voet", new Vorm().draai([[8, 0], [8, 28], [27, 30], [27, 34], [0.01, 34.500]], 28), "lak:#2a2530", { x: 452, y: 236 });

  // ---------- Het hondenhok ----------
  const H = { x: 500, y: 330, z: 0, draai: 4 };
  zet("hok", new Vorm().blok(-30, -26, 0, 30, 24, 40), "lak:#6f7480", H);
  zet("hok-dak", new Vorm().vlak([-36, 28, 36], [0, 28, 66], [0, -30, 66], [-36, -30, 36]).vlak([0, 28, 66], [36, 28, 36], [36, -30, 36], [0, -30, 66]).vlak([-36, -30, 36], [0, -30, 66], [0, 28, 66], [-36, 28, 36]).vlak([36, -30, 36], [36, 28, 36], [0, 28, 66], [0, -30, 66]), "lak:#4a3b72", H);
  staand("hok-voor", { x: 500 - 2, y: 356, z: 0, b: 62, h: 66, draai: 4, helt: 3, rand: "lak:#565b66", vorm: [[1, 30], [31, 3], [61, 30], [61, 66], [1, 66]], teken(c) {
    c.fillStyle = "#8a909c"; c.fillRect(0, 0, 62, 66); c.strokeStyle = "#5d626e"; c.lineWidth = 1.800; for (let r = 0; r < 6; r++) { c.beginPath(); c.moveTo(0, 11 * r + 4); c.lineTo(62, 11 * r + 4); for (let i = 0; i < 5; i++) { const x = i * 15 + (r % 2) * 7; c.moveTo(x, 11 * r + 4); c.lineTo(x, 11 * r + 15); } c.stroke(); }
    c.fillStyle = INKT; c.beginPath(); c.moveTo(15, 66); c.lineTo(15, 46); c.quadraticCurveTo(31, 26, 47, 46); c.lineTo(47, 66); c.fill(); c.save(); c.translate(31, 23); c.scale(0.62, 0.62); bot(c, WIT, INKT); c.restore(); } });
  // Autobanden en een vat tussen de kraan en het hok
  const band = (x, y, n) => { for (let i = 0; i < n; i++) zet(`band-${x}-${i}`, new Vorm().draai([[8, 1], [15, 0], [18, 3], [18, 8], [15, 11], [8, 10], [8, 1]], 32, (a) => 1 + 0.012 * Math.cos(a * 24)), "ZwartRubber", { x: x + (i % 2) * 2, y: y + (i % 2), z: i * 11 }); };
  band(436, 318, 3); band(434, 362, 2); band(454, 286, 2);

  // ---------- Het riool: een putdeksel op een laag slijm ----------
  beelden.deksel = doek(64, 64, (c) => { c.fillStyle = "#2f6fc0"; c.fillRect(0, 0, 64, 64); c.strokeStyle = "#16386c"; c.lineWidth = 3; for (const r of [28, 21]) { c.beginPath(); c.arc(32, 32, r, 0, TAU); c.stroke(); } c.fillStyle = "#16386c"; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) c.fillRect(27.500 + i * 10, 28 + j * 9, 9 - 1, 5); }, 6);
  const D = { x: 456, y: 452, z: 34, draai: 0 };
  zet("deksel-zij", new Vorm().draai([[26, 0], [26, 6]], 40).draaiX(16), "lak:#1d4688", D); zet("deksel", new Vorm().plaat(Array.from({ length: 40 }, (_, i) => [Math.cos((i / 40) * TAU) * 26, Math.sin((i / 40) * TAU) * 26]), null, 6, (x, y) => [0.5 + x / 56, 0.5 + y / 56]).draaiX(16), "Beeld", { ...D, beeld: "deksel" });
  zet("slijm", new Vorm().draai([[24, 0], [31, 2], [32, 6], [27, 10], [0.01, 11]], 40, (a) => 1 + 0.09 * Math.sin(a * 5) + 0.05 * Math.sin(a * 3 + 1)), "lak:#7cc21f", { x: 458, y: 451, z: 24 }); zet("slijm-druppel", [[434, 455, 10], [447, 466, 6], [476, 463, 12]].reduce((v, [x, y, z1]) => v.buis([[x, y, 32], [x, y + 1, z1]], 3.600, 12), new Vorm()), "lak:#7cc21f");

  // ---------- Afdekplaat boven in de afschietbaan ----------
  vlakplaat("baandeksel", [[548, 262], [584, 262], [584, 496], [548, 496]], 546, 258, 42, 242, (c) => { c.fillStyle = "#2a2530"; c.fillRect(540, 250, 60, 260); for (let i = 0; i < 3; i++) for (const y of [262, 470]) { c.fillStyle = GEEL; c.beginPath(); c.moveTo(540 + i * 22, y + 26); c.lineTo(551 + i * 22, y + 26); c.lineTo(563 + i * 22, y); c.lineTo(552 + i * 22, y); c.fill(); } c.save(); c.translate(567, 378); c.rotate(-Math.PI / 2); tekst(c, "JUNK SPINNER", 0, 0, 19, GEEL); c.restore(); });
  for (const [x, y] of [[566, 296], [566, 462]]) schroef(x, y);
  lamp("gi", 284, 150, 70, "#ffd9a0", 0.8); lamp("gi", 450, 420, 70, "#ffb0c8", 0.5); lamp("gi", 284, 780, 150, "#dfe9ff", 0.5);
}
