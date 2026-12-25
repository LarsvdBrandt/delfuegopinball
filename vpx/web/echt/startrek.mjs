// Star Trek: een piramide met tien kristallen boven de schacht, de transporter onder de linkerhelling, een stenen boog bij de rechter en vier rode zwaailichten.
export function speelgoed({ zet, wand, kaart, schroef, lamp, Vorm, PLAAT, staand, tekst, beelden, doek, doos }) {
  // De hellingen zijn helemaal helder plastic: rustige pijlen
  beelden.helling = doek(128, 256, (c) => { c.strokeStyle = "#ffffff"; c.globalAlpha = 0.28; c.lineWidth = 11; for (const y of [48, 176]) { c.beginPath(); c.moveTo(40, y + 18); c.lineTo(64, y - 6); c.lineTo(88, y + 18); c.stroke(); } }, 2);
  // De aftakking begint boven in de lucht: daar hoort geen klepje op de vloer
  doos.lijst.splice(0, doos.lijst.length, ...doos.lijst.filter((x) => x.naam !== "tak-klep"));
  // Piramide: vier rijen kristallen, rood en wit om en om
  kaart("piramide", [[254, 402], [326, 402], [374, 474], [206, 474]], { op: 9, h0: PLAAT + 5, h1: PLAAT + 8 });
  for (const [x, y] of [[262, 407], [318, 407], [214, 469], [366, 469]]) { zet("poot", new Vorm().draai([[1.8, 0], [1.8, PLAAT + 5]], 10), "Chroom", { x, y }); schroef(x, y, PLAAT + 8); }
  const steen = () => new Vorm().draai([[8.8, 0], [8.4, 4], [4.2, 9], [0.01, 9]], 6);
  [1, 2, 3, 4].forEach((n, r) => { for (let i = 0; i < n; i++) { const x = 290 + (i - (n - 1) / 2) * 36, y = 414 + r * 17; zet("kristal", steen(), (i + r) % 2 ? "gloei:#ff3b30" : "gloei:#dff4ff", { x, y, z: PLAAT + 8 }); } });
  lamp("gi", 290, 448, 74, "#ffd8d0", 0.8);
  // Transporter: vier zuilen en een bord erboven
  for (const [i, [x, y]] of [[68, 300], [66, 262], [148, 300], [144, 262]].entries()) {
    zet(`zuil${i}`, new Vorm().draai([[7, 0], [7, 4], [4.5, 6], [0.01, 6]], 20), "metaal:#a9b0bc", { x, y }); zet(`straal${i}`, new Vorm().draai([[3, 6], [3, 52], [0.01, 52]], 16), "gloei:#ff6a55", { x, y }); zet(`zuildop${i}`, new Vorm().draai([[0.01, 52], [6, 52], [6, 56], [0.01, 57]], 20), "metaal:#a9b0bc", { x, y });
  }
  staand("poort", { x: 106, y: 262, z: 55, b: 96, h: 20, draai: 0, helt: 30, dik: 2, rand: "metaal:#a9b0bc", teken(c) { c.fillStyle = "#c9ced8"; c.fillRect(0, 0, 96, 20); c.fillStyle = "#1a1214"; c.fillRect(3, 3, 90, 14); tekst(c, "TRANSPORTER", 48, 10.6, 12, "#ff6a55"); } });
  lamp("gi", 108, 296, 40, "#ffb0a0", 0.6);
  // Stenen boog over de rechterhelling
  const B = 100, D = 46;
  staand("boog", { x: 474, y: 236, z: 36, b: B, h: D, draai: 17, helt: 32, dik: 5, rand: "dof:#6b4a2c", vorm: [[0, D], [2, 22], [14, 8], [34, 1], [62, 0], [84, 7], [98, 22], [B, D], [B - 17, D], [B - 21, 29], [68, 19], [36, 19], [22, 28], [17, D]], teken(c) {
    c.fillStyle = "#a87a48"; c.fillRect(0, 0, B, D); c.fillStyle = "#c79a62"; for (const [x, y, r] of [[12, 22, 7], [34, 9, 8], [62, 7, 7], [88, 20, 7], [8, 40, 6], [92, 40, 6]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.7, 0.4, 0, 7); c.fill(); }
    c.strokeStyle = "#5c3d20"; c.lineWidth = 1.6; for (const [a, b, d, e] of [[22, 4, 26, 20], [48, 0, 47, 18], [74, 3, 70, 19], [2, 30, 18, 33], [82, 32, 99, 29]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
  } });
  // Rode zwaailichten achterin
  for (const [x, y] of [[72, 176], [176, 124], [424, 104], [530, 178]]) { zet("licht-voet", new Vorm().draai([[10, 0], [10, 5], [8, 7], [0.01, 7]], 24), "metaal:#8f9696", { x, y, z: PLAAT }); zet("licht-kap", new Vorm().draai([[8.6, 7], [9, 16], [7.4, 22], [4, 25], [0.01, 26]], 24), "glas:#ff2a20", { x, y, z: PLAAT }); lamp("gi", x, y, PLAAT + 30, "#ff6a55", 0.35); }
}
