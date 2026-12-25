// Spelregels van Blus het vuur, volgens docs/kast-blus-het-vuur.md.
import type { Machine } from "../../engine";
import type { Ball, Rules, What } from "../../types";
import { inCellar, type Shot, SHOTS } from "./layout";

export const BRANDS = ["keuken", "zolder", "werkplaats", "kelder", "speelhal"] as const;
export type Brand = (typeof BRANDS)[number];
const AWARD: Record<Brand, number> = { keuken: 5e6, zolder: 6e6, werkplaats: 6e6, kelder: 7e6, speelhal: 8e6 };
const GOAL: Record<Brand, number> = { keuken: 5, zolder: 4, werkplaats: 40, kelder: 4, speelhal: 6 };
export const FUEGO = ["f", "u", "e", "g", "o"] as const;
const LANES = ["B", "L", "U", "S"], BANK = ["d", "e", "l"].map((x) => `del-${x}`);
const RAMPS: Shot[] = ["slang", "hydrant"];
const nl = (n: number) => n.toLocaleString("nl-NL");
const million = (n: number) => (n % 1e6 ? nl(n) : `${n / 1e6} MILJOEN`);

export class BlusRules implements Rules {
  tank = 0;
  heat = 0;
  flames = [0, 0, 0, 0, 0];
  letters = [false, false, false, false, false];
  lanes = [false, false, false, false];
  bonusX = 1;
  done = [false, false, false, false, false];
  next = 0;
  lit = true;
  brand: { name: Brand; index: number; time: number; got: number; hit: boolean[]; at: number } | null = null;
  multi: "" | "blussen" | "uitslaand" | "inferno" = "";
  times = 1;
  superReady = false;
  infernoTime = 0;
  /** Hoe vaak Inferno al gewonnen is: het vuur gaat dan harder. */
  round = 0;
  /** Seconden dat alle vlammen blauw zijn, na de redding. */
  saved = 0;
  kick = true;
  skill = -1;
  superSkill = 0;
  combo = { left: 0, n: 0, last: "" };
  stats = { flames: 0, ramps: 0, bumps: 0 };

  /** Seconden tot het vuur overslaat, tot D-E-L weer omhoog komt, en dat de nooduitgang nog open blijft. */
  spread = 0;
  bankBack = 0;
  extra = { brands: false, points: false };
  private launched = -1;
  kickOff = 0;

  constructor(private g: Machine) {}

  // ---------- Begin ----------

  newGame() {
    this.tank = 0;
    this.done.fill(false);
    this.letters.fill(false);
    this.next = 0;
    this.kick = true;
    this.round = 0;
    this.extra = { brands: false, points: false };
  }

  newBall() {
    const { g } = this;
    this.heat = 0;
    this.flames.fill(0);
    this.lanes.fill(false);
    this.bonusX = 1;
    this.lit = true;
    this.brand = null;
    this.multi = "";
    this.superReady = false;
    this.times = 1;
    this.saved = 0;
    this.superSkill = 0;
    this.bankBack = 0;
    this.kickOff = 0;
    this.launched = -1;
    this.combo = { left: 0, n: 0, last: "" };
    this.stats = { flames: 0, ramps: 0, bumps: 0 };
    this.skill = Math.floor(g.rng() * 4);
    g.raise(...BANK);
    g.gate("wissel", true);
  }

  get allDone() {
    return this.done.every(Boolean);
  }
  get heatLevel() {
    return Math.min(5, Math.floor(this.heat));
  }
  get bankDown() {
    return BANK.every((id) => this.g.isDown(id));
  }

  // ---------- Geraakt ----------

  hit(what: What, id: string, _b: Ball, dir: number): number {
    const { g } = this;
    switch (what) {
      case "launch": {
        if (id === "auto") { g.gate("wissel", false); return 0; }
        this.launched = 0;
        if (g.flippers[0].on) { // super skill shot: het klepje blijft open, de bal komt om de kast heen
          this.superSkill = 10;
          this.skill = -1;
          g.gate("wissel", false);
        }
        return 0;
      }
      case "flip":
        if (this.launched < 0 && g.waiting) return 0;
        if (id === "0") this.lanes.push(this.lanes.shift()!);
        else this.lanes.unshift(this.lanes.pop()!);
        return 0;
      case "bumper":
        this.stats.bumps++;
        this.heat = Math.min(5.9, this.heat + 0.12);
        this.cool();
        return 25_000 + 5_000 * this.heatLevel;
      case "spin":
        this.water(1);
        this.cool();
        return 7_500;
      case "sling":
        if (!this.brand && !this.multi) this.choose();
        return 1_110;
      case "target": return this.target(id);
      case "ramp": return this.shot(id as Shot);
      case "lane": return this.lane(id, dir);
      default: return 0;
    }
  }

  private lane(id: string, dir: number): number {
    if (id === "ladder" || id === "sirene") return dir > 0 ? this.shot(id) : 0;
    if (id.startsWith("in-")) return dir > 0 ? 10_000 : 0;
    if (id.startsWith("uit-")) return dir > 0 ? 50_000 : 0;
    const i = LANES.indexOf(id.slice(5)), { g } = this;
    if (this.skill >= 0) {
      if (this.skill === i) {
        g.add(1e6);
        g.cue("skill");
        g.show("SKILL SHOT", "1 MILJOEN", true, "flits");
      }
      this.endSkill();
    }
    this.lanes[i] = true;
    if (this.lanes.every(Boolean)) {
      this.lanes.fill(false);
      if (this.bonusX < 6) this.bonusX++;
      g.add(250_000);
      g.cue("letters");
      g.show("BLUS", `BONUS X${this.bonusX}`);
    }
    return 10_000;
  }

  private endSkill() {
    this.skill = -1;
    this.g.gate("wissel", false);
  }

  private target(id: string): number {
    const { g } = this;
    if (id.startsWith("del-")) {
      if (this.bankDown) {
        g.cue("bank");
        if (this.brand?.name === "kelder") this.brand.got = 3;
        else if (!this.multi) g.show("KELDER OPEN", `BAL ${(g.locked.kelder ?? 0) + 1}`);
      } else if (this.brand?.name === "kelder") this.brand.got = BANK.filter((x) => g.isDown(x)).length;
      return 40_000;
    }
    const i = FUEGO.indexOf(id.slice(6) as (typeof FUEGO)[number]);
    this.letters[i] = true;
    if (this.letters.every(Boolean)) {
      this.letters.fill(false);
      this.kick = true;
      this.lit = true;
      g.add(500_000);
      g.cue("letters");
      g.show("FUEGO", this.allDone ? "INFERNO KLAAR" : "NOODUITGANG OPEN", true, "vuur");
    }
    return 20_000;
  }

  /** Een van de vijf hoofdschoten is raak. */
  private shot(name: Shot): number {
    const { g } = this, i = SHOTS.indexOf(name), ramp = RAMPS.includes(name);
    if (this.superSkill > 0) {
      if (name === "slang") {
        g.add(2_500_000);
        g.cue("skill");
        g.show("SUPER SKILL", "2.500.000", true, "flits");
      }
      this.superSkill = 0;
    }
    if (ramp) this.ramp(name);
    const points = Math.round(((ramp ? 150_000 : 100_000) * (1 + 0.2 * this.heatLevel)) / 1000) * 1000;
    const burning = this.flames[i] > 0;
    if (burning) {
      this.flames[i]--;
      if (this.multi === "blussen") this.jackpot(1e6 * this.times);
      else {
        g.cue("water");
        g.add(this.multi === "inferno" ? 1e6 : 100_000);
      }
      if (!this.flames[i]) {
        this.stats.flames++;
        if (this.multi !== "blussen") g.add(150_000);
        if (this.multi !== "blussen" && this.brand?.name !== "speelhal") g.show("VUUR UIT", undefined, false, "water");
      }
    }
    if (this.multi === "uitslaand" && ramp) this.jackpot(1e6 * this.times);
    if (this.multi === "blussen" && !this.superReady && this.flames.every((f) => !f)) {
      this.superReady = true;
      g.show("SUPERJACKPOT", "VUURHAARD");
    }
    if (this.multi === "inferno" && this.flames.every((f) => !f)) this.rescue();
    if (this.brand) this.progress(name, i);
    return points;
  }

  private ramp(name: Shot) {
    const { g, combo } = this;
    this.stats.ramps++;
    this.water(20);
    if (combo.left > 0) {
      combo.n++;
      const worth = 250_000 + 250_000 * combo.n;
      g.add(worth);
      g.show(`COMBO ${combo.n + 1}`, nl(worth));
    } else combo.n = 0;
    combo.left = 4;
    combo.last = name;
  }

  private water(percent: number) {
    if (this.tank >= 100 || this.multi === "blussen") return;
    this.tank = Math.min(100, this.tank + percent);
    if (this.tank >= 100) {
      this.g.cue("water");
      this.g.show("TANK VOL", "VUURHAARD", true, "water");
    }
  }

  private jackpot(points: number) {
    this.g.add(points);
    this.g.cue("jackpot");
    this.g.show("JACKPOT", million(points), true, "water");
  }

  // ---------- Branden ----------

  private choose() {
    for (let k = 1; k <= 5; k++) if (!this.done[(this.next + k) % 5]) { this.next = (this.next + k) % 5; return; }
  }

  startBrand(index = this.next) {
    const { g } = this, name = BRANDS[index];
    this.lit = false;
    this.brand = { name, index, time: 45, got: 0, hit: [false, false, false, false, false], at: Math.floor(g.rng() * 5) };
    this.spread = 7;
    this.flames.fill(name === "keuken" ? 1 : 0);
    if (name === "zolder") this.flames[1] = 2;
    if (name === "werkplaats") this.flames[0] = 2;
    if (name === "kelder") { this.flames[2] = 1; g.raise(...BANK); }
    if (name === "speelhal") this.flames[this.brand.at] = 2;
    g.cue("mode");
    g.show(name.toUpperCase(), { keuken: "RAAK ALLES", zolder: "HELLINGEN OM EN OM", werkplaats: "BUMPERS EN SPINNER", kelder: "D-E-L EN DE KELDER", speelhal: "VOLG HET VUUR" }[name], true, "vuur");
  }

  /** Bumpers en spinner koelen de motor in de werkplaats. */
  private cool() {
    if (this.brand?.name !== "werkplaats") return;
    this.brand.got++;
    if (this.brand.got >= GOAL.werkplaats) this.win();
  }

  private progress(name: Shot, i: number) {
    const b = this.brand!;
    if (b.name === "keuken" && !b.hit[i]) {
      b.hit[i] = true;
      b.got++;
    } else if (b.name === "zolder" && name === RAMPS[b.got % 2]) {
      b.got++;
      for (const r of RAMPS) this.flames[SHOTS.indexOf(r)] = 0;
      this.flames[SHOTS.indexOf(RAMPS[b.got % 2])] = 2;
    } else if (b.name === "speelhal" && i === b.at) {
      b.got++;
      this.flames[i] = 0;
      b.at = (i + 1 + Math.floor(this.g.rng() * 4)) % 5;
      this.flames[b.at] = 2;
    } else return;
    if (b.got >= GOAL[b.name]) this.win();
    else this.g.show("RAAK", `NOG ${GOAL[b.name] - b.got}`, false, "water");
  }

  private win() {
    const { g } = this, b = this.brand!;
    this.done[b.index] = true;
    this.endBrand();
    g.add(AWARD[b.name]);
    g.cue("win");
    g.show("GEBLUST", million(AWARD[b.name]), true, "water");
    if (this.allDone) {
      this.lit = true;
      g.show("INFERNO", "VUURHAARD", true, "vuur");
    }
    if (!this.extra.brands && this.done.filter(Boolean).length === 2) {
      this.extra.brands = true;
      this.extraBall();
    }
  }

  private lose() {
    this.endBrand();
    this.g.cue("lose");
    this.g.show("VERLOREN", undefined, true, "vuur");
  }

  private endBrand() {
    const b = this.brand!;
    this.brand = null;
    if (this.multi !== "blussen") this.flames.fill(0);
    if (b.name === "kelder") this.bankBack = 1.2;
    this.choose();
  }

  extraBall() {
    this.g.extraBalls++;
    this.g.cue("extra");
    this.g.show("EXTRA BAL", undefined, true, "flits");
  }

  // ---------- Vuurhaard, Kelder en Nooduitgang ----------

  open(id: string): boolean {
    if (id === "nooduitgang") return this.kick || this.kickOff > 0;
    return true;
  }

  hole(id: string): number {
    if (id === "nooduitgang") {
      if (this.kick) { this.kick = false; this.kickOff = 1.5; }
      this.g.show("NOODUITGANG");
      return 0.25;
    }
    return id === "haard" ? this.hearth() : this.cellar();
  }

  private hearth(): number {
    const { g } = this, burning = this.flames[2] > 0, brand = this.brand, got = brand?.got ?? 0;
    const points = this.shot("haard");
    g.add(points);
    if (this.multi === "blussen" && this.superReady && !burning) {
      this.superReady = false;
      const worth = 5e6 * this.times;
      g.add(worth);
      g.cue("super");
      g.show("SUPERJACKPOT", million(worth), true, "water");
      this.times = Math.min(3, this.times + 1);
      this.flames.fill(2);
      return 1.6;
    }
    if (this.multi) return 0.5;
    if (brand) return burning || brand.got > got || !this.brand ? 0.6 : this.gift();
    if (this.allDone && this.lit) return this.startInferno();
    if (this.tank >= 100) return this.startBlussen();
    if (this.lit) {
      this.startBrand();
      return 1.8;
    }
    return this.gift();
  }

  private cellar(): number {
    const { g } = this;
    if (this.multi === "uitslaand") {
      this.times = Math.min(4, this.times * 2);
      g.cue("super");
      g.show("KELDER", `JACKPOT X${this.times}`, true, "vuur");
      return 0.7;
    }
    if (this.brand?.name === "kelder") {
      this.win();
      return 1;
    }
    if (this.multi) return 0.5;
    const n = (g.locked.kelder ?? 0) + 1;
    g.add(250_000);
    this.bankBack = 0.8;
    if (n < 3) {
      g.cue("lock");
      g.show(`BAL ${n} VAST`, undefined, false, "ballen");
      g.gate("wissel", false);
      g.serve(1);
      g.protect(8);
      return -1;
    }
    this.multi = "uitslaand";
    this.times = 1;
    this.bankBack = 0;
    g.release("kelder", 2, 2.6);
    g.protect(14);
    g.cue("multiball");
    g.show("UITSLAANDE BRAND", "3 BALLEN", true, "vuur");
    return 1.8;
  }

  private startBlussen(): number {
    const { g } = this;
    this.multi = "blussen";
    this.tank = 0;
    this.times = 1;
    this.superReady = false;
    this.flames.fill(2);
    g.gate("wissel", false);
    g.serve(2, 15);
    g.cue("multiball");
    g.show("BLUSSEN", "3 BALLEN", true, "water");
    return 2;
  }

  private startInferno(): number {
    const { g } = this;
    this.multi = "inferno";
    this.lit = false;
    this.infernoTime = 90;
    this.spread = 8;
    this.flames.fill(3);
    g.gate("wissel", false);
    g.serve(3, 20);
    g.cue("multiball");
    g.show("INFERNO", "BLUS ALLES", true, "vuur");
    return 2.4;
  }

  /** Alles is uit: Del Fuego is gered. */
  private rescue() {
    const { g } = this;
    this.multi = "";
    this.infernoTime = 0;
    this.done.fill(false);
    this.next = 0;
    this.round++;
    this.saved = 10;
    this.lit = true;
    g.add(50e6);
    g.cue("super");
    g.show("DEL FUEGO GERED", "50 MILJOEN", true, "water");
  }

  /** De kluis: een cadeau als er niets anders klaarstaat. */
  private gift(): number {
    const { g } = this, dark = this.letters.flatMap((on, i) => (on ? [] : [i]));
    const gifts: [string, () => void][] = [["500.000", () => g.add(500_000)]];
    if (this.tank < 100) gifts.push(["WATER", () => this.water(30)]);
    if (dark.length > 1) gifts.push(["LETTER", () => { this.letters[dark[Math.floor(g.rng() * dark.length)]] = true; }]);
    if (this.brand) gifts.push(["15 SECONDEN", () => { if (this.brand) this.brand.time += 15; }]);
    if (!this.kick) gifts.push(["NOODUITGANG OPEN", () => { this.kick = true; }]);
    const [name, give] = gifts[Math.floor(g.rng() * gifts.length)];
    g.cue("gift");
    g.show("KLUIS", name);
    give();
    return 1.1;
  }

  // ---------- Tijd ----------

  tick(dt: number) {
    const { g } = this;
    if (this.launched >= 0 && this.skill >= 0 && (this.launched += dt) > 5) this.endSkill();
    this.superSkill = Math.max(0, this.superSkill - dt);
    this.saved = Math.max(0, this.saved - dt);
    this.kickOff = Math.max(0, this.kickOff - dt);
    this.combo.left = Math.max(0, this.combo.left - dt);
    this.heat = Math.max(0, this.heat - dt * 0.03);
    if (this.bankBack > 0 && (this.bankBack -= dt) <= 0) {
      if (g.balls.some(inCellar)) this.bankBack = 0.2; // niet dichtdoen achter een bal
      else g.raise(...BANK);
    }
    if (!this.extra.points && g.phase === "playing" && g.score >= 30e6) {
      this.extra.points = true;
      this.extraBall();
    }
    const held = g.balls.length > 0 && g.balls.every((b) => b.held > 0 || b.onPlunger);
    if (held) return; // de tijd staat stil zolang er niemand kan spelen
    if (this.brand) {
      this.brand.time -= dt;
      if (this.brand.time <= 0) this.lose();
      else this.blaze(dt);
    }
    if (this.multi === "inferno") {
      this.infernoTime -= dt;
      this.blaze(dt);
      if (this.infernoTime <= 0) {
        this.multi = "";
        this.flames.fill(0);
        g.cue("lose");
        g.show("TE LAAT", undefined, true, "vuur");
      }
    }
  }

  /** Het vuur slaat over naar een schot naast een schot dat al brandt. */
  private blaze(dt: number) {
    this.spread -= dt * (1 + 0.18 * this.heatLevel + 0.35 * this.round);
    if (this.spread > 0) return;
    this.spread = this.multi === "inferno" ? 6 : 7.5;
    const room = this.flames.flatMap((f, i) => (f < 3 && ((this.flames[i - 1] ?? 0) > 0 || (this.flames[i + 1] ?? 0) > 0) ? [i] : []));
    if (!room.length) return;
    this.flames[room[Math.floor(this.g.rng() * room.length)]]++;
    this.g.cue("spread");
    if (this.brand && this.flames.every((f) => f === 3)) this.lose();
  }

  ballLost(left: number) {
    if (left > 1 || !this.multi) return;
    if (this.multi === "inferno") return; // de klok beslist, niet het aantal ballen
    if (this.multi === "uitslaand") this.bankBack = 0.5;
    if (this.multi === "blussen") this.flames.fill(0);
    this.multi = "";
    this.superReady = false;
    this.times = 1;
  }

  bonus() {
    const { flames, ramps, bumps } = this.stats;
    return (flames * 50_000 + ramps * 25_000 + bumps * 5_000) * this.bonusX;
  }

  // ---------- Lampen en scherm ----------

  /** Wat de Vuurhaard nu oplevert. */
  get ready(): "" | "inferno" | "blussen" | "super" | "brand" {
    if (this.multi) return this.superReady ? "super" : "";
    if (this.brand) return "";
    if (this.allDone && this.lit) return "inferno";
    if (this.tank >= 100) return "blussen";
    return this.lit ? "brand" : "";
  }

  lamp(id: string): number {
    const { g, brand } = this, [kind, name] = id.split("-"), i = SHOTS.indexOf(name as Shot);
    switch (kind) {
      case "blus": {
        const lane = LANES.indexOf(name);
        return this.skill === lane ? 3 : this.lanes[lane] ? 1 : 0;
      }
      case "fuego": return this.letters[FUEGO.indexOf(name as "f")] ? 1 : 0;
      case "del": return g.isDown(id) ? 1 : brand?.name === "kelder" ? 3 : 0;
      case "brand": {
        const n = BRANDS.indexOf(name as Brand);
        return brand?.index === n ? 3 : this.done[n] ? 1 : n === this.next && this.lit && !this.multi && !brand && !this.allDone ? 2 : 0;
      }
      case "inferno": return this.multi === "inferno" ? 3 : this.allDone ? (this.lit ? 2 : 1) : 0;
      case "tank": return this.tank >= +name ? (this.tank >= 100 ? 2 : 1) : 0;
      case "x": return this.bonusX >= +name ? 1 : 0;
      case "slot": {
        const n = g.locked.kelder ?? 0;
        return this.multi === "uitslaand" ? 3 : +name <= n ? 1 : +name === n + 1 && this.bankDown && !this.multi ? 2 : 0;
      }
      case "kelder": return this.multi === "uitslaand" || (brand?.name === "kelder" && this.bankDown) ? 3 : this.bankDown && !this.multi ? 2 : 0;
      case "nood": return this.kick ? 1 : this.kickOff > 0 ? 3 : 0;
      case "in": return g.flash[id] > 0 ? 1 : 0;
      case "vlam": return this.saved ? 1 : this.flames[i] ? 2 : 0;
      // Een pijl zegt altijd: hier moet de bal heen.
      case "pijl": {
        if (this.superSkill > 0) return name === "slang" ? 3 : 0;
        if (this.combo.left > 0 && RAMPS.includes(name as Shot) && this.combo.last !== name) return 3;
        if (this.multi === "uitslaand") return RAMPS.includes(name as Shot) ? 3 : 0;
        if (brand?.name === "keuken") return brand.hit[i] ? 0 : 2;
        if (this.flames[i]) return 2;
        if (name === "haard") return this.ready ? 3 : 0;
        return RAMPS.includes(name as Shot) && !this.multi && !brand && this.tank < 100 ? 1 : 0;
      }
      // Wat de Vuurhaard geeft als de bal er nu in valt.
      case "klaar": {
        const now = { blussen: ["blussen", "super"], brand: ["brand", "inferno"] }[name];
        if (now) return now.includes(this.ready) ? 2 : 0;
        return name === "extra" ? (g.extraBalls > 0 ? 1 : 0) : !this.multi && !brand && !this.ready ? 1 : 0;
      }
      case "opnieuw": return g.saveLeft > 0 ? (g.saveLeft < 4 ? 3 : 1) : g.extraBalls > 0 ? 1 : 0;
      default: return 0;
    }
  }

  line(): string {
    if (this.multi === "inferno") return `INFERNO ${Math.ceil(this.infernoTime)}`;
    if (this.multi === "blussen") return this.superReady ? "SUPERJACKPOT" : `BLUSSEN X${this.times}`;
    if (this.multi) return `UITSLAANDE BRAND X${this.times}`;
    if (this.brand) return `${this.brand.name.toUpperCase()} ${Math.ceil(this.brand.time)}  NOG ${GOAL[this.brand.name] - this.brand.got}`;
    return `BAL ${this.g.ballNr}  TANK ${Math.floor(this.tank)}`;
  }

  mood() {
    return this.multi ? 2 : this.brand ? 1 : 0;
  }

  wants(): string[] {
    if (this.superSkill > 0) return ["slang"];
    const burning = SHOTS.filter((_, i) => this.flames[i] > 0).sort((a, b) => this.flames[SHOTS.indexOf(b)] - this.flames[SHOTS.indexOf(a)]);
    if (this.multi === "uitslaand") return ["hydrant", "slang", "del"];
    if (this.superReady) return ["haard"];
    if (this.multi) return burning;
    if (this.brand) {
      if (this.brand.name === "werkplaats") return ["ladder"];
      if (this.brand.name === "kelder") return ["del"];
      if (this.brand.name === "zolder") return [RAMPS[this.brand.got % 2]];
      if (this.brand.name === "speelhal") return [SHOTS[this.brand.at]];
      return SHOTS.filter((_, i) => !this.brand!.hit[i]);
    }
    if (this.ready) return ["haard"];
    return this.bankDown ? ["del"] : ["fuego", "del", "slang", "hydrant"];
  }
}
