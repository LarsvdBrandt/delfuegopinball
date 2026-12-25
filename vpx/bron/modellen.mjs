// Alles wat je op en rond het speelveld ziet staan: platen, doelen, hal, ladderwagen, kraan, sirene, schort en kast.
import { PLATEN, SCHORT } from "./platen.mjs";
import { SCHORTVAK } from "./beeld/decor.mjs";
import { INSERTS } from "./inserts.mjs";
import { VUURBEELDEN } from "./beeld/vuurfilm.mjs";

export function modellen({ model, wand, flitser, recht, Vorm, M, lamp, cirkel }) {
  // ---------- kunststof platen ----------
  for (const [n, { p, z }] of Object.entries(PLATEN))
    wand(`Plaat${n}`, p, { h0: n === "Plein" ? 0 : z - 3, h1: z, boven: "BeeldGlas", beeldBoven: "platen", zij: "RandPlastic", raakbaar: n === "Plein", laag: "Platen", licht: 0.85 });
  // Afstandsbusjes en moeren op de platen
  [[172, 1466], [250, 1662], [166, 1616], [716, 1466], [638, 1662], [722, 1616], [118, 906], [772, 906], [120, 500], [440, 130], [430, 380], [250, 452], [388, 456], [44, 1050], [80, 1258], [844, 1050], [808, 1258], [744, 226]].forEach(([x, y], i) => {
    model(`moer${i}`, new Vorm().draai([[6.5, 0], [6.5, 4], [4.5, 5.5], [3, 5.5], [3, 8], [0.01, 8.6]], 6), { x, y, z: 56, mat: "Chroom", laag: "Platen" });
  });

  // ---------- doelen ----------
  const vak = (i) => [(i + 0.03) / 8, 0.03, (i + 0.97) / 8, 0.97];
  [["F", 0], ["U", 1], ["E", 2], ["G", 3], ["O", 4]].forEach(([t, i]) => {
    const [x, y, h] = M.DOEL[t], v = new Vorm().blok(-21, -3, 0, 21, 3, 34, { voor: vak(i), achter: vak(i), links: [0.01, 0.5, 0.02, 0.6], rechts: [0.01, 0.5, 0.02, 0.6], boven: [0.01, 0.5, 0.02, 0.6] }).blok(-4, -9, -10, 4, -3, 24, { alle: [0.01, 0.5, 0.02, 0.6] }).draaiZ(h);
    model(`mDoel${t}`, v, { x, y, z: 8, beeld: "doelen", mat: "Beeld", vast: false, laag: "Doelen" });
  });
  M.DEL.x.forEach((x, i) => model(`mVal${i + 1}`, new Vorm().blok(-23.5, -3, 0, 23.5, 3, 44, { voor: vak(5 + i), achter: vak(5 + i), links: [0.7, 0.4, 0.71, 0.5], rechts: [0.7, 0.4, 0.71, 0.5], boven: [0.7, 0.4, 0.71, 0.5] }), { x, y: M.DEL.y, z: 0, beeld: "doelen", vast: false, laag: "Doelen" }));

  // ---------- bumperdoppen ----------
  M.BUMPERS.forEach(([x, y], i) => model(`dop${i + 1}`, new Vorm().draai([[47, 0], [49, 3], [48, 8], [40, 13], [22, 17], [0.01, 18.5]], 36), { x, y, z: 88, draai: [-14, 10, 4][i], beeld: "dop", mat: "BeeldGlas", vast: false, licht: 0.12, onder: 0.35, laag: "Bumpers" }));

  // ---------- de hal ----------
  {
    const x0 = 168, x1 = 352, y0 = 214, y1 = 338, z = 56, b = x1 - x0, H = 112, v = new Vorm(), u = (X, Z) => [(12 + 600 * X) / 1024, (390 - 380 * Z) / 1024];
    const g = (136 / 190) * H; // goothoogte
    for (const [y, om] of [[y1, false], [y0, true]]) {
      const p = [[0, 0], [1, 0], [1, 136 / 190], [0.5, 1], [0, 136 / 190]], q = p.map(([a, c]) => v.punt(x0 + a * b, y, z + c * H, 0, om ? -1 : 1, 0, ...u(om ? 1 - a : a, c)));
      for (const d of [[0, 1, 2], [0, 2, 3], [0, 3, 4]]) v.driehoeken.push((om ? [d[0], d[2], d[1]] : d).map((k) => q[k]));
    }
    const zijde = [0.002, 0.412, 0.68, 0.682], dak = [0.002, 0.706, 0.68, 0.992];
    v.vlak([x0, y0, z], [x0, y1, z], [x0, y1, z + g], [x0, y0, z + g], [[0.002, 0.682], [0.68, 0.682], [0.68, 0.412], [0.002, 0.412]]);
    v.vlak([x1, y1, z], [x1, y0, z], [x1, y0, z + g], [x1, y1, z + g], [[0.002, 0.682], [0.68, 0.682], [0.68, 0.412], [0.002, 0.412]]);
    const mx = (x0 + x1) / 2, o = 9, oz = (o * (H - g)) / (b / 2);
    v.vlak([x0 - o, y1 + 6, z + g - oz + 2], [mx, y1 + 6, z + H + 2], [mx, y0 - 6, z + H + 2], [x0 - o, y0 - 6, z + g - oz + 2], [[dak[0], dak[3]], [dak[0], dak[1]], [dak[2], dak[1]], [dak[2], dak[3]]]);
    v.vlak([mx, y1 + 6, z + H + 2], [x1 + o, y1 + 6, z + g - oz + 2], [x1 + o, y0 - 6, z + g - oz + 2], [mx, y0 - 6, z + H + 2], [[dak[0], dak[1]], [dak[0], dak[3]], [dak[2], dak[3]], [dak[2], dak[1]]]);
    model("Hal", v, { beeld: "hal", mat: "BeeldMat", achterkant: true, laag: "Hal", licht: 0.1 });
    // dikke dakrand
    model("HalRand", new Vorm().buis([[x0 - o, y1 + 6, z + g - oz + 1], [mx, y1 + 6, z + H + 2], [x1 + o, y1 + 6, z + g - oz + 1]], 3, 6), { mat: "Staal", laag: "Hal" });
    model("Schoorsteen", new Vorm().blok(x1 - 44, y0 + 24, z + g - 6, x1 - 22, y0 + 46, z + H + 22, { alle: [0.72, 0.42, 0.98, 0.7] }).blok(x1 - 47, y0 + 21, z + H + 20, x1 - 19, y0 + 49, z + H + 27, { alle: [0.72, 0.42, 0.98, 0.5] }), { beeld: "hal", mat: "BeeldMat", laag: "Hal" });
    // vuur: uit de deur, de ramen en het dak
    const vlam = (n, x, y, z0, w, h, rx = -72) => flitser(`vHal${n}`, recht(x, y, w, h), z0 + (h / 2) * Math.sin((-rx * Math.PI) / 180), { rx, beeld: "vuur00", mix: 0.06, col: "Halvuur" });
    vlam(1, 260, 342, 58, 78, 62); vlam(2, 206, 318, 146, 74, 96); vlam(3, 262, 300, 158, 88, 124); vlam(4, 318, 318, 142, 70, 88); vlam(5, 196, 343, 78, 46, 48); vlam(6, 326, 343, 78, 46, 48);
    lamp("lHal", 260, 372, cirkel(260, 372, 190, 28), { kleur: "#ff5a10", kleurVol: "#ffc060", bereik: 190, kracht: 14, macht: 2.2, z: 110, halo: 57, mix: 0.8, aan: true, uitdoof: "incandescent", op: 0.3, neer: 0.2 });
  }

  // ---------- ladderwagen op het linker eiland ----------
  {
    // Gebouwd langs de x-as (kijkt naar links), daarna een kwartslag: de neus naar de speler.
    const v = new Vorm(), L = 168, B = 25;
    const zij = (a, b, t, o) => [a, t, b, o];
    v.blok(0, -B, 12, 38, B, 60, { voor: zij(0.0, 0.215, 0.0, 0.5), achter: zij(0.215, 0.0, 0, 0.5), links: [0.002, 0.502, 0.388, 0.998], rechts: [0.4, 0.51, 0.68, 0.99], boven: [0.24, 0.45, 0.25, 0.48] });
    v.blok(38, -B, 12, L, B, 54, { voor: zij(0.215, 1, 0.0, 0.5), achter: zij(1, 0.215, 0, 0.5), links: null, rechts: [0.4, 0.51, 0.68, 0.99], boven: [0.72, 0.52, 0.98, 0.98] });
    v.verplaats(-L / 2, 0, 0).draaiZ(-90);
    model("Wagen", v, { x: 137, y: 770, z: 56, beeld: "wagen", mat: "Beeld", laag: "Wagen" });
    const w = new Vorm(); // wielen
    for (const [a, s] of [[-54, -1], [-54, 1], [34, -1], [34, 1], [62, -1], [62, 1]]) w.voeg(new Vorm().draai([[0.01, -4], [12, -4], [13, -2], [13, 4], [11, 6], [6, 6], [0.01, 5]], 16).draaiX(-90 * s).draaiZ(0).verplaats(a, s * (B - 1), 12));
    model("WagenWielen", w.draaiZ(-90), { x: 137, y: 770, z: 57, mat: "ZwartRubber", laag: "Wagen" });
    const l = new Vorm(), rail = [-1, 1]; // ladder, schuin omhoog naar achteren
    for (const s of rail) l.buis([[-46, s * 11, 64], [92, s * 11, 104]], 1.8, 6).buis([[-46, s * 11, 72], [92, s * 11, 112]], 1.4, 6);
    for (let i = 0; i < 13; i++) { const t = (i + 0.5) / 13; l.buis([[-46 + 138 * t, -11, 64 + 40 * t], [-46 + 138 * t, 11, 64 + 40 * t]], 1.5, 6); }
    model("WagenLadder", l.draaiZ(-90), { x: 137, y: 770, z: 56, mat: "Chroom", laag: "Wagen" });
    const z = new Vorm(); for (const s of rail) z.voeg(new Vorm().draai([[6, 0], [6, 5], [4.5, 9], [0.01, 10.5]], 14).verplaats(-70, s * 14, 60));
    model("Zwaailicht", z.draaiZ(-90), { x: 137, y: 770, z: 56, mat: "BlauwGlas", vast: false, laag: "Wagen", licht: 0.1, onder: 0.2 });
    flitser("fZwaai", recht(137, 838, 130, 130), 122, { rx: -40, beeld: "gloed", kleur: "#2ea8ff", mix: 0.06, zichtbaar: false });
  }

  // ---------- brandkraan en sirene op het rechter eiland ----------
  {
    const k = new Vorm().draai([[20, 0], [20, 5], [14, 7], [14, 46], [18, 47], [18, 52], [15, 54], [12, 62], [6, 67], [0.01, 68]], 20).voeg(new Vorm().draai([[5, 0], [5, 8], [0.01, 9]], 6).verplaats(0, 0, 67));
    for (const h of [0, 90, 180]) k.voeg(new Vorm().draai([[0.01, 0], [8, 0], [8, 9], [6, 9], [6, 11], [0.01, 11]], 8).draaiX(-90).verplaats(0, 12, 32).draaiZ(h - 90));
    model("Kraan", k, { x: 757, y: 768, z: 56, mat: "RoodPlastic", laag: "Kraan" });
    model("KraanDop", new Vorm().draai([[0.01, 0], [9, 0], [9, 5], [0.01, 6]], 8).draaiX(-90).verplaats(0, 23, 32).voeg(new Vorm().draai([[4, 0], [4, 4], [0.01, 5]], 6).verplaats(0, 0, 76)), { x: 757, y: 768, z: 56, mat: "Goud", laag: "Kraan" });
    model("SireneVoet", new Vorm().draai([[17, 0], [17, 8], [14, 11], [0.01, 11]], 20), { x: 764, y: 872, z: 56, mat: "Zwart", laag: "Sirene" });
    model("SireneKap", new Vorm().draai([[13, 0], [13, 14], [11, 21], [6, 26], [0.01, 27.5]], 20), { x: 764, y: 872, z: 67, mat: "RoodGlas", vast: false, licht: 0.1, onder: 0.3, laag: "Sirene" });
    flitser("fSirene", recht(764, 872, 150, 150), 96, { rx: -40, beeld: "gloed", kleur: "#ff2010", mix: 0.06, zichtbaar: false });
  }

  // ---------- borden ----------
  const bord = (n, i, x, y, z, b, h = b / 4, kantel = 28) => model(`Bord${n}`, new Vorm().blok(-b / 2, -1.5, 0, b / 2, 1.5, h, { voor: [0.005, i / 4 + 0.005, 0.995, i / 4 + 0.245], achter: [0.02, 0.1, 0.03, 0.12], links: [0.02, 0.1, 0.03, 0.12], rechts: [0.02, 0.1, 0.03, 0.12], boven: [0.02, 0.1, 0.03, 0.12] }).draaiX(kantel), { x, y, z, beeld: "borden", mat: "Beeld", vast: false, licht: 0.15, laag: "Borden" });
  bord("Haard", 0, 512, 648, 57, 104); bord("Kelder", 1, 370, 444, 57, 92); bord("Slang", 2, 150, 492, 150, 88); bord("Hydrant", 3, 655, 480, 158, 100);

  // ---------- flitskoepels ----------
  for (const [n, x, y, z] of [["Links", 118, 118, 58], ["Rechts", 842, 118, 58]]) {
    model(`Voet${n}`, new Vorm().draai([[26, 0], [26, 7], [22, 9], [0.01, 9]], 24), { x, y, z, mat: "Zwart", laag: "Koepels" });
    model(`Koepel${n}`, new Vorm().draai([[21, 0], [21, 12], [18, 22], [11, 29], [0.01, 32]], 24), { x, y, z: z + 8, mat: "OranjeGlas", vast: false, licht: 0.1, onder: 0.2, laag: "Koepels" });
    flitser(`fKoepel${n}`, recht(x, y, 230, 230), z + 40, { rx: -35, beeld: "gloed", kleur: "#ff8a30", mix: 0.06, zichtbaar: false });
  }

  // ---------- vlammen op de vijf schoten en rond de Vuurhaard ----------
  for (const n of ["Ladder", "Slang", "Haard", "Hydrant", "Sirene"]) {
    const v = INSERTS.find((i) => i.naam === `lv${n}`);
flitser(`vk${n}`, recht(v.x, v.y, 60, 88), 32, { rx: -52, beeld: "vuur00", mix: 0.06, zichtbaar: false, col: "Schotvuur" });
    flitser(`vg${n}`, recht(v.x, v.y, 96, 146), 54, { rx: -52, beeld: "vuur04", mix: 0.06, zichtbaar: false, col: "Schotvuur" });
  }
  flitser("vHaard1", recht(492, 655, 54, 84), 92, { rx: -70, beeld: "vuur03", mix: 0.06, col: "Haardvuur" }); flitser("vHaard2", recht(534, 660, 54, 76), 88, { rx: -70, beeld: "vuur07", mix: 0.06, col: "Haardvuur" });

  // ---------- pootjes onder de draadhellingen ----------
  [[57, 900, 98], [62, 1180, 82], [830, 900, 100], [822, 1180, 84], [452, 465, 128], [680, 327, 128], [842, 400, 120]].forEach(([x, y, z], i) => {
    const v = new Vorm().buis([[-26, 0, z], [-26, 0, z - 9], [26, 0, z - 9], [26, 0, z]], 2.6, 6); if (i > 3) v.buis([[0, 0, 0], [0, 0, z - 9]], 3.4, 8);
    model(`Steun${i}`, v, { x, y, z: 0, mat: "Chroom", laag: "Hellingen" });
  });

  // ---------- schort ----------
  const [ax, ay, ab, ah] = SCHORTVAK;
  model("Schort", new Vorm().plaat(SCHORT, 50, 62, (x, y) => [(x - ax) / ab, (y - ay) / ah]), { beeld: "schort", mat: "Beeld", laag: "Kast", achterkant: true });
  model("ScherPlaat", new Vorm().blok(444 - 134, 2072, 58, 444 + 134, 2144, 62.6), { mat: "Zwart", vast: false, laag: "Buitenkast", zichtbaar: false });
  flitser("ScherLoos", recht(444, 2108, 256, 64), 63.5, { dmd: true, optellen: false, kleur: "#ff7a10", zichtbaar: false, mix: 0.06, alfa: 100 });
  model("Lanceer", new Vorm().plaat([[874, 1990], [930, 1990], [930, 2162], [874, 2162]], 52, 60), { mat: "Zwart", laag: "Kast" });

  // ---------- kast: zijwanden, achterwand, rails ----------
  const Zv = 140, Za = 400, W = M.B, D = M.H; // hoogte van het glas voor en achter
  model("ZijLinks", new Vorm().vlak([0, D, 0], [0, 0, 0], [0, 0, Za], [0, D, Zv], [[1, 1], [0, 1], [0, 0], [1, 0.32]]), { beeld: "zijkant", mat: "BeeldMat", laag: "Kast", achterkant: true, licht: 0.04 });
  model("ZijRechts", new Vorm().vlak([W, 0, 0], [W, D, 0], [W, D, Zv], [W, 0, Za], [[0, 1], [1, 1], [1, 0.45], [0, 0]]), { beeld: "zijkant", mat: "BeeldMat", laag: "Kast", achterkant: true, licht: 0.04 });
  model("Voorwand", new Vorm().vlak([W, D, 0], [0, D, 0], [0, D, Zv], [W, D, Zv]), { mat: "Zwart", laag: "Kast" });
  model("Achterwand", new Vorm().vlak([0, 1, 0], [W, 1, 0], [W, 1, Za], [0, 1, Za]), { beeld: "achterwand", mat: "BeeldMat", laag: "Kast", achterkant: true, licht: 0.06 });
  const DW = [[0, 0], [0, 1], [1, 1], [1, 0]]; // borstelstrepen in de lengte
  const rail = (x) => new Vorm().vlak([x - 13, D + 20, Zv + 6], [x + 13, D + 20, Zv + 6], [x + 13, -20, Za + 6], [x - 13, -20, Za + 6], DW).vlak([x - 13, D + 20, Zv - 40], [x - 13, D + 20, Zv + 6], [x - 13, -20, Za + 6], [x - 13, -20, Za - 40], DW).vlak([x + 13, D + 20, Zv + 6], [x + 13, D + 20, Zv - 40], [x + 13, -20, Za - 40], [x + 13, -20, Za + 6], DW);
  model("RailLinks", rail(-12), { mat: "Chroom", beeld: "staal", vast: false, laag: "Buitenkast", spiegel: false, achterkant: true }); model("RailRechts", rail(W + 12), { mat: "Chroom", beeld: "staal", vast: false, laag: "Buitenkast", spiegel: false, achterkant: true });
  model("Greep", new Vorm().blok(-26, D, Zv - 60, W + 26, D + 46, Zv + 8), { mat: "Chroom", beeld: "staal", vast: false, laag: "Buitenkast", spiegel: false, achterkant: true });

  // ---------- kopkast met scherm en achterglas (alleen bureaustand) ----------
  const ky = -30;
  model("Kop", new Vorm().blok(-70, ky - 90, Za - 10, W + 70, ky, Za + 830, { voor: null }).blok(-70, ky - 90, Za - 10, -34, ky + 8, Za + 830).blok(W + 34, ky - 90, Za - 10, W + 70, ky + 8, Za + 830).blok(-70, ky - 90, Za + 800, W + 70, ky + 8, Za + 830).blok(-70, ky - 90, Za - 10, W + 70, ky + 8, Za + 14).blok(-70, ky - 90, Za + 196, W + 70, ky + 8, Za + 214), { mat: "RoetPlastic", vast: false, laag: "Kopkast", spiegel: false, achterkant: true });
  model("KopGlas", new Vorm().vlak([-34, ky, Za + 214], [W + 34, ky, Za + 214], [W + 34, ky, Za + 800], [-34, ky, Za + 800], [[0, 0.98], [1, 0.98], [1, 0.05], [0, 0.05]]), { beeld: "achterglas", mat: "BeeldMat", vast: false, laag: "Kopkast", spiegel: false, licht: 0.75, achterkant: true });
  model("KopPaneel", new Vorm().vlak([-34, ky - 2, Za + 10], [W + 34, ky - 2, Za + 10], [W + 34, ky - 2, Za + 200], [-34, ky - 2, Za + 200]), { mat: "Zwart", vast: false, laag: "Kopkast", spiegel: false, achterkant: true });
  flitser("Scherm", recht(M.B / 2, ky + 1, 680, 170), Za + 105, { rx: -90, dmd: true, optellen: false, kleur: "#ff7a10", mix: 0.06, alfa: 400 });
  return VUURBEELDEN;
}
