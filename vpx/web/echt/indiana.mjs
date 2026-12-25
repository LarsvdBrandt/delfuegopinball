// Indiana Jones: het pad linksboven, de tempel rechts met een eigen afgodsbeeld, twee vliegtuigen en de banen zoals op de echte kast.
import { insert } from "../../../components/game/paint";
import { buildTrack } from "../../../components/game/ramp";
import { BORD, DEK, IDOOLAF, LINKS, PADAF, RECHTS, TEMPEL } from "../../../components/game/echt/indiana/tafel";
import { draadVorm, hellingVorm } from "../vormen.mjs";

const INKT = "#1a0d08", GOUD = "#f7b51e", ROOD = "#b92a14", BRUIN = "#8a5a30";

export function speelgoed({ doos, zet, wand, lamp, Vorm, PLAAT, doek, beelden, l, m, W, H, schroef, tekst, TAU }) {
  // ---------- Banen ----------
  // De banen delen stukken, dus we tekenen elk stuk een keer
  const haalWeg = (test) => { for (let i = doos.lijst.length - 1; i >= 0; i--) if (test(doos.lijst[i])) doos.lijst.splice(i, 1); };
  haalWeg((d) => /^(rl|rr|rr-pad|pad-af|kuil-af|idool-af)-(bodem|rand|pijlen|goud|klep|draad)$/.test(d.naam));
  const pad = (id) => { const t = buildTrack(l.ramps.find((r) => r.id === id)); return Array.from({ length: t.n + 1 }, (_, i) => [t.x[i], t.y[i], t.z[i]]); };
  beelden.glans = doek(64, 64, (g) => { for (const [x, w, a] of [[0, 64, 0.07], [0, 8, 0.3], [56, 8, 0.3], [13, 4, 0.2]]) { g.fillStyle = `rgba(255,240,220,${a})`; g.fillRect(x, 0, w, 64); } }, 2);
  const buis = (naam, p, b0, b1, hoog, o = {}) => {
    hellingVorm(doos, naam, p, b0, b1, m, hoog);
    for (let i = doos.lijst.length - 1; i >= 0; i--) {
      const d = doos.lijst[i];
      if (!d.naam.startsWith(`${naam}-`)) continue;
      const deel = d.naam.slice(naam.length + 1);
      if (o.dicht && (deel === "bodem" || deel === "rand" || deel === "goud")) d.mat = o.dicht;
      else if (deel === "goud") d.mat = "plastic:#f3dcc4"; else if (deel === "rand") d.mat = "glas:#f2d9be";
      if (deel === "pijlen") { if (o.dicht || o.pijl) { if (o.dicht) doos.lijst.splice(i, 1); } else d.beeld = "glans"; }
      if (deel === "klep" && !o.klep) doos.lijst.splice(i, 1);
    }
  };
  const draad = (naam, p, mat, o = {}) => { draadVorm(doos, naam, p, 0.72, { beugel: 120, ...o }); doos.lijst.at(-1).mat = mat; };
  const rl = pad("rl"), rr = pad("rr"), top = pad("rr-pad"), waar = (p, f) => p.findIndex(f);
  const a = waar(rl, (q) => q[1] < 250), b = waar(rl, (q, i) => i > a + 20 && q[1] > 196 && q[0] > 255), c = waar(rr, (q) => q[1] < 330), d = waar(rr, (q, i) => i > c + 20 && q[1] > 168 && q[0] < 380), e = waar(top, (q) => q[1] < 96);
  buis("baan-l", rl.slice(0, a + 1), 50, 44, 24, { pijl: true, klep: true }); buis("baan-l2", rl.slice(a, b + 1), 44, 38, 22); draad("draad-l", [rl[b], ...LINKS], "metaal:#6a5a4c");
  buis("baan-r", rr.slice(0, c + 1), 54, 46, 24, { klep: true }); buis("baan-r2", rr.slice(c, d + 1), 46, 38, 22); draad("draad-r", [rr[d], ...RECHTS.slice(5)], "metaal:#6a5a4c");
  buis("koker", top.slice(e), 38, 30, 16, { dicht: "metaal:#4b4a50" });
  draad("draad-pad", PADAF.slice(4), "metaal:#c98a2c"); draad("draad-tempel", IDOOLAF.slice(1), "metaal:#c98a2c");
  // Stroken op de rechter helling: links terug, rechts naar het pad. Op de linker helling een zonnetje.
  const legOp = (naam, p, van, tot, l0, l1) => {
    const v = new Vorm(), punt = (q, u) => { const [x, y, z] = p[q], [px, py] = p[Math.max(0, q - 1)], [nx, ny] = p[Math.min(p.length - 1, q + 1)], n = Math.hypot(nx - px, ny - py); return [x - ((ny - py) / n) * u, y + ((nx - px) / n) * u, z + 3]; };
    for (let i = van; i < tot; i += 2) { const j = Math.min(tot, i + 2), t0 = 1 - (i - van) / (tot - van), t1 = 1 - (j - van) / (tot - van); v.vlak(punt(i, l0), punt(i, l1), punt(j, l1), punt(j, l0), [[0, t0], [1, t0], [1, t1], [0, t1]]); }
    zet(naam, v, "Beeld", { beeld: naam });
  };
  const bord = (naam, breed, hoog, teken, p, van, tot, l0, l1) => { legOp(naam, p, van, tot, l0, l1); beelden[naam] = doek(breed, hoog, teken, 5); };
  const rechtop = (g, t, x, y, maat, kleur) => { g.save(); g.translate(x, y); g.rotate(-Math.PI / 2); tekst(g, t, 0, 0, maat, kleur); g.restore(); };
  bord("strook-terug", 18, 74, (g) => { g.fillStyle = ROOD; g.fillRect(0, 0, 18, 74); rechtop(g, "JACKPOT", 9, 37, 13, GOUD); }, rr, 6, 21, -21, -2);
  bord("strook-pad", 18, 74, (g) => { g.fillStyle = GOUD; g.fillRect(0, 0, 18, 74); rechtop(g, "PATH", 9, 37, 13, INKT); }, rr, 6, 21, 2, 21);
  bord("zon", 40, 36, (g) => { g.fillStyle = "#ffcf3a"; g.fillRect(0, 0, 40, 36); g.fillStyle = "#e2551c"; for (let i = 0; i < 9; i += 2) { g.beginPath(); g.moveTo(20, 40); g.lineTo(20 + Math.cos(Math.PI + (i / 9) * Math.PI) * 60, 40 + Math.sin(Math.PI + (i / 9) * Math.PI) * 60); g.lineTo(20 + Math.cos(Math.PI + ((i + 1) / 9) * Math.PI) * 60, 40 + Math.sin(Math.PI + ((i + 1) / 9) * Math.PI) * 60); g.fill(); } tekst(g, "LITE", 20, 12, 10, INKT); tekst(g, "JACKPOT", 20, 23, 8.500, INKT); }, rl, 13, 21, -20, 20);

  // ---------- Het pad ----------
  const { x0, x1, y0, rij, gaten } = BORD, L0 = x0 - 6, B = x1 - x0 + 12, T0 = y0 - 6, HO = 540 - T0, steen = (g) => {
    g.fillStyle = "#6b4a1e"; g.fillRect(L0, T0, B, HO); g.strokeStyle = "rgba(20,10,4,.5)"; g.lineWidth = 1.6;
    for (let j = 0; j < 24; j++) for (let i = 0; i < 7; i++) { const x = L0 + i * 20 + (j % 2) * 10, y = T0 + j * 20; g.fillStyle = (i * 7 + j * 5) % 3 ? "#7d5822" : "#8f6a2c"; g.beginPath(); g.roundRect(x - 9, y - 9, 18, 18, 5); g.fill(); g.stroke(); }
  };
  beelden.pad = doek(B, HO, (g) => {
    g.translate(-L0, -T0); steen(g);
    for (const [i, y] of rij.entries()) for (const k of [0, 1]) { const g0 = i % 2 ? 16 : 0, x = k ? (BORD.mid + g0 + x1) / 2 : (x0 + BORD.mid - g0) / 2; g.beginPath(); g.roundRect(x - 7, y - 16, 14, 40, 7); g.fillStyle = GOUD; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INKT; g.stroke(); g.beginPath(); g.roundRect(x - 2.500, y - 11, 5, 30, 2.500); g.fillStyle = "#3a2410"; g.fill(); }
    for (const [x, y] of gaten) { g.beginPath(); g.arc(x, y, 21, 0, TAU); g.fillStyle = INKT; g.fill(); g.beginPath(); g.arc(x, y, 18, 0, TAU); g.fillStyle = "#c98a2c"; g.fill(); }
    for (const x of l.lamps) if (x.layer) insert(g, x, false);
  }, 5);
  beelden.bovenaan = doek(W, H, (g) => { for (const x of l.lamps) if (x.layer) insert(g, x, true); });
  const uv = (x, y) => [(x - L0) / B, (y - T0) / HO], DIEP = DEK - 7;
  wand("pad", [[L0, T0], [x1 + 6, T0], [x1 + 6, 432], [L0, 432]], { h0: DEK - 5, h1: DEK, zij: "lak:#4a1510", boven: "Plaat", beeldBoven: "pad", uv });
  wand("padeind", [[L0, 432], [x1 + 6, 432], [100, 538], [L0, 538]], { h0: DIEP - 5, h1: DIEP, zij: "lak:#4a1510", boven: "Beeld", beeldBoven: "pad", uv });
  const schot = (naam, p) => wand(naam, p, { h0: DEK - 8, h1: DEK + 15, zij: "glas:#d0242c", boven: "plastic:#8f1218" });
  schot("padwand-l", [[L0 - 4, T0], [L0, T0], [L0, 538], [L0 - 4, 538]]); schot("padwand-r", [[x1 + 6, T0], [x1 + 10, T0], [x1 + 10, 434], [103, 542], [100, 538], [x1 + 6, 432]]);
  for (const [x, y] of [[L0 + 3, T0 + 3], [x1 + 3, T0 + 3], [x1 + 3, 424]]) zet("padpoot", new Vorm().buis([[x, y, 0], [x, y, DEK - 4]], 2.4, 10), "Chroom");
  // De zwarte bak waar de bal in valt
  wand("bak", [[24, 542], [96, 542], [66, 612], [66, 628], [24, 628]], { h0: 30, h1: 60, zij: "lak:#17171a", boven: "lak:#232329" });
  wand("baklip", [[96, 541], [100, 543], [70, 613], [66, 611]], { h0: 28, h1: 63, zij: "metaal:#b9b9bf", boven: "metaal:#d5d5da" });

  // ---------- De tempel ----------
  beelden.rots = doek(140, 500, (g) => {
    g.fillStyle = "#94622f"; g.fillRect(0, 0, 140, 500);
    for (let j = 0; j < 26; j++) for (let i = -1; i < 5; i++) { const x = i * 36 + (j % 2) * 18, y = j * 20; g.fillStyle = ["#a06d36", "#8a5a2a", "#b07c40"][Math.abs(i * 5 + j * 3) % 3]; g.beginPath(); g.roundRect(x + 1, y + 1, 34, 18, 3); g.fill(); g.strokeStyle = "#5a3616"; g.lineWidth = 1.8; g.stroke(); }
  }, 4);
  const rots = (naam, p, h0, h1) => wand(naam, p, { h0, h1, zij: `dof:${BRUIN}`, boven: "Beeld", beeldBoven: "rots", uv: (x, y) => [(x - 455) / 140, (y - 350) / 500] });
  rots("tempel", [[540, 372], [586, 372], [586, 690], [546, 690], [546, 640], [478, 640], [478, 704], [466, 696], [466, 606], [488, 542], [512, 442]], 0, 32);
  rots("tempel2", [[548, 392], [586, 392], [586, 500], [500, 500], [520, 440]], 32, 44); rots("tempel3", [[558, 640], [586, 640], [586, 510], [566, 510]], 32, 44); rots("tempel4", [[480, 556], [488, 512], [500, 512], [484, 560], [484, 612], [476, 612]], 32, 44);
  for (let i = 0; i < 9; i++) rots(`trede${i}`, [[546, 690 + i * 13], [586, 690 + i * 13], [586, 703 + i * 13], [546, 703 + i * 13]], 0, 31 - i * 2.600);
  // Nis met het afgodsbeeld: gemaakt alsof het rechtop staat, daarna achterover gezet
  const N = { x: TEMPEL.x + 2, y: TEMPEL.y - 6, z: 32 };
  zet("nis", new Vorm().draai([[43, 0], [43, 3], [37, 4], [36, 1], [0.01, 1]], 48), "lak:#e08a1c", N); zet("nisgat", new Vorm().draai([[36, 1.500], [0.01, 1.500]], 48), "Gat", N);
  const I = { x: N.x, y: N.y + 14, z: 36 }, k = 0.74, grijs = "metaal:#a9a59b", scheef = (n, v, mat = grijs) => { v.draaiX(50); for (const p of v.punten) for (let i = 0; i < 3; i++) p[i] *= k; zet(n, v, mat, I); }, blok = (n, p, mat) => scheef(n, new Vorm().blok(...p), mat);
  const sil = [[-24, 0], [-30, 10], [-30, 30], [-37, 32], [-37, 48], [-30, 50], [-30, 60], [-20, 60], [-20, 69], [-9, 69], [-9, 78], [9, 78], [9, 69], [20, 69], [20, 60], [30, 60], [30, 50], [37, 48], [37, 32], [30, 30], [30, 10], [24, 0]];
  scheef("hoofd", new Vorm().plaat(sil.map(([x, z]) => [x, -z]), -8, 8).draaiX(-90));
  const donker = "lak:#2a2622"; blok("band", [-26, 8, 51, 26, 11, 57], "Goud"); blok("steen", [-6, 8, 58, 6, 12, 67], "lak:#d0342a"); blok("wenkbrauw", [-25, 8, 42, 25, 14, 48]); blok("neus", [-5, 8, 20, 5, 16, 42]); blok("kin", [-19, 8, 0, 19, 13, 6]);
  for (const s of [-1, 1]) { blok(`oogkas${s}`, [s * 15 - 8, 8, 28, s * 15 + 8, 9, 41], donker); blok(`oog${s}`, [s * 15 - 6, 9, 31, s * 15 + 6, 11, 37], "gloei:#6dffa8"); }
  blok("mond", [-18, 8, 8, 18, 9, 17], donker); for (const [i, x] of [-12, 12].entries()) blok(`tand${i}`, [x - 3.500, 9, 9, x + 3.500, 11.500, 17], "lak:#fff0d0");
  lamp("gi", N.x, 560, 90, "#ffb45a", 0.6);

  // ---------- Kleine dingen ----------
  zet("vastebal", new Vorm().draai(Array.from({ length: 17 }, (_, i) => { const t = -Math.PI / 2 + (Math.PI * i) / 16; return [Math.max(0.01, 12 * Math.cos(t)), 12 + 12 * Math.sin(t)]; }), 32), "Chroom", { x: 415, y: 197 });
  const kap = (x, y, z, kleur) => zet("kap", new Vorm().draai([[14, 0], [14, 3], [12, 5], [11.500, 13], [9, 18], [4.500, 21], [0.01, 22]], 28), `glas:${kleur}`, { x, y, z });
  kap(566, 420, 44, "#b6c21e"); kap(84, 40, PLAAT, "#2f8f3a"); kap(522, 40, PLAAT, "#2f8f3a");
  // Oranje plaat achter E-N-T, boven het doel en het gat
  beelden.verhoog = doek(120, 40, (g) => { g.fillStyle = "#e0561c"; g.fillRect(0, 0, 120, 40); g.strokeStyle = GOUD; g.lineWidth = 3; g.strokeRect(3, 3, 114, 34); }, 5);
  wand("verhoogplaat", [[234, 364], [290, 387], [330, 394], [350, 407], [346, 474], [338, 480], [328, 470], [327, 410], [318, 399], [240, 399]], { h0: PLAAT - 2, h1: PLAAT, zij: "RandPlastic", boven: "Beeld", beeldBoven: "verhoog", uv: (x, y) => [(x - 232) / 120, (y - 362) / 122] });
  for (const [x, y] of [[246, 382], [338, 468], [338, 408]]) schroef(x, y);

  // ---------- Vliegtuigen ----------
  const vlieger = (n, x, y, hz, draai, s, delen) => {
    const o = { x, y, z: hz, draai }; delen((deel, v, mat) => { for (const p of v.punten) for (let i = 0; i < 3; i++) p[i] *= s; zet(`${n}-${deel}`, v, mat, o); });
    zet(`${n}-stang`, new Vorm().buis([[x, y, 0], [x, y, hz - 4]], 1.700, 8), "Chroom");
  };
  const romp = (p) => new Vorm().draai(p, 20).draaiX(-90), schijfje = () => new Vorm().draai([[0.01, 0], [10, 0], [10, 0.800], [0.01, 0.800]], 24).draaiX(-90);
  vlieger("dubbeldekker", 292, 396, 60, 43, 1.35, (stuk) => {
    const licht = "lak:#e6dcbc", rood = "lak:#a8201a";
    stuk("romp", romp([[0.01, -34], [3, -33], [4.500, -14], [7, 6], [7, 20], [5, 24], [0.01, 25]]), rood); stuk("onder", new Vorm().blok(-31, 4, -6, 31, 15, -4), licht); stuk("boven", new Vorm().blok(-36, 5, 13, 36, 17, 15.500), licht);
    stuk("strepen", new Vorm().blok(-30, 4.500, 15.500, -23, 17.500, 16).blok(23, 4.500, 15.500, 30, 17.500, 16), rood); stuk("stijlen", [-24, 24, -7, 7].reduce((v, u) => v.buis([[u, 8, -4], [u, 8, 13]], 0.900, 6).buis([[u, 13, -4], [u, 13, 13]], 0.900, 6), new Vorm()), "Chroom");
    stuk("staart", new Vorm().blok(-13, -33, 0, 13, -25, 1.600).blok(-0.900, -34, 0, 0.900, -25, 11), licht); stuk("schroef", schijfje(), "glas:#ffe9c0"); stuk("neus", romp([[3, 24], [2.400, 28], [0.01, 29]]), "Goud");
  });
  vlieger("jager", 502, 292, 84, 24, 1.5, (stuk) => {
    const grijs2 = "lak:#5c6660", geel = "lak:#d9b61e", vleugel = (q) => [[q * 4, -4], [q * 4, 12], [q * 40, 6], [q * 46, 2], [q * 44, -3]];
    stuk("romp", romp([[0.01, -44], [2.600, -42], [5, -14], [6.500, 4], [6, 22], [4.500, 28], [0.01, 29]]), grijs2); for (const q of [-1, 1]) stuk(`vleugel${q}`, new Vorm().plaat(vleugel(q), -2, 0.600), grijs2);
    stuk("staart", new Vorm().blok(-16, -44, 1, 16, -36, 2.600).blok(-1, -45, 1, 1, -35, 12), geel); stuk("kap", new Vorm().draai([[3.600, 0], [3.200, 3], [0.01, 4.500]], 18).verplaats(0, 4, 5.500), "glas:#bfe0ea"); stuk("neus", romp([[4.500, 27.500], [3.200, 33], [0.01, 36]]), geel);
  });
}
