// The Machine: Bride of Pin-Bot (Williams, 1991): geef de robot een stem en ogen, en draai aan het grote rad.
import { arc, seg } from "../../build";
import type { Lamp } from "../../types";
import type { Kit } from "../kit";
import { bak, bumpers, doelen, gat, indeling, lamp, muur, type Mik, type Stuk } from "../stukken";
import { maakKast } from "../tafel";
import gemeten from "./mik.json";
import { uitleg } from "./uitleg";

const GOUD = "#ffc83a", ROOD = "#ff3b2e", BLAUW = "#4aa8ff", GROEN_L = "#4fe070", WIT = "#fff4e0", PAARS = "#d45cff", ORANJE = "#ff9a1f";
const id = (naam: string, n: number) => Array.from({ length: n }, (_, i) => `${naam}-${i + 1}`);
export const GROEN = id("groen", 3), VAK = id("vak", 5), ONDER = ["uit-l", "in-l", "in-r", "uit-r"];
/** Het grote rad, de schotels in de twee lussen, en de kop. Van boven naar onder de gaten in de afschietbaan. */
export const RAD = [280, 750] as const, LL = [130, 424] as const, LR = [444, 428] as const, KOP = [262, 222] as const, GATEN = [360, 425, 490, 555, 620];

/** De lussen gaan maar een kant op echt tellen: wie er andersom doorheen schiet krijgt niets. */
const mik: Mik = { ...(gemeten as unknown as Mik) };
for (const [lus, flipper] of [["lus-l", 1], ["wiel", 1], ["lus-r", 0]] as const) if (mik[lus]) mik[lus] = mik[lus].filter((m) => m[0] === flipper);

/** De gedraaide baan rechts: een slinger om een rechte lijn naar beneden. */
export const HELIX = { x: 490, y: 470, golf: 108, uit: 30 };
export const helix = (y: number, kant = 1) => HELIX.x + kant * HELIX.uit * Math.sin((Math.PI * (y - HELIX.y)) / HELIX.golf);
const slinger = Array.from({ length: 23 }, (_, i): [number, number, number] => { const y = 448 + i * 15; return [helix(y), y, 38 - ((y - 448) / 330) * 7]; });

const stukken: Stuk[] = [
  bak(),
  // Afschieten: vijf gaten naast elkaar in de afschietbaan. Hoe harder, hoe verder. Allemaal komen ze uit bij de bumpers
  ...GATEN.map((y, i): Stuk => ({ ...gat(VAK[i], 566, y, { naar: [474, 92], uit: [60, 160], spreiding: 0.9, r: 15, max: 380 }), schoten: {} })),
  // Rechtsboven: de drie bumpers in hun eigen hok, met onderin een opening naar de rechter lus
  muur([400, 48], [400, 262], [412, 284], [446, 312]), muur([546, 268], [504, 312]), { walls: [seg(446, 312, 504, 312, "gate", { pass: [0, 1] })] },
  bumpers([512, 168, 23], [436, 188, 23], [484, 246, 23]),
  // Links: de zijbaan en de linker lus zijn dezelfde baan, onder de helling door en om het eiland heen
  { walls: [...arc(...LL, 108, 100, 180, 360), ...muur([238, 424], [248, 480]).walls!, ...arc(...LL, 46, 44, 180, 360), ...muur([84, 424], [92, 480], [106, 536]).walls!, ...muur([176, 424], [180, 492], [172, 504], [160, 494]).walls!],
    sensors: [{ id: "wiel", ax: 22, ay: 440, bx: 85, by: 440, dir: [0, -1] }, { id: "lus-l", ax: LL[0], ay: LL[1] - 100, bx: LL[0], by: LL[1] - 44, dir: [-1, 0] }],
    schoten: { wiel: { x: 58, y: 520, z: 8, hoek: -0.35 }, "lus-l": { x: 214, y: 470, z: 8, hoek: -0.1 } } },
  // De linker helling gaat helemaal langs de zijkant omhoog en van achteren de kop in
  { ramps: [{ id: "trap", half: 29, made: 0.4, outMax: 260, path: [[160, 540, 0], [140, 500, 11], [121, 456, 25], [106, 415, 40], [96, 360, 45], [88, 300, 45], [84, 240, 43], [90, 184, 40], [110, 140, 36], [144, 112, 33], [178, 108, 31], [204, 124, 24]] }], schoten: { trap: { x: 150, y: 520, z: 14, r: 52, hoek: -0.36 } } },
  // De kop laat de bal door de mond weer los, op de draadbaan naar links
  { ...gat("kop", 210, 146, { naar: [259, 272], uit: [0, 1150], spreiding: 0, r: 22 }), schoten: {} }, muur([180, 140], [186, 168], [210, 178], [234, 168], [240, 140], [226, 118]),
  { ramps: [{ id: "mond", half: 13, wireFrom: 0.04, made: 0.2, outMax: 240, path: [[259, 296, 0], [259, 330, 14], [258, 364, 32], [255, 400, 42], [252, 440, 44], [247, 478, 44], [230, 510, 44], [194, 535, 43], [144, 560, 42], [106, 590, 41], [89, 630, 38], [85, 690, 34], [83, 768, 31]] }] },
  muur([241, 266], [243, 296]), muur([277, 266], [275, 296]),
  // Midden: de hartslag, met een oranje bocht naar de gedraaide baan rechts
  { ramps: [{ id: "hart", half: 21, made: 0.3, outMax: 260, path: [[281, 492, 0], [284, 455, 10], [289, 415, 24], [300, 382, 36], [322, 357, 42], [356, 344, 43], [396, 349, 42], [430, 372, 40], [452, 408, 39], ...slinger] }], schoten: { hart: { x: 283, y: 466, z: 12, r: 46, hoek: 0.05 } } },
  // Rechts: met de klok mee om de schotel, en onder de gedraaide baan weer omlaag
  { walls: [...muur([307, 480], [327, 506], [346, 480], [346, 428]).walls!, ...arc(...LR, 98, 100, 180, 262), ...muur([430, 329], [446, 312]).walls!, ...muur([504, 312], [546, 352]).walls!,
      ...muur([402, 440], [400, 534], [426, 560], [424, 646]).walls!, ...arc(...LR, 42, 42, 180, 360), ...muur([402, 428], [402, 440]).walls!, ...muur([486, 428], [476, 452], [450, 470], [448, 708], [440, 716], [437, 708]).walls!,
      ...muur([546, 560], [541, 612], [528, 650], [504, 682], [528, 704], [546, 730]).walls!],
    sensors: [{ id: "lus-r", ax: 426, ay: 390, bx: 403, by: 337, dir: [0.9, -0.4] }], schoten: { "lus-r": { x: 374, y: 486, z: 8, hoek: 0.1 } } },
  // Drie groene doelen: een links, twee rechts
  muur([22, 598], [52, 636], [78, 672]), doelen([GROEN[0]], [80, 714], [90, 676]), muur([71, 712], [48, 738], [22, 752]),
  doelen(GROEN.slice(1), [424, 650], [437, 704], { muur: false }),
];

/** Lampjes in een cirkel om het rad, met de klok mee vanaf boven. */
const ring = (naam: string, labels: readonly string[], r: number, o: (i: number) => Partial<Lamp>) =>
  labels.map((label, i) => { const h = ((-90 + 60 * i) * Math.PI) / 180; return lamp(`${naam}-${i + 1}`, RAD[0] + r * Math.cos(h), RAD[1] + r * Math.sin(h), { label, shape: "balk", angle: [0, 60, -60, 0, 60, -60][i] * (Math.PI / 180), ...o(i) }); });
/** De vensters in de twee torens en op de zuil: van onder naar boven steeds meer waard. */
const venster = (naam: string, plek: readonly (readonly [number, number])[], labels: readonly string[], o: (i: number) => Partial<Lamp> = () => ({})) => plek.map(([x, y], i) => lamp(`${naam}-${i + 1}`, x, y, { size: 15, shape: "balk", label: labels[i], fontSize: 11, color: GOUD, ...o(i) }));
const top = (i: number) => (i === 3 ? { size: 18, color: ROOD, ink: "#fff" } : {});
const KLEUR = [ROOD, GROEN_L, ORANJE, BLAUW, GOUD, PAARS], donker = (i: number) => ({ color: KLEUR[i], ink: i === 0 || i === 3 ? "#fff" : "#140a02" });
const lampen: Lamp[] = [
  lamp("pijl-wiel", 100, 626, { shape: "pijl", size: 12, angle: -0.5, color: GOUD }), lamp("pijl-trap", 166, 596, { shape: "pijl", size: 13, angle: -0.36, color: ROOD }), lamp("pijl-lus-l", 213, 488, { shape: "pijl", size: 12, angle: -0.1, color: GOUD }), lamp("pijl-hart", 283, 470, { shape: "pijl", size: 12, color: GOUD }), lamp("pijl-lus-r", 374, 490, { shape: "pijl", size: 12, angle: 0.1, color: GOUD }),
  ...VAK.map((x, i) => lamp(x, 566, GATEN[i] + 30, { size: 11, label: ["25", "200", "100", "75", "50"][i], fontSize: 11, color: [WIT, ROOD, ORANJE, GOUD, BLAUW][i], ink: i === 1 ? "#fff" : "#140a02" })),
  // Wat de kop nu wil: de shuttle ligt voor de helling, de stem en de twee ogen zitten in haar gezicht
  lamp("shuttle", 170, 646, { size: 14, color: WIT }), lamp("mond", 259, 272, { size: 15, color: ROOD }), lamp("oog-1", 228, 212, { size: 14, color: BLAUW }), lamp("oog-2", 290, 212, { size: 14, color: BLAUW }),
  ...venster("links", [[224, 612], [223, 583], [221, 554], [218, 523]], ["25", "50", "100", "500"], top), ...venster("rechts", [[350, 612], [355, 584], [361, 555], [368, 525]], ["25", "50", "100", "500"], top),
  ...venster("jets", [[401, 648], [406, 622], [410, 596], [413, 570]], ["25", "50", "100", "500"], (i) => ({ size: 11.5, color: i === 3 ? ROOD : BLAUW, ink: i === 3 ? "#fff" : "#04121f" })),
  // De hartslag: hartjes die naar je toe steeds groter worden
  ...["50", "100", "1M"].map((label, i) => lamp(`midden-${i + 1}`, 285, [504, 534, 570][i], { size: [9, 11, 14][i], label, fontSize: [9, 11, 14][i], color: [GROEN_L, GROEN_L, BLAUW][i], ink: "#04121f" })), lamp("miljard", 285, 616, { size: 27, shape: "balk", label: "BILLION", fontSize: 12, color: ROOD, ink: "#fff" }),
  lamp("jackpot", 51, 578, { size: 25, shape: "balk", label: "JACKPOT", fontSize: 11, color: ROOD, ink: "#fff" }),
  // Buitenring: het grote rad. Binnenring: het kleine rad
  ...ring("rad", ["BIL", "10M", "50M", "SPECIAL", "5M", "1M"], 80, (i) => ({ size: 24, fontSize: i === 3 ? 11 : 14, ...donker(i) })),
  ...ring("klein", ["", "250", "50", "", "100", ""], 44, (i) => ({ size: 14.5, fontSize: 11, ...donker(i) })),
  ...GROEN.map((x, i) => lamp(x, [108, 407, 415][i], [698, 676, 702][i], { size: 9, color: GROEN_L })),
  ...["2x", "3x", "4x", "5x"].map((label, i) => lamp(`x-${i + 2}`, 220 + i * 40, 892, { size: 13, label, color: GROEN_L })),
  ...ONDER.map((_, i) => lamp(`extra-${i + 1}`, [41, 83, 485, 527][i], 798, { size: 11, color: ROOD })), lamp("opnieuw", 284, 936, { size: 14, color: ORANJE }),
];

export const spel = (k: Kit) => {
  const { g } = k, vast = () => g.locked.kop ?? 0;
  k.bonusPer = 1_000;
  k.maxBonus = 9_999;
  k.bijBal(() => { k.bonusTel = 0; });
  k.regel(() => (g.phase === "playing" ? ["GIVE HER A VOICE", "GIVE HER EYES", "GIVE HER EYES", "SPIN THE BIG WHEEL"][fase.n - 1] : null));
  k.bij(["bumper-1", "bumper-2", "bumper-3", ...ONDER], () => k.bonus());
  /** Punten die nooit dubbel tellen. */
  const puur = (tekst: string, n: number, cue: Parameters<Kit["prijs"]>[2] = "bank", scene?: Parameters<Kit["prijs"]>[4]) => { const was = k.keer; k.keer = 1; k.prijs(tekst, n, cue, true, scene); k.keer = was; };

  // ---------- Afschieten: elke keer dat je binnen dezelfde bal opnieuw mag telt het schot zwaarder ----------
  const keren = k.telling("spel"), SKILL = [25_000, 200_000, 100_000, 75_000, 50_000];
  let balNu = 0;
  k.bijSpel(() => { balNu = 0; });
  k.bij(VAK, (x) => {
    if (!k.begin) return;
    if (balNu !== g.ballNr) { balNu = g.ballNr; keren.n = 0; }
    keren.n++;
    k.prijs(keren.n > 1 ? `SKILL SHOT ${keren.n}X` : "SKILL SHOT", SKILL[VAK.indexOf(x)] * keren.n, "skill", true);
  });
  k.lamp(VAK, (i) => (k.begin ? (i === 1 ? 3 : 1) : 0));
  /** Een nieuwe bal in de afschietbaan: je mag zelf weer afschieten. */
  const schietWeer = () => k.na(1.1, () => { if (!g.balls.length) g.single(); k.begin = true; });

  // ---------- Extra bal: een sterretje onderin, dat met de flippers meeschuift ----------
  const ster = [false, false, false, false], zetSter = (i = k.kies([0, 1, 2, 3])) => { ster[ster[i] ? Math.max(0, ster.indexOf(false)) : i] = true; k.zeg("EXTRA BALL IS LIT", undefined, true); g.cue("gift"); };
  k.bijSpel(() => { ster.fill(false); });
  k.bijFlip((s) => { if (s) ster.unshift(ster.pop()!); else ster.push(ster.shift()!); });
  k.bij(ONDER, (x) => { const i = ONDER.indexOf(x); if (ster[i]) { ster[i] = false; k.extraBal(); } });
  k.lamp(id("extra", 4), (i) => (ster[i] ? 2 : 0));

  // ---------- De kop ----------
  /** 1: stem. 2: ogen. 3: twee ballen, weer allebei de ogen. 4: elke keer allebei de ogen is het grote rad. */
  const fase = k.telling("spel", 1), shuttle = k.telling("spel", 1), bord = k.telling("spel");
  k.bijBal(() => { if (fase.n === 4) { fase.n = 1; shuttle.n = 1; } if (fase.n === 3) fase.n = 2; });
  k.bij("kop", () => {
    k.houd = 1.1;
    if (shuttle.n && !multi.loopt) {
      // De shuttle vliegt naar het Pin-Bot bord en legt de bal terug in de afschietbaan
      shuttle.n = 0;
      const n = bord.n++ % 7;
      k.prijs("PIN-BOT BOARD", [100_000, 200_000, 300_000, 100_000, 200_000, 300_000, 600_000][n], "gift", true);
      if (n === 6) k.na(1.5, () => zetSter());
      k.houd = -1;
      k.na(0, () => { g.locked.kop = vast() - 1; });
      return schietWeer();
    }
    if (fase.n === 1) { fase.n = 2; shuttle.n = 1; return k.prijs("VOICE ACTIVATED", 250_000, "win", true, "flits"); }
    if (!vast()) {
      k.houd = -1;
      if (fase.n === 2) { k.prijs("PARTIAL LINK", 250_000, "lock", true); return schietWeer(); }
      g.protect(1);
      return fase.n === 3 ? k.prijs("HUMAN INFLUX", 250_000, "lock", true) : k.zeg("ONE MORE BALL", "FOR THE BIG WHEEL", true);
    }
    if (fase.n === 2) { k.houd = 1.6; fase.n = 3; return multi.start("kop"); }
    if (fase.n === 3) { fase.n = 4; k.prijs("METAMORPHOSIS", 750_000, "super", true, "flits"); los(1.8); return; }
    k.houd = 3.4;
    los(4.2);
    puur("BIG WHEEL", 2_000_000, "super");
    k.na(0.7, () => groot.draai());
  });
  const los = (sec: number) => { g.release("kop", vast(), sec); g.protect(sec + 5); };
  const multi = k.multiball({ ballen: 2, naam: "MULTIBALL", redding: 12, begin: () => { k.keer = 2; kracht.n = 0; k.prijs("OPTICAL LINK", 250_000 * 2 / k.keer, "multiball", true, "ballen"); }, einde: () => {
    k.keer = 1;
    if (fase.n === 4) { fase.n = 1; shuttle.n = 1; } else fase.n = 2;
  } });
  // Ligt er tijdens de multiball een bal in de kop en verlies je de andere, dan komt die uit de kop weer in het spel
  const waak = () => {
    if (multi.loopt && vast() && g.balls.length === 1) g.protect(0.3);
    if (multi.loopt && vast() && !g.balls.length) { g["pending"] = 0; g.release("kop", vast(), 0.5); g.protect(4); multi.stop(); }
    k.na(0.1, waak);
  };
  k.bijBal(waak);
  const wilOog = () => !shuttle.n && fase.n > 1;
  k.lamp("shuttle", () => (shuttle.n && !multi.loopt ? 2 : 0));
  k.lamp("mond", () => (fase.n > 1 ? 1 : shuttle.n ? 0 : 2));
  k.lamp(id("oog", 2), (i) => (i < vast() ? 1 : wilOog() && i === vast() ? 2 : 0));
  k.lamp("pijl-trap", () => 2);

  // ---------- De raderen ----------
  const rad = (naam: string, n: number, sec: number, kies: readonly number[], doe: (i: number) => void) => {
    let t0 = -99, uit = 0, straks = -1;
    const staat = {
      get draait() { return g.time - t0 < sec; },
      /** Voor de voorbeelden: hier stopt hij de volgende keer. */
      straks(i: number) { straks = i; },
      draai() { t0 = g.time; uit = straks >= 0 ? straks : k.kies(kies); straks = -1; g.cue("mode"); k.na(sec, () => doe(uit)); },
    };
    k.lamp(id(naam, n), (i) => { const t = g.time - t0; if (t < 0 || t > sec + 2.5) return 0; if (t >= sec) return i === uit ? 3 : 0; return i === (((uit - Math.floor(((sec - t) / sec) ** 2 * 19)) % n) + n) % n ? 1 : 0; });
    return staat;
  };
  const groot = rad("rad", 6, 2.4, [0, 1, 2, 3, 4, 5], (i) => {
    if (i === 0) { miljard.aan(12.5); return k.zeg("BILLION SHOT IS LIT", "SHOOT THE CENTER RAMP", true, "flits"); }
    if (i === 3) return puur("SPECIAL", 1_000_000, "super", "flits");
    puur("BIG WHEEL", [0, 10_000_000, 50_000_000, 0, 5_000_000, 1_000_000][i], "super", "flits");
  });
  const klein = rad("klein", 6, 1.5, [0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 4, 4, 4, 4, 5], (i) => {
    if (i === 0) return pot();
    if (i === 3) return k.extraBal();
    if (i === 5) return zetSter();
    k.prijs("SMALL WHEEL", [0, 250_000, 50_000, 0, 100_000][i], "gift", true);
  });

  // ---------- De zijbaan: het kleine rad, de jackpot of power charge ----------
  const waarde = k.telling("spel", 1_000_000), kracht = k.telling("bal"), pot = () => { jackpot.aan(20); g.cue("mode"); k.zeg("JACKPOT IS LIT", waarde.n, true); };
  let gepakt = false;
  const jackpot = k.licht({ lamp: "jackpot", bij: "wiel", per: "bal", doe: () => { gepakt = true; const n = waarde.n; waarde.n = 1_000_000; puur("JACKPOT", n, "jackpot", "flits"); } });
  k.bij("wiel", () => {
    if (gepakt) { gepakt = false; return; }
    if (multi.loopt) { kracht.n = Math.min(10, kracht.n + 1); return puur("POWER CHARGE", 100_000 * kracht.n); }
    if (!klein.draait) klein.draai();
  });

  // ---------- Drie lussen, elk met een eigen trapje. Na 8 tellen zakt het een tree ----------
  const combo = k.telling("spel", 4), rits = k.telling("bal");
  let vorige = -99, raakte = -99;
  /** Lussen vlak na elkaar: eerst vier, dan vijf, dan zes... */
  const telLus = () => {
    k.bonus(10);
    rits.n = g.time - vorige < 8 ? rits.n + 1 : 1;
    vorige = g.time;
    if (rits.n < combo.n) return;
    const n = combo.n++;
    rits.n = 0;
    k.na(0.9, () => k.prijs(`${n} LOOP COMBO`, n === 4 ? 500_000 : n < 10 ? 1_000_000 : n === 10 ? 1_000_000_000 / k.keer : 2_000_000, "win", true, "flits"));
  };
  const trap = (schot: string, naam: string, titel: string, waard: readonly number[], top?: () => void) => {
    const n = waard.length;
    let stand = 0, sinds = -99, gehad = false;
    const nu = () => Math.min(gehad ? n - 2 : n - 1, Math.max(0, stand - Math.floor((g.time - sinds) / 8)));
    k.bijBal(() => { stand = 0; gehad = false; });
    k.bij(schot, () => {
      if (schot === "hart" && raakte === g.time) return;
      const i = nu();
      stand = Math.min(n - 1, i + 1);
      sinds = g.time;
      if (i === n - 1 && top) { gehad = true; k.na(1.4, top); }
      k.prijs(titel, waard[i], i === n - 1 ? "win" : "bank", i === n - 1);
      telLus();
    });
    k.lamp(id(naam, n), (i) => (i === nu() ? 2 : i < nu() ? 1 : 0));
    return { zet: (i: number) => { stand = i; sinds = g.time; gehad = false; } };
  };
  const miljard = k.licht({ lamp: "miljard", bij: "hart", per: "bal", doe: () => { raakte = g.time; telLus(); puur("BILLION SHOT", 1_000_000_000, "super", "flits"); } });
  const links = trap("lus-l", "links", "LEFT LOOP", [25_000, 50_000, 100_000, 500_000], () => zetSter());
  const midden = trap("hart", "midden", "HEARTBEAT", [50_000, 100_000, 1_000_000]);
  const rechts = trap("lus-r", "rechts", "RIGHT LOOP", [25_000, 50_000, 100_000, 500_000], pot);

  // ---------- Bumpers en groene doelen ----------
  const tik = k.telling("spel"), jet = k.telling("spel");
  k.bij(["b1", "b2", "b3"], () => {
    k.bonus();
    waarde.n = Math.min(8_000_000, waarde.n + 10_000);
    if (++tik.n < 10 * Math.min(4, jet.n + 1)) return;
    tik.n = 0;
    const i = Math.min(3, jet.n++);
    k.prijs(`JETS LEVEL ${i + 1}`, [25_000, 50_000, 100_000, 500_000][i], "win");
  });
  k.lamp(id("jets", 4), (i) => (i < jet.n ? 1 : i === Math.min(3, jet.n) ? 2 : 0));
  const groen = k.rij({ lampen: GROEN, bij: GROEN, per: "bal", klaar: () => { k.bonusKeer++; g.cue("letters"); k.zeg(`BONUS ${k.bonusKeer}X`, undefined, true); } });

  k.wil(() => (miljard.is ? ["hart"] : jackpot.is ? ["wiel", "trap"] : ["trap", "hart", "lus-l", "lus-r", "wiel", ...GROEN]));
  return { ster, zetSter, fase, shuttle, bord, multi, groot, klein, waarde, jackpot, kracht, miljard, links, midden, rechts, rits, combo, groen, jet, tik, keren };
};
export type Staat = ReturnType<typeof spel>;

export const kast = maakKast<Staat>({
  slug: "pinbot",
  indeling: { ...indeling(stukken, lampen, mik), plunger: { x: 566, y: 1024, left: 548, min: 920, max: 1238 } }, mik,
  punten: { bumper: 10_000, sling: 1_000, doel: 5_000, baan: 0, helling: 0, gat: 0, spinner: 0, onder: 1_000 },
  namen: { trap: ["DE KOP", "THE HEAD"], wiel: ["ZIJBAAN", "SIDE LANE"], "lus-l": ["LINKER LUS", "LEFT LOOP"], hart: ["HARTSLAG", "HEARTBEAT"], "lus-r": ["RECHTER LUS", "RIGHT LOOP"], ...Object.fromEntries(GROEN.map((x) => [x, ["GROEN", "GREEN"] as const])) },
  spel, uitleg,
});
