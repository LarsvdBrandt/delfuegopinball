// Continued: dezelfde kast bij nacht, met verchroomde revolvers en een schotel boven de kloof.
import { speelgoed as basis } from "./cactus.mjs";

export function speelgoed(o) {
  const { zet, lamp, Vorm } = o;
  basis(o, { staal: "metaal:#c3c9d6", greep: "lak:#efe6d2" });
  const bol = (r, n, k) => Array.from({ length: n + 1 }, (_, i) => { const a = (Math.PI / 2) * (i / n); return [Math.max(0.01, r * Math.cos(a)), r * k * Math.sin(a)]; });
  // De schotel hangt schuin boven de bumpers
  const S = { x: 250, y: 214, z: 88 }, schuin = (v) => v.draaiX(14);
  zet("schotel", schuin(new Vorm().draai([[0.01, -7], [15, -6], [34, 0], [36, 2.5], [33, 5], [16, 10], [0.01, 11]], 40)), "metaal:#aeb8cc", S);
  zet("schotel-rand", schuin(new Vorm().draai([[34.5, 1], [37, 2.5], [34.5, 4.2]], 40)), "lak:#62e05a", S);
  zet("schotel-koepel", schuin(new Vorm().draai(bol(14, 10, 0.95), 30)), "gloei:#7dff6a", { ...S, z: S.z + 9 });
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + 0.3; zet(`schotel-lamp${i}`, schuin(new Vorm().draai(bol(2.6, 6, 1), 12)), "gloei:#ffe27a", { x: S.x + Math.cos(a) * 25, y: S.y + Math.sin(a) * 25 * 0.97, z: S.z + 7 + Math.sin(a) * 6 }); }
  lamp("gi", S.x, S.y + 10, 60, "#8dff7a", 0.5);
}
