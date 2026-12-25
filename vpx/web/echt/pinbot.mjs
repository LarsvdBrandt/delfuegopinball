// Bride of Pin-Bot: de grote metalen boog om de kop, rode koepels, de tweede streng van de gedraaide baan en vlaggetjes langs de afschietbaan. Alles zelf bedacht.
import { VORMEN } from "../../../components/game/echt/pinbot/kunst";
import { helix, KOP } from "../../../components/game/echt/pinbot/tafel";
import { hellingVorm } from "../vormen.mjs";

export function speelgoed({ zet, lamp, kaart, schroef, staand, tekst, doos, m, Vorm, TAU, PLAAT, boog, l }) {
  const STAAL = "metaal:#cdd3dc", DOF = "metaal:#7d8594", ZWART = "dof:#14151b", MID = KOP[0] - 3;
  for (const [naam, p] of Object.entries(VORMEN)) kaart(`plaat-${naam}`, p, { op: 9, h0: PLAAT, h1: PLAAT + 2.4 });
  for (const [x, y] of [[140, 392], [172, 484], [330, 408], [327, 490], [412, 412], [414, 528], [32, 616], [62, 692]]) schroef(x, y, PLAAT + 2.4);

  // De boog: twee bogen die in het midden in een punt samenkomen, met de benen naar beneden. `d` maakt hem smaller
  const Z = 46, rond = (cx, cy, r, van, tot, n = 16) => boog(cx, cy, r, r, van, tot, n);
  const hoef = (d) => {
    const buiten = [[MID - 124 + d, 344], [MID - 124 + d, 226], ...rond(MID - 44, 206, 80 - d, TAU / 2, TAU * 0.75, 14), [MID - 18, 118 + d * 1.1], [MID, 100 + d * 1.3], [MID + 18, 118 + d * 1.1], ...rond(MID + 44, 206, 80 - d, TAU * 0.75, TAU, 14), [MID + 124 - d, 226], [MID + 124 - d, 344]];
    const binnen = [[MID + 74 + d, 344], [MID + 74 + d, 222], ...rond(MID + 38, 208, 36 + d, 0, -TAU * 0.4, 12), [MID, 196 - d * 1.6], ...rond(MID - 38, 208, 36 + d, TAU * 0.9, TAU / 2, 12), [MID - 74 - d, 222], [MID - 74 - d, 344]];
    return [...buiten, ...binnen];
  };
  zet("boog-onder", new Vorm().plaat(hoef(0), Z - 10, Z), ZWART); zet("boog", new Vorm().plaat(hoef(4), Z, Z + 12), STAAL); zet("boog-rand", new Vorm().plaat(hoef(9), Z + 12, Z + 15), DOF); zet("boog-vlak", new Vorm().plaat(hoef(13), Z + 15, Z + 17), STAAL);
  for (const s of [-1, 1]) {
    zet("boogpoot", new Vorm().blok(MID + s * 99 - 22, 300, 0, MID + s * 99 + 22, 318, Z - 10), ZWART);
    for (let i = 0; i < 6; i++) { const y = 236 + i * 19; zet("bout", new Vorm().draai([[6, 0], [6, 2.4], [4.4, 4], [0.01, 4.2]], 18), "Chroom", { x: MID + s * 99, y, z: Z + 17 }); }
    for (let i = 0; i < 10; i++) zet("schakel", new Vorm().draai([[0.01, 0], [6, 1], [7, 5], [6, 9], [0.01, 10]], 14), ZWART, { x: MID + s * 130, y: 232 + i * 11.5, z: Z - 6 });
    for (let i = 0; i < 6; i++) { const y = 246 + i * 17; zet("lampbol", new Vorm().draai([[4.5, 0], [4.5, 3], [3, 6], [0.01, 7]], 14), i % 2 ? "gloei:#ffe9c0" : "gloei:#9fd4ff", { x: MID + s * 68, y, z: 2 }); }
    // Oogkassen met een ooglid: metalen ringen om de lampjes
    zet("kas", new Vorm().draai([[17, 0], [17, 7], [21, 9], [24, 6], [24.5, 0]], 40), "Chroom", { x: MID + s * 31, y: 212 });
    zet("lid", new Vorm().plaat([...boog(0, 0, 23, 23, Math.PI * 1.08, Math.PI * 1.92, 18)], 7, 13), STAAL, { x: MID + s * 31, y: 211 });
    zet("wang", new Vorm().draai([[5, 0], [5, 3], [3.4, 5.4], [0.01, 6]], 18), "Chroom", { x: MID + s * 45, y: 258 });
  }
  zet("mondring", new Vorm().buis(boog(0, 0, 20, 20, 0, TAU, 40).map(([x, y]) => [x, y, 5]), 4, 12), "lak:#d8261c", { x: MID, y: 272 });
  zet("neus", new Vorm().plaat([[MID - 4, 206], [MID + 4, 206], [MID + 8, 244], [MID - 8, 244]], 0, 9), STAAL);
  // Rode wig op het voorhoofd
  zet("wig", new Vorm().plaat([[MID - 30, 118], [MID + 30, 118], [MID, 164]], Z + 14, Z + 20), "Chroom"); zet("wig-rood", new Vorm().plaat([[MID - 22, 122], [MID + 22, 122], [MID, 156]], Z + 20, Z + 22), "gloei:#ff3424");
  lamp("gi", MID, 296, 46, "#dfe8ff", 0.55); lamp("gi", MID, 120, 150, "#eef2ff", 0.7); lamp("gi", 470, 300, 60, "#ffd9b0", 0.3);
  // Uitwerper onder de mond
  zet("werper", new Vorm().blok(212, 348, 30, 236, 428, 46), DOF); zet("werper2", new Vorm().blok(216, 356, 46, 232, 420, 50), "metaal:#a9b0be");

  // Over de kop heen: de heldere baan waarmee de shuttle naar het bord rechtsboven vliegt
  hellingVorm(doos, "over", [[130, 118, 44], [152, 84, 50], [196, 62, 52], [262, 54, 52], [330, 56, 50], [384, 70, 46], [414, 92, 40]], 36, 36, m);

  // Rode koepels op de twee punten, en blauwe palen naast de banen onderin
  for (const [x, y] of [[172, 476], [327, 472]]) { zet("koepel-voet", new Vorm().draai([[15, 0], [15, 5], [0.01, 5]], 32), "Chroom", { x, y, z: PLAAT + 2.4 }); zet("koepel", new Vorm().draai([[14, 5], [14, 12], [11.5, 19], [6.5, 23], [0.01, 24]], 36), "glas:#e01810", { x, y, z: PLAAT + 2.4 }); lamp("gi", x, y, PLAAT + 13, "#ff4a30", 0.12, "gi", 3); }

  // Oranje bodem in de bocht van de middelste helling
  const bocht = l.ramps.find((r) => r.id === "hart").path.slice(1, 9), glad = [], bodem = new Vorm(), q = (j) => bocht[Math.max(0, Math.min(bocht.length - 1, j))];
  for (let i = 0; i < bocht.length - 1; i++) for (let k = 0; k < 6; k++) { const t = k / 6, [A, B, C, D] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; glad.push([0, 1, 2].map((j) => 0.5 * (2 * B[j] + (C[j] - A[j]) * t + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * t * t + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * t ** 3))); }
  const kant = glad.map((p, i) => { const a = glad[Math.max(0, i - 1)], c = glad[Math.min(glad.length - 1, i + 1)], d = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = (-(c[1] - a[1]) / d) * 19, ny = ((c[0] - a[0]) / d) * 19; return [[p[0] - nx, p[1] - ny, p[2] + 1.6], [p[0] + nx, p[1] + ny, p[2] + 1.6]]; });
  for (let i = 0; i < kant.length - 1; i++) bodem.vlak(kant[i][0], kant[i][1], kant[i + 1][1], kant[i + 1][0]);
  zet("oranje", bodem, "plastic:#ee7a1a", { tweezijdig: true });

  // De tweede streng van de gedraaide baan, in spiegelbeeld
  const pad = Array.from({ length: 23 }, (_, i) => { const y = 448 + i * 15; return [helix(y, -1), y, 38 - ((y - 448) / 330) * 7]; }); hellingVorm(doos, "streng", pad, 42, 42, m);

  // Zilveren randen, net als het heldere plastic van de echte. De twee losse banen krijgen geen klepje en geen pijlen
  for (let i = doos.lijst.length - 1; i >= 0; i--) { const v = doos.lijst[i]; if (/^(over|streng)-(klep|pijlen)$/.test(v.naam)) doos.lijst.splice(i, 1); else if (/-goud$/.test(v.naam)) v.mat = "Chroom"; }

  // Vlaggetjes met de waarde van elk gat
  [["25K", "#f4f4f0", "#10131c"], ["200K", "#e0261c", "#fff"], ["100K", "#f07a1c", "#10131c"], ["75K", "#f6c62a", "#10131c"], ["50K", "#4aa8ff", "#10131c"]].forEach(([t, k, i], j) => staand(`vlag${j}`, { x: 533, y: 408 + j * 65, z: 66, b: 34, h: 16, draai: 34, helt: 58, rand: "Staal", teken(c) { c.fillStyle = k; c.fillRect(0, 0, 34, 16); tekst(c, t, 17, 8.6, 12, i); } }));
}
