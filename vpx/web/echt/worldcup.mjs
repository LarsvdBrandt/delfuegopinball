// World Cup Soccer: het doel met net, de grote voetbal, de gouden beker, de Coin Toss en de lange heldere banen.
import { buildTrack } from "../../../components/game/ramp";
import { BAL, DOEL, DRAAD } from "../../../components/game/echt/worldcup/tafel";
import { voetbal } from "../../../components/game/echt/worldcup/kunst";
import { draadVorm, hellingVorm } from "../vormen.mjs";

const ZEE = "#1f9a8c", GEEL = "#ffd21f", INKT = "#120c26", WIT = "#f8fbff", PAARS = "#5b46a8";

export function speelgoed({ doos, zet, wand, lamp, Vorm, TAU, PLAAT, doek, beelden, l, m, schroef, staand, tekst }) {
  // ---------- Banen ----------
  // De banen delen stukken, dus we tekenen elk stuk een keer
  const weg = /^(rl|rr|rl-hard|rl-slot|rr-slot|draad|uitslot|worp-\d)-(bodem|rand|pijlen|goud|klep|draad)$/;
  for (let i = doos.lijst.length - 1; i >= 0; i--) if (weg.test(doos.lijst[i].naam)) doos.lijst.splice(i, 1);
  const pad = (id) => { const t = buildTrack(l.ramps.find((r) => r.id === id)); return Array.from({ length: t.n + 1 }, (_, i) => [t.x[i], t.y[i], t.z[i]]); };
  const buis = (naam, p, b0, b1, hoog, pijl = false) => {
    hellingVorm(doos, naam, p, b0, b1, m, hoog);
    for (let i = doos.lijst.length - 1; i >= 0; i--) {
      const d = doos.lijst[i], [, deel] = d.naam.startsWith(`${naam}-`) ? [0, d.naam.slice(naam.length + 1)] : [];
      if (!pijl && deel === "klep") doos.lijst.splice(i, 1);
      if (!pijl && deel === "pijlen") d.beeld = "glans";
      if (deel === "goud") d.mat = "plastic:#e6f1f8"; // heldere rand, zoals het doorzichtige plastic van de echte banen
      if (deel === "rand") d.mat = "glas:#d5e9f5";
    }
  };
  beelden.glans = doek(64, 64, (g) => { for (const [x, w, a] of [[0, 64, 0.06], [0, 8, 0.28], [56, 8, 0.28], [13, 4, 0.2]]) { g.fillStyle = `rgba(236,248,255,${a})`; g.fillRect(x, 0, w, 64); } }, 2);
  const rl = pad("rl"), rr = pad("rr"), hard = pad("rl-hard"), uit = pad("uitslot"), op = (p, y) => p.findIndex((q) => q[1] < y);
  const a = op(rl, 330), b = rl.findIndex((q) => q[1] < 92), c = op(rr, 410), d = hard.findIndex((q, i) => i > 120 && q[0] > 512);
  buis("baan-l", rl.slice(0, a + 1), 54, 42, 26, true); buis("baan-l2", rl.slice(a, b + 1), 42, 40, 22);
  buis("baan-r", rr.slice(0, c + 1), 54, 42, 26, true); buis("baan-r2", rr.slice(c), 42, 38, 22);
  buis("baan-hard", hard.slice(d), 40, 38, 20); buis("baan-slot", uit, 32, 32, 14);
  draadVorm(doos, "doeldraad", DRAAD, 0.72, { beugel: 110 });

  // ---------- Het doel ----------
  const [x0, y0] = DOEL.l, [x1, y1] = DOEL.r, h = 46, achter = [[x0 + 4, y0 - 34], [x1 - 6, y1 - 30]];
  zet("palen", new Vorm().buis([[x0, y0, 0], [x0, y0, h], [x1, y1, h], [x1, y1, 0]], 3.4, 14), "lak:#ffffff");
  const net = new Vorm(), meng = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), v0 = [x0, y0, h], v1 = [x1, y1, h], a0 = [...achter[0], 12], a1 = [...achter[1], 12];
  for (let i = 0; i <= 14; i++) net.buis([meng(v0, v1, i / 14), meng(a0, a1, i / 14)], 0.65, 5);
  for (let i = 1; i <= 6; i++) net.buis([meng(v0, a0, i / 6), meng(v1, a1, i / 6)], 0.65, 5);
  zet("net", net, "lak:#f4f7ff", { dun: true });

  // ---------- De grote voetbal, half in het veld ----------
  const R = 72, diep = 30, rand = Math.sqrt(R * R - diep * diep), koepel = Array.from({ length: 17 }, (_, i) => { const t = (i / 16) * Math.asin(rand / R); return [Math.max(0.01, R * Math.sin(t)), R * Math.cos(t) - diep]; }).reverse();
  beelden.voetbal = doek(rand * 2, rand * 2, (g) => { g.fillStyle = WIT; g.fillRect(0, 0, rand * 2, rand * 2); g.translate(rand, rand); g.rotate(0.3); voetbal(g, 0, 0, rand * 1.02, WIT, "#1c1830", 3); }, 6);
  zet("voetbal", new Vorm().draai(koepel, 56), "Beeld", { x: BAL.x, y: BAL.y, beeld: "voetbal" });

  // ---------- De beker op zijn plateau ----------
  beelden.plateau = doek(100, 300, (g) => {
    g.fillStyle = ZEE; g.fillRect(0, 0, 100, 300); g.fillStyle = PAARS; g.beginPath(); g.roundRect(30, 88, 90, 230, 30); g.fill(); g.strokeStyle = GEEL; g.lineWidth = 5; g.stroke();
    g.save(); g.translate(14, 190); g.rotate(-Math.PI / 2); tekst(g, "LOCK", 0, 0, 24, GEEL); g.restore();
  }, 5);
  wand("plateau", [[23, 452], [47, 418], [84, 480], [104, 560], [113, 604], [113, 716], [58, 700], [23, 696]], { h0: PLAAT - 3, h1: PLAAT, zij: "RandPlastic", boven: "Beeld", beeldBoven: "plateau", uv: (x, y) => [(x - 20) / 100, (y - 420) / 300] });
  for (const [x, y] of [[34, 470], [34, 684]]) schroef(x, y);
  const B = { x: 80, y: 664, z: PLAAT }, k = 1.02, s = (p) => p.map(([r, z]) => [r * k, z * k]);
  zet("beker-voet", new Vorm().draai(s([[19, 0], [19, 7], [16, 9], [16, 14], [12, 16]]), 36), "lak:#1f7a5c", B); zet("beker-band", new Vorm().draai(s([[19.400, 3], [19.400, 5]]), 36), "Goud", B);
  zet("beker-kelk", new Vorm().draai(s([[12, 16], [6, 22], [5, 30], [9, 40], [16, 52], [20, 66], [21, 78], [19.500, 80], [17.500, 78], [15, 66], [0.01, 62]]), 40), "Goud", B);
  for (const q of [-1, 1]) zet("beker-oor", new Vorm().buis(Array.from({ length: 13 }, (_, i) => { const t = -1.35 + (i / 12) * 2.8; return [q * (18 + 11 * Math.cos(t)), 0, 60 + 13 * Math.sin(t)].map((v) => v * k); }), 2.2, 10), "Goud", B);
  lamp("gi", 104, 700, 90, "#ffe2b0", 0.7);

  // ---------- Coin Toss: een geel kastje over de afschietbaan ----------
  beelden.worp = doek(46, 160, (g) => { g.fillStyle = GEEL; g.fillRect(0, 0, 46, 160); g.strokeStyle = INKT; g.lineWidth = 3; g.strokeRect(5, 5, 36, 150); g.save(); g.translate(23, 80); g.rotate(-Math.PI / 2); tekst(g, "COIN TOSS", 0, 0, 23, INKT); g.restore(); }, 6);
  wand("worpplaat", [[502, 602], [546, 602], [546, 762], [502, 762]], { h0: PLAAT + 1, h1: PLAAT + 4, zij: "lak:#c99a10", boven: "Beeld", beeldBoven: "worp", uv: (x, y) => [(x - 501) / 46, (y - 602) / 160] });
  for (const y of [602, 655, 704, 764]) zet("worpbeugel", new Vorm().buis([[547, y, PLAAT + 3], [549, y, PLAAT + 22], [583, y, PLAAT + 22], [585, y, PLAAT]], 2.2, 10), "metaal:#e8b84a");
  zet("worpstang", [549, 583].reduce((v, x) => v.buis([[x, 602, PLAAT + 22], [x, 764, PLAAT + 22]], 2.2, 10), new Vorm()), "metaal:#e8b84a");

  // ---------- Platen langs de rand ----------
  beelden.rechts = doek(46, 460, (g) => { g.fillStyle = ZEE; g.fillRect(0, 0, 46, 460); g.strokeStyle = PAARS; g.lineWidth = 7; g.strokeRect(1, 1, 42, 458); }, 4);
  wand("rechterplaat", [[546, 140], [584, 220], [586, 596], [546, 596]], { h0: PLAAT - 3, h1: PLAAT, zij: "RandPlastic", boven: "Beeld", beeldBoven: "rechts", uv: (x, y) => [(x - 543) / 46, (y - 138) / 460] });
  for (const [x, y] of [[84, 40], [522, 40], [566, 560], [34, 400]]) zet("gele-kap", new Vorm().draai([[14, 0], [14, 3], [12, 5], [11.500, 13], [9, 18], [4.500, 21], [0.01, 22]], 28), "glas:#ffc61a", { x, y, z: PLAAT });
  // Plaat onder de bumpers, met het Striker-doel
  beelden.schop = doek(64, 50, (g) => { g.fillStyle = ZEE; g.fillRect(0, 0, 64, 50); tekst(g, "KICK", 32, 25, 19, GEEL); }, 6);
  wand("schopplaat", [[344, 237], [388, 235], [409, 259], [406, 285], [377, 284], [344, 260]], { h0: PLAAT - 2, h1: PLAAT, zij: "RandPlastic", boven: "Beeld", beeldBoven: "schop", uv: (x, y) => [(x - 344) / 64, (y - 236) / 50] });
  // Borden boven de hellingen
  for (const [i, [x, y, z, draai]] of [[168, 372, 74, -8], [474, 470, 76, 22]].entries()) staand(`bord-${i}`, { x, y, z, b: 58, h: 24, draai, helt: 50, rand: "lak:#8f1f12", vorm: [[4, 0], [54, 0], [58, 4], [58, 20], [54, 24], [4, 24], [0, 20], [0, 4]], teken(g) { g.fillStyle = "#e5402c"; g.fillRect(0, 0, 58, 24); g.strokeStyle = GEEL; g.lineWidth = 2.5; g.strokeRect(3, 3, 52, 18); tekst(g, "TICKET", 29, 12.500, 13, WIT); } });
}
