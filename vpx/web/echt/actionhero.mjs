// Last Action Hero: een gele bouwkraan met een lange giek, twee vaste ballen, een geel hok om het gat achterin en drie ogen op de doelen.
import { TICKET } from "../../../components/game/echt/actionhero/kunst";
import { VAST } from "../../../components/game/echt/actionhero/tafel";

export function speelgoed({ zet, lamp, kaart, Vorm, TAU, beelden, doek, doos }) {
  const bol = (r, n = 18, k = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [Math.max(0.01, r * Math.cos(a)), r * k * Math.sin(a)]; });
  const geel = "lak:#ffc81e", zwart = "lak:#14161f";
  // De hellingen zijn helder plastic: rustige pijlen. Twee banen beginnen in de lucht, dus zonder klepje op de vloer.
  beelden.helling = doek(128, 256, (c) => { c.strokeStyle = "#ffffff"; c.globalAlpha = 0.25; c.lineWidth = 11; for (const y of [48, 176]) { c.beginPath(); c.moveTo(40, y + 18); c.lineTo(64, y - 6); c.lineTo(88, y + 18); c.stroke(); } }, 2);
  doos.lijst.splice(0, doos.lijst.length, ...doos.lijst.filter((x) => !["tak-klep", "hoog-klep"].includes(x.naam)));
  // Bouwkraan: voet, cabine en een giek van buizen
  const X = 258, Y = 196, tip = [80, 322, 122], voet = [X - 12, Y + 8, 88];
  zet("kraan-voet", new Vorm().draai([[24, 25], [24, 31], [14, 34], [14, 56], [20, 58], [20, 62], [0.01, 62]], 28), zwart, { x: X, y: Y });
  const draai = (Math.atan2(tip[1] - Y, tip[0] - X) * 180) / Math.PI + 180, deel = (n, a, mat) => zet(`kraan-${n}`, new Vorm().blok(...a), mat, { x: X, y: Y, draai });
  deel("cabine", [-28, -21, 62, 22, 21, 98], geel); deel("rand", [-29, -22, 60, 23, 22, 65], zwart); deel("dak", [-30, -23, 98, 24, 23, 101], geel); deel("luik", [-12, -11, 101, 10, 11, 103], zwart);
  deel("raam", [-29, -16, 73, -27.4, 16, 93], "glas:#8fd0ff"); for (const s of [-1, 1]) deel("zijraam", [-22, s * 21.4 - 0.8, 73, 8, s * 21.4 + 0.8, 93], "glas:#8fd0ff"); deel("gewicht", [23, -18, 62, 37, 18, 86], zwart);
  const lang = Math.hypot(tip[0] - voet[0], tip[1] - voet[1]), dx = (tip[0] - voet[0]) / lang, dy = (tip[1] - voet[1]) / lang, op = (t, zij, hoog) => { const k = 1 - 0.55 * t; return [voet[0] + (tip[0] - voet[0]) * t - dy * zij * k, voet[1] + (tip[1] - voet[1]) * t + dx * zij * k, voet[2] + (tip[2] - voet[2]) * t + hoog * k]; };
  const balken = [[-10, 0], [10, 0], [0, 17]]; for (const [zij, hoog] of balken) zet("giek", new Vorm().buis([op(0, zij, hoog), op(1, zij, hoog)], 2, 10), geel);
  const n = 9; for (let i = 0; i < n; i++) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const van = i % 2 ? b : a, naar = i % 2 ? a : b; zet("giek-kruis", new Vorm().buis([op(i / n, ...balken[van]), op((i + 1) / n, ...balken[naar])], 1.1, 8), geel); }
  zet("giek-punt", new Vorm().draai(bol(6, 12), 18), zwart, { x: tip[0], y: tip[1], z: tip[2] + 3 });
  zet("kabel", new Vorm().buis([[tip[0], tip[1], tip[2]], [tip[0], tip[1], 88]], 0.8, 6), zwart); zet("haak-blok", new Vorm().draai([[0.01, 78], [5, 80], [5, 88], [0.01, 90]], 16), geel, { x: tip[0], y: tip[1] });
  zet("haak", new Vorm().buis(Array.from({ length: 12 }, (_, i) => { const a = -Math.PI / 2 + (i / 11) * 4.2; return [tip[0] + Math.cos(a) * 6.5, tip[1], 71 - Math.sin(a) * 6.5]; }), 1.8, 10), "Chroom");
  // De twee vaste ballen, vlak voor hun doel
  for (const [x, y, h] of Object.values(VAST)) zet("vaste-bal", new Vorm().draai(bol(12), 28), "Chroom", { x: x - Math.sin(h) * 14, y: y + Math.cos(h) * 14, z: 12 });
  // Geel hok om het gat achterin
  const H = [538, 146]; for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + 0.3; zet("hok-staaf", new Vorm().draai([[1.7, 24], [1.7, 96], [0.01, 97]], 10), geel, { x: H[0] + Math.cos(a) * 24, y: H[1] + Math.sin(a) * 24 }); }
  for (const z of [30, 62, 95]) zet("hok-ring", new Vorm().buis(Array.from({ length: 29 }, (_, i) => [H[0] + Math.cos((i / 28) * TAU) * 24, H[1] + Math.sin((i / 28) * TAU) * 24, z]), 1.7, 8), geel);
  // Een oog op elk van de drie doelen rechts
  for (const i of [0, 1, 2]) {
    const y = 451 + 95 * ((i + 0.5) / 3), x = 526 + 17 * ((i + 0.5) / 3) - 2, bal = (n, r, d, mat) => zet(n, new Vorm().draai(bol(r), 24), mat, { x: x - 0.35 * d, y: y + 0.62 * d, z: 27 + 0.7 * d });
    bal("oogwit", 10, 0, "lak:#fff6e2"); bal("iris", 6.4, 4.6, "lak:#ffb81e"); bal("pupil", 3.6, 8, zwart);
  }
  // Rode kaartjes langs de binnenbanen
  kaart("kaartje-l", TICKET.map((p) => [...p]), { op: 9, h0: 7, h1: 10 }); kaart("kaartje-r", TICKET.map(([x, y]) => [568 - x, y]), { op: 9, h0: 7, h1: 10 });
  lamp("gi", 190, 250, 90, "#ffe0a0", 0.5); lamp("gi", 540, 180, 60, "#ffe0a0", 0.4);
}
