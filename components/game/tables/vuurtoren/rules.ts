// De Vuurtoren: het licht draait langs zes schoten. Raak waar het schijnt en er komt een schip veilig binnen.
import type { Machine } from "../../engine";
import type { Ball, Rules, What } from "../../types";
import { DOELEN, type Shot, SHOTS } from "./layout";

const WIND = ["n", "o", "z", "w"], SOS = ["s1", "o2", "s3"], LICHT = ["l", "i", "c", "h", "t"].map((x) => `licht-${x}`);
const TURN = 5; // seconden dat het licht op een schot blijft staan
const nl = (n: number) => n.toLocaleString("nl-NL");
const million = (n: number) => (n % 1e6 ? nl(n) : `${n / 1e6} MILJOEN`);
type Goal = (typeof DOELEN)[number];

export class VuurtorenRules implements Rules {
  /** Op welk schot het licht nu staat, en waar het heen draait. */
  beam = 0;
  /** Waar de bundel echt is, voor het beeld: loopt vloeiend mee. */
  sweep = 0;
  /** Zo lang schijnt het licht extra breed. */
  wide = 0;
  ships = 0;
  fleet = [false, false, false, false, false, false];
  wind = 0;
  lanes = [false, false, false, false];
  sos = [false, false, false];
  goals: Record<Goal, boolean> = { storm: false, kolk: false, licht: false, sos: false };
  bonusX = 1;
  multi: "" | "storm" | "kolk" | "springtij" = "";
  /** Reddingsboot: het bedrag loopt terug tot je in de Haven bent. */
  rescue = 0;
  lockLit = true;
  boei = false;
  skill = -1;
  tide = { left: 0, hits: 0 };
  stats = { ships: 0, gusts: 0 };

  /** Zo lang blijft het licht nog op dit schot staan. */
  turn = TURN;
  private way = 1;
  back = 0;
  private launched = -1;
  private extra = { ships: false, points: false };
  private calm = 0; // de kolk staat even stil als hij een bal uitspuugt

  constructor(private g: Machine) {}

  newGame() {
    this.ships = 0;
    this.wind = 0;
    this.fleet.fill(false);
    this.sos.fill(false);
    this.goals = { storm: false, kolk: false, licht: false, sos: false };
    this.lockLit = true;
    this.extra = { ships: false, points: false };
    this.g.raise(...LICHT);
  }

  newBall() {
    const { g } = this;
    if (this.force < 12) this.wind = Math.min(9, this.wind); // de storm blijft hangen tussen twee ballen
    this.lanes.fill(false);
    this.bonusX = 1;
    this.multi = "";
    this.rescue = 0;
    this.wide = 0;
    this.boei = false;
    this.launched = -1;
    this.back = 0;
    this.calm = 0;
    this.stats = { ships: 0, gusts: 0 };
    this.skill = Math.floor(g.rng() * 4);
    g.fieldsOn.kolk = true;
    g.gate("wissel", true);
  }

  get force() {
    return Math.min(12, Math.floor(this.wind));
  }
  get allGoals() {
    return DOELEN.every((d) => this.goals[d]);
  }
  /** Schijnt het licht op dit schot? */
  lit(i: number) {
    return Math.abs(i - this.beam) <= (this.wide > 0 ? 1 : 0);
  }

  hit(what: What, id: string, _b: Ball, dir: number): number {
    const { g } = this;
    switch (what) {
      case "launch":
        if (id === "auto") g.gate("wissel", false);
        else this.launched = 0;
        return 0;
      case "flip":
        if (this.launched < 0 && g.waiting) return 0;
        if (id === "0") this.lanes.push(this.lanes.shift()!);
        else this.lanes.unshift(this.lanes.pop()!);
        return 0;
      case "bumper":
        this.blow(0.8);
        return 20_000 + 5_000 * this.force;
      case "spin":
        this.blow(0.17);
        return 10_000;
      case "sling": return 1_500;
      case "target": return id.startsWith("sos") ? this.help(id.slice(4)) : this.light();
      case "ramp": return this.shot(id as Shot);
      case "lane": return this.lane(id, dir);
      default: return 0;
    }
  }

  private blow(n: number) {
    const before = this.force;
    this.wind = Math.min(12.9, this.wind + n);
    if (this.force === before) return;
    this.stats.gusts++;
    if (this.force === 12 && !this.multi) {
      this.g.cue("mode");
      this.g.show("WINDKRACHT 12", "DRAAIKOLK", true, "water");
    }
  }

  private lane(id: string, dir: number): number {
    const { g } = this;
    if (id === "vaargeul" || id === "zeegat") return dir > 0 ? this.shot(id) : 0;
    if (dir < 0) return 0;
    if (id.startsWith("in-")) return 10_000;
    if (id.startsWith("uit-")) {
      if (this.boei) { // de reddingsboei brengt de bal terug
        this.boei = false;
        g.saveLeft = Math.max(g.saveLeft, 6);
      }
      return 50_000;
    }
    const i = WIND.indexOf(id.slice(5));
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
      this.lockLit = true;
      if (this.bonusX < 6) this.bonusX++;
      g.add(250_000);
      g.cue("letters");
      g.show("KOMPAS ROND", `BONUS X${this.bonusX}`);
    }
    return 10_000;
  }

  private endSkill() {
    this.skill = -1;
    this.g.gate("wissel", false);
  }

  private help(name: string): number {
    const { g } = this;
    this.sos[SOS.indexOf(name)] = true;
    if (this.sos.every(Boolean)) {
      this.sos.fill(false);
      this.boei = true;
      this.rescue = 4e6;
      g.cue("mode");
      g.show("SOS", "SNEL NAAR DE HAVEN", true, "flits");
    }
    return 25_000;
  }

  /** Valdoelen in de lichtkamer. */
  private light(): number {
    const { g } = this;
    if (LICHT.every((id) => g.isDown(id))) {
      this.goals.licht = true;
      this.wide = 45;
      this.back = 1.2;
      g.add(2e6);
      g.cue("letters");
      g.show("VOL LICHT", "2 MILJOEN", true, "flits");
      this.check();
    }
    return 50_000;
  }

  private shot(name: Shot): number {
    const { g } = this, i = SHOTS.indexOf(name), lit = this.lit(i);
    const base = name === "wenteltrap" || name === "golfbreker" ? 150_000 : 100_000;
    if (this.multi === "springtij") {
      const worth = lit ? 3e6 : 1e6;
      this.tide.hits += lit ? 2 : 1;
      g.add(worth);
      g.cue("jackpot");
      g.show(million(worth), `NOG ${Math.max(0, 20 - this.tide.hits)}`, true, "water");
      if (this.tide.hits >= 20) this.finish();
    } else if (this.multi) {
      const worth = (this.multi === "storm" ? 750_000 : 500_000) * (lit ? 2 : 1);
      g.add(worth);
      g.cue(lit ? "jackpot" : "gift");
      g.show(lit ? "JACKPOT" : "GOLF", million(worth), lit, "water");
    }
    if (lit) this.dock(i);
    return base + (lit ? 50_000 : 0);
  }

  /** Een schip loopt binnen, het licht draait door. */
  private dock(i: number) {
    const { g } = this;
    this.ships++;
    this.stats.ships++;
    const worth = Math.min(2_500_000, 500_000 + 100_000 * this.ships);
    if (this.multi !== "springtij") {
      g.add(worth);
      if (!this.multi) {
        g.cue("win");
        g.show("SCHIP BINNEN", nl(worth), false);
      }
    }
    this.fleet[i] = true;
    if (this.fleet.every(Boolean)) {
      this.fleet.fill(false);
      g.add(5e6);
      g.cue("super");
      g.show("HELE VLOOT", "5 MILJOEN", true, "water");
    }
    if (this.ships >= 8 && !this.extra.ships) {
      this.extra.ships = true;
      this.extraBall();
    }
    this.move();
  }

  private move() {
    if (this.beam + this.way < 0 || this.beam + this.way > 5) this.way *= -1;
    this.beam += this.way;
    this.turn = TURN;
  }

  extraBall() {
    this.g.extraBalls++;
    this.g.cue("extra");
    this.g.show("EXTRA BAL", undefined, true, "flits");
  }

  private check() {
    if (!this.allGoals || this.multi) return;
    this.g.cue("mode");
    this.g.show("SPRINGTIJ", "HAVEN", true, "water");
  }

  // ---------- Draaikolk en Haven ----------

  open(id: string): boolean {
    return id !== "draaikolk" || this.calm <= 0;
  }

  hole(id: string): number {
    const { g } = this;
    if (id === "val") return 0.02;
    g.add(this.shot(id as Shot));
    return id === "haven" ? this.harbour() : this.whirl();
  }

  private whirl(): number {
    const { g } = this;
    this.calm = 1;
    if (this.multi) return 0.6;
    if (this.force === 12) {
      this.start("storm", 2);
      g.show("STORM", "3 BALLEN", true, "water");
      return 2;
    }
    if (!this.lockLit) return 0.7;
    const n = (g.locked.draaikolk ?? 0) + 1;
    g.add(250_000);
    if (n < 3) {
      g.cue("lock");
      g.show(`BAL ${n} IN DE KOLK`, undefined, false, "ballen");
      g.gate("wissel", false);
      g.serve(1);
      g.protect(8);
      return -1;
    }
    this.lockLit = false;
    this.start("kolk", 0);
    g.release("draaikolk", 2, 2.6);
    g.show("DRAAIKOLK", "3 BALLEN", true, "water");
    return 1.8;
  }

  private start(what: "storm" | "kolk" | "springtij", serve: number) {
    const { g } = this;
    this.multi = what;
    if (what !== "springtij") this.goals[what] = true;
    this.rescue = 0;
    g.gate("wissel", false);
    if (serve) g.serve(serve, 15);
    else g.protect(15);
    g.cue("multiball");
  }

  private harbour(): number {
    const { g } = this;
    if (this.multi) return 0.6;
    if (this.rescue > 0) {
      const worth = Math.round(this.rescue / 10_000) * 10_000;
      this.rescue = 0;
      this.goals.sos = true;
      g.add(worth);
      g.cue("super");
      g.show("GERED", nl(worth), true, "water");
      this.check();
      return 1.4;
    }
    if (this.allGoals) {
      this.tide = { left: 75, hits: 0 };
      this.start("springtij", 3);
      g.show("SPRINGTIJ", "4 BALLEN", true, "water");
      return 2.4;
    }
    const dark = this.sos.indexOf(false), gifts: [string, () => void][] = [
      ["300.000", () => g.add(300_000)], ["WIND +3", () => this.blow(3)], ["LETTER", () => this.help(SOS[dark])],
    ];
    if (!this.lockLit) gifts.push(["KOLK OPEN", () => { this.lockLit = true; }]);
    if (!this.boei) gifts.push(["REDDINGSBOEI", () => { this.boei = true; }]);
    const [name, give] = gifts[Math.floor(g.rng() * gifts.length)];
    g.cue("gift");
    g.show("VANGST", name);
    give();
    return 1;
  }

  private finish() {
    const { g } = this;
    this.multi = "";
    this.goals = { storm: false, kolk: false, licht: false, sos: false };
    this.lockLit = true;
    g.add(40e6);
    g.cue("super");
    g.show("HAVEN VEILIG", "40 MILJOEN", true, "water");
  }

  // ---------- Tijd ----------

  tick(dt: number) {
    const { g } = this;
    if (this.launched >= 0 && this.skill >= 0 && (this.launched += dt) > 5) this.endSkill();
    if ((this.turn -= dt * (this.multi === "storm" ? 1.5 : 1)) <= 0) this.move();
    this.sweep += (this.beam - this.sweep) * Math.min(1, dt * 4);
    this.wide = Math.max(0, this.wide - dt);
    this.calm = Math.max(0, this.calm - dt);
    g.fieldsOn.kolk = this.calm <= 0;
    if (this.back > 0 && (this.back -= dt) <= 0) g.raise(...LICHT);
    if (this.force < 12) this.wind = Math.max(0, this.wind - dt * 0.03);
    const held = g.balls.length > 0 && g.balls.every((b) => b.held > 0 || b.onPlunger);
    if (this.rescue > 0 && !held) {
      this.rescue -= dt * 160_000;
      if (this.rescue < 400_000) {
        this.rescue = 0;
        g.cue("lose");
        g.show("TE LAAT");
      }
    }
    if (this.multi === "springtij" && !held && (this.tide.left -= dt) <= 0) {
      this.multi = "";
      this.goals = { storm: false, kolk: false, licht: false, sos: false };
      g.cue("lose");
      g.show("EB", `${this.tide.hits} GOLVEN`, true, "water");
    }
    if (!this.extra.points && g.phase === "playing" && g.score >= 40e6) {
      this.extra.points = true;
      this.extraBall();
    }
  }

  ballLost(left: number) {
    if (left > 1 || !this.multi || this.multi === "springtij") return;
    if (this.multi === "storm") this.wind = 0;
    this.multi = "";
    this.check();
  }

  bonus() {
    return (this.stats.ships * 100_000 + this.stats.gusts * 20_000) * this.bonusX;
  }

  lamp(id: string): number {
    const { g } = this, [kind, name] = id.split("-");
    switch (kind) {
      case "pijl": {
        const i = SHOTS.indexOf(name as Shot);
        if (this.lit(i)) return 1;
        if (name === "haven") return this.rescue > 0 || (this.allGoals && !this.multi) ? 3 : 0;
        if (name === "draaikolk") return this.force === 12 && !this.multi ? 3 : 0;
        return this.multi ? 2 : 0;
      }
      case "schip": return this.fleet[SHOTS.indexOf(name as Shot)] ? 1 : 0;
      case "wind": { const i = WIND.indexOf(name); return this.skill === i ? 3 : this.lanes[i] ? 1 : 0; }
      case "sos": return this.sos[SOS.indexOf(name)] ? 1 : this.rescue > 0 ? 3 : 0;
      case "licht": return g.isDown(id) || this.wide > 0 ? 1 : 0;
      case "slot": { const n = g.locked.draaikolk ?? 0; return this.multi === "kolk" ? 3 : +name <= n ? 1 : +name === n + 1 && this.lockLit && !this.multi ? 2 : 0; }
      case "doel": return this.goals[name as Goal] ? (this.multi === name ? 3 : 1) : 0;
      case "springtij": return this.multi === "springtij" ? 3 : this.allGoals ? 2 : 0;
      case "kracht": return this.force >= +name ? (this.force === 12 ? 2 : 1) : 0;
      case "x": return this.bonusX >= +name ? 1 : 0;
      case "boei": return this.boei ? 1 : 0;
      case "opnieuw": return g.saveLeft > 0 ? (g.saveLeft < 4 ? 3 : 1) : g.extraBalls > 0 ? 1 : 0;
      default: return 0;
    }
  }

  line() {
    if (this.multi === "springtij") return `SPRINGTIJ ${Math.ceil(this.tide.left)}  NOG ${20 - this.tide.hits}`;
    if (this.multi) return this.multi === "storm" ? "STORM" : "DRAAIKOLK";
    if (this.rescue > 0) return `HAVEN ${nl(Math.round(this.rescue / 10_000) * 10_000)}`;
    return `BAL ${this.g.ballNr}  SCHEPEN ${this.ships}`;
  }

  mood() {
    return this.multi ? 2 : this.rescue > 0 ? 1 : 0;
  }

  wants(): string[] {
    if (this.rescue > 0 || (this.allGoals && !this.multi)) return ["haven"];
    if (this.force === 12 && !this.multi) return ["draaikolk"];
    const lit = SHOTS.filter((_, i) => this.lit(i));
    return [...lit, "sos", "draaikolk", "wenteltrap"];
  }
}
