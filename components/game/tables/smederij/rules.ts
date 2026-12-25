// De Smederij: smeed het ijzer als het heet is. Regels in de stijl van begin jaren 80.
import type { Machine } from "../../engine";
import type { Ball, Rules, What } from "../../types";

const LETTERS = ["i", "j", "z", "e", "r"], BLOKKEN = ["blok-1", "blok-2", "blok-3"];
const SPIN = [200, 400, 1_000, 2_000, 3_000], KEER = [1, 2, 3, 5];
const nl = (n: number) => n.toLocaleString("nl-NL");

export class SmederijRules implements Rules {
  /** Seconden dat het ijzer nog heet is: alles op IJZER telt driedubbel. */
  heat = 0;
  /** Hoe vaak IJZER al om is. */
  bars = 0;
  at = 0;
  bonusCount = 0;
  keer = 0;
  /** Twee ballen is dubbel, drie ballen is driedubbel. */
  times = 1;
  sparks = [false, false];
  extraLit = false;
  special = false;
  swap = false;
  skill = false;

  private back = { ijzer: 0, blok: 0 };

  constructor(private g: Machine) {}

  newGame() {
    this.bars = 0;
    this.extraLit = this.special = this.swap = false;
    this.g.raise(...LETTERS.map((l) => `ijzer-${l}`), ...BLOKKEN);
  }

  newBall() {
    this.heat = 0;
    this.bonusCount = 1;
    this.keer = 0;
    this.times = 1;
    this.sparks = [false, false];
    this.skill = true;
    // Wat om is blijft om, ook bij de volgende bal
    this.at = Math.max(0, LETTERS.findIndex((l) => !this.g.isDown(`ijzer-${l}`)));
  }

  get hot() {
    return this.heat > 0;
  }
  get ovenOpen() {
    return BLOKKEN.every((b) => this.g.isDown(b));
  }

  private grow(n = 1) {
    this.bonusCount = Math.min(70, this.bonusCount + n);
  }

  hit(what: What, id: string, _b: Ball, dir: number): number {
    const k = this.times;
    switch (what) {
      case "bumper": return (this.sparks.every(Boolean) ? 1_000 : 300) * k;
      case "sling":
        this.swap = !this.swap;
        return 100 * k;
      case "spin": return SPIN[Math.min(4, this.bars)] * k;
      case "target": return this.target(id) * k;
      case "lane": return this.lane(id, dir) * k;
      default: return 0;
    }
  }

  private target(id: string): number {
    const { g } = this, [kind, name] = id.split("-");
    this.grow();
    if (kind === "vonk") {
      this.sparks[+name - 1] = true;
      return 500;
    }
    if (kind === "blok") {
      if (this.ovenOpen) { g.cue("bank"); g.show("OVEN OPEN"); }
      return 2_000;
    }
    const lit = LETTERS[this.at] === name;
    const worth = (lit ? 5_000 : 1_000) * (this.hot ? 3 : 1);
    if (lit && this.hot) g.show("RAAK", nl(worth * this.times));
    this.forge();
    return worth;
  }

  /** Kijkt welke letter nu aan de beurt is, en of de staaf klaar is. */
  private forge() {
    const { g } = this, up = LETTERS.filter((l) => !g.isDown(`ijzer-${l}`));
    if (up.length) {
      this.at = LETTERS.indexOf(up[0]);
      return;
    }
    this.bars++;
    this.back.ijzer = 0.9;
    this.at = 0;
    const worth = Math.min(5, this.bars) * 10_000 * (this.hot ? 3 : 1) * this.times;
    g.add(worth);
    g.cue("letters");
    g.show("IJZER", nl(worth), true);
    if (this.bars === 2) { this.extraLit = true; g.show("EXTRA BAL BRANDT"); }
    if (this.bars >= 4) this.special = true;
  }

  private lane(id: string, dir: number): number {
    const { g } = this, [kind, name] = id.split("-");
    if (kind === "ster") { this.grow(); return 500; }
    if (dir < 0) return 0;
    if (kind === "in") return 1_000;
    if (kind === "uit") {
      const left = name === "l";
      if (this.extraLit && left !== this.swap) {
        this.extraLit = false;
        g.extraBalls++;
        g.cue("extra");
        g.show("EXTRA BAL", undefined, true);
      } else if (this.special && left === this.swap) {
        this.special = false;
        g.add(100_000);
        g.cue("super");
        g.show("SPECIAAL", "100.000", true);
      }
      return 5_000;
    }
    const lit = +name === this.keer; // de baan die brandt zet de bonus een stap hoger
    if (lit && this.keer < 3) {
      this.keer++;
      g.cue("bank");
      if (this.skill) { g.add(20_000); g.cue("skill"); g.show("SKILL SHOT", "20.000", true); }
      else g.show(`BONUS X${KEER[this.keer]}`);
    }
    this.skill = false;
    return lit ? 3_000 : 1_000;
  }

  open() {
    return true;
  }

  hole(id: string): number {
    const { g } = this, locks = g.locked.oven ?? 0;
    this.grow(2);
    if (id === "oven") {
      this.heat = 20;
      this.back.blok = 0.8;
      g.add(10_000 * this.times);
      g.cue("mode");
      if (this.times > 1 || locks >= 2) {
        g.show("HEET IJZER", "X3", true);
        return 1;
      }
      g.cue("lock");
      g.show("HEET IJZER", `BAL ${locks + 1} VAST`, true);
      g.serve(1);
      g.protect(6);
      return -1;
    }
    if (locks > 0 && this.times === 1) {
      this.times = locks + 1;
      g.release("oven", locks, 1.4);
      g.protect(10);
      g.cue("multiball");
      g.show("SMEDEN", `ALLES X${this.times}`, true);
      return 1.6;
    }
    // Slag op het aambeeld: de letter die brandt valt om
    const name = `ijzer-${LETTERS[this.at]}`;
    if (!g.isDown(name)) {
      g.drop(name);
      g.cue("jackpot");
      g.add((this.hot ? 15_000 : 5_000) * this.times);
      this.forge();
    }
    return 0.7;
  }

  tick(dt: number) {
    const { g, back } = this;
    this.heat = Math.max(0, this.heat - dt);
    if (back.ijzer > 0 && (back.ijzer -= dt) <= 0) g.raise(...LETTERS.map((l) => `ijzer-${l}`));
    if (back.blok > 0 && (back.blok -= dt) <= 0) g.raise(...BLOKKEN);
  }

  ballLost(left: number) {
    if (this.times > 1) this.times = Math.max(1, Math.min(this.times, left));
  }

  bonus() {
    return this.bonusCount * 1_000 * KEER[this.keer];
  }

  lamp(id: string): number {
    const { g } = this, [kind, name] = id.split("-"), n = +name;
    switch (kind) {
      case "baan": return n < this.keer ? 1 : n === this.keer ? 2 : 0;
      case "ijzer": return g.isDown(id) ? 0 : LETTERS[this.at] === name ? (this.hot ? 3 : 2) : 0;
      case "blok": return g.isDown(id) ? 1 : 0;
      case "slot": return name === "oven" ? (this.ovenOpen ? 2 : 0) : (g.locked.oven ?? 0) > 0 && this.times === 1 ? 3 : 0;
      case "schoorsteen": case "blaasbalg": return this.bars > 0 ? (this.bars > 2 ? 2 : 1) : 0;
      case "bonus": {
        if (n === 40) return this.bonusCount >= 40 ? 1 : 0;
        if (n === 20) return this.bonusCount % 40 >= 20 || this.bonusCount >= 60 ? 1 : 0;
        const rest = this.bonusCount % 20 || (this.bonusCount ? 20 : 0);
        return rest === n || (rest > 10 && (n === 10 || rest - 10 === n)) ? 1 : 0;
      }
      case "keer": return this.times >= n ? (this.times === n ? 2 : 1) : 0;
      case "vonk": return this.sparks[n - 1] ? 1 : 0;
      case "ster": return 1;
      case "extra": return this.extraLit && !this.swap ? 2 : 0;
      case "speciaal": return this.extraLit && this.swap ? 2 : this.special && !this.swap ? 2 : 0;
      case "opnieuw": return g.extraBalls > 0 || g.saveLeft > 0 ? 1 : 0;
      case "bumper": return this.sparks.every(Boolean) ? 1 : 0;
      default: return 0;
    }
  }

  line() {
    if (this.hot) return `HEET IJZER ${Math.ceil(this.heat)}`;
    if (this.times > 1) return `ALLES X${this.times}`;
    return `BAL ${this.g.ballNr}  BONUS ${this.bonusCount}X${KEER[this.keer]}`;
  }

  mood() {
    return this.times > 1 ? 2 : this.hot ? 1 : 0;
  }

  wants(): string[] {
    if ((this.g.locked.oven ?? 0) > 0 && this.times === 1) return ["aambeeld"];
    if (this.hot) return ["ijzer", "aambeeld"];
    return this.ovenOpen ? ["oven"] : ["oven", "ijzer", "schoorsteen"];
  }
}
