// De scène van Blus het vuur voor de site, uit dezelfde maten en modellen als de tafel voor Visual Pinball.
import * as M from "../bron/maten.mjs";
import { INSERTS, KLEUR, veelhoek } from "../bron/inserts.mjs";
import { modellen } from "../bron/modellen.mjs";
import { bumperVorm, cirkel, draadVorm, hellingVorm, maakDoos, omspan, paalVorm, Vorm } from "./vormen.mjs";

const RAAM = 58;
export function blus() {
  const doos = maakDoos(), { zet, wand, band, lamp } = doos;
  const heel = (x, y) => [x / M.B, y / M.H];
  zet("veld", new Vorm().vlak([0, M.H, 0], [M.B, M.H, 0], [M.B, 0, 0], [0, 0, 0]), "Speelveld", { beeld: "speelveld" });

  // Rand en rails
  const hoekvak = { zij: "Staal", beeldZij: "staal", boven: "Plaat", beeldBoven: "platen", uv: heel, h1: RAAM };
  wand("lb", M.LINKSBOVEN, hoekvak); wand("rb", M.RECHTSBOVEN, hoekvak);
  const hout = { zij: "Beeld", beeldZij: "hout", boven: "Zwart", h1: RAAM };
  wand("randl", [[0, M.BOOG.y], [26, M.BOOG.y], [26, M.H], [0, M.H]], hout); wand("randr", [[930, M.BOOG.y], [952, M.BOOG.y], [952, M.H], [930, M.H]], hout);
  wand("scheiding", M.SCHEIDING, { ...hout, h1: 54 });
  const rail = { zij: "Staal", beeldZij: "staal" };
  for (const [n, p] of Object.entries({ EILAND_L: M.EILAND_L, EILAND_R: M.EILAND_R, RAIL_BOVEN: M.RAIL_BOVEN, WAND_BUMPERS: M.WAND_BUMPERS, BLOK_L: M.BLOK_L, BLOK_R: M.BLOK_R, BLOK_A: M.BLOK_A, BLOK_B: M.BLOK_B, BLOK_C: M.BLOK_C, SCHORT_R: M.SCHORT_R }))
    wand(n, p, { ...rail, h1: n === "SCHORT_R" ? 46 : 50, boven: ["RAIL_BOVEN", "WAND_BUMPERS", "SCHORT_R"].includes(n) ? "Staal" : undefined });
  wand("geleiderl", M.GELEIDER_L, { ...rail, h1: 44, boven: "Chroom" }); wand("geleiderr", M.GELEIDER_R, { ...rail, h1: 44, boven: "Chroom" });
  wand("onderl", M.SCHORT_L, { zij: "Zwart", h1: 48 }); wand("onderr", M.SCHORT_RECHTS, { zij: "Zwart", h1: 48 });
  M.BANEN.schot.slice(1).forEach((x, i) => wand(`baan${i}`, [[x - 4, 176], [x, 171], [x + 4, 176], [x + 4, 258], [x, 263], [x - 4, 258]], { h1: 44, zij: "RoodGlas", boven: "RoodGlas" }));

  // Palen, slingshots en bumpers
  for (const [n, x, y, r] of [["OrbitL", 118, 929, 9], ["SlangL", 186, 870, 9], ["SlangR", 307, 852, 8], ["OrbitR", 770, 929, 9], ["HydrantL", 602, 840, 7], ["HydrantR", 721, 870, 9], ["HaardL", 462, 730, 7], ["HaardR", 562, 730, 7], ["UitL", 90, 1464, 7],
    ["UitR", 798, 1464, 7], ["BlokL", 82, 1264, 7], ["BlokR", 806, 1264, 7], ["KelderL", 292, 712, 6], ["KelderR", 450, 716, 6], ["Bump1", 420, 432, 8], ["Bump2", 787, 326, 8], ["Bocht", 641, 700, 8]]) paalVorm(doos, n, x, y, r);
  for (const [k, p] of [["L", M.SLING_L], ["R", M.SLING_R]]) {
    const [boven, buiten, binnen] = k === "L" ? p : [p[2], p[1], p[0]];
    band(`sling${k}`, omspan(k === "L" ? [boven, binnen, buiten] : [binnen, boven, buiten], 9), 4.5, 27, "WitRubber");
    [boven, buiten, binnen].forEach(([x, y], i) => paalVorm(doos, `Hoek${k}${i}`, x, y, 7));
  }
  M.BUMPERS.forEach(([x, y], i) => bumperVorm(doos, `b${i + 1}`, x, y, M.BUMPER_R));

  // Hellingen en draadbanen
  hellingVorm(doos, "slang", M.SLANG.helling, M.SLANG.breed, M.SLANG.eind); hellingVorm(doos, "hydrant", M.HYDRANT.helling, M.HYDRANT.breed, M.HYDRANT.eind);
  draadVorm(doos, "slangdraad", M.SLANG.terug); draadVorm(doos, "hydrantdraad", M.HYDRANT.terug);

  // Poorten, beugels van de spinner en schakelaars in de banen
  const [sx, sy] = M.PLEK.spinner, poort = ({ x, y, l }, hoek, h = 58) => new Vorm().buis([[-l / 2, 0, 0], [-l / 2, 0, h], [l / 2, 0, h], [l / 2, 0, 0]], 2.4, 8).buis([[-l * 0.36, 0, h - 2], [-l * 0.36, 0, 14], [l * 0.36, 0, 14], [l * 0.36, 0, h - 2]], 1.8, 6).draaiZ(hoek).verplaats(x, y, 0);
  zet("spinnerbeugel", new Vorm().buis([[-38, 0, 0], [-38, 0, 62], [38, 0, 62], [38, 0, 0]], 2.4, 8), "Chroom", { x: sx, y: sy });
  zet("poortbaan", poort(M.PLEK.poortBaan, -60), "Chroom"); zet("poortboven", poort(M.PLEK.poortBoven, 90), "Chroom");
  const P = M.PLEK;
  for (const [x, y] of [P.inL, P.inR, P.uitL, P.uitR, P.orbitL, P.orbitR, ...M.BANEN.x.map((x) => [x, M.BANEN.trigger])]) zet("sw", new Vorm().buis([[0, 20, 0], [0, 12, 6], [0, -12, 6], [0, -20, 0]], 1.6, 6), "Chroom", { x, y });

  // De gaten: Vuurhaard en Nooduitgang
  const gat = (x, y, r) => { zet("gat", new Vorm().draai([[r, 0.8], [0.01, 0.8]], 32), "Gat", { x, y }); zet("gatrand", new Vorm().buis(Array.from({ length: 33 }, (_, i) => [r * Math.cos(i * 0.19635), r * Math.sin(i * 0.19635), 1]), 2.4, 8), "Chroom", { x, y }); };
  gat(M.HAARD.x, M.HAARD.y, 27);

  // Alles uit modellen.mjs
  const VERVANG = { BeeldGlas: "Plaat", BeeldMat: "Beeld", ZwartRubber: "ZwartRubber", FlipperPlastic: "WitPlastic" };
  const WEG = /^(KopGlas|KopPaneel|Kop|ScherPlaat|Greep|Voorwand|Steun\d)$/;
  modellen({
    M, Vorm, cirkel,
    recht: () => [], flitser: () => {}, lamp: () => {},
    wand: (naam, p, o) => wand(naam, p, { h0: o.h0, h1: o.h1, boven: "Plaat", beeldBoven: o.beeldBoven, uv: heel, zij: "RandPlastic", plaat: true }),
    model: (naam, vorm, o) => {
      if (WEG.test(naam)) return;
      zet(naam, vorm, VERVANG[o.mat] ?? o.mat ?? "Beeld", { x: o.x, y: o.y, z: o.z, draai: o.draai, beeld: o.beeld, tweezijdig: o.achterkant, los: /^m(Val|Doel)/.test(naam), dop: /^dop/.test(naam) ? `b${naam.slice(3)}` : undefined });
    },
  });
  zet("steunen", [[62, 900, 98], [830, 900, 100], [452, 465, 128], [680, 327, 128]].reduce((v, [x, y, z]) => v.buis([[x, y, 0], [x, y, z - 9]], 3.4, 8), new Vorm()), "Chroom");

  // Lampjes in het veld
  const inserts = INSERTS.map((i) => ({ naam: i.naam, x: i.x, y: i.y, r: i.r, kleur: KLEUR[i.kleur], p: veelhoek(i, 1.02) }));

  // Algemeen licht: de peertjes van de grote tafel
  const gi = [[300, 1945, 0.7], [588, 1945, 0.7], [118, 1690], [210, 1560], [678, 1560], [770, 1690], [60, 1200], [828, 1200], [150, 880], [250, 700], [752, 880], [770, 700], [430, 660], [560, 620], [320, 560], [440, 480], [760, 440], [420, 330], [760, 230], [380, 60], [620, 40], [200, 190], [830, 170], [70, 420], [523, 160], [659, 160]];
  gi.forEach(([x, y, k = 1], i) => { lamp(`gi${i}`, x, y, 40, "#ffb978", k); zet(`peer${i}`, new Vorm().draai([[4, 6], [5.5, 14], [6, 20], [4.5, 25], [0.01, 27]], 12), "Peer", { x, y }); });

  // Vuur: uit de deur, de ramen en het dak van de hal, en achter de Vuurhaard
  for (const [x, y, z, k] of [[260, 372, 90, 3], [206, 330, 190, 2], [262, 310, 220, 3], [318, 330, 190, 2], [512, 668, 60, 1.1]]) lamp("vuur", x, y, z, "#ff7a1c", k, "vuur");
  M.BUMPERS.forEach(([x, y], i) => lamp(`b${i + 1}`, x, y, 44, "#ff8a30", 1.6, "bumper"));

  // Los in het spel: valdoelen en spinner staan hier alleen voor hun plaatjes
  return { slug: "blus", B: M.B, H: M.H, schaal: 0.48, lijst: doos.lijst, licht: doos.licht, inserts };
}
