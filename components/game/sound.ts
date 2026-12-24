import type { GameEvent } from "./engine";

/** Alle geluiden worden ter plekke gemaakt, er hoeven geen bestanden te laden. */
export class Sound {
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private last = new Map<string, number>();
  muted = false;

  wake() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.out = this.ctx.createGain();
      this.out.gain.value = 0.22;
      this.out.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  close() {
    void this.ctx?.close();
    this.ctx = null;
  }

  private tone(from: number, to: number, length: number, type: OscillatorType = "square", volume = 1, delay = 0) {
    if (!this.ctx || !this.out) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + length);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + length);
    osc.connect(gain).connect(this.out);
    osc.start(t);
    osc.stop(t + length);
  }

  private tune(notes: number[], step: number, type: OscillatorType = "sawtooth") {
    notes.forEach((n, i) => this.tone(n, n, step * 1.6, type, 0.7, i * step));
  }

  react(events: GameEvent[]) {
    if (this.muted || !this.ctx) return;
    for (const e of events) {
      const key = e.type === "hit" ? e.what : e.type;
      const now = this.ctx.currentTime;
      if (now - (this.last.get(key) ?? -1) < 0.045) continue;
      this.last.set(key, now);
      switch (key) {
        case "bumper": this.tone(220, 70, 0.13, "square"); this.tone(880, 440, 0.09, "triangle", 0.8); break;
        case "sling": this.tone(320, 110, 0.09, "square", 0.8); break;
        case "target": this.tone(660, 990, 0.12, "square", 0.6); break;
        case "spin": [0, 1, 2, 3].forEach((i) => this.tone(1200, 900, 0.03, "square", 0.3, i * 0.05)); break;
        case "lane": this.tune([784, 1047], 0.06, "triangle"); break;
        case "flip": this.tone(130, 55, 0.06, "square", 0.55); break;
        case "wall": this.tone(170, 110, 0.03, "triangle", 0.4); break;
        case "launch": this.tone(90, 900, 0.35, "sawtooth", 0.5); break;
        case "saucer": this.tone(300, 1200, 0.3, "triangle", 0.8); break;
        case "nudge": this.tone(80, 45, 0.12, "sine", 1.2); break;
        case "bank": this.tune([523, 659, 784, 1047], 0.07, "square"); break;
        case "fuego": this.tune([392, 523, 659, 784, 1047, 1319], 0.08); break;
        case "multiball": this.tune([196, 233, 294, 349, 392, 466, 587, 698], 0.09); break;
        case "jackpot": this.tune([1047, 1319, 1568, 1319, 1568, 2093], 0.07, "square"); break;
        case "extra": this.tune([659, 784, 988, 1319], 0.12, "square"); break;
        case "drain": this.tone(420, 60, 0.7, "sawtooth", 0.6); break;
        case "tilt": this.tone(110, 40, 1, "sawtooth", 1); break;
        case "over": this.tune([523, 494, 440, 392, 330], 0.16, "triangle"); break;
      }
    }
  }
}
