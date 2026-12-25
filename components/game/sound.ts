import type { Cue, GameEvent } from "./types";

type Kind = "dots" | "segmenten" | "rollen";
const TUNES: Partial<Record<Cue, { notes: number[]; step: number; type: OscillatorType }>> = {
  start: { notes: [262, 330, 392, 523], step: 0.08, type: "sawtooth" },
  bank: { notes: [523, 659, 784, 1047], step: 0.07, type: "square" },
  letters: { notes: [392, 523, 659, 784, 1047], step: 0.07, type: "square" },
  mode: { notes: [147, 147, 175, 196, 233, 294], step: 0.11, type: "sawtooth" },
  win: { notes: [392, 523, 659, 784, 659, 784, 1047, 1319], step: 0.09, type: "square" },
  lose: { notes: [330, 311, 294, 247, 196], step: 0.14, type: "sawtooth" },
  multiball: { notes: [196, 233, 294, 349, 392, 466, 587, 698, 784], step: 0.085, type: "sawtooth" },
  jackpot: { notes: [1047, 1319, 1568, 1319, 1568, 2093], step: 0.06, type: "square" },
  super: { notes: [784, 1047, 1319, 1568, 2093, 1568, 2093, 2637], step: 0.075, type: "square" },
  extra: { notes: [659, 784, 988, 1319, 988, 1319], step: 0.1, type: "square" },
  gift: { notes: [523, 784, 659, 988], step: 0.08, type: "triangle" },
  lock: { notes: [196, 294, 392], step: 0.12, type: "sawtooth" },
  skill: { notes: [784, 988, 1175, 1568], step: 0.07, type: "square" },
  saved: { notes: [440, 554, 659], step: 0.08, type: "triangle" },
  bonus: { notes: [262, 330, 392, 523, 659], step: 0.09, type: "triangle" },
  over: { notes: [523, 494, 440, 392, 330], step: 0.16, type: "triangle" },
};
/** Baslijn als het spannend wordt, in halve tonen vanaf een lage D. */
const BASS = [0, 0, 12, 0, 3, 0, 10, 0, 0, 0, 12, 0, 5, 3, 0, -2];

/** Alle geluiden worden ter plekke gemaakt, er hoeven geen bestanden te laden. */
export class Sound {
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private noise!: AudioBuffer;
  private last = new Map<string, number>();
  private beat = 0;
  private bell = 0;
  muted = false;

  constructor(private kind: Kind) {}

  private slaap = 0;
  /** Zet het geluid stil, zodat het in rust niets kost. */
  rust(na = 0) {
    clearTimeout(this.slaap);
    this.slaap = window.setTimeout(() => void this.ctx?.suspend(), na * 1000);
  }
  wake() {
    clearTimeout(this.slaap);
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.out = this.ctx.createGain();
      this.out.gain.value = 0.2;
      const squeeze = this.ctx.createDynamicsCompressor();
      this.out.connect(squeeze).connect(this.ctx.destination);
      this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate / 2, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  close() {
    clearTimeout(this.slaap);
    void this.ctx?.close();
    this.ctx = null;
  }

  private tone(from: number, to: number, length: number, type: OscillatorType = "square", volume = 1, delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay, osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + length);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + length);
    osc.connect(gain).connect(this.out);
    osc.start(t);
    osc.stop(t + length);
  }

  /** Ruis door een filter: klappen, rollen, water en vuur. */
  private hiss(freq: number, length: number, volume: number, q = 1, to = freq, type: BiquadFilterType = "bandpass", delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay, src = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), gain = this.ctx.createGain();
    src.buffer = this.noise;
    src.loop = true;
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(freq, t);
    f.frequency.exponentialRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + length);
    src.connect(f).connect(gain).connect(this.out);
    src.start(t, Math.random() * 0.3);
    src.stop(t + length);
  }

  /** Klokje van een elektromechanische kast. */
  private chime(freq: number, volume = 1, delay = 0) {
    for (const [k, v, l] of [[1, 1, 0.7], [2.76, 0.4, 0.35], [5.4, 0.2, 0.16]]) this.tone(freq * k, freq * k, l, "sine", volume * v, delay);
  }

  /** Spoel die aanslaat, met de tik van hout. */
  private clunk(low: number, volume: number) {
    this.tone(low, low * 0.45, 0.07, "triangle", volume);
    this.hiss(1500, 0.035, volume * 0.8, 0.8);
  }

  /** Muziek onder een spannend stuk: elke tel een noot. */
  drive(dt: number, mood: number) {
    if (!mood || this.muted || !this.ctx || this.kind === "rollen") { this.beat = 0; return; }
    const step = mood > 1 ? 0.115 : 0.15, before = Math.floor(this.beat / step);
    this.beat += dt;
    const i = Math.floor(this.beat / step);
    if (i === before) return;
    const note = 73.4 * 2 ** (BASS[i % 16] / 12);
    this.tone(note, note, step * 1.3, "sawtooth", 0.26);
    if (i % 4 === 0) this.tone(120, 42, 0.12, "sine", 0.7);
    if (i % 4 === 2) this.hiss(5200, 0.045, 0.16, 0.7);
    if (mood > 1 && i % 2 === 0) { const high = 293.7 * 2 ** (BASS[(i * 3) % 16] / 12); this.tone(high, high, step * 1.1, "square", 0.09); }
  }

  react(events: GameEvent[]) {
    if (this.muted || !this.ctx) return;
    const em = this.kind === "rollen", old = this.kind === "segmenten";
    for (const e of events) {
      if (e.type === "show") continue;
      const key = e.type === "hit" ? e.what : e.name, now = this.ctx.currentTime;
      if (now - (this.last.get(key) ?? -1) < 0.045) continue;
      this.last.set(key, now);
      if (e.type === "cue") {
        const tune = TUNES[e.name];
        if (em) {
          if (e.name === "drain" || e.name === "tilt") this.clunk(70, 1.2);
          else if (e.name === "extra") { this.clunk(240, 2.4); this.hiss(2600, 0.05, 1.6); }
          else if (e.name === "start") [0, 1, 2, 3, 4].forEach((i) => this.chime(523, 0.4, i * 0.11));
          else if (tune) tune.notes.slice(0, 5).forEach((n, i) => this.chime(n, 0.5, i * tune.step * 1.3));
          continue;
        }
        if (tune) tune.notes.forEach((n, i) => this.tone(n, n, tune.step * 1.7, old ? "square" : tune.type, 0.55, i * tune.step));
        if (e.name === "water") { this.hiss(900, 0.45, 0.9, 0.7, 3200); this.hiss(5000, 0.5, 0.3, 0.5, 1400, "highpass", 0.1); }
        if (e.name === "spread") this.hiss(380, 0.5, 0.9, 0.8, 1100);
        if (e.name === "drain") this.tone(420, 55, 0.8, old ? "square" : "sawtooth", 0.5);
        if (e.name === "tilt") this.tone(110, 38, 1, "sawtooth", 1);
        continue;
      }
      switch (e.what) {
        case "flip": this.clunk(150, em ? 0.8 : 0.6); break;
        case "wall": this.hiss(e.id === "flipper" ? 700 : 2300, 0.03, Math.min(0.5, e.force / 1800), 2); break;
        case "chute": this.hiss(2800, 0.08, Math.min(0.4, e.force / 1600), 4); break;
        case "nudge": this.tone(80, 40, 0.13, "sine", 1.3); this.hiss(200, 0.1, 0.7); break;
        case "launch": this.clunk(110, 1); if (!em) this.tone(90, 800, 0.35, old ? "square" : "sawtooth", 0.28); else this.hiss(600, 0.25, 0.3, 1, 1800); break;
        case "bumper": this.clunk(190, 1.1); if (em) this.ring(e.points); else if (old) this.tone(240 + Math.random() * 90, 1100, 0.09, "square", 0.45); else { this.tone(880, 330, 0.1, "triangle", 0.7); this.hiss(420, 0.16, 0.6, 0.8, 160); } break;
        case "sling": this.clunk(230, 1); if (em) this.ring(e.points); else this.tone(330, 130, 0.07, "square", 0.35); break;
        case "target": this.hiss(3200, 0.04, 0.9, 3); if (em) this.ring(e.points); else this.tone(old ? 520 : 660, old ? 1560 : 990, 0.12, "square", 0.45); break;
        case "spin": if (em) this.ring(e.points); else this.tone(old ? 900 + (this.bell++ % 3) * 220 : 1500, old ? 800 : 1150, 0.035, "square", 0.3); break;
        case "lane": if (em) this.ring(e.points); else if (e.points) { this.tone(784, 784, 0.07, "triangle", 0.6); this.tone(1175, 1175, 0.1, "triangle", 0.6, 0.06); } break;
        case "ramp": this.hiss(700, 0.5, 0.5, 0.8, 2600); this.tone(392, 1175, 0.28, "triangle", 0.55); break;
        case "hole": this.clunk(120, 1); if (em) this.ring(e.points); else this.tone(300, 1100, 0.25, "triangle", 0.55); break;
        case "eject": case "kick": this.clunk(170, 1.3); break;
      }
    }
  }

  /** Hogere punten, hogere bel. */
  private ring(points: number) {
    if (points) this.chime(points >= 1000 ? 523 : points >= 100 ? 659 : 880, 0.75);
  }
}
