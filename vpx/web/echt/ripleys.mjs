// Ripley's Believe It or Not!: de tempel met drie uitgangen, de stenen kop boven zijn baan, het gouden beeldje, het luik en een vitrine.
import { BORD, KOP } from "../../../components/game/echt/ripleys/beweeg";
import { DEK, IDOOL, SLOT, TEMPEL } from "../../../components/game/echt/ripleys/indeling";
import { ruis } from "../../../components/game/echt/kunst";

export function speelgoed({ zet, wand, lamp, schroef, Vorm, TAU, PLAAT, doek, beelden, staand, tekst }) {
  const INKT = "#150a1c";
  /** Plaat met een eigen tekening erop, in de maten van het veld. */
  const plaat = (naam, p, h0, h1, zij, teken) => {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), b = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
    beelden[naam] = doek(b, h, (c) => { c.translate(-x0, -y0); teken(c, x0, y0, b, h); }, 5);
    wand(naam, p, { h0, h1, zij, boven: "Beeld", beeldBoven: naam, uv: (x, y) => [(x - x0) / b, (y - y0) / h] });
  };
  /** Rijen stenen, elke steen net een andere kleur. */
  const muur = (c, x0, y0, b, h, sb, sh, a, d, voeg) => { c.fillStyle = voeg; c.fillRect(x0, y0, b, h); for (let r = 0; r * sh < h; r++) for (let i = -1; i * sb < b; i++) { c.beginPath(); c.roundRect(x0 + i * sb + (r % 2) * sb * 0.5 + 0.9, y0 + r * sh + 0.9, sb - 1.8, sh - 1.8, 2.4); c.fillStyle = ruis(r * 31 + i + b) > 0.5 ? a : d; c.fill(); c.fillStyle = "rgba(255,255,255,.16)"; c.fillRect(x0 + i * sb + (r % 2) * sb * 0.5 + 3, y0 + r * sh + 2, sb - 7, 1.4); } };
  const vak = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

  // ---------- De tempel ----------
  const { x0, x1 } = TEMPEL, ZIJ = "dof:#c08a1e", vloer = [[x0, 150], [x1, 142], [x1, 256], [138, 318], [90, 318], [x0, 256]];
  wand("tempelvloer", vloer, { h0: DEK - 4, h1: DEK, zij: "glas:#c8201a", boven: "glas:#c8201a" });
  // Rode palen tussen de uitgangen, en een lage rand om de trechter
  for (const [x, y] of [[88, 238], [137, 238], [88, 254], [137, 254], [x0, 250], [x1, 250]]) { zet("tempelpaal", new Vorm().draai([[0.01, 0], [4.6, 0], [4.6, 19], [3.4, 21], [0.01, 21]], 16), "glas:#ff3524", { x, y, z: DEK }); schroef(x, y, DEK + 21); }
  for (const [i, [x, y]] of [[44, 254], [182, 254]].entries()) zet(`tempelpoot${i}`, new Vorm().draai([[3, 0], [3, DEK - 4]], 12), "Chroom", { x, y });
  // Rode doorzichtige goot onder de middelste helling, achter de stenen kop langs
  const goot = [[341, 172], [338, 122], [324, 97], [302, 80], [276, 68], [250, 62], [224, 62], [198, 66]], kant = (s) => goot.map(([x, y], i) => { const [a, b] = goot[Math.max(0, i - 1)], [c, d] = goot[Math.min(goot.length - 1, i + 1)], l = Math.hypot(c - a, d - b); return [x + (s * 24 * (d - b)) / l, y - (s * 24 * (c - a)) / l]; });
  wand("goot", [...kant(1), ...kant(-1).reverse()], { h0: 60, h1: 63, zij: "glas:#d8241c", boven: "glas:#d8241c" }); lamp("gi", 318, 118, 104, "#ff8a5a", 0.4);
  // Het gebouw: drie terrassen van goudgele steen
  const steen = (c, x, y, b, h) => muur(c, x, y, b, h, 21, 12, "#f0bd34", "#dfa524", "#7c5210");
  plaat("tempel-1", vak(24, 42, 200, 196), 96, 116, ZIJ, (c, x, y, b, h) => { steen(c, x, y, b, h); c.strokeStyle = "#6a430c"; c.lineWidth = 3; c.strokeRect(x + 1.5, y + 1.5, b - 3, h - 3); });
  plaat("tempel-2", vak(42, 56, 182, 172), 116, 130, ZIJ, (c, x, y, b, h) => { c.fillStyle = "#f4c544"; c.fillRect(x, y, b, h); c.strokeStyle = "#8a5c12"; c.lineWidth = 2.4; c.strokeRect(x + 6, y + 6, b - 12, h - 12); });
  plaat("tempel-3", vak(64, 76, 160, 150), 130, 142, ZIJ, (c, x, y, b, h) => { c.fillStyle = "#ffd65c"; c.fillRect(x, y, b, h); c.fillStyle = "#a8741a"; c.fillRect(x + 12, y + 12, b - 24, h - 24); c.fillStyle = "#e8b236"; c.beginPath(); c.moveTo(x + 12, y + h - 12); c.lineTo(x + 24, y + h - 24); c.lineTo(x + b - 24, y + h - 24); c.lineTo(x + b - 12, y + h - 12); c.fill(); c.fillStyle = "#7c5210"; c.fillRect(x + 24, y + 24, b - 48, h - 48);
    // Een oog in een zon, van onszelf
    const X = x + b / 2, Y = y + h / 2; c.fillStyle = "#ffd65c"; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; c.beginPath(); c.moveTo(X + Math.cos(a - 0.13) * 9, Y + Math.sin(a - 0.13) * 9); c.lineTo(X + Math.cos(a) * 14, Y + Math.sin(a) * 14); c.lineTo(X + Math.cos(a + 0.13) * 9, Y + Math.sin(a + 0.13) * 9); c.fill(); } c.beginPath(); c.arc(X, Y, 8, 0, TAU); c.fill(); c.fillStyle = "#6a1fb0"; c.beginPath(); c.arc(X, Y, 4.6, 0, TAU); c.fill(); c.fillStyle = INKT; c.beginPath(); c.arc(X, Y, 2.2, 0, TAU); c.fill(); });
  for (const s of [30, 194]) for (const y of [50, 188]) schroef(s, y, 116);
  // Het schuine bord met de drie letters. De cijfers bewegen, die staan in beweeg.ts
  staand("tempelbord", { ...BORD, dik: 5, rand: "dof:#c08a1e", teken(c) {
    const { b, h } = BORD; steen(c, 0, 0, b, h); c.fillStyle = "#4a1a86"; c.fillRect(3, 17.5, b - 6, h - 20.5); c.strokeStyle = INKT; c.lineWidth = 1.4; c.strokeRect(3, 17.5, b - 6, h - 20.5);
    ["A", "B", "C"].forEach((t, i) => { const x = b / 2 + (i - 1) * 49; c.fillStyle = "#120818"; c.fillRect(x - 13, 19.6, 26, 18.4); c.fillStyle = "rgba(255,154,42,.16)"; for (let u = -3; u <= 3; u++) for (let v = 0; v < 5; v++) { c.beginPath(); c.arc(x + u * 3.3, 23.2 + v * 2.9, 1, 0, TAU); c.fill(); } tekst(c, t, x, 9.6, 15, "#6a1090", { line: "#ffe6a0", width: 3 }); });
  } });
  lamp("gi", 113, 292, DEK + 60, "#ffb06a", 0.5); lamp("gi", 113, 96, 182, "#ffe2a8", 0.55);

  // ---------- De stenen kop ----------
  const MOS = "dof:#5f7a34", GRIJS = "dof:#74776c", LICHT = "dof:#96998a", DONKER = "dof:#3c3f39", kop = (naam, p, h0, h1, mat) => zet(naam, new Vorm().plaat(p.map(([u, w]) => [u, -w]), h0, h1).draaiX(KOP.helt - 90), mat, { x: KOP.x, y: KOP.y, z: KOP.z }), S = (p) => [...p, ...[...p].reverse().filter(([u]) => u).map(([u, w]) => [-u, w])];
  kop("kop-achter", S([[0, -2], [36, -2], [50, 16], [52, 70], [48, 112], [34, 126], [0, 130]]), -34, -4, DONKER);
  staand("kop-vlak", { ...KOP, b: 104, h: 132, dik: 6, rand: GRIJS, vorm: [[18, 6], [52, 1], [86, 6], [100, 20], [104, 62], [102, 116], [88, 132], [16, 132], [2, 116], [0, 62], [4, 20]], teken(c) {
    c.fillStyle = "#666a5e"; c.fillRect(0, 0, 104, 132); for (let i = 0; i < 90; i++) { c.fillStyle = ruis(i) > 0.5 ? "rgba(255,255,240,.13)" : "rgba(30,34,24,.16)"; c.beginPath(); c.arc(ruis(i + 7) * 104, ruis(i + 40) * 132, 1 + ruis(i + 90) * 4, 0, TAU); c.fill(); }
    c.fillStyle = "#2a2c26"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(52 + s * 19, 61, 12, 9.4, 0, 0, TAU); c.fill(); } c.fillStyle = "#1a0c0c"; c.beginPath(); c.roundRect(22, 98, 60, 32, 9); c.fill();
    c.strokeStyle = "rgba(24,26,20,.75)"; c.lineWidth = 1.4; for (const l of [[[6, 80], [14, 88], [11, 98]], [[96, 34], [88, 44], [92, 52], [84, 58]], [[40, 4], [44, 14], [38, 20]]]) { c.beginPath(); l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
    c.fillStyle = "#64803a"; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(ruis(i + 3) * 30, 6 + ruis(i + 9) * 40, 2 + ruis(i + 2) * 4, 0, TAU); c.fill(); }
  } });
  // Reliëf: kroon van treden, wenkbrauwen, neus, wangen, lippen, tanden en oren
  kop("kop-kroon1", S([[0, 98], [47, 98], [45, 112], [0, 114]]), 0, 10, LICHT); kop("kop-kroon2", S([[0, 112], [36, 111], [32, 124], [0, 127]]), 0, 16, GRIJS); kop("kop-steen", S([[0, 101], [8, 106], [0, 117]]), 10, 15, "gloei:#7a2ae0"); for (const s of [-1, 1]) for (const u of [21, 37]) kop(`kop-nop${s}${u}`, [[s * u - 4, 101], [s * u + 4, 101], [s * u + 4, 108], [s * u - 4, 108]], 10, 13, "metaal:#d8a02a");
  for (const s of [-1, 1]) {
    const m = (p) => p.map(([u, w]) => [s * u, w]);
    kop(`kop-brauw${s}`, m([[3, 79], [9, 88], [36, 91], [40, 82], [22, 82]]), 0, 13, LICHT); kop(`kop-wang${s}`, m([[17, 41], [38, 44], [45, 60], [30, 58], [16, 52]]), 0, 7, GRIJS); kop(`kop-oor${s}`, m([[50, 44], [62, 48], [64, 82], [51, 90]]), -20, -2, GRIJS); kop(`kop-oorgat${s}`, m([[53, 54], [59, 56], [60, 76], [53, 80]]), -2, -1, DONKER);
    zet(`kop-oorring${s}`, new Vorm().buis(Array.from({ length: 19 }, (_, i) => [Math.cos((i / 18) * TAU) * 7, 0, Math.sin((i / 18) * TAU) * 7]), 1.8, 8), "metaal:#e0a82e", { x: KOP.x + s * 60, y: KOP.y - 24, z: KOP.z + 18 });
    kop(`kop-streep${s}`, m([[34, 66], [47, 66], [47, 70], [34, 70]]), 0, 3, "dof:#b3301c");
  }
  kop("kop-neus", S([[0, 42], [13, 43], [11, 50], [6, 76], [5, 90], [0, 90]]), 0, 17, LICHT); kop("kop-lip", S([[0, 34], [30, 32], [33, 38], [0, 41]]), 0, 11, LICHT);
  for (let i = 0; i < 6; i++) kop(`kop-tand${i}`, [[-25 + i * 8.6, 26], [-18 + i * 8.6, 26], [-18 + i * 8.6, 35], [-25 + i * 8.6, 35]], 0, 8, "dof:#e9e4cf");
  for (const [i, [u, w, r]] of [[-34, 118, 7], [-42, 104, 6], [28, 124, 5], [44, 30, 6], [-46, 40, 5]].entries()) kop(`kop-mos${i}`, Array.from({ length: 10 }, (_, k) => [u + Math.cos((k / 10) * TAU) * r, w + Math.sin((k / 10) * TAU) * r * 0.8]), 0, 9 + i, MOS);
  lamp("gi", KOP.x, KOP.y + 62, 110, "#ffd9a0", 0.45); lamp("gi", KOP.x, KOP.y - 40, 176, "#c8b0ff", 0.4);

  // ---------- Het gouden beeldje ----------
  const K = 1.32, [IX, IY] = [IDOOL[0] - 9, IDOOL[1] - 28], GOUD = "metaal:#e8ae30", rij = (naam, p, z, mat, o = {}) => zet(naam, new Vorm().draai(p.map(([r, h]) => [r * K, h * K]), 26), mat, { x: IX, y: IY, z: z * K, ...o });
  rij("beeld-voet", [[0.01, 0], [19, 0], [19, 7], [16, 9], [16, 13], [0.01, 13]], PLAAT - 30, "dof:#6a6e64"); rij("beeld-buik", [[0.01, 0], [10, 0], [14, 6], [13, 14], [8, 20], [0.01, 21]], 13, GOUD); rij("beeld-hoofd", [[0.01, 0], [7, 0], [12, 5], [13, 13], [10, 20], [0.01, 23]], 32, GOUD); rij("beeld-kroon", [[0.01, 0], [9, 0], [11, 5], [6, 8], [3, 14], [0.01, 15]], 53, "lak:#c8201a");
  for (const s of [-1, 1]) { zet(`beeld-arm${s}`, new Vorm().buis([[s * 11, -2, 27], [s * 17, 5, 21], [s * 6, 12, 19]].map((q) => q.map((v) => v * K)), 4.2, 10), GOUD, { x: IX, y: IY }); zet(`beeld-oor${s}`, new Vorm().buis(Array.from({ length: 13 }, (_, i) => [s * 13 + Math.cos((i / 12) * TAU) * 4, 0, 44 + Math.sin((i / 12) * TAU) * 5].map((v) => v * K)), 1.8, 8), GOUD, { x: IX, y: IY }); zet(`beeld-oog${s}`, new Vorm().draai([[0.01, 0], [4, 0], [2.6, 2.6], [0.01, 3]], 12).draaiX(-62), "gloei:#58ff9a", { x: IX + s * 6.6, y: IY + 14, z: 48 * K }); }
  zet("beeld-mond", new Vorm().buis([[-5, 11.6, 39], [0, 12.6, 38], [5, 11.6, 39]].map((q) => q.map((v) => v * K)), 1.7, 8), "dof:#3a1a08", { x: IX, y: IY }); lamp("gi", IX + 6, IY + 30, 70, "#ffe29a", 0.4);

  // ---------- Het luik: een metalen lijst om de open kist ----------
  for (const [n, p] of [["l", vak(177, 548, 186, 606)], ["r", vak(226, 592, 236, 606)], ["o", vak(177, 603, 236, 611)]]) wand(`luik-${n}`, p, { h0: 0, h1: n === "o" ? 1 : 3, zij: "metaal:#aab2bc", boven: "metaal:#aab2bc" });

  // ---------- Slotplaat boven de afschietbaan ----------
  plaat("slotplaat", [[553, 352], [600, 352], [600, 392], [553, 392]], DEK - 5, DEK - 1, "metaal:#c9952a", (c, x, y, b, h) => { muur(c, x, y, b, h, 16, 10, "#8d3fd0", "#7a2cc0", "#2a0c4a"); c.strokeStyle = "#f7bd24"; c.lineWidth = 3; c.strokeRect(x + 1.5, y + 1.5, b - 3, h - 3); });
  for (const s of [-1, 1]) zet(`slotpen${s}`, new Vorm().draai([[2.4, 0], [2.4, 15], [0.01, 16]], 12), "Chroom", { x: SLOT[0] + s * 17, y: SLOT[1] + 10, z: DEK }); staand("slotbord", { x: 578, y: 352, z: DEK + 2, b: 44, h: 19, helt: 42, rand: "lak:#f7bd24", teken(c) { c.fillStyle = "#4a1a86"; c.fillRect(0, 0, 44, 19); tekst(c, "LOCK", 22, 10.4, 14, "#ffe27a"); } });

  // ---------- Vitrine rechtsboven ----------
  const V = [562, 78], kastje = (r) => vak(V[0] - r, V[1] - r, V[0] + r, V[1] + r);
  wand("vitrine-voet", kastje(23), { h0: 50, h1: 62, zij: "dof:#5a2a12", boven: "lak:#7a1c2a" }); wand("vitrine-rand", kastje(24.5), { h0: 50, h1: 53, zij: "metaal:#d8a02a", boven: "metaal:#d8a02a" });
  zet("vitrine-vaas", new Vorm().draai([[0.01, 0], [6, 0], [7, 2], [12, 10], [12, 17], [6, 25], [5, 30], [8, 33], [6, 33], [3, 30]], 28), "lak:#1f8fc0", { x: V[0], y: V[1], z: 62 }); zet("vitrine-band", new Vorm().draai([[12.3, 0], [12.5, 2], [12.3, 4]], 28), "metaal:#e8ae30", { x: V[0], y: V[1], z: 73 });
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) zet(`vitrine-stijl${a}${b}`, new Vorm().draai([[1.5, 0], [1.5, 42]], 10), "metaal:#d8a02a", { x: V[0] + a * 20, y: V[1] + b * 20, z: 62 });
  zet("vitrine-top", new Vorm().buis([...kastje(20), kastje(20)[0]].map(([x, y]) => [x, y, 104]), 1.7, 8), "metaal:#d8a02a"); lamp("gi", V[0], V[1] + 22, 100, "#fff0c8", 0.5);
}
