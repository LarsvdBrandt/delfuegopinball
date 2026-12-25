// Theatre of Magic: de toverkist op zijn draaischijf, het grote zaagblad, de magneetring, de vaste bal en rode lopers op de hellingen.
export function speelgoed({ zet, lamp, Vorm, TAU, PLAAT, beelden, doek, staand, schoten }) {
  const bol = (r, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [Math.max(0.01, r * Math.cos(a)), r * Math.sin(a)]; });
  const GOUD = "Goud", INKT = "#1a0f24";
  const ster = (c, x, y, r, k) => { c.fillStyle = k; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2, q = i % 2 ? r * 0.44 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); };

  // De kist: donkerpaars met een gouden lijst en twee riemen, voorop het gat
  const K = [226, 392], B = 33, D = 24, Z = 4, H = 60;
  const lijst = (c, b, h, d) => { c.fillStyle = "#e9a92c"; c.fillRect(0, 0, b, d); c.fillRect(0, h - d, b, d); c.fillRect(0, 0, d, h); c.fillRect(b - d, 0, d, h); c.fillStyle = "#fff0b8"; const nx = Math.round(b / 9), ny = Math.round(h / 9); for (let i = 0; i <= nx; i++) for (const y of [d / 2, h - d / 2]) { c.beginPath(); c.arc(d / 2 + ((b - d) * i) / nx, y, 0.9, 0, 7); c.fill(); } for (let i = 1; i < ny; i++) for (const x of [d / 2, b - d / 2]) { c.beginPath(); c.arc(x, d / 2 + ((h - d) * i) / ny, 0.9, 0, 7); c.fill(); } };
  const riem = (c, x, y, l) => { c.fillStyle = "#e9a92c"; c.fillRect(x - 2.6, y, 5.2, l); c.beginPath(); c.arc(x, y + l, 4.8, 0, 7); c.fill(); c.fillStyle = "#6b3a16"; c.beginPath(); c.arc(x, y + l, 1.7, 0, 7); c.fill(); };
  beelden.kistvoor = doek(66, 60, (c) => { c.fillStyle = "#43246f"; c.fillRect(0, 0, 66, 60); c.fillStyle = "#e9a92c"; c.fillRect(0, 13, 66, 3); riem(c, 13, 0, 25); riem(c, 53, 0, 25); lijst(c, 66, 60, 5); c.fillStyle = "#e9a92c"; c.beginPath(); c.arc(33, 38, 17, Math.PI, 0); c.lineTo(50, 60); c.lineTo(16, 60); c.fill(); c.fillStyle = "#07030f"; c.beginPath(); c.arc(33, 38, 13.6, Math.PI, 0); c.lineTo(46.6, 60); c.lineTo(19.4, 60); c.fill(); }, 8);
  beelden.kistzij = doek(48, 60, (c) => { c.fillStyle = "#43246f"; c.fillRect(0, 0, 48, 60); c.fillStyle = "#e9a92c"; c.fillRect(0, 13, 48, 3); lijst(c, 48, 60, 5); ster(c, 24, 36, 11, "#ffd45a"); }, 6);
  beelden.kistdak = doek(70, 52, (c) => { c.fillStyle = "#54308a"; c.fillRect(0, 0, 70, 52); for (const x of [15, 55]) { c.fillStyle = "#e9a92c"; c.fillRect(x - 2.6, 0, 5.2, 52); } lijst(c, 70, 52, 5.5); ster(c, 35, 27, 13, "#ffd45a"); }, 8);
  const plek = { x: K[0], y: K[1], z: Z };
  zet("schijf", new Vorm().draai([[43, 0], [43, 2.4], [41, Z], [0.01, Z]], 48), GOUD, { x: K[0], y: K[1] });
  zet("kist-voor", new Vorm().vlak([-B, D, 0], [B, D, 0], [B, D, H], [-B, D, H]), "Beeld", { ...plek, beeld: "kistvoor" });
  zet("kist-zij", new Vorm().vlak([-B, -D, 0], [-B, D, 0], [-B, D, H], [-B, -D, H]).vlak([B, D, 0], [B, -D, 0], [B, -D, H], [B, D, H]).vlak([B, -D, 0], [-B, -D, 0], [-B, -D, H], [B, -D, H]), "Beeld", { ...plek, beeld: "kistzij" });
  zet("kist-rand", new Vorm().blok(-B - 2, -D - 2, H, B + 2, D + 2, H + 5), "lak:#e0a02a", plek);
  zet("kist-dak", new Vorm().vlak([-B - 2, D + 2, H + 5.1], [B + 2, D + 2, H + 5.1], [B + 2, -D - 2, H + 5.1], [-B - 2, -D - 2, H + 5.1]), "Beeld", { ...plek, beeld: "kistdak" });
  lamp("gi", K[0], K[1] + 46, 66, "#ffdca0", 0.45);

  // De vaste bal achter zijn doel
  const v = schoten.vastebal, d = 19;
  zet("vast", new Vorm().draai(bol(12, 20), 32), "Chroom", { x: v.x + Math.sin(v.hoek) * d, y: v.y - Math.cos(v.hoek) * d, z: 12 });

  // Het grote zaagblad linksboven
  const tand = [], n = 26; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 0.72) / n) * TAU; tand.push([55 + 53 * Math.cos(a), 55 + 53 * Math.sin(a)], [55 + 45 * Math.cos(b), 55 + 45 * Math.sin(b)]); }
  staand("zaagblad", { x: 176, y: 172, z: PLAAT + 4, b: 110, h: 110, helt: 62, dik: 3, rand: "Chroom", scherp: 6, vorm: tand, teken(c) {
    const g = c.createLinearGradient(0, 0, 110, 110); g.addColorStop(0, "#f4f5f8"); g.addColorStop(0.5, "#b9bdc9"); g.addColorStop(1, "#e6e8ee"); c.fillStyle = g; c.fillRect(0, 0, 110, 110);
    c.strokeStyle = "rgba(90,95,115,.35)"; c.lineWidth = 1; for (const r of [24, 31, 38]) { c.beginPath(); c.arc(55, 55, r, 0, 7); c.stroke(); }
    c.fillStyle = "#c4202f"; c.beginPath(); c.arc(55, 55, 17, 0, 7); c.fill(); c.fillStyle = "#f2b632"; c.beginPath(); c.arc(55, 55, 8.5, 0, 7); c.fill(); c.fillStyle = INKT; c.beginPath(); c.arc(55, 55, 3.4, 0, 7); c.fill();
  } });
  lamp("gi", 176, 200, 100, "#ffe9c8", 0.5);

  // De magneetring: een rode spiraal waar de rechter helling doorheen loopt
  const R = [101, 366, 70], spiraal = Array.from({ length: 181 }, (_, i) => { const a = (i / 180) * TAU * 4.500, r = 13 + (i / 180) * 18; return [R[0] + r * Math.cos(a), R[1] + r * Math.sin(a), R[2]]; });
  zet("ring", new Vorm().buis(spiraal, 1.9, 10), "lak:#c4202f");
  for (const a of [0.6, 2.7, 4.8]) zet("ringpoot", new Vorm().buis([[R[0] + 33 * Math.cos(a), R[1] + 33 * Math.sin(a), 0], [R[0] + 33 * Math.cos(a), R[1] + 33 * Math.sin(a), R[2]]], 1.6, 8), "Chroom");

  // Rode lopers op het stijgende stuk van de twee hellingen, met een gouden streep opzij
  const loper = (naam, punten, tot, half) => {
    const pad = [], bij = (i) => punten[Math.max(0, Math.min(punten.length - 1, i))];
    for (let i = 0; i < tot; i++) for (let k = i ? 0 : 1; k < 8; k++) { const t = k / 8, [a, b, c, d] = [bij(i - 1), bij(i), bij(i + 1), bij(i + 2)]; pad.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
    const v = new Vorm(), g = new Vorm(), rand = pad.map((p, i) => { const a = pad[Math.max(0, i - 1)], b = pad[Math.min(pad.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    const p = (i, u, h) => [pad[i][0] + rand[i][0] * u, pad[i][1] + rand[i][1] * u, pad[i][2] + h];
    for (let i = 1; i < pad.length; i++) { v.vlak(p(i - 1, -half, 1.500), p(i - 1, half, 1.500), p(i, half, 1.500), p(i, -half, 1.500)); for (const s of [-1, 1]) g.vlak(p(i - 1, s * half - 2, 1.3), p(i - 1, s * half + 2, 1.3), p(i, s * half + 2, 1.3), p(i, s * half - 2, 1.3)); }
    zet(naam, v, "dof:#c4202f"); zet(`${naam}-goud`, g, GOUD);
  };
  loper("loper-m", [[318, 456, 0], [318, 424, 15], [317, 392, 30], [316, 350, 41], [313, 306, 48], [306, 276, 50]], 4, 20);
  loper("loper-r", [[441, 522, 0], [446, 490, 15], [451, 460, 30], [459, 424, 45], [466, 385, 56], [466, 344, 61], [446, 298, 63]], 5, 19);
}
