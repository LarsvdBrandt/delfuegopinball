// WHO dunnit: de zwarte telefoon, het roulettewiel, het bord van de lift, de treinrails met bielzen, het vergrootglas en de paarse platen.
import { buildTrack } from "../../../components/game/ramp";
import { BLAUW, GOUD, INKT, PAARS, ROOD, WIT } from "../../../components/game/echt/whodunnit/kunst";
import { PLATEN } from "../../../components/game/echt/whodunnit/indeling";

export function speelgoed({ zet, wand, lamp, schroef, tekst, Vorm, TAU, PLAAT, boog, doek, beelden, dek, l }) {
  const rond = (x, y, r, n = 48) => boog(x, y, r, r, 0, TAU * (1 - 1 / n), n - 1), ring = (x, y, z, r, dik) => new Vorm().buis([...rond(x, y, r), [x + r, y]].map(([a, b]) => [a, b, z]), dik, 8);
  const bol = (r, k = 1, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [Math.max(0.01, r * Math.cos(a)), r * k * Math.sin(a)]; }), koepel = (r, k = 1, n = 10) => bol(r, k, n * 2).slice(n);
  /** Ruis die altijd hetzelfde is. */
  const ruis = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const plaat = (naam, p, teken, { h0 = PLAAT - 3, h1 = PLAAT, zij = "lak:#e86ae0", schroeven = [] } = {}) => {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), b = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
    beelden[naam] = doek(b, h, (c) => { c.translate(-x0, -y0); teken(c); }, 4);
    wand(naam, p, { h0, h1, zij, boven: "Beeld", beeldBoven: naam, uv: (x, y) => [(x - x0) / b, (y - y0) / h] });
    for (const [x, y] of schroeven) schroef(x, y, h1);
  };
  const spikkel = (p) => (c) => { c.fillStyle = PAARS; c.fillRect(0, 0, 600, 1100); c.fillStyle = "#5e145c"; for (let i = 0; i < 2600; i++) { const s = 1 + ruis(i + 9000) * 2.4; c.fillRect(ruis(i) * 600, 230 + ruis(i + 4000) * 520, s, s); } c.strokeStyle = "#f08ae8"; c.lineWidth = 6; c.lineJoin = "round"; c.beginPath(); for (const [x, y] of p) c.lineTo(x, y); c.closePath(); c.stroke(); };
  plaat("wig", PLATEN.wig, spikkel(PLATEN.wig), { schroeven: [[111, 262], [134, 382]] }); plaat("taxiplaat", PLATEN.taxi, (c) => {
    spikkel(PLATEN.taxi)(c); c.save(); c.translate(66, 448); c.rotate(Math.atan2(125, 32)); c.fillStyle = INKT; c.fillRect(-4, 6, 137, 20); c.fillStyle = GOUD; for (let i = 0; i < 16; i++) for (const r of [0, 1]) if ((i + r) % 2) c.fillRect(-1 + i * 8.200, 8 + r * 8, 8.200, 8); c.restore();
  }, { schroeven: [[46, 420], [88, 596], [40, 716]] });
  plaat("rechts", PLATEN.rechts, spikkel(PLATEN.rechts), { schroeven: [[474, 416]] }); plaat("rioolplaat", PLATEN.riool, spikkel(PLATEN.riool), { schroeven: [[536, 430]] });

  // Rode koepel op de linker plaat
  zet("koepel", new Vorm().draai([[17, 0], [17, 5], ...koepel(16, 0.9).map(([r, z]) => [r, z + 5])], 36), "glas:#e8200f", { x: 78, y: 648, z: PLAAT }); zet("koepelrand", ring(78, 648, PLAAT + 1.5, 17.5, 1.8), "Chroom"); lamp("gi", 78, 648, PLAAT + 8, "#ff5a3a", 0.25);

  // De telefoon boven de linker baan
  const T = [156, 222], zwart = "lak:#15151b";
  wand("toestel1", [[-44, 34], [-38, -26], [-26, -36], [26, -36], [38, -26], [44, 34], [36, 42], [-36, 42]].map(([x, y]) => [T[0] + x, T[1] + y]), { h0: PLAAT, h1: PLAAT + 15, zij: zwart, boven: zwart });
  wand("toestel2", [[-34, 27], [-30, -22], [-20, -30], [20, -30], [30, -22], [34, 27], [28, 33], [-28, 33]].map(([x, y]) => [T[0] + x, T[1] + y]), { h0: PLAAT + 15, h1: PLAAT + 27, zij: zwart, boven: zwart });
  beelden.kiesschijf = doek(56, 56, (c) => {
    c.translate(28, 28); c.fillStyle = "#15151b"; c.fillRect(-28, -28, 56, 56); c.fillStyle = "#c9ced8"; c.beginPath(); c.arc(0, 0, 27, 0, 7); c.fill(); c.fillStyle = "#1c1c26"; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.fill();
    for (let i = 0; i < 10; i++) { const a = -0.6 - i * 0.5; c.fillStyle = "#f4f1e6"; c.beginPath(); c.arc(Math.cos(a) * 18, Math.sin(a) * 18, 4.4, 0, 7); c.fill(); }
    c.fillStyle = "#c9ced8"; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); c.fillStyle = ROOD; c.beginPath(); c.arc(0, 0, 5.5, 0, 7); c.fill();
  }, 8);
  wand("kiesschijf", rond(T[0], T[1] + 5, 25), { h0: PLAAT + 27, h1: PLAAT + 31, zij: "metaal:#c9ced8", boven: "Beeld", beeldBoven: "kiesschijf", uv: (x, y) => [(x - T[0] + 28) / 56, (y - T[1] - 5 + 28) / 56] });
  zet("hoorn", new Vorm().buis(Array.from({ length: 13 }, (_, i) => { const t = i / 6 - 1; return [T[0] + t * 48, T[1] - 25 + t * t * 5, PLAAT + 42 - t * t * 5]; }), 7.5, 14), zwart);
  for (const s of [-1, 1]) { zet(`haak${s}`, new Vorm().draai([[6, 0], [6, 14]], 16), "metaal:#c9ced8", { x: T[0] + s * 18, y: T[1] - 22, z: PLAAT + 24 }); zet(`oor${s}`, new Vorm().draai([[8, -9], [15, -8], [16.5, -2], [13, 6], [6, 10], [0.01, 11]], 30), zwart, { x: T[0] + s * 50, y: T[1] - 19, z: PLAAT + 34 }); }

  // Het roulettewiel in de hoek rechtsachter
  const W = [548, 56], R = 40;
  beelden.wiel = doek(R * 2, R * 2, (c) => {
    c.translate(R, R); c.fillStyle = "#6b3416"; c.fillRect(-R, -R, 2 * R, 2 * R); c.fillStyle = INKT; c.beginPath(); c.arc(0, 0, 33, 0, 7); c.fill();
    for (let i = 0; i < 24; i++) { c.fillStyle = i ? (i % 2 ? ROOD : "#17171f") : "#1f9a45"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 32, (i / 24) * TAU, ((i + 1) / 24) * TAU); c.fill(); }
    c.strokeStyle = GOUD; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 32, 0, 7); c.stroke(); c.fillStyle = GOUD; c.beginPath(); c.arc(0, 0, 21, 0, 7); c.fill(); c.fillStyle = "#8a4a1e"; c.beginPath(); c.arc(0, 0, 19.5, 0, 7); c.fill();
  }, 8);
  wand("wiel", rond(W[0], W[1], R), { h0: PLAAT, h1: PLAAT + 8, zij: "lak:#6b3416", boven: "Beeld", beeldBoven: "wiel", uv: (x, y) => [(x - W[0] + R) / (2 * R), (y - W[1] + R) / (2 * R)] });
  zet("wielrand", ring(W[0], W[1], PLAAT + 8, R - 2, 2.6), "lak:#7d3f1c"); zet("wielkegel", new Vorm().draai([[19, 0], [12, 4], [5, 9], [4, 15], [6, 17], [4, 20], [0.01, 21]], 32), "metaal:#e8b45a", { x: W[0], y: W[1], z: PLAAT + 8 }); zet("wielbal", new Vorm().draai(bol(4), 20), "lak:#ffffff", { x: W[0] + 12, y: W[1] + 24, z: PLAAT + 12 });

  // Het bord boven de lift, met de wijzer van de verdiepingen
  const B = [[208, 300], [386, 300], [386, 344], [208, 344]], hoogte = 82;
  plaat("liftbord", B, (c) => {
    c.fillStyle = "#14206a"; c.fillRect(200, 290, 200, 60); c.strokeStyle = GOUD; c.lineWidth = 3; c.strokeRect(211.5, 303.5, 171, 37);
    c.save(); c.beginPath(); c.rect(214, 306, 166, 32); c.clip(); c.lineWidth = 2; c.strokeStyle = "#3f62e0"; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(297, 344); c.lineTo(297 + s * (18 + i * 22), 292); c.stroke(); } c.restore();
    tekst(c, "ELEVATOR", 297, 323, 27, WIT, { line: INKT, width: 7, stretch: "semi-condensed" });
  }, { h0: hoogte - 5, h1: hoogte, zij: "lak:#ffcf33", schroeven: [[214, 306], [380, 306], [214, 338], [380, 338]] });
  for (const [x, y] of [[210, 303], [384, 303], [210, 341], [384, 341]]) zet("liftpaal", new Vorm().draai([[2.2, 0], [2.2, hoogte - 5]], 12), "Chroom", { x, y });
  lamp("gi", 297, 352, hoogte + 34, "#ffe2b0", 0.35);

  // Bielzen onder de treinrails
  for (const id of ["trein", "spoor"]) {
    const r = l.ramps.find((x) => x.id === id), t = buildTrack(r), v = new Vorm();
    for (let i = Math.round(t.n * (id === "trein" ? r.wireFrom : 0)) + 2; i < t.n - 2; i += 2) { const p = (u, s, dz) => [t.x[i] + t.tx[i] * s - t.ty[i] * u, t.y[i] + t.ty[i] * s + t.tx[i] * u, t.z[i] + dz]; v.vlak(p(-11, -1.7, -1), p(11, -1.7, -1), p(11, 1.7, -1), p(-11, 1.7, -1)); v.vlak(p(-11, 1.7, -1), p(11, 1.7, -1), p(11, -1.7, -1), p(-11, -1.7, -1)); }
    zet(`biels-${id}`, v, "lak:#ffc21f");
  }

  // Het perron waar de lift en de trein samenkomen
  plaat("perron", [[25, 372], [86, 372], [86, 410], [62, 434], [25, 434]], (c) => {
    c.fillStyle = "#23253a"; c.fillRect(0, 360, 120, 90); c.fillStyle = GOUD; for (let y = 378; y < 434; y += 9) c.fillRect(23 + Math.max(0, (400 - y) * 0.35), y, 21, 3.600);
    c.strokeStyle = GOUD; c.lineWidth = 4; c.strokeRect(27, 374, 57, 90); c.strokeStyle = "#d9e2f2"; c.lineWidth = 2.600; for (const u of [-7, 7]) { c.beginPath(); c.moveTo(43 + u, 372); c.quadraticCurveTo(34 + u, 400, 33 + u, 436); c.stroke(); } c.beginPath(); c.moveTo(86, 384); c.quadraticCurveTo(52, 390, 41, 412); c.moveTo(86, 398); c.quadraticCurveTo(62, 402, 45, 420); c.stroke();
  }, { h0: dek - 5, h1: dek - 0.5, zij: "lak:#ffcf33" });

  // Het vergrootglas op de rechter driehoek
  const G = [440, 838], S = 25, Z = PLAAT + 5;
  beelden.loep = doek(S * 2, S * 2, (c) => { c.translate(S, S); c.fillStyle = "#1f9a45"; c.fillRect(-S, -S, 2 * S, 2 * S); c.strokeStyle = "#0c4a22"; c.lineWidth = 2.6; c.lineCap = "round"; for (let i = 1; i < 6; i++) { c.beginPath(); c.arc(0, 5, i * 4, Math.PI * 0.95, Math.PI * 2.05); c.stroke(); } c.beginPath(); c.moveTo(0, 6); c.lineTo(0, 16); c.stroke(); c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.ellipse(-11, -11, 6, 3.4, -0.8, 0, 7); c.fill(); }, 8);
  wand("loep", rond(G[0], G[1], S - 1), { h0: Z - 2, h1: Z + 1, zij: "lak:#0c4a22", boven: "Beeld", beeldBoven: "loep", uv: (x, y) => [(x - G[0] + S) / (2 * S), (y - G[1] + S) / (2 * S)] });
  zet("loeprand", ring(G[0], G[1], Z + 1, S, 3.4), "metaal:#e8b45a"); zet("steel", new Vorm().buis([[G[0] + 17, G[1] + 21, Z], [G[0] + 24, G[1] + 30, Z]], 3.2, 12), "metaal:#e8b45a"); zet("steel2", new Vorm().buis([[G[0] + 24, G[1] + 30, Z], [G[0] + 48, G[1] + 62, Z]], 5.4, 14), "lak:#1c1c26");
}
