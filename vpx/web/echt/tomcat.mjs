// F-14 Tomcat: het rode zwaailicht op het V-eiland, flitskappen, blauwe platen, de grijze tunnel links en de draadbanen die eruit komen.
import { VORMEN } from "../../../components/game/echt/tomcat/kunst";

export function speelgoed({ zet, wand, kaart, schroef, lamp, draad, Vorm, TAU, boog, staand, tekst, PLAAT }) {
  // Blauwe platen op het eiland, de V en de twee zijkanten
  for (const [naam, p] of Object.entries(VORMEN)) kaart(`plaat-${naam}`, p, { op: 9, h0: PLAAT, h1: PLAAT + 2.4 });
  for (const [x, y] of [[176, 206], [240, 104], [350, 92], [470, 196], [78, 566], [76, 686], [528, 548], [533, 712], [240, 424], [368, 424]]) schroef(x, y, PLAAT + 2.4);

  // Flitskappen: geribbelde dop op een chromen ring
  const kap = (naam, x, y, r, kleur, z = PLAAT + 2, gloed = kleur) => {
    zet(`${naam}-ring`, new Vorm().draai([[r * 1.18, 0], [r * 1.18, 2.6], [r * 0.9, 3.4]], 36), "WitPlastic", { x, y, z });
    zet(`${naam}-kap`, new Vorm().draai([[r, 3], [r * 0.99, r * 1.05], [r * 0.9, r * 1.45], [r * 0.6, r * 1.72], [0.01, r * 1.8]], 40), `glas:${kleur}`, { x, y, z });
    for (const h of [0.35, 0.7]) zet(`${naam}-rib`, new Vorm().buis(boog(0, 0, r * 1.01, r * 1.01, 0, TAU, 32).map(([a, b]) => [a, b, 3 + r * h]), 0.7, 6), `glas:${kleur}`, { x, y, z });
    zet(`${naam}-peer`, new Vorm().draai([[r * 0.3, 2], [r * 0.34, r * 0.8], [0.01, r]], 14), `gloei:${gloed}`, { x, y, z });
  };
  kap("rood1", 194, 178, 13, "#d8201a"); kap("blauw1", 344, 108, 13, "#1f56e0"); kap("helder1", 424, 122, 13, "#dfe9f5", undefined, "#ffe6b8"); kap("rood2", 459, 180, 13, "#d8201a");
  kap("helder2", 40, 492, 12, "#dfe9f5", PLAAT + 2, "#ffe6b8"); kap("blauw2", 527, 584, 11, "#1f56e0"); kap("helder3", 527, 628, 11, "#dfe9f5", undefined, "#ffe6b8"); kap("rood3", 529, 674, 11, "#d8201a");
  for (let i = 0; i < 6; i++) kap(`achter${i}`, 187 + i * 57, 6, 10, "#d8201a", PLAAT);

  // Het grote zwaailicht
  const [X, Y] = [304, 398], z = PLAAT + 2.4, R = 34;
  zet("zwaai-voet", new Vorm().draai([[R + 4, 0], [R + 4, 5], [R + 1, 8], [0.01, 8]], 48), "Zwart", { x: X, y: Y, z });
  zet("zwaai-ring", new Vorm().buis(boog(0, 0, R + 2.5, R + 2.5, 0, TAU, 48).map(([a, b]) => [a, b, 9]), 1.8, 10), "Chroom", { x: X, y: Y, z });
  zet("zwaai-spiegel", new Vorm().draai([[5, 8], [5, 26], [0.01, 28]], 20), "gloei:#ff3a22", { x: X, y: Y, z });
  zet("zwaai-kap", new Vorm().draai([[R, 8], [R, 22], [R * 0.95, 30], [R * 0.78, 37], [R * 0.48, 41], [0.01, 42.5]], 56), "glas:#ff2418", { x: X, y: Y, z });
  zet("zwaai-knop", new Vorm().draai([[8, 41], [7.4, 45], [0.01, 46]], 24), "lak:#b3140d", { x: X, y: Y, z });
  lamp("gi", X, Y + 52, 62, "#ff4a30", 0.5);

  // De tunnel: een grijze kap met een venster waar de lampjes in zitten
  const buiten = [[4, 432], [4, 176], [8, 128], [24, 84], [52, 52], [92, 34], [182, 26]], binnen = [[182, 54], [104, 66], [78, 86], [66, 118], [64, 160], [64, 432]];
  wand("tunnel", [...buiten, ...binnen], { h0: 52, h1: 62, zij: "lak:#23262c", boven: "lak:#343941" });
  zet("tunnel-rug", new Vorm().buis([[34, 428, 61], [34, 176, 61], [38, 128, 61], [50, 96, 61], [72, 68, 61], [106, 48, 61], [180, 40, 61]], 5, 12), "lak:#4a505a");
  zet("tunnel-poot", new Vorm().buis([[60, 424, 30], [60, 424, 53]], 2.4, 10).buis([[60, 122, 30], [60, 122, 53]], 2.4, 10), "Chroom");
  staand("yagov-bord", { x: 38, y: 446, z: 50, b: 64, h: 20, helt: 60, dik: 1.4, rand: "lak:#d9dde3", vorm: [[0, 0], [64, 0], [64, 20], [0, 20]], teken(c) { c.fillStyle = "#0b0d12"; c.fillRect(0, 0, 64, 20); c.strokeStyle = "#f2f6fb"; c.lineWidth = 1.4; c.strokeRect(2, 2, 60, 16); tekst(c, "YAGOV", 32, 10.6, 12, "#f2f6fb"); } });

  // Nog twee draadbanen uit de tunnel, naar het eiland met het zwaailicht
  draad("rail1", [[62, 214, 50], [150, 252, 49], [250, 300, 48], [330, 340, 47], [362, 380, 46], [362, 420, 44], [346, 452, 40]], { half: 8 });
  draad("rail2", [[62, 312, 50], [130, 344, 49], [200, 382, 48], [246, 414, 46], [262, 452, 40]], { half: 8 });

  lamp("gi", 307, 200, 70, "#ffd9a8", 0.45); lamp("gi", 130, 640, 74, "#ffcf9a", 0.3); lamp("gi", 440, 640, 74, "#ffcf9a", 0.3); lamp("gi", 284, 890, 80, "#ffd9a8", 0.35);
}
