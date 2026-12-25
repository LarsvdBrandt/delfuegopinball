// Jurassic Park: een T-Rex van onszelf die zich over zijn gat buigt, achter een schrikdraad. Een ei van barnsteen bij het doel.
/** Lijf uit één stuk: een pad van [x, y, z, halve breedte, halve hoogte], vloeiend gemaakt. */
function lijf(Vorm, pad, n = 22, stap = 7) {
  const v = new Vorm(), at = (i) => pad[Math.max(0, Math.min(pad.length - 1, i))], p = [];
  for (let i = 0; i < pad.length - 1; i++) for (let k = 0; k < stap; k++) { const t = k / stap, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; p.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
  p.push([...pad.at(-1)]);
  const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((q) => q / l); }, kruis = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  let vorige = null;
  p.forEach((q, i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], t = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), zij = norm(kruis(t, Math.abs(t[2]) > 0.93 ? [0, 1, 0] : [0, 0, 1])), op = kruis(zij, t);
    const ring = Array.from({ length: n + 1 }, (_, k) => { const h = (k / n) * Math.PI * 2, c = Math.cos(h), s = Math.sin(h), rb = Math.max(0.05, q[3]), rh = Math.max(0.05, q[4]); return v.punt(...[0, 1, 2].map((j) => q[j] + zij[j] * c * rb + op[j] * s * rh), ...[0, 1, 2].map((j) => (zij[j] * c) / rb + (op[j] * s) / rh), k / n, i / p.length); });
    if (vorige) for (let k = 0; k < n; k++) v.driehoeken.push([vorige[k], ring[k + 1], ring[k]], [vorige[k], vorige[k + 1], ring[k + 1]]);
    vorige = ring;
  });
  return v;
}

/** Lange snavel, kam en smalle vleugels: een vlieger van onszelf boven de draadbaan. */
function vlieger(zet, Vorm, x, y, z, draai) {
  const c = Math.cos(draai), s = Math.sin(draai), p = (a, b, h) => [x + a * c - b * s, y + a * s + b * c, z + h], deel = (n, pad, mat) => zet(n, lijf(Vorm, pad.map(([a, b, h, w, d]) => [...p(a, b, h), w, d]), 14, 5), mat);
  deel("vlieger-lijf", [[0, -16, 0, 1, 1], [0, -8, 1, 4, 4], [0, 4, 2, 5.4, 5], [0, 14, 5, 3, 3], [0, 21, 9, 3.6, 3.6], [0, 30, 8, 1.6, 1.4], [0, 40, 6, 0.4, 0.4]], "dof:#8a5a30");
  deel("vlieger-kam", [[0, 22, 11, 2, 2], [0, 14, 15, 1.4, 1.8], [0, 6, 17, 0.4, 0.4]], "dof:#c0522c");
  for (const k of [-1, 1]) {
    const vlak = [[2, 8, 2], [12, 13, 7], [24, 10, 9], [42, -2, 4], [30, -3, 6], [18, -6, 5], [6, -10, 1]].map(([a, b, h]) => p(a * k, b, h)), v = new Vorm();
    for (const [kant, dz] of [[1, 0.7], [-1, -0.7]]) { const q = vlak.map((r) => v.punt(r[0], r[1], r[2] + dz, 0, 0, kant, 0, 0)); for (let i = 1; i < q.length - 1; i++) v.driehoeken.push(kant * k > 0 ? [q[0], q[i + 1], q[i]] : [q[0], q[i], q[i + 1]]); }
    zet("vlieger-vleugel", v, "dof:#a8733f");
    zet("vlieger-bot", new Vorm().buis([[2, 8, 3], [12, 13, 8], [24, 10, 10], [42, -2, 5]].map(([a, b, h]) => p(a * k, b, h)), 1.5, 8), "dof:#7a4c26");
  }
  zet("vlieger-poot", new Vorm().buis([[x, y, 24], [x, y, z]], 1.1, 8), "Chroom");
}

export function speelgoed({ zet, lamp, Vorm, PLAAT, doek, beelden, doos }) {
  const bol = (r, n = 14, k = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [Math.max(0.01, r * Math.cos(a)), r * k * Math.sin(a)]; });
  const huid = "dof:#9a6232", rug = "dof:#5e3417", buik = "dof:#d8b27a", tand = "lak:#fffaf0";
  // Alles van de T-Rex is om zijn staart gedraaid, zodat zijn kop boven het hol hangt
  const DC = Math.cos(0.29), DS = Math.sin(0.29), plek = (x, y) => [172 + (x - 134) * DC - (y - 136) * DS, 128 + (x - 134) * DS + (y - 136) * DC];
  const deel = (n, pad, mat, stap) => zet(n, lijf(Vorm, pad.map(([x, y, ...r]) => [...plek(x, y), ...r]), 22, stap), mat);
  const los = (n, v, mat, o) => { const [x, y] = plek(o.x, o.y); zet(n, v, mat, { ...o, x, y }); };
  // Lijf: staart linksboven, kop boven het gat rechtsonder
  deel("rex-lijf", [[150, 118, 40, 1, 1], [134, 136, 44, 5, 5], [134, 160, 52, 10, 11], [150, 182, 62, 18, 21], [174, 196, 70, 22, 25], [196, 210, 80, 18, 20], [210, 220, 94, 13, 14], [222, 230, 104, 12, 12], [230, 237, 107, 11, 11]], huid);
  deel("rex-buik", [[160, 190, 54, 12, 14], [178, 202, 58, 17, 17], [198, 217, 72, 13, 13], [212, 229, 88, 9, 9]], buik);
  // Kop: bovenkaak en onderkaak, bek open
  deel("rex-kop", [[219, 226, 110, 3, 3], [225, 232, 112, 15, 15], [234, 241, 111, 17, 16], [243, 251, 105, 13.5, 12.5], [252, 261, 101, 12, 10.5], [259, 269, 98, 9, 8.5], [262, 273, 96, 1, 1]], huid);
  deel("rex-kaak", [[222, 230, 96, 5, 4], [231, 241, 87, 12, 4.6], [240, 252, 77, 10.5, 4.2], [248, 262, 69, 7.5, 3.6], [252, 267, 66, 1, 1]], huid);
  deel("rex-tong", [[228, 238, 94, 6, 2.4], [238, 250, 83, 6, 2.4], [246, 260, 75, 4, 1.8]], "lak:#d8503c");
  const R = [0.66, 0.75], Z = [-0.75, 0.66];
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
    const t = i / 5, b = 12 - t * 4.5, x = 241 + R[0] * t * 26, y = 249 + R[1] * t * 26, z = 99 - t * 6;
    los("rex-tand", new Vorm().draai([[0.01, -10], [2.3, 0]], 8), tand, { x: x + Z[0] * b * s, y: y + Z[1] * b * s, z });
    if (i < 5) los("rex-tand", new Vorm().draai([[1.9, 0], [0.01, 8]], 8), tand, { x: x - 5 + Z[0] * (b - 2) * s, y: y - 1 + Z[1] * (b - 2) * s, z: z - 17 - t * 10 });
  }
  for (const s of [-1, 1]) {
    const o = [235 + Z[0] * 13 * s, 241 + Z[1] * 13 * s, 122];
    los("rex-wenk", new Vorm().draai(bol(7.4, 12, 0.7), 18), rug, { x: o[0] - 1, y: o[1] - 1, z: o[2] + 1.5 });
    los("rex-oog", new Vorm().draai(bol(5.4), 18), "lak:#ffc72e", { x: o[0] + 1.8, y: o[1] + 2, z: o[2] }); los("rex-pupil", new Vorm().draai(bol(2.7), 12), "lak:#120b06", { x: o[0] + 4, y: o[1] + 5.4, z: o[2] + 1.2 });
    los("rex-neus", new Vorm().draai(bol(1.6), 10), "dof:#33200f", { x: 258 + Z[0] * 4 * s, y: 267 + Z[1] * 4 * s, z: 104 });
    // Poten en de kleine armpjes
    const h = [164 + Z[0] * 17 * s, 190 + Z[1] * 17 * s];
    deel("rex-bil", [[h[0], h[1], 68, 3, 3], [h[0] + 2, h[1] + 2, 60, 13, 15], [h[0] + 9, h[1] + 9, 42, 10, 12], [h[0] + 6, h[1] + 5, 26, 6, 6], [h[0], h[1], 14, 4.6, 4.6], [h[0] + 4, h[1] + 5, 4, 5.5, 5]], huid);
    for (const d of [-0.5, 0, 0.5]) deel("rex-teen", [[h[0] + 2, h[1] + 2, 4, 4, 4], [h[0] + 2 + 13 * Math.cos(0.85 + d), h[1] + 2 + 13 * Math.sin(0.85 + d), 3, 2.6, 2.4], [h[0] + 2 + 18 * Math.cos(0.85 + d), h[1] + 2 + 18 * Math.sin(0.85 + d), 1.5, 0.6, 0.6]], huid);
    const a = [203 + Z[0] * 13 * s, 217 + Z[1] * 13 * s];
    deel("rex-arm", [[a[0], a[1], 76, 4.5, 4.5], [a[0] + 5, a[1] + 7, 68, 3.4, 3.4], [a[0] + 11, a[1] + 10, 70, 2.4, 2.4], [a[0] + 14, a[1] + 13, 67, 0.8, 0.8]], huid);
  }
  // Donkere strepen over de rug
  for (const [x, y, z, b] of [[136, 164, 63, 8], [149, 180, 81, 13], [163, 189, 91, 15], [177, 197, 95, 15], [191, 206, 98, 13], [204, 215, 105, 10], [215, 224, 114, 8]]) deel("rex-streep", [[x + Z[0] * b, y + Z[1] * b, z - 9, 1, 1], [x + Z[0] * b * 0.55, y + Z[1] * b * 0.55, z - 1.6, 3, 2], [x, y, z + 0.6, 3.6, 2], [x - Z[0] * b * 0.55, y - Z[1] * b * 0.55, z - 1.6, 3, 2], [x - Z[0] * b, y - Z[1] * b, z - 9, 1, 1]], rug, 5);
  lamp("gi", 214, 290, 96, "#ffe0a8", 0.9); lamp("gi", 150, 214, 70, "#ffe0a8", 0.5);
  // Schrikdraad langs het verblijf
  const palen = [[120, 247], [158, 273], [194, 294], [230, 314]];
  palen.forEach(([x, y], i) => { zet(`hek${i}`, new Vorm().blok(-2.6, -2.6, 20, 2.6, 2.6, 58), "metaal:#8f9696", { x, y }); zet(`hekdop${i}`, new Vorm().draai([[3.8, 58], [3.8, 61], [2.8, 64.5], [0.01, 65.5]], 14), "gloei:#ffb020", { x, y }); });
  for (const z of [33, 41, 49]) zet("draad", new Vorm().buis(palen.map(([x, y]) => [x, y, z]), 0.8, 6), "Chroom", { dun: true });
  // Gevlekt ei in een nest, achter het doel
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 17 + (i % 3) * 2.6; zet("nest", new Vorm().buis([[Math.cos(a) * r, Math.sin(a) * r, 27 + (i % 4)], [Math.cos(a + 1) * (r - 1), Math.sin(a + 1) * (r - 1), 30 + (i % 3)]], 1.5, 6), i % 2 ? "dof:#b98a4a" : "dof:#8f6430", { x: 320, y: 226 }); }
  beelden.schaal = doek(80, 60, (c) => { c.fillStyle = "#fff1cf"; c.fillRect(0, 0, 80, 60); c.fillStyle = "#c98a3a"; for (let i = 0; i < 22; i++) { c.beginPath(); c.arc((i * 29) % 80, (i * 17) % 60, 2 + (i % 3) * 1.4, 0, 7); c.fill(); } }, 4);
  zet("ei", new Vorm().draai(Array.from({ length: 17 }, (_, i) => { const t = i / 16, a = -Math.PI / 2 + Math.PI * t; return [Math.max(0.01, 16 * Math.cos(a) * (1 - 0.18 * Math.sin(a))), 23 * Math.sin(a)]; }), 28).draaiX(62), "Beeld", { x: 320, y: 226, z: 46, beeld: "schaal" });
  lamp("gi", 320, 258, 60, "#ffcf80", 0.5);
  // Stroomschuurtje
  zet("schuur", new Vorm().blok(-15, -9, 0, 15, 9, 30), "dof:#8b9490", { x: 494, y: 272, draai: 11 }); zet("schuurdak", new Vorm().blok(-18, -12, 30, 18, 12, 34), "lak:#ffc72e", { x: 494, y: 272, draai: 11 });
  beelden.stroom = doek(24, 18, (c) => { c.fillStyle = "#ffc72e"; c.fillRect(0, 0, 24, 18); c.fillStyle = "#0c1b16"; c.beginPath(); for (const [i, [x, y]] of [[13, 1], [6, 10], [11, 10], [9, 17], [18, 7], [12.5, 7]].entries()) i ? c.lineTo(x, y) : c.moveTo(x, y); c.fill(); }, 8);
  zet("schuurbord", new Vorm().vlak([-15, 8, 34.4], [15, 8, 34.4], [15, -10, 34.4], [-15, -10, 34.4]), "Plaat", { x: 494, y: 272, draai: 11, beeld: "stroom" });
  vlieger(zet, Vorm, 508, 744, 62, 0.35);
  // De aftakking begint boven in de lucht: daar hoort geen klepje op de vloer
  doos.lijst.splice(0, doos.lijst.length, ...doos.lijst.filter((x) => x.naam !== "oversteek-klep"));
  // De ramp is de hele weg helder plastic: maak de pijlen erop rustig
  beelden.helling = doek(128, 256, (c) => { c.strokeStyle = "#ffffff"; c.globalAlpha = 0.3; c.lineWidth = 11; for (const y of [48, 176]) { c.beginPath(); c.moveTo(40, y + 18); c.lineTo(64, y - 6); c.lineTo(88, y + 18); c.stroke(); } }, 2);
}
