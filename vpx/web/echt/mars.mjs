// Revenge From Mars: het scherm achterin, twee chromen schotels boven de driehoeken, de klep in het midden en twee marsmannetjes aan de zijkant.
import { buildTrack } from "../../../components/game/ramp";

export function speelgoed({ zet, wand, lamp, Vorm, TAU, PLAAT, doek, beelden, staand, schroef, l }) {
  const ZWART = "lak:#0d0f15", GROEN = "plastic:#3fae5c", DONKER = "plastic:#23743f", ROODGLAS = "glas:#ff2438";
  const bol = (r, k = 1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [Math.max(0.01, r * Math.cos(a)), r * k * Math.sin(a)]; });

  // ---------- Het scherm: rode planeet, en schotels boven de stad ----------
  const B = 322, H = 76;
  staand("scherm", { x: 283, y: 112, z: 64, b: B, h: H, helt: 28, dik: 4, rand: ZWART, scherp: 5, teken(c) {
    c.fillStyle = "#0d0f15"; c.fillRect(0, 0, B, H); c.save(); c.beginPath(); c.roundRect(5, 5, B - 10, H - 10, 4); c.clip();
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#050a24"); g.addColorStop(1, "#1c3a8c"); c.fillStyle = g; c.fillRect(0, 0, B, H);
    for (let i = 0; i < 60; i++) { const r = Math.sin(i * 91.7) * 9973, q = Math.sin(i * 37.3) * 7919; c.fillStyle = "rgba(255,255,255,.8)"; c.fillRect((r - Math.floor(r)) * B, (q - Math.floor(q)) * 44, 1.1, 1.1); }
    const p = c.createRadialGradient(150, 14, 4, 161, 30, 46); p.addColorStop(0, "#ff9a5c"); p.addColorStop(0.55, "#d2482a"); p.addColorStop(1, "#6d1518"); c.fillStyle = p; c.beginPath(); c.arc(161, 32, 34, 0, TAU); c.fill();
    c.fillStyle = "rgba(90,16,20,.55)"; for (const [x, y, r] of [[148, 26, 6], [172, 40, 8], [176, 18, 4], [150, 46, 4]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.7, 0, 0, TAU); c.fill(); }
    for (const [k, s] of [["#17306e", 0], ["#070b18", 1]]) for (let x = 0, i = s * 30; x < B; i++) { const r = Math.abs(Math.sin(i * 12.9 + s)), b = 8 + r * 9, h = 9 + Math.abs(Math.sin(i * 7.3 + s * 2)) * (s ? 15 : 24); c.fillStyle = k; c.fillRect(x, H - 5 - h, b, h); if (s) { c.fillStyle = "#ffd23a"; for (let v = H - h; v < H - 8; v += 4.5) for (let u = x + 2; u < x + b - 2; u += 3.600) if (Math.sin(u * 5 + v * 3) > 0.35) c.fillRect(u, v, 1.500, 1.800); } x += b; }
    for (const [x, y, s] of [[60, 24, 1], [262, 20, 1.12], [104, 40, 0.55], [222, 42, 0.6]]) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = "rgba(120,255,150,.34)"; c.beginPath(); c.moveTo(-6, 4); c.lineTo(6, 4); c.lineTo(17, 40); c.lineTo(-17, 40); c.fill(); c.fillStyle = "#8ef06a"; c.beginPath(); c.arc(0, -2, 8, Math.PI, 0); c.fill(); c.fillStyle = "#c9ccd6"; c.beginPath(); c.ellipse(0, 1, 20, 5.500, 0, 0, TAU); c.fill(); c.fillStyle = "#e2263a"; for (const u of [-12, -4, 4, 12]) { c.beginPath(); c.arc(u, 2, 1.500, 0, TAU); c.fill(); } c.restore(); }
    c.restore(); c.strokeStyle = "#e2263a"; c.lineWidth = 1.600; c.beginPath(); c.roundRect(4, 4, B - 8, H - 8, 5); c.stroke();
  } });
  for (const x of [130, 436]) zet("schermvoet", new Vorm().draai([[3.4, 0], [3.4, 66]], 14), "Chroom", { x, y: 110 });
  lamp("gi", 283, 138, 84, "#9fc0ff", 0.4);

  // ---------- Hellingen van rood doorzichtig plastic ----------
  for (const id of ["ramp-l", "ramp-r"]) {
    const spec = l.ramps.find((x) => x.id === id), t = buildTrack(spec), tot = Math.round(t.n * spec.wireFrom), h = spec.half - 1, bodem = new Vorm(), q = (i, u, z) => [t.x[i] - t.ty[i] * u, t.y[i] + t.tx[i] * u, t.z[i] + z];
    for (let i = 0; i < tot; i += 3) { const j = Math.min(tot, i + 3); bodem.vlak(q(i, -h, 0.4), q(i, h, 0.4), q(j, h, 0.4), q(j, -h, 0.4)); }
    zet(`rood-${id}`, bodem, "glas:#ff1f38"); for (const u of [-h - 1, h + 1]) zet(`boord-${id}`, new Vorm().buis(Array.from({ length: Math.ceil(tot / 4) + 1 }, (_, i) => q(Math.min(tot, i * 4), u, 13)), 2, 8), "lak:#e2263a");
  }

  // ---------- Plaat boven de dichte hoek achter de vier doelen: een planeet met een ring ----------
  const hoek = [[236, 240], [245, 206], [252, 168], [252, 138], [284, 146], [315, 175], [334, 220], [334, 240]];
  beelden.hoekplaat = doek(110, 120, (c) => {
    c.translate(-232, -130); c.fillStyle = "#101a4a"; c.fillRect(232, 130, 110, 120); c.fillStyle = "#1c2f86"; c.beginPath(); c.arc(290, 206, 44, 0, TAU); c.fill();
    c.fillStyle = "#fff"; for (const [x, y, q] of [[262, 160, 1.5], [282, 158, 1.1], [306, 178, 1.4], [254, 222, 1.3], [322, 226, 1.5], [258, 186, 1], [318, 200, 1]]) { c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); }
    c.save(); c.translate(288, 205); c.rotate(-0.42); c.strokeStyle = "#06080f"; c.lineWidth = 9; c.beginPath(); c.ellipse(0, 0, 33, 9, 0, 0, TAU); c.stroke(); c.strokeStyle = "#ffd23a"; c.lineWidth = 4.500; c.stroke();
    c.fillStyle = "#ff8a1f"; c.strokeStyle = "#06080f"; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 19, 0, TAU); c.fill(); c.stroke(); c.save(); c.clip(); c.fillStyle = "#e2562a"; c.fillRect(-20, -9, 40, 5); c.fillRect(-20, 9, 40, 4); c.restore();
    c.strokeStyle = "#06080f"; c.lineWidth = 9; c.beginPath(); c.ellipse(0, 0, 33, 9, 0, 0.12, Math.PI - 0.12); c.stroke(); c.strokeStyle = "#ffd23a"; c.lineWidth = 4.500; c.beginPath(); c.ellipse(0, 0, 33, 9, 0, 0, Math.PI); c.stroke(); c.restore();
    c.strokeStyle = "#4fcf6c"; c.lineWidth = 4; c.lineJoin = "round"; c.beginPath(); hoek.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.stroke();
  }, 6);
  wand("hoekplaat", hoek, { h0: PLAAT - 3, h1: PLAAT, zij: "plastic:#0b1238", boven: "Plaat", beeldBoven: "hoekplaat", uv: (x, y) => [(x - 232) / 110, (y - 130) / 120] });
  for (const [x, y] of [[260, 150], [326, 231], [245, 231]]) schroef(x, y, PLAAT);

  // ---------- Schotels boven de driehoeken: chroom met een groene geslepen koepel ----------
  for (const [x, y, d] of [[127, 864, -14], [441, 864, 14]]) {
    const o = { x, y, z: 54, draai: d }, R = 35;
    zet("schotel", new Vorm().draai([[0.01, -5], [R * 0.55, -4], [R, 1], [R + 1.200, 3], [R, 5], [R * 0.66, 9.500], [R * 0.44, 11]], 48), "metaal:#d5d9e2", o);
    const naad = new Vorm(); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, p = (r, z, b) => [Math.cos(a + b / r) * r, Math.sin(a + b / r) * r, z]; naad.vlak(p(R * 0.96, 6, -0.7), p(R * 0.96, 6, 0.7), p(R * 0.67, 10, 0.7), p(R * 0.67, 10, -0.7)); } zet("naad", naad, "dof:#3c414d", o);
    zet("kraag", new Vorm().draai([[R * 0.46, 10], [R * 0.48, 12.500], [R * 0.42, 13.500]], 36), "Chroom", o);
    zet("koepel", new Vorm().draai([[R * 0.42, 12], [R * 0.42, 17], [R * 0.36, 23], [R * 0.2, 26.500], [0.01, 27.500]], 14), "glas:#12c96a", o);
    zet("poot", new Vorm().draai([[3, 0], [3, 52]], 12), "Chroom", { x, y }); lamp("gi", x, y - 4, 84, "#9dffc0", 0.35);
  }

  // ---------- De klep: metalen plaat die omhoog komt ----------
  beelden.klep = doek(76, 122, (c) => {
    c.fillStyle = "#5b6070"; c.fillRect(0, 0, 76, 122); c.fillStyle = "#8d93a3"; c.fillRect(3, 3, 70, 116); c.fillStyle = "#10131c"; c.beginPath(); c.roundRect(9, 9, 58, 104, 5); c.fill();
    c.save(); c.clip(); c.translate(38, 66); for (let i = 0; i < 18; i += 2) { const a = (i / 18) * TAU, b = ((i + 1) / 18) * TAU; c.fillStyle = "#5a1224"; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 90, Math.sin(a) * 90); c.lineTo(Math.cos(b) * 90, Math.sin(b) * 90); c.fill(); } c.restore();
    c.strokeStyle = "#06080f"; c.lineWidth = 3.5; c.lineJoin = "round"; c.translate(38, 58);
    c.fillStyle = "rgba(196,240,70,.85)"; c.beginPath(); c.moveTo(-9, 8); c.lineTo(9, 8); c.lineTo(24, 50); c.lineTo(-24, 50); c.closePath(); c.fill();
    c.fillStyle = "#c4f046"; c.beginPath(); c.ellipse(0, -5, 13, 13, 0, Math.PI, 0); c.closePath(); c.stroke(); c.fill(); c.fillStyle = "#c9ccd6"; c.beginPath(); c.ellipse(0, 0, 26, 8.5, 0, 0, TAU); c.stroke(); c.fill(); c.fillStyle = "#e2263a"; for (const u of [-15, -5, 5, 15]) { c.beginPath(); c.arc(u, 1.5, 2.2, 0, TAU); c.fill(); }
  }, 6);
  zet("kleprand", new Vorm().plaat([[-39, -62], [39, -62], [39, 62], [-39, 62]], 0, 5), "metaal:#aeb4c2", { x: 278, y: 404 });
  zet("klep", new Vorm().plaat([[-38, -61], [38, -61], [38, 61], [-38, 61]], null, 5.3, (x, y) => [(x + 38) / 76, (y + 61) / 122]), "Plaat", { x: 278, y: 404, beeld: "klep" });

  // ---------- Twee eigen marsmannetjes op de wanden ----------
  const man = (x, y, z, d, s) => {
    const deel = (naam, v, mat) => { for (const p of v.punten) for (const k of [0, 1, 2]) p[k] *= s; zet(naam, v, mat, { x, y, z, draai: d }); };
    deel("lijf", new Vorm().draai([[0.01, 0], [9, 1], [10, 8], [7, 18], [5, 24], [0.01, 25]], 24), GROEN);
    deel("hoofd", new Vorm().draai(bol(12, 0.86), 28).verplaats(0, 1, 32), GROEN);
    for (const u of [-1, 1]) {
      deel("vin", new Vorm().plaat([[u * 9, -3], [u * 21, -9], [u * 19, 1], [u * 10, 5]], 31, 33), "plastic:#ff7a4a");
      deel("arm", new Vorm().buis([[u * 7, 4, 17], [u * 15, 11, 19], [u * 19, 9, 28], [u * 17, 4, 35]], 2.8, 12), DONKER); deel("hand", new Vorm().draai(bol(4), 14).verplaats(u * 17, 4, 36), GROEN);
    }
    for (const [u, r] of [[-4.6, 4.6], [5, 3.500]]) { deel("oog", new Vorm().draai(bol(r), 18).verplaats(u, 9, 35.500), "lak:#fff3b0"); deel("pupil", new Vorm().draai(bol(r * 0.52), 14).verplaats(u, 9 + r * 0.55, 35.500 + r * 0.55), "lak:#c01222"); }
  };
  man(84, 566, 34, 14, 0.98); man(520, 560, 34, -14, 0.98);

  // ---------- Rode lampjes langs de afschietbaan ----------
  for (let y = 700; y <= 960; y += 52) { zet("lampje", new Vorm().draai([[4.600, 0], [4.600, 5], [3, 9], [0.01, 10.500]], 16), ROODGLAS, { x: 592, y, z: 40 }); }
}
