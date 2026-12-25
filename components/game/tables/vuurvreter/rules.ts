// Vuurvreter: vijf fakkels aan, dan de muil in. Regels zoals op een kast met telrollen.
import type { Machine } from "../../engine";
import type { Ball, Rules, What } from "../../types";

const FAKKELS = ["a", "b", "c", "d", "e"];
const MUIL = [50, 100, 200, 300, 500, 1000];

export class VuurvreterRules implements Rules {
  torches = [false, false, false, false, false];
  /** De lampen van de bumpers springen bij elke tien punten naar de andere kant. */
  side = false;
  gate = false;
  /** Hoe lang de vuurvreter nog vuur spuwt, alleen voor het beeld. */
  breath = 0;
  private given = false;

  constructor(private g: Machine) {}

  newGame() {
    this.torches.fill(false);
    this.side = false;
    this.setGate(false);
  }

  newBall() {
    this.given = false;
    this.breath = 0;
  }

  get count() {
    return this.torches.filter(Boolean).length;
  }

  private setGate(open: boolean) {
    this.gate = open;
    this.g.gate("poort", !open);
  }

  private torch(i: number) {
    if (this.torches[i]) return;
    this.torches[i] = true;
    if (this.count === 5) { this.g.cue("letters"); this.g.show("DE MUIL IN"); }
  }

  hit(what: What, id: string, _b: Ball, dir: number): number {
    switch (what) {
      case "bumper": {
        const lit = this.lamp(`bumper-${id}`);
        if (!lit) this.side = !this.side;
        return lit ? 100 : 10;
      }
      case "sling":
        this.side = !this.side;
        return 10;
      case "target": {
        const i = FAKKELS.indexOf(id.slice(5)), fresh = !this.torches[i];
        this.torch(i);
        return fresh ? 100 : 50;
      }
      case "lane": {
        if (dir < 0) return 0;
        if (id === "uit-l") return this.count >= 4 ? 500 : 100;
        if (id === "uit-r") return 100;
        if (id.startsWith("in-")) return 50;
        this.torch(FAKKELS.indexOf(id.slice(6)));
        return 100;
      }
      default: return 0;
    }
  }

  open() {
    return true;
  }

  hole(id: string): number {
    const { g } = this;
    if (id !== "muil") { // de kuil die brandt steekt een fakkel aan, allebei openen ze de poort
      const lit = (id === "kuil-l") === this.side, dark = this.torches.indexOf(false);
      g.add(lit ? 200 : 50);
      if (lit && dark >= 0) this.torch(dark);
      if (!this.gate) this.setGate(true);
      this.side = !this.side;
      return 0.8;
    }
    const n = this.count, worth = MUIL[n];
    g.add(worth);
    this.breath = 1.1 + n * 0.25;
    g.show("MUIL", String(worth));
    g.cue(n > 3 ? "super" : "jackpot");
    if (n === 5) {
      this.torches.fill(false);
      if (!this.given) {
        this.given = true;
        g.extraBalls++;
        g.cue("extra");
        g.show("VRIJE BAL");
      }
    }
    return 1 + n * 0.2;
  }

  tick(dt: number) {
    this.breath = Math.max(0, this.breath - dt);
    // De bal is door de poort terug bij de plunjer: poort dicht.
    if (this.gate && this.g.balls.some((b) => b.x > this.g.layout.plunger.left + 6 && b.y > 880 && !b.onPlunger)) {
      this.setGate(false);
      this.g.show("TERUG");
    }
  }

  ballLost() {}

  /** Aan het eind van elke bal betaalt elke fakkel honderd. */
  bonus() {
    return this.count * 100;
  }

  lamp(id: string): number {
    const [kind, name] = id.split("-"), n = this.count;
    switch (kind) {
      case "fakkel": return this.torches[FAKKELS.indexOf(name)] ? 1 : 0;
      case "boven": return this.torches[FAKKELS.indexOf(name)] ? 0 : 1;
      case "muil": return n === +name ? 1 : 0;
      case "special": return n === 5 ? 2 : 0;
      case "uit": return n >= 4 ? 1 : 0;
      case "poort": return this.gate ? 1 : 0;
      case "kuil": return (name === "l") === this.side ? 1 : 0;
      case "bumper": return name === "b3" ? (n >= 3 ? 1 : 0) : (name === "b1" || name === "b5") === this.side ? 1 : 0;
      default: return 0;
    }
  }

  line() {
    return `BAL ${this.g.ballNr}`;
  }

  wants(): string[] {
    return this.count >= 3 ? ["muil"] : ["doel-d", "doel-e"];
  }
}
