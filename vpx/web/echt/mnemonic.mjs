// Johnny Mnemonic: de zwarte robothand aan zijn kraan, het raster van negen vakken op poten, de grijze bruggen eronder en de stalen loopbrug links.
import { insert } from "../../../components/game/paint";
import { buildTrack } from "../../../components/game/ramp";
import { DEK, VAK } from "../../../components/game/echt/mnemonic/tafel";

export function speelgoed({ zet, wand, lamp, Vorm, TAU, doek, beelden, l, W, H }) {
  const RUBBER = "dof:#26292f", BAND = "lak:#d9dce1", GRIJS = "metaal:#a4a9b0", ZWART = "lak:#14171d", INKT = "#090b10";
  const bol = (r, z, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [Math.max(0.01, r * Math.cos(a)), z + r * Math.sin(a)]; });

  // ---------- Het raster, hoog boven het veld ----------
  const bx = VAK.dx * 1.5 + 5, by = VAK.dy * 1.5 + 5, x0 = VAK.x - bx, y0 = VAK.y - by;
  beelden.raster = doek(bx * 2, by * 2, (c) => {
    c.translate(-x0, -y0); c.fillStyle = "#b4b8be"; c.fillRect(x0, y0, bx * 2, by * 2);
    for (let i = 0; i < 9; i++) { const x = VAK.x + ((i % 3) - 1) * VAK.dx, y = VAK.y + (Math.floor(i / 3) - 1) * VAK.dy; c.fillStyle = INKT; c.fillRect(x - VAK.dx / 2 + 3, y - VAK.dy / 2 + (i < 3 ? 1 : 0), VAK.dx - 6, VAK.dy + (i > 5 ? -1 : 1)); }
    for (const x of l.lamps) if (x.layer) insert(c, x, false);
  }, 6);
  beelden.bovenaan = doek(W, H, (c) => { for (const x of l.lamps) if (x.layer) insert(c, x, true); });
  wand("raster", [[x0, y0], [x0 + bx * 2, y0], [x0 + bx * 2, y0 + by * 2], [x0, y0 + by * 2]], { h0: DEK - 14, h1: DEK, zij: GRIJS, boven: "Plaat", beeldBoven: "raster", uv: (x, y) => [(x - x0) / (bx * 2), (y - y0) / (by * 2)] });
  for (const i of [0, 1, 2, 3]) zet("spijl", new Vorm().blok(-2.4, -by, DEK, 2.4, by, DEK + 7), GRIJS, { x: VAK.x + (i - 1.5) * VAK.dx + (i === 0 ? -2 : i === 3 ? 2 : 0), y: VAK.y });
  for (const s of [-1, 1]) zet("spijl", new Vorm().blok(-bx, -2.4, DEK, bx, 2.4, DEK + 7), GRIJS, { x: VAK.x, y: VAK.y + s * (by - 2) });
  for (const [x, y] of [[x0 + 5, y0 + 6], [x0 + bx * 2 - 5, y0 + 6], [x0 + 5, y0 + by * 2 - 6], [x0 + bx * 2 - 5, y0 + by * 2 - 6]]) zet("rasterpoot", new Vorm().draai([[3, 0], [3, DEK - 14]], 12), "Chroom", { x, y });

  // ---------- Vloer van de bruggen: grijs met een geel-zwarte streep, en rechts de lange grijze baan ----------
  beelden.brug = doek(34, 60, (c) => {
    c.fillStyle = "#b9bdc2"; c.fillRect(0, 0, 34, 60); c.fillStyle = "#8d929a"; c.fillRect(0, 0, 4, 60); c.fillRect(30, 0, 4, 60); c.fillStyle = INKT; c.fillRect(10, 0, 14, 60);
    c.save(); c.beginPath(); c.rect(11.5, 0, 11, 60); c.clip(); c.fillStyle = "#f2c21c"; for (let i = -1; i < 6; i++) { c.beginPath(); c.moveTo(8, i * 12); c.lineTo(26, i * 12 + 12); c.lineTo(26, i * 12 + 18); c.lineTo(8, i * 12 + 6); c.fill(); } c.restore();
  }, 6);
  beelden.baan = doek(50, 100, (c) => {
    c.fillStyle = "#aeb2b8"; c.fillRect(0, 0, 50, 100); c.fillStyle = "#7f858e"; c.fillRect(0, 0, 5, 100); c.fillRect(45, 0, 5, 100);
    c.fillStyle = INKT; c.beginPath(); c.roundRect(11, 6, 28, 82, 5); c.fill(); c.fillStyle = "#6a7079"; c.beginPath(); c.roundRect(13, 8, 24, 78, 4); c.fill(); c.fillStyle = "#d3202b"; c.fillRect(10, 93, 30, 3);
  }, 5);
  beelden.oprit = doek(50, 60, (c) => { c.fillStyle = "#aeb2b8"; c.fillRect(0, 0, 50, 60); c.fillStyle = "#7f858e"; c.fillRect(0, 0, 5, 60); c.fillRect(45, 0, 5, 60); c.fillStyle = "#d3202b"; c.strokeStyle = INKT; c.lineWidth = 3; c.lineJoin = "round"; c.beginPath(); c.moveTo(11, 14); c.lineTo(39, 14); c.lineTo(25, 40); c.closePath(); c.stroke(); c.fill(); }, 5);
  beelden.kaal = doek(50, 60, (c) => { c.fillStyle = "#aeb2b8"; c.fillRect(0, 0, 50, 60); c.fillStyle = "#7f858e"; c.fillRect(0, 0, 5, 60); c.fillRect(45, 0, 5, 60); }, 3);
  const vloer = (id, beeld, stap, half, van = 0, tot = 1) => {
    const t = buildTrack(l.ramps.find((r) => r.id === id)), v = new Vorm(), n = t.n, punt = (i, u) => [t.x[i] - t.ty[i] * u, t.y[i] + t.tx[i] * u, t.z[i] - 1.2];
    const begin = Math.round(n * van);
    for (let i = begin; i < n * tot; i += 2) { const j = Math.min(n, i + 2), a = (((i - begin) * t.ds) / stap) % 1, b = Math.min(1, a + ((j - i) * t.ds) / stap); v.vlak(punt(i, -half), punt(i, half), punt(j, half), punt(j, -half), [[0, a], [1, a], [1, b], [0, b]]); }
    zet(`vloer-${id}`, v, "Beeld", { beeld });
  };
  vloer("brug", "brug", 60, 16.5); vloer("afrit", "brug", 60, 16.5); vloer("ramp-r", "baan", 100, 21, 0.44); vloer("ramp-r", "kaal", 60, 21, 0.2, 0.44); vloer("ramp-r", "oprit", 60, 21, 0, 0.2); vloer("ramp-l", "oprit", 60, 23, 0, 0.2); vloer("ramp-l", "kaal", 60, 23, 0.2, 0.42);
  // De hoekplaat waar de bruggen beginnen, met een geel-zwart merkteken
  beelden.hoek = doek(110, 66, (c) => { c.fillStyle = "#b9bdc2"; c.fillRect(0, 0, 110, 66); c.translate(56, 30); c.fillStyle = INKT; c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.fill(); c.fillStyle = "#f2c21c"; for (const a of [0, Math.PI]) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 14, a, a + Math.PI / 2); c.fill(); } }, 5);
  zet("hoekplaat", new Vorm().plaat([[372, 214], [476, 208], [470, 240], [440, 264], [416, 268], [372, 238]], null, 0, (x, y) => [(x - 370) / 110, (y - 206) / 66]), "Plaat", { z: 66, beeld: "hoek" });

  // ---------- De robothand ----------
  const G = [196, 104, 74], stuk = (naam, v, mat) => zet(naam, klein(v), mat, { x: G[0], y: G[1], z: G[2], draai: 5 });
  const klein = (v) => { for (const p of v.punten) for (const k of [0, 1, 2]) p[k] *= 0.9; return v; };
  stuk("arm", new Vorm().buis([[4, -96, 8], [2, -52, 6]], 25, 26), RUBBER); for (const y of [-84, -72, -60]) stuk("ring", new Vorm().buis([[3, y - 1.5, 7.5], [3, y + 1.5, 7.5]], 26.2, 26), ZWART);
  const rond = (p, r) => p.flatMap(([x, y], i) => { const [ax, ay] = p[(i + p.length - 1) % p.length], [bx2, by2] = p[(i + 1) % p.length], la = Math.hypot(ax - x, ay - y), lb = Math.hypot(bx2 - x, by2 - y), a = [x + ((ax - x) / la) * r, y + ((ay - y) / la) * r], b = [x + ((bx2 - x) / lb) * r, y + ((by2 - y) / lb) * r]; return Array.from({ length: 6 }, (_, k) => { const t = k / 5; return [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * x + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * y + t * t * b[1]]; }); });
  const rug = rond([[-30, -56], [32, -56], [46, -8], [42, 16], [-40, 16], [-44, -10]], 13);
  for (const [k, z0, z1] of [[1, -8, 16], [0.95, 16, 20], [0.86, 20, 22.500]]) stuk("rug", new Vorm().plaat(rug.map(([x, y]) => [x * k, -20 + (y + 20) * k]), z0, z1), RUBBER);
  stuk("kussen", new Vorm().plaat(rond([[-22, -46], [24, -46], [32, -6], [-31, -6]], 9), 22.500, 25), ZWART);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) stuk("nop", new Vorm().draai([[2.2, 25], [2.2, 26.500], [0.01, 27.200]], 10).verplaats((i - 2.5) * (6.6 + r * 0.9) + 0.6, -39 + r * 9.400, 0), "lak:#4a4f58");
  /** Een vinger: zwarte kootjes met lichte banden ertussen. */
  const vinger = (naam, p, r) => p.slice(1).forEach((b, i) => {
    const a = p[i], q = r - i * 0.8, m = (t) => a.map((v, k) => v + (b[k] - v) * t);
    stuk(naam, new Vorm().buis([m(0.04), m(0.96)], q, 18), RUBBER); stuk(naam, new Vorm().draai(bol(q * 0.98, 0), 18).verplaats(...b), RUBBER);
    for (const [t0, t1] of i === p.length - 2 ? [[0.3, 0.72]] : [[0.14, 0.38], [0.58, 0.82]]) stuk(naam, new Vorm().buis([m(t0), m(t1)], q + 0.8, 18), BAND);
  });
  for (const [i, x] of [-31, -10, 11, 32].entries()) { const u = 1.1, k = [0.84, 1, 1.02, 0.88][i]; vinger(`vinger${i}`, [[x, 12, 6], [x * u, 12 + 32 * k, 6], [x * u * 1.04, 12 + 58 * k, -4], [x * u * 1.02, 12 + 74 * k, -20]], 10.4); }
  vinger("duim", [[-38, -22, 2], [-62, 2, 0], [-68, 28, -10]], 10.6);
  // De kraan: twee stangen van de linkerkant naar het raster, met een wagen achter de pols
  for (const dy of [0, 13]) zet("rail", new Vorm().buis([[30, 74 + dy, 74], [x0 + 3, 74 + dy, 74]], 2.6, 12), "Chroom");
  zet("railvoet", new Vorm().blok(-9, -14, 0, 9, 14, 84), ZWART, { x: 34, y: 80 }); zet("railvoet", new Vorm().blok(-6, -14, DEK - 14, 6, 14, 84), ZWART, { x: x0, y: 80 });
  lamp("gi", 200, 120, 130, "#f2f6ff", 0.5); lamp("gi", 180, 250, 46, "#ffe6b8", 0.8);

  // ---------- Stalen loopbrug langs de linkerkant ----------
  const Z = 62, STAAL = "metaal:#8f948f", brug = new Vorm(), xa = 7, xb = 31, y1 = 286, y2 = 690, vak = (y2 - y1) / 10;
  for (const x of [xa, xb]) for (const z of [Z, Z + 13]) brug.buis([[x, y1, z], [x, y2, z]], 1.5, 8);
  for (let i = 0; i <= 10; i++) { const y = y1 + i * vak; brug.buis([[xa, y, Z], [xb, y, Z]], 1.200, 6).buis([[xa, y, Z], [xa, y, Z + 13]], 1.100, 6).buis([[xb, y, Z], [xb, y, Z + 13]], 1.100, 6); if (i < 10) brug.buis([[xb, y, i % 2 ? Z : Z + 13], [xb, y + vak, i % 2 ? Z + 13 : Z]], 1, 6).buis([[i % 2 ? xa : xb, y, Z], [i % 2 ? xb : xa, y + vak, Z]], 1, 6); }
  zet("loopbrug", brug, STAAL); for (const y of [y1 + 6, 480, y2 - 6]) zet("brugpoot", new Vorm().draai([[3, 0], [3, Z]], 12), "Chroom", { x: 12, y });

  // ---------- Zwaailampen: blauw achterin, rood op de slingers ----------
  const zwaai = (x, y, z, kleur, r = 12) => { zet("voet", new Vorm().draai([[r + 1.6, 0], [r + 1.6, 3], [0.01, 3]], 24), "Chroom", { x, y, z }); zet("zwaai", new Vorm().draai([[r, 3], [r, 9], [r * 0.72, 15], [0.01, 17.500]], 26), kleur, { x, y, z }); };
  zwaai(24, 262, 40, "glas:#1f6bff"); zwaai(574, 238, 40, "glas:#1f6bff"); zwaai(124, 852, 34, "glas:#e01c24", 10); zwaai(444, 852, 34, "glas:#e01c24", 10);

  // ---------- Rood bordje met de negen vakken, rechts naast de baan ----------
  beelden.kaartje = doek(64, 40, (c) => { c.fillStyle = "#c81f28"; c.fillRect(0, 0, 64, 40); c.strokeStyle = "#f6f8fc"; c.lineWidth = 1.800; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(14 + (i % 3) * 18, 9 + Math.floor(i / 3) * 11, 6, 3.600, 0, 0, TAU); c.stroke(); } }, 6);
  zet("kaartje", new Vorm().plaat([[-32, -20], [32, -20], [32, 20], [-32, 20]], null, 0, (x, y) => [(x + 32) / 64, (y + 20) / 40]), "Plaat", { x: 566, y: 452, z: 62, beeld: "kaartje" }); zet("kaartrand", new Vorm().plaat([[-34, -22], [34, -22], [34, 22], [-34, 22]], -3, -0.4), "lak:#7d121b", { x: 566, y: 452, z: 62 });
}
