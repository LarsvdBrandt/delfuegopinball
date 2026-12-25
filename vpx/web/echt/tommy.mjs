// Tommy: een groen-wit propellervliegtuig over de hele achterkant, een spiegel met lampjes, en de draadbaan van de lift.
export function speelgoed({ zet, lamp, Vorm, TAU, doek, beelden, staand, draad }) {
  const bol = (r, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [Math.max(0.01, r * Math.cos(a)), r * Math.sin(a)]; });
  // ---------- Vliegtuig: vleugels van links naar rechts, de neus naar de speler ----------
  const X = 305, Y = 84, Z = 92, GROEN = "#3f6b4c", CREME = "#ece6d2";
  const vlek = (c, b, h, n) => { c.fillStyle = CREME; c.fillRect(0, 0, b, h); c.fillStyle = GROEN; for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n) * b, r = h * (0.42 + 0.2 * ((i * 7) % 3)); c.beginPath(); c.ellipse(x, h * (0.3 + 0.4 * (i % 2)), r * 1.25, r * 0.62, 0.5 * (i % 2 ? 1 : -1), 0, TAU); c.fill(); } };
  const VB = 476, VH = 46, vleugel = [[-238, -4], [-228, -17], [-120, -23], [120, -23], [228, -17], [238, -4], [226, 9], [120, 21], [-120, 21], [-226, 9]];
  beelden.vleugel = doek(VB, VH, (c) => { vlek(c, VB, VH, 13); c.strokeStyle = "rgba(20,30,24,.45)"; c.lineWidth = 1.2; for (const x of [60, 150, 326, 416]) { c.beginPath(); c.moveTo(x, 3); c.lineTo(x, VH - 3); c.stroke(); } c.fillStyle = "#d8322a"; c.fillRect(0, 0, 14, VH); c.fillRect(VB - 14, 0, 14, VH); }, 4);
  zet("vleugel", new Vorm().plaat(vleugel, 0, 6.5), "lak:#2f5239", { x: X, y: Y, z: Z });
  zet("vleugel-top", new Vorm().plaat(vleugel, null, 6.8, (u, v) => [(u + VB / 2) / VB, (v + VH / 2) / VH]), "Plaat", { x: X, y: Y, z: Z, beeld: "vleugel" });
  // Romp, langwerpig en rond, met een glazen neus
  const romp = [[0.01, -52], [5, -50], [9, -36], [13, -10], [15, 14], [14, 34], [10.5, 46]];
  zet("romp", new Vorm().draai(romp, 28).draaiX(-90), `lak:${GROEN}`, { x: X, y: Y, z: Z + 8 });
  zet("neus", new Vorm().draai([[10.5, 46], [9, 52], [5.5, 57], [0.01, 59]], 24).draaiX(-90), "glas:#ffd23a", { x: X, y: Y, z: Z + 8 });
  for (const y of [40, 46]) zet("band", new Vorm().draai([[y > 43 ? 10.6 : 12.4, y - 1], [y > 43 ? 11 : 12.8, y - 1], [y > 43 ? 11 : 12.8, y + 1], [y > 43 ? 10.6 : 12.4, y + 1]], 28).draaiX(-90), `lak:${CREME}`, { x: X, y: Y, z: Z + 8 });
  zet("kap", new Vorm().draai(bol(8.5), 24), "glas:#bfe4f2", { x: X, y: Y + 14, z: Z + 20 });
  // Twee motoren met een draaiende propeller
  for (const s of [-1, 1]) {
    const mx = X + s * 158, my = Y + 14;
    zet("motor", new Vorm().draai([[0.01, -20], [8, -18], [11.5, -6], [11.5, 14], [8.5, 17], [0.01, 17]], 26).draaiX(-90), `lak:${GROEN}`, { x: mx, y: my, z: Z + 3 });
    zet("ring", new Vorm().draai([[11.6, 9], [12.3, 9], [12.3, 14.5], [11.6, 14.5]], 26).draaiX(-90), "lak:#d8322a", { x: mx, y: my, z: Z + 3 });
    zet("naaf", new Vorm().draai([[4.4, 17], [4.4, 21], [3, 25], [0.01, 26]], 20).draaiX(-90), "Chroom", { x: mx, y: my, z: Z + 3 });
    // Bladen, iets schuin zodat je ze van boven goed ziet
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + (s > 0 ? 0.35 : 0.9), blad = [[3, -2.4], [14, -4.2], [27, -3], [30, 0], [27, 3], [14, 4.2], [3, 2.4]].map(([u, v]) => [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)]); zet("blad", new Vorm().plaat(blad, 0, 1.4).draaiX(-40), "lak:#eef1f6", { x: mx, y: my + 21, z: Z + 3 }); }
  }
  for (const s of [-1, 1]) zet("steun", new Vorm().draai([[2.6, 0], [2.6, Z]], 12), "Chroom", { x: X + s * 90, y: Y - 26 });
  lamp("gi", X - 90, Y + 40, 78, "#fff0d0", 0.6); lamp("gi", X + 90, Y + 40, 78, "#fff0d0", 0.6);

  // ---------- Spiegel met een lijst van lampjes ----------
  const S = [470, 254], rond = (rx, ry, n = 40) => Array.from({ length: n }, (_, i) => [32 + Math.cos((i / n) * TAU) * rx, 36 + Math.sin((i / n) * TAU) * ry]);
  staand("spiegellijst", { x: S[0], y: S[1], z: 34, b: 64, h: 72, draai: -28, helt: 30, dik: 2.4, rand: "metaal:#e0a62c", vorm: rond(31, 35), teken(c) {
    c.fillStyle = "#e8ad2e"; c.fillRect(0, 0, 64, 72);
    const g = c.createLinearGradient(12, 6, 52, 66); g.addColorStop(0, "#f4f8ff"); g.addColorStop(0.45, "#a9b9cf"); g.addColorStop(0.55, "#eef4fc"); g.addColorStop(1, "#7f90aa");
    c.fillStyle = "#6a3d08"; c.beginPath(); c.ellipse(32, 36, 23.5, 27.5, 0, 0, TAU); c.fill(); c.fillStyle = g; c.beginPath(); c.ellipse(32, 36, 22, 26, 0, 0, TAU); c.fill();
    c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3; c.lineCap = "round"; for (const [a, b, d, e] of [[22, 40, 38, 20], [27, 48, 45, 28]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; c.fillStyle = "#fff6cf"; c.beginPath(); c.arc(32 + Math.cos(a) * 26.8, 36 + Math.sin(a) * 30.8, 2.5, 0, 7); c.fill(); }
  } });
  lamp("gi", S[0] - 26, S[1] + 26, 46, "#fff2c8", 0.5);

  // ---------- De lift schiet de bal via een draadbaan naar rechtsonder ----------
  draad("lift", [[402, 520, 40], [404, 500, 62], [420, 480, 74], [446, 478, 76], [474, 504, 72], [494, 556, 62], [503, 640, 48], [500, 710, 36], [489, 768, 22]]);
}
