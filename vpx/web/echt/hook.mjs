// Hook: een spiraal van helder plastic met een rode buis erop, een grote schedel met lichte ogen, een klok bij het slot en twee jackpotborden.
import { buildTrack } from "../../../components/game/ramp";

export function speelgoed({ zet, lamp, Vorm, TAU, staand, tekst, beelden, doek, doos, l }) {
  const bol = (r, n = 16, k = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [Math.max(0.01, r * Math.cos(a)), r * k * Math.sin(a)]; });
  // De hellingen zijn helder plastic: rustige pijlen. De draadbaan uit het slot begint in de lucht, dus zonder klepje op de vloer.
  beelden.helling = doek(128, 256, (c) => { c.strokeStyle = "#ffffff"; c.globalAlpha = 0.25; c.lineWidth = 11; for (const y of [48, 176]) { c.beginPath(); c.moveTo(40, y + 18); c.lineTo(64, y - 6); c.lineTo(88, y + 18); c.stroke(); } }, 2);
  doos.lijst.splice(0, doos.lijst.length, ...doos.lijst.filter((x) => x.naam !== "draad-klep"));
  // Rode buis langs de buitenkant van de spiraal
  const t = buildTrack(l.ramps.find((r) => r.id === "achtbaan")), buis = [];
  for (let i = Math.round(t.n * 0.07); i < t.n * 0.75; i += 3) buis.push([t.x[i] + t.ty[i] * 28, t.y[i] - t.tx[i] * 28, t.z[i] + 25]);
  zet("rode-buis", new Vorm().buis(buis, 3.6, 12), "lak:#b81c1c");
  // Schedel die achterover leunt, zodat je hem recht aankijkt
  const X = 301, K = 1.2, been = "dof:#f3e4c2", gat = "dof:#1a0c14", py = (y) => 490 + (y - 366) * K;
  const deel = (n, x, y, z, r, k, mat, g = 28) => zet(n, new Vorm().draai(bol(r * K, 16, k), g), mat, { x: X + x * K, y: py(y), z: z * K });
  deel("schedel", 0, 346, 50, 31, 0.92, been); deel("voorhoofd", 0, 354, 54, 27, 0.8, been);
  for (const s of [-1, 1]) { deel(`wang${s}`, s * 15, 374, 47, 12, 0.8, been); deel(`kas${s}`, s * 12, 366, 68, 9.4, 0.8, gat); deel(`oog${s}`, s * 11.6, 368.6, 74, 3.8, 0.8, "gloei:#ff3a28"); lamp("gi", X + s * 14, py(378), 104, "#ff5a30", 0.22); }
  deel("kaak", 0, 379, 44, 15, 0.72, been); deel("neus1", -2.4, 379, 60, 3.4, 0.8, gat, 14); deel("neus2", 2.4, 379, 60, 3.4, 0.8, gat, 14);
  for (let i = -2; i <= 2; i++) zet("tand", new Vorm().blok(-3.3, -5.2, 0, 3.3, 5.2, 6).draaiX(-24), "lak:#fffaf0", { x: X + i * 7.7, y: py(391 - Math.abs(i) * 2), z: 54 - Math.abs(i) * 1.9 });
  for (const s of [-1, 1]) zet(`post${s}`, new Vorm().draai([[6.4, 0], [6.4, 26], [5, 28], [3, 28], [3, 40], [0.01, 41]], 20), "glas:#e0261c", { x: X + s * 41, y: 543 });
  // Klok bij de baan naar het slot
  zet("klok-voet", new Vorm().draai([[2.4, 0], [2.4, 28], [0.01, 28]], 12), "Chroom", { x: 214, y: 438 });
  staand("klok", { x: 214, y: 440, z: 22, b: 46, h: 46, helt: 34, dik: 3, rand: "metaal:#d9a63a", vorm: Array.from({ length: 32 }, (_, i) => [23 + 22.4 * Math.cos((i / 32) * TAU), 23 + 22.4 * Math.sin((i / 32) * TAU)]), teken(c) {
    c.fillStyle = "#5a2f1c"; c.fillRect(0, 0, 46, 46); c.fillStyle = "#fff0d6"; c.beginPath(); c.arc(23, 23, 18.5, 0, TAU); c.fill(); c.strokeStyle = "#1c0f22"; c.lineCap = "round";
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; c.lineWidth = i % 3 ? 1.3 : 2.5; c.beginPath(); c.moveTo(23 + Math.sin(a) * 14, 23 - Math.cos(a) * 14); c.lineTo(23 + Math.sin(a) * 16.5, 23 - Math.cos(a) * 16.5); c.stroke(); }
    c.lineWidth = 3; c.beginPath(); c.moveTo(23, 23); c.lineTo(16, 18.5); c.stroke(); c.lineWidth = 2.2; c.beginPath(); c.moveTo(23, 23); c.lineTo(29, 11.5); c.stroke(); c.fillStyle = "#c9302c"; c.beginPath(); c.arc(23, 23, 2.8, 0, TAU); c.fill();
  } });
  // Twee jackpotborden, zoals op de kast bij elke helling
  const bord = (n, x, y, z, draai, boven) => {
    for (const s of [-1, 1]) zet(`${n}-poot`, new Vorm().draai([[1.8, 0], [1.8, z + 4], [0.01, z + 4]], 10), "Chroom", { x: x + s * 24, y });
    staand(n, { x, y, z, b: 64, h: 34, draai, helt: 34, dik: 2, rand: "lak:#2a1a12", teken(c) { c.fillStyle = "#2a1a12"; c.fillRect(0, 0, 64, 34); c.fillStyle = "#f0d9a8"; c.fillRect(2.5, 2.5, 59, 29); tekst(c, boven, 32, 11.5, 9.5, "#2a1a12"); tekst(c, "JACKPOT", 32, 23, 12.5, "#b3221f"); } });
  };
  bord("bord-l", 80, 486, 62, -6, "WINDCOASTER"); bord("bord-r", 512, 306, 66, 8, "BASEBALL");
  // Rotsen tegen de linkerwand
  for (const [i, [x, y, z, r, k]] of [[34, 708, 10, 15, 0.8], [50, 697, 9, 11, 0.8], [31, 690, 22, 11, 0.7]].entries()) zet(`rots${i}`, new Vorm().draai(bol(r, 6, k), 8), "dof:#dcc796", { x, y, z, draai: i * 25 });
}
