// Twilight Zone (Bally, 1993): 14 opdrachten op de deur, GUM en BALL op de hellingen, en een klein veld met magneten. Opgemeten van een foto van het echte speelveld.
import { arc, seg } from "../../build";
import type { Ball, Lamp, Point } from "../../types";
import type { Kit } from "../kit";
import { bak, bumpers, doel, doelen, gat, helling, indeling, lamp, type Mik, muur, pijl, type Schot, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import gemeten from "./mik.json";
import onder from "./mik-onder.json";
import { uitleg } from "./uitleg";

const PAARS = "#b48cff", GEEL = "#ffd84a", ROOD = "#ff4f4a", BLAUW = "#5ac8ff", GROEN = "#5fe6a0", WIT = "#f2f0ff", ORANJE = "#ff9a3a";
const M = 1_000_000;
export const VIJF = [1, 2, 3, 4, 5, 6, 7].map((i) => `vijf-${i}`), BUMPERS = ["b1", "b2", "b3"];
/** De veertien opdrachten, met de klok mee vanaf linksboven. */
export const PANELEN = ["TOWN SQUARE", "LITE EXTRA BALL", "SUPER SLOT", "CLOCK MILLIONS", "THE SPIRAL", "BATTLE THE POWER", "10 MILLION", "GREED", "THE CAMERA", "HITCH-HIKER", "CLOCK CHAOS", "SUPER SKILL SHOT", "FAST LOCK", "LITE GUMBALL"];

/** De piano is er voor de flipper linksboven, de rest voor de gewone flippers. */
const mik = { ...gemeten, ...onder, piano: gemeten.piano.filter(([flipper]) => flipper === 2) } as unknown as Mik;

// ---------- Indeling ----------

/** Alle gaten behalve het slot lopen onder het veld door naar de gokkast. Die gooit de bal terug. */
const TERUG = { naar: [394, 604] as Point, uit: [-70, 330] as Point };
const plek = (id: string, schot: Schot): Stuk => ({ schoten: { [id]: schot } });

/** Afschieten op kracht: drie kleuren langs de baan, met een gat aan het eind. Zakt de bal terug, dan schiet de raket hem naar links. */
export const KLEUREN = [["rood", 594], ["oranje", 564], ["geel", 534]] as const;
const skill: Stuk = {
  walls: [seg(548, 640, 584, 640, "gate", { id: "raketklep", pass: [0, -1] })],
  sensors: KLEUREN.map(([id, y]) => ({ id, ax: 548, ay: y, bx: 584, by: y, dir: [0, -1] as const })),
  holes: [
    { id: "raket", x: 566, y: 625, r: 14, max: 170, eject: [-1500, 205], spread: 0, out: [486, 510] },
    { id: "tehard", x: 566, y: 494, r: 18, max: 2400, eject: TERUG.uit, spread: 0.08, out: TERUG.naar },
  ],
};

/** Het kleine veld linksboven, op een verdieping: een piramide met twee magneten eronder. De bal komt er rechts in. */
export const DEK = 64;
const laag = { layer: 1 }, wand = (...p: Point[]) => p.slice(1).map((q, i) => seg(p[i][0], p[i][1], q[0], q[1], "wall", laag));
const VELD = [...wand([150, 448], [113, 398], [108, 384], [92, 384], [87, 398], [46, 452], [26, 470], [26, 502], [76, 546]), ...wand([186, 366], [186, 502], [122, 546])];
export const MAGNETEN = [[62, 487], [136, 487]] as const;
const kleinveld: Stuk = { walls: VELD };

const HELR: [number, number, number][] = [[440, 290, 88], [476, 250, 93], [498, 204, 94], [482, 158, 92], [442, 136, 90], [402, 140, 88], [383, 174, 87], [380, 226, 86], [358, 262, 85], [310, 278, 84], [250, 292, 82]];
const HELL: [number, number, number][] = [[255, 200, 62], [268, 140, 64], [305, 98, 66], [370, 74, 66], [440, 82, 66], [496, 116, 66], [530, 168, 66], [539, 232, 66], [532, 300, 65]];
/** Twee zijsporen: van de rechter helling naar het kleine veld, en van de linker helling terug naar de plunjer. De regels zetten de bal erop. */
const zijspoor = (id: string, path: [number, number, number][], outMax: number) => ({ id, half: 14, path, made: 0.7, outMax, wireFrom: 0.06, inLayer: 1 as const });

const stukken: Stuk[] = [
  bak(), skill, kleinveld,
  { flippers: [{ x: 186, y: 440, side: 1, length: 62, button: 0, rest: 1.35, up: 0.1 }, { x: 460, y: 618, side: -1, length: 72, button: 1, rest: 1.26, up: 0.12 }] },
  // Links: drie bumpers met het stadsplein erachter, en het liftersbaantje
  bumpers([50, 606, 27], [158, 604, 27], [98, 696, 27]),
  { ...gat("plein", 50, 523, { ...TERUG, r: 18 }), schoten: { plein: { x: 150, y: 690, z: 6, r: 46, hoek: -0.52 } } }, muur([22, 468], [78, 496]),
  { sensors: [{ id: "lift", ax: 186, ay: 545, bx: 186, by: 600, dir: [-1, 0] }] }, plek("lift", { x: 200, y: 570, z: 8, r: 36, hoek: -1.4 }),
  doelen(["vijf-2", "vijf-1"], [172, 652], [208, 595], { diep: 6 }), doelen(["vijf-3"], [101, 763], [122, 731], { diep: 6 }),
  // De camera zit achter de flipper linksboven: houd die omhoog en de weg is vrij
  { ...gat("camera", 164, 474, { ...TERUG, r: 17 }), schoten: { camera: { x: 206, y: 502, z: 6, r: 34, hoek: -0.96 } } },
  muur([180, 452], [158, 452], [143, 474], [146, 490], [172, 500], [198, 516], [200, 542], [136, 542], [118, 500], [146, 490]),
  // De spiraal: links rond en rechts rond
  { walls: [...muur([184, 430], [172, 380], [162, 320], [158, 262], [158, 215]).walls!, ...arc(304, 215, 146, 168, 180, 262), ...muur([284, 48], [330, 44]).walls!] },
  { sensors: [{ id: "spiraal-l", ax: 164, ay: 340, bx: 208, by: 340, dir: [0, -1] }, { id: "spiraal-r", ax: 466, ay: 400, bx: 516, by: 400, dir: [0, -1] }], schoten: { "spiraal-l": { x: 210, y: 426, z: 8, r: 40, hoek: -0.16 }, "spiraal-r": { x: 440, y: 586, z: 8, r: 40, hoek: 0.42 } } },
  muur([229, 420], [214, 378], [207, 330], [208, 290], [236, 248], [310, 205], [400, 228], [456, 282], [466, 340], [466, 487]),
  // Midden: de linker helling, de klok en de rechter helling
  helling("helling-l", 255, 410, { lang: 150, top: 62, half: 26, via: HELL, naar: [[508, 364, 64], [450, 426, 62], [380, 494, 60], [300, 572, 58], [210, 660, 56], [140, 728, 52], [100, 768, 44], [85, 802, 32]], draad: 0.2 }),
  doel("klok", 318, 366, { breed: 38 }), muur([281, 412], [284, 380], [299, 366]), muur([337, 366], [347, 382], [350, 411]),
  helling("helling-r", 370, 420, { hoek: 0.36, lang: 104, top: 80, half: 22, via: HELR, naar: [[214, 318, 74], [201, 352, 52]], outMax: 90, draad: 0.55 }),
  { ramps: [zijspoor("naarveld", [[252, 292, 82], [208, 302, 79], [180, 324, 74], [168, 358, 68], [168, 398, 65]], 120), zijspoor("naarplunjer", [[534, 288, 65], [529, 360, 64], [514, 440, 62], [504, 520, 60], [502, 600, 58], [512, 680, 54], [538, 744, 46], [560, 790, 32], [566, 836, 20]], 200)] },
  // Rechts: het slot, een doel, de piano en daaronder de geheime doorgang naar de buitenbaan
  gat("slot", 413, 414, { uit: [-20, 300], r: 15 }), muur([391, 428], [398, 394], [414, 386], [430, 396], [433, 425]),
  doelen(["vijf-4"], [435, 426], [447, 439], { diep: 4 }),
  { ...gat("piano", 455, 473, { ...TERUG, r: 15 }), schoten: { piano: { x: 450, y: 473, z: 6, r: 40, hoek: 1.5 } } }, muur([450, 442], [466, 446]), muur([446, 497], [457, 497], [466, 487]),
  // De gokkast met een doel aan elke kant
  { ...gat("gokkast", 397, 577, { uit: TERUG.uit, r: 17 }), schoten: { gokkast: { x: 397, y: 580, z: 6, r: 38, hoek: 0.15 } } }, muur([401, 562], [401, 548], [411, 538], [420, 547], [420, 578]),
  doelen(["vijf-5"], [397, 552], [397, 564], { diep: 4 }), doelen(["vijf-7", "vijf-6"], [424, 580], [424, 551], { diep: 4, tussen: 2 }),
  // De buitenbaan rechts, met de raket erachter en een wandje achter de flipper
  muur([458, 603], [497, 522], [516, 464], [516, 332], [546, 292]), muur([472, 612], [451, 690], [546, 716]),
];

const LAMP5 = [[254, 610], [190, 672], [148, 766], [325, 472], [352, 548], [447, 556], [447, 584]], TOTAAL = [[201, 935], [232, 919], [266, 908], [302, 908], [336, 919], [367, 935]];
const DEURTJES = [[235, 645], [278, 645], [321, 645], [329, 683], [329, 726], [329, 769], [329, 812], [321, 853], [278, 853], [235, 853], [227, 812], [227, 769], [227, 726], [227, 683]];
const lampen: Lamp[] = [
  lamp("pijl-helling-l", 262, 472, { shape: "pijl", size: 15, color: GEEL }), lamp("pijl-helling-r", 352, 446, { shape: "pijl", size: 15, color: ORANJE, angle: 0.5 }), lamp("pijl-spiraal-l", 224, 470, { shape: "pijl", size: 12, color: BLAUW, angle: -0.18 }), pijl(stukken, "spiraal-r", { color: BLAUW, terug: 44 }),
  lamp("pijl-klok", 318, 412, { shape: "pijl", size: 12, color: WIT }), lamp("pijl-slot", 424, 462, { shape: "pijl", size: 11, color: ROOD, angle: 0.15 }), lamp("pijl-piano", 418, 500, { shape: "pijl", size: 11, color: GROEN, angle: 1.4 }), pijl(stukken, "gokkast", { color: ROOD, terug: 42 }), pijl(stukken, "plein", { color: ORANJE, terug: 26 }), lamp("pijl-camera", 238, 520, { shape: "pijl", size: 13, color: WIT, angle: -1.02 }),
  // De deur: veertien ruiten rondom, GUM, BALL en de sloten in het midden
  ...PANELEN.map((_, i) => lamp(`paneel-${i + 1}`, DEURTJES[i][0], DEURTJES[i][1], { size: 13.5, color: [GEEL, ROOD, GROEN, BLAUW][i % 4] })),
  lamp("gum", 260, 699, { size: 14, label: "GUM", fontSize: 11, color: ORANJE }), lamp("ball", 297, 699, { size: 14, label: "BALL", fontSize: 10.5, color: ORANJE }),
  lamp("slot-1", 260, 799, { size: 14, label: "1", color: ROOD, ink: "#fff" }), lamp("slot-2", 297, 799, { size: 14, label: "2", color: ROOD, ink: "#fff" }),
  lamp("raadsel", 260, 749, { size: 15, label: "?", fontSize: 21, color: WIT }),
  ...VIJF.map((id, i) => lamp(`lamp-${id}`, LAMP5[i][0], LAMP5[i][1], { size: 10, label: "5", fontSize: 13, color: i === 6 ? GEEL : ROOD, ink: i === 6 ? undefined : "#fff" })),
  // De ladder van de spiraal
  ...["2", "", "4", "", "10", ""].map((label, i) => lamp(`trede-${i + 1}`, TOTAAL[i][0], TOTAAL[i][1], { size: 12, ...(label ? { label, fontSize: label.length > 1 ? 12 : 15 } : {}), color: i === 5 ? ROOD : i % 2 ? GEEL : WIT })),
  ...KLEUREN.map(([id, y], i) => lamp(id, 566, y, { size: 12, color: [ROOD, ORANJE, GEEL][i] })),
  lamp("extra", 398, 470, { size: 11, shape: "ster", color: ROOD }), lamp("dubbel", 434, 792, { size: 14, color: GEEL }),
  lamp("in-l", 83, 796, { size: 9, color: BLAUW }), lamp("in-r", 485, 796, { size: 9, color: BLAUW }), lamp("uit-l", 41, 812, { size: 10, color: ROOD }), lamp("uit-r", 527, 812, { size: 10, color: ROOD }), lamp("opnieuw", 284, 1030, { size: 17, color: ROOD }),
  ...MAGNETEN.map(([x, y], i) => lamp(`magneet-${i + 1}`, x, y, { size: 17, color: ROOD, layer: 1 })),
];

// ---------- Spelregels ----------

/** Een telling die elke tik verandert. */
function wekker(k: Kit, elk: (over: number, dt: number) => number) {
  const x = k.telling("bal");
  return Object.assign(x, { tik: (dt: number) => { x.n = Math.max(0, elk(x.n, dt)); } });
}
type Los = { x: number; y: number; vx: number; vy: number };

export const spel = (k: Kit) => {
  const { g } = k;
  k.bonusPer = 500_000;
  k.maxBonus = 400;
  /** De klok loopt rond in 15 tellen, net als op de kast. */
  const uur = () => 1 + (Math.floor(g.time / 1.25) % 12);
  const drukte = () => multi.loopt || mania.loopt || snel.loopt || zone.loopt;
  const extraKlaar = () => { extra.aan(); g.cue("letters"); k.zeg("EXTRA BALL IS LIT", "SHOOT THE LOCK", true); }, machtKlaar = () => { macht.aan(); g.cue("letters"); k.zeg("POWER IS LIT", "SHOOT RIGHT RAMP", true); };

  // Zacht afschieten: hoe verder langs de kleuren, hoe meer. Te hard, dan valt de bal in het gat.
  let eerste = true, ver = 0, hoog = false;
  k.bijBal(() => { eerste = true; ver = 0; hoog = false; });
  k.lamp(KLEUREN.map(([id]) => id), (i) => (eerste ? (ver > i ? 1 : hoog ? 3 : 2) : 0));
  k.bij(KLEUREN.map(([id]) => id), (id) => { if (eerste) ver = Math.max(ver, 1 + KLEUREN.findIndex(([x]) => x === id)); });
  k.alleenAls("raket", () => !eerste || ver > 0);
  k.bij("raket", () => {
    k.houd = 0.5;
    if (!eerste) return;
    eerste = false;
    feller(ver);
    if (!hoog) return k.prijs("SKILL SHOT", [2, 5, 10][ver - 1] * M, "skill", true, "flits");
    hoog = false;
    k.prijs("SUPER SKILL SHOT", 10 * M, "super", true, "flits");
    if (ver === 1) macht.aan(); else if (ver === 2) buiten.aan(); else extra.aan();
    k.na(1.4, () => k.zeg(["POWER IS LIT", "OUTLANES ARE LIT", "EXTRA BALL IS LIT"][ver - 1], undefined, true));
  });
  k.bij("tehard", () => { k.houd = 0.6; if (!eerste) return; eerste = false; k.prijs(hoog ? "SUPER SKILL SHOT" : "TOO HARD", hoog ? 10 * M : M, hoog ? "skill" : "lose"); hoog = false; });

  // De bumpers beginnen elke bal donker. Aan is meer waard, knipperend nog meer.
  const fel = k.telling("bal"), stand = (i: number) => Math.min(2, Math.floor((fel.n + 2 - i) / 3)), feller = (n = 1) => { fel.n = Math.min(6, fel.n + n); };
  k.lamp(BUMPERS.map((id) => `bumper-${id}`), (i) => stand(i));

  // Lifters: bij 3 en bij elke 10 brandt de rechter helling
  const lifters = k.telling("spel"), liftgeld = k.telling("bal"), driemaal = wekker(k, (over, dt) => over - dt);
  function lift(n = 1) {
    const oud = lifters.n;
    lifters.n += n;
    k.bonus(n);
    if (liftgeld.n) k.prijs("HITCH-HIKER", 2 * M * n); else k.zeg(n === 3 ? "TRIPLE PICKUP" : "HITCHHIKERS", lifters.n);
    if ((oud < 3 && lifters.n >= 3) || Math.floor(oud / 10) < Math.floor(lifters.n / 10)) machtKlaar();
  }
  k.bij("spiraal-l", () => { driemaal.n = 6; });
  k.bij("lift", () => { lift(driemaal.n > 0 ? 3 : 1); driemaal.n = 0; });

  // Het kleine veld: de flipperknoppen zetten links en rechts een magneet aan, tien tellen lang
  const boven = new Map<Ball, Los>(), waarde = k.telling("bal"), tijd = wekker(k, (over, dt) => (boven.size ? over - dt : over));
  /** In het voorbeeld bij de uitleg werken de magneten vanzelf: aan zodra de bal eronder zit. */
  let vanzelf = false;
  const tik = (i: number) => [...boven.values()].some((p) => Math.hypot(p.x - MAGNETEN[i][0], p.y - MAGNETEN[i][1]) < 80 && (p.y > MAGNETEN[i][1] + 4 || p.vy > 0));
  const macht = k.licht({ bij: [], doe: () => {} }), magneet = (i: number) => boven.size > 0 && tijd.n > 0 && (vanzelf ? tik(i) : g.flippers[i].on);
  k.lamp(["magneet-1", "magneet-2"], (i) => (magneet(i) ? 1 : 0));
  k.bijBal(() => { boven.clear(); vanzelf = false; });
  k.lamp("pijl-helling-r", () => (macht.is ? 3 : 0));
  const omhoog = () => { macht.uit(); tijd.n = mania.loopt ? 5 : 10; waarde.n = 5 * M; k.zeg("BATTLE THE POWER", "USE BOTH FLIPPERS", true); g.cue("mode"); };
  function klaarBoven(b: Ball, raak: boolean) {
    boven.delete(b);
    Object.assign(b, raak ? { x: 196, y: 330, vx: 10, vy: 120, z: 40 } : { x: 99, y: 556, vx: 0, vy: 160, z: 46 }, { ramp: -1, s: 0, u: 0, v: 0, w: 0, vz: 0, layer: 0, free: 0.3 });
    if (!raak) return k.prijs("THE POWER", waarde.n);
    k.prijs("POWER DEFEATED", mania.loopt || zone.loopt ? 50 * M : waarde.n * 2, "super", true, "flits");
    if (!drukte() && !vol()) k.na(1.4, () => open(wijzer.n));
  }
  /** Rekent de bal op het kleine veld door. De motor laat hem zolang op zijn zijspoor liggen. */
  function rol(b: Ball, p: Los, dt: number) {
    for (let t = 0; t < dt; t += 0.002) {
      p.vy += 700 * 0.002;
      MAGNETEN.forEach(([mx, my], i) => {
        const dx = mx - p.x, dy = my - p.y, d = Math.hypot(dx, dy);
        if (!magneet(i) || d > 84 || d < 1) return;
        const q = (1 - d / 84) * 0.002;
        p.vx += (dx / d) * 5200 * q - p.vx * 1.6 * q; p.vy += (dy / d) * 5200 * q - p.vy * 1.6 * q;
      });
      p.x += p.vx * 0.002; p.y += p.vy * 0.002;
      for (const w of VELD) {
        const dx = w.bx - w.ax, dy = w.by - w.ay, u = Math.max(0, Math.min(1, ((p.x - w.ax) * dx + (p.y - w.ay) * dy) / (dx * dx + dy * dy))), nx = p.x - w.ax - u * dx, ny = p.y - w.ay - u * dy, d = Math.hypot(nx, ny);
        if (d >= 14 || !d) continue;
        const vn = (p.vx * nx + p.vy * ny) / d;
        p.x += (nx / d) * (14 - d); p.y += (ny / d) * (14 - d);
        if (vn >= 0) continue;
        p.vx -= (1.36 * vn * nx) / d; p.vy -= (1.36 * vn * ny) / d;
        if (vn < -140) waarde.n = Math.min(20 * M, waarde.n + 500_000);
      }
      if (p.y < 416 && Math.abs(p.x - 100) < 30) return klaarBoven(b, true);
      if (p.y > 556) return klaarBoven(b, false);
    }
  }

  // De zijsporen: brandt er iets, dan gaat de bal bovenin een andere kant op
  const spoor = (id: string) => g.tracks.findIndex((t) => t.spec.id === id), VELDBAAN = spoor("naarveld"), PLUNJER = spoor("naarplunjer");
  const dichtst = (nr: number, x: number, y: number) => { const t = g.tracks[nr]; let beste = 0, d = 1e9; for (let i = 0; i <= t.n; i++) { const q = Math.hypot(t.x[i] - x, t.y[i] - y); if (q < d) { d = q; beste = i; } } return beste * t.ds; };
  const WISSELR = [dichtst(spoor("helling-r"), 276, 286), dichtst(spoor("helling-r"), 236, 300)], WISSELL = [dichtst(spoor("helling-l"), 538, 256), dichtst(spoor("helling-l"), 526, 330)];
  const over = (b: Ball, nr: number) => Object.assign(b, { ramp: nr, s: dichtst(nr, b.x, b.y), u: 0, w: 0, v: Math.max(140, Math.min(b.v, 320)), made: false });
  Object.assign(k.telling("bal"), { tik: (dt: number) => {
    for (const b of [...g.balls]) {
      if (b.held > 0 || b.onPlunger || b.ramp < 0) continue;
      const id = g.tracks[b.ramp].spec.id;
      if (id === "helling-r" && macht.is && !multi.loopt && !snel.loopt && b.v > 0 && b.s > WISSELR[0] && b.s < WISSELR[1]) { over(b, VELDBAAN); omhoog(); }
      else if (id === "helling-l" && superschot.is && g.inPlay === 1 && b.v > 0 && b.s > WISSELL[0] && b.s < WISSELL[1]) { superschot.uit(); eerste = hoog = true; ver = 0; over(b, PLUNJER); k.zeg("SUPER SKILL SHOT", "PLUNGE SOFTLY", true); }
      else if (b.ramp === VELDBAAN && b.s > g.tracks[VELDBAAN].length - 30) {
        let p = boven.get(b);
        if (!p) { p = { x: 168, y: b.y, vx: -20, vy: b.v }; boven.set(b, p); }
        rol(b, p, dt);
        if (boven.has(b)) Object.assign(b, { x: p.x, y: p.y, z: DEK, s: g.tracks[VELDBAAN].length - 2, u: 0, v: 0, w: 0, rest: 0 });
      }
    }
  } });

  // De deur: veertien opdrachten. De piano start wat knippert, de gokkast kiest zelf.
  const gespeeld = PANELEN.map(() => false), vol = () => gespeeld.every(Boolean), wijzer = k.telling("spel");
  k.bijSpel(() => { gespeeld.fill(false); });
  k.lamp(PANELEN.map((_, i) => `paneel-${i + 1}`), (i) => (zone.loopt || vol() ? 3 : gespeeld[i] ? 1 : wijzer.n === i ? 2 : 0));
  k.lamp("raadsel", () => (zone.loopt ? 3 : vol() ? 2 : 0));
  const verder = () => { for (let i = 1; i <= 14; i++) { const j = (wijzer.n + i) % 14; if (!gespeeld[j]) { wijzer.n = j; return; } } };
  k.bij(BUMPERS, (id) => { verder(); plein.n = Math.min(25 * M, plein.n + 100_000 * (1 + stand(BUMPERS.indexOf(id)))); });
  const ALLES = [...BUMPERS, ...VIJF, "klok", "spiraal-l", "spiraal-r", "helling-l", "helling-r", "slot", "piano", "gokkast", "plein", "lift", "camera", "in-l", "in-r"];
  const stad = k.modus({ naam: PANELEN[0], sec: 15, schoten: [], punten: 0 }), roes = k.telling("bal", 350_000);
  k.bij(ALLES, (id) => { if (stad.loopt) { if (BUMPERS.includes(id)) roes.n += 25_000; k.punt(roes.n); } if (gekte.n > 0) k.punt(250_000); });
  const gok2 = k.modus({ naam: PANELEN[2], sec: 15, schoten: "gokkast", get punten() { return (10 + Math.floor(g.rng() * 11)) * M; } });
  const tienklok = k.telling("bal"), miljoenen = k.modus({ naam: PANELEN[3], sec: 20, schoten: "klok", get punten() { return tienklok.n ? 10 * M : uur() * M; }, raak: (_, n) => { if (n === 5 || n === 6) k.na(1.2, () => k.prijs("CLOCK BONUS", 10 * M, "win", true)); }, af: () => { tienklok.n = 0; } });
  const spiraal = k.modus({ naam: PANELEN[4], sec: 15, schoten: ["spiraal-l", "spiraal-r"], get punten() { return (spiraal.n < 3 ? 10 : 15) * M; } });
  const greed = k.modus({ naam: PANELEN[7], sec: 15, schoten: VIJF, punten: 5 * M, elk: true });
  const chaos = k.modus({ naam: PANELEN[10], sec: 20, schoten: "klok", punten: 5 * M });
  const superschot = k.licht({ bij: [], per: "bal", doe: () => {} });
  const vlug = k.licht({ bij: "slot", per: "bal", doe: () => { snelgeld.n = Math.round(5 + vlugOver) * M; k.prijs("FAST LOCK", snelgeld.n, "jackpot", true); if (!drukte()) snel.start(); } });
  let vlugOver = 0;
  k.lamp("snel", () => 0);
  const snelgeld = k.telling("spel", 5 * M), snel = k.multiball({ naam: "FAST LOCK", ballen: 3, jackpot: "slot", get punten() { return snelgeld.n; } });
  Object.assign(k.telling("bal"), { tik: () => { vlugOver = Math.min(15, vlug.over); } });
  const DOE: (() => void)[] = [
    () => { roes.n = 350_000; stad.start(); k.punt(3 * M); }, extraKlaar, () => gok2.start(), () => miljoenen.start(), () => spiraal.start(), machtKlaar, () => k.prijs("10 MILLION", 10 * M, "gift", true), () => { greed.start(); k.punt(5 * M); },
    () => { foto.aan(); k.zeg("CAMERA IS LIT", undefined, true); g.cue("letters"); },
    () => { liftgeld.n = 1; k.prijs("HITCH-HIKER", Math.max(1, lifters.n) * 2 * M, "gift", true); }, () => chaos.start(), () => { superschot.aan(); k.zeg("SUPER SKILL SHOT", "SHOOT LEFT RAMP", true); },
    () => { vlug.aan(15); k.zeg("FAST LOCK", "SHOOT THE LOCK", true); g.cue("mode"); }, () => { automaat.aan(); k.zeg("GUMBALL IS LIT", "SHOOT RIGHT ORBIT", true); },
  ];
  function open(i: number) {
    if (vol()) { gespeeld.fill(false); return zone.start(); }
    gespeeld[i] = true;
    k.bonus();
    verder();
    DOE[i]();
    if (vol()) k.na(2, () => k.zeg("DOOR IS COMPLETE", "SHOOT PIANO OR SLOT", true));
  }
  k.bij(["piano", "gokkast"], (id) => { if (!(id === "piano" ? piano : gok).is && !drukte() && !gok2.loopt) k.prijs("ODD CHANGE", 10_000 * (1 + Math.floor(g.rng() * 90))); });
  const piano = k.licht({ bij: "piano", doe: () => { if (drukte()) return piano.aan(); k.houd = 1.2; open(wijzer.n); } });
  const gok = k.licht({ bij: "gokkast", doe: () => { if (drukte()) return gok.aan(); k.houd = 1.2; const nog = gespeeld.flatMap((x, i) => (x ? [] : [i])); open(nog.length ? k.kies(nog) : 0); } });
  k.bijBal(() => { piano.aan(); gok.aan(); });
  const zone = k.multiball({ naam: "LOST IN THE ZONE", ballen: 6, redding: 50, jackpot: ["helling-l", "helling-r", "klok", "piano", "gokkast", "plein", "slot", ...VIJF], punten: 10 * M });

  // De camera: een nieuwe prijs per keer, tot alle acht geweest zijn. Uit maakt hij een bumper feller.
  const foto = k.licht({ lamp: "pijl-camera", bij: [], doe: () => {} }), rolletje: number[] = [], bewaar = k.telling("spel");
  k.bijSpel(() => { rolletje.length = 0; });
  k.bij("camera", () => {
    if (multi.loopt) { if (!multi.brandt) { multi.licht(); k.zeg("JACKPOT IS LIT", "SHOOT THE PIANO", true); g.cue("letters"); } return; }
    if (!foto.is) return feller();
    foto.uit();
    if (!rolletje.length) rolletje.push(...[0, 1, 2, 3, 4, 5, 6, 7].sort(() => g.rng() - 0.5));
    [() => { bewaar.n = 1; k.zeg("TOWN SQUARE HELD", undefined, true); }, () => k.prijs("TOWN SQUARE X3", plein.n * 3, "jackpot", true), () => k.prijs("20 MILLION", 20 * M, "gift", true), () => greed.start(), () => lift(10), () => { tienklok.n = 1; miljoenen.start(); }, () => { buiten.aan(); k.zeg("OUTLANES ARE LIT", undefined, true); }, () => k.prijs("COLLECT BONUS", k.bonusPunten(), "bonus", true)][rolletje.pop()!]();
  });
  /** De buitenbanen: links een extra bal, rechts een special. */
  const buiten = k.licht({ lamp: ["uit-l", "uit-r"], bij: ["uit-l", "uit-r"], per: "bal", doe: (id) => (id === "uit-l" ? extraBal() : k.prijs("SPECIAL", 30 * M, "win", true)) });

  // Robots: de achtste zet de extra bal klaar in het slot, elke tiende de camera
  let extras = 0;
  k.bijSpel(() => { extras = 0; });
  const extraBal = () => { if (++extras > 4) k.prijs("10 MILLION", 10 * M, "gift", true); else k.extraBal(); };
  const robots = k.telling("spel"), extra = k.licht({ lamp: "extra", bij: "slot", doe: extraBal });
  k.bij(["helling-l", "slot"], () => { robots.n++; if (robots.n === 8 || robots.n === 45) extraKlaar(); if (robots.n % 10 === 0) { foto.aan(); k.zeg("CAMERA IS LIT", "HOLD LEFT FLIPPER"); } });

  // GUM en BALL zetten het slot open. Eén bal op slot is genoeg, twee geeft een hogere jackpot.
  const jackpot = k.telling("spel", 15 * M);
  const multi = k.multiball({ ballen: 3, jackpot: "piano", eerst: true, get punten() { return jackpot.n; }, raak: () => { jackpot.n += 10 * M; k.na(1.6, () => { if (multi.loopt) k.zeg("SHOOT THE CAMERA", "TO LIGHT JACKPOT"); }); }, einde: () => { jackpot.n = 15 * M; } });
  k.lamp("pijl-camera", () => (multi.loopt ? (multi.brandt ? 0 : 3) : foto.stand));
  const start = k.licht({ bij: "helling-l", doe: () => { slot.uit(); jackpot.n = (g.locked.slot ?? 0) > 1 ? 40 * M : 15 * M; multi.start("slot"); multi.licht(); } });
  const slot = k.licht({ bij: "slot", blijft: true, doe: () => {
    if (drukte()) return;
    const n = (g.locked.slot ?? 0) + 1;
    k.houd = -1;
    g.serve(1);
    g.protect(6);
    g.cue("lock");
    start.aan();
    if (n > 1) slot.uit();
    k.zeg(`BALL ${n} LOCKED`, "LEFT RAMP STARTS", true);
  } });
  k.lamp(["slot-1", "slot-2"], (i) => ((g.locked.slot ?? 0) > i ? 1 : slot.is ? 2 : 0));
  const kauwgom = k.rij({ lampen: ["gum", "ball"], als: () => !slot.is && !start.is && !drukte(), klaar: () => { slot.aan(); automaat.aan(); g.cue("letters"); k.zeg("GUMBALL", "LOCK IS LIT", true); } });
  k.bij("helling-l", () => { kauwgom.raak(0); piano.aan(); });
  k.bij("helling-r", () => { kauwgom.raak(1); gok.aan(); });

  // De ballenautomaat: elke tweede bal is de witte. Breng die terug voor drie ballen.
  const geladen = k.telling("spel"), pot = k.telling("bal", 10 * M), gekte = wekker(k, (over, dt) => over - dt);
  const mania = k.multiball({ naam: "POWERBALL MANIA", ballen: 3, begin: () => { gekte.n = 15; macht.aan(); } });
  k.bij("helling-l", () => { if (mania.loopt || zone.loopt) macht.aan(); });
  const wit = k.licht({ bij: "spiraal-r", per: "bal", doe: () => { k.prijs("POWERBALL", pot.n, "jackpot", true); pot.n = 10 * M; if (!drukte()) mania.start(); } });
  const automaat = k.licht({ bij: "spiraal-r", doe: () => {
    const n = geladen.n++;
    k.prijs("GUMBALL", Math.min(25, 15 + 5 * n) * M, "gift", true);
    if (n % 2 && !drukte()) { wit.aan(); k.na(1.4, () => k.zeg("POWERBALL", "SHOOT IT BACK", true)); }
  } });
  k.bij("spiraal-l", () => { if (wit.is) k.prijs("POWERBALL LOOP", 10 * M); });

  // De ladder van de spiraal: een binnenbaan of een rondje zet de baan even aan. De eerste twee treden krijg je cadeau.
  const trede = k.telling("spel", 2), klim = () => {
    const i = trede.n++;
    if (i === 5) { extraKlaar(); k.punt(10 * M); return macht.aan(); }
    k.prijs("SPIRAL AWARD", [2, 3, 4, 5, 10][i] * M || 10 * M, "win", true);
    if (i % 2 && !macht.is) k.na(1.4, machtKlaar);
  };
  const rondL = k.licht({ bij: "spiraal-l", per: "bal", doe: klim }), rondR = k.licht({ bij: "spiraal-r", per: "bal", doe: klim });
  k.bij("spiraal-l", () => rondL.aan(6)); k.bij("spiraal-r", () => rondR.aan(6));
  k.bijBal(() => { if (trede.n > 5) trede.n = 0; });
  k.lamp([1, 2, 3, 4, 5, 6].map((i) => `trede-${i}`), (i) => (trede.n > i ? 1 : trede.n === i ? 2 : 0));

  // De klok zet de zeven doelen van 5 miljoen aan
  const vijf = k.rij({ lampen: VIJF.map((id) => `lamp-${id}`), blijft: true, klaar: () => k.zeg("CLOCK BONUS", "HIT THE CLOCK") }), klokbonus = k.telling("bal");
  k.bij("klok", () => {
    if (miljoenen.loopt || chaos.loopt || zone.loopt) return;
    if (!vijf.vol) return vijf.volgende();
    if (!klokbonus.n) { klokbonus.n = 1; k.prijs("CLOCK BONUS", 10 * M, "win", true); }
  });
  k.bij(VIJF, (id) => {
    const i = VIJF.indexOf(id);
    if (multi.loopt) { jackpot.n = Math.min(100 * M, jackpot.n + 5 * M); return k.zeg("JACKPOT", jackpot.n); }
    if (wit.is) pot.n += 5 * M;
    if (greed.loopt || zone.loopt || !vijf.vak[i]) return;
    vijf.vak[i] = false;
    k.prijs("5 MILLION", 5 * M);
  });
  k.lamp(VIJF.map((id) => `lamp-${id}`), (i) => (greed.loopt || multi.loopt || zone.loopt ? 2 : vijf.vak[i]));

  // Het stadsplein achter de bumpers, dubbel als de rechter binnenbaan geraakt is
  const plein = k.telling("spel", 7_500_000), dubbel = k.licht({ lamp: "dubbel", bij: "plein", doe: (): void => { was = true; } }), keren = k.telling("spel");
  k.bijBal(() => { if (bewaar.n) bewaar.n = 0; else plein.n = 7_500_000; });
  k.lamp("pijl-plein", () => (dubbel.is ? 2 : 1));
  k.lamp("in-l", () => 1); k.lamp("in-r", () => 1);
  k.bij("in-l", () => { gok.aan(); rondR.aan(8); });
  k.bij("in-r", () => { dubbel.aan(); hoger.aan(8); rondL.aan(8); });
  const hoger = k.licht({ bij: "helling-l", per: "bal", doe: () => { if (k.bonusKeer < 5) { k.bonusKeer++; k.zeg(`BONUS ${k.bonusKeer}X`); g.cue("bank"); } } });
  let was = false;
  k.bij("plein", () => {
    if (was) { k.prijs("DEAD END", plein.n * 2, "jackpot", true); if (++keren.n === 3) k.na(1.4, extraKlaar); if (keren.n === 8) k.na(1.4, () => k.prijs("COLLECT BONUS", k.bonusPunten(), "bonus", true)); } else k.prijs("TOWN SQUARE", plein.n);
    was = false;
  });

  k.wil(() => {
    if (zone.loopt) return ["gokkast", "helling-l", "helling-r"];
    if (multi.loopt) return [...(multi.brandt ? ["piano"] : ["camera"]), "helling-r", "vijf-6", "vijf-3"];
    if (snel.loopt || vlug.is) return ["slot"];
    if (wit.is) return ["spiraal-r"];
    if (macht.is) return ["helling-r"];
    if (start.is) return g.locked.slot === 1 && slot.is && k.kies([true, false]) ? ["slot", "helling-l"] : ["helling-l", "slot"];
    if (slot.is) return ["slot", "helling-r"];
    if (extra.is) return ["slot"];
    if (gok.is) return ["gokkast", "piano", "helling-l"];
    if (piano.is) return ["piano", "helling-r", "helling-l"];
    if (automaat.is) return ["spiraal-r", "helling-l"];
    return kauwgom.vak[0] ? ["helling-r", "klok"] : ["helling-l", "klok"];
  });
  return { zelf: () => { vanzelf = true; }, geladen, lifters, macht, waarde, tijd, boven, gespeeld, wijzer, piano, gok, zone, robots, extra, foto, jackpot, multi, start, slot, kauwgom, automaat, wit, mania, vijf, plein, dubbel, trede, rondR, superschot, open, eerste: (ja: boolean) => { eerste = ja; ver = 0; hoog = false; } };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "twilight",
  indeling: { ...indeling(stukken, lampen, mik), deck: DEK, plunger: { x: 566, y: 1024, left: 548, min: 905, max: 1090 } }, mik,
  punten: { bumper: 100_000, sling: 50_000, doel: 250_000, baan: 250_000, helling: 1_000_000, gat: 100_000, spinner: 100_000, onder: 100_000 },
  namen: {
    "helling-l": ["LINKS OP", "LEFT RAMP"], "helling-r": ["RECHTS OP", "RIGHT RAMP"], "spiraal-l": ["LINKS ROND", "LEFT ORBIT"], "spiraal-r": ["RECHTS ROND", "RIGHT ORBIT"],
    klok: ["DE KLOK", "THE CLOCK"], slot: ["HET SLOT", "THE LOCK"], piano: ["DE PIANO", "THE PIANO"], gokkast: ["DE GOKKAST", "SLOT MACHINE"], plein: ["HET PLEIN", "TOWN SQUARE"], camera: ["DE CAMERA", "THE CAMERA"], lift: ["DE LIFTERS", "HITCHHIKERS"],
    ...Object.fromEntries(VIJF.map((id) => [id, ["EEN 5-DOEL", "A 5M TARGET"] as const])),
  },
  spel, uitleg,
});
