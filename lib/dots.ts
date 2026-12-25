// Lettertype van 5x7 puntjes, zoals op het oranje schermpje van een flipperkast.
const G: Record<string, string> = {
  A: "0E11111F111111", B: "1E11111E11111E", C: "0E11101010110E", D: "1E11111111111E", E: "1F10101E10101F", F: "1F10101E101010",
  G: "0E11101713110F", H: "1111111F111111", I: "0E04040404040E", J: "0702020202120C", K: "11121418141211", L: "1010101010101F",
  M: "111B1515111111", N: "11191513111111", O: "0E11111111110E", P: "1E11111E101010", Q: "0E11111115120D", R: "1E11111E141211",
  S: "0F10100E01011E", T: "1F040404040404", U: "1111111111110E", V: "11111111110A04", W: "11111115151B11", X: "11110A040A1111",
  Y: "11110A04040404", Z: "1F01020408101F", "0": "0E11131519110E", "1": "040C040404040E", "2": "0E11010204081F", "3": "1F02040201110E",
  "4": "02060A121F0202", "5": "1F101E0101110E", "6": "0608101E11110E", "7": "1F010204080808", "8": "0E11110E11110E", "9": "0E11110F01020C",
  " ": "00000000000000", ".": "00000000000C0C", ",": "000000000C0408", ":": "000C0C000C0C00", "!": "04040404040004", "?": "0E110102040004",
  "-": "0000001F000000", "'": "04040800000000", "/": "01010204081010", "+": "0004041F040400", "&": "0C12140815120D", ">": "08040201020408", "<": "02040810080402",
};

const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();

export const textWidth = (text: string, scale = 1) => plain(text).length * 6 * scale - scale;

export function eachDot(text: string, x: number, y: number, scale: number, put: (x: number, y: number) => void) {
  [...plain(text)].forEach((ch, i) => {
    const glyph = G[ch] ?? G["?"];
    for (let r = 0; r < 7; r++) {
      const bits = parseInt(glyph.slice(r * 2, r * 2 + 2), 16);
      for (let c = 0; c < 5; c++)
        if (bits & (16 >> c))
          for (let a = 0; a < scale; a++) for (let b = 0; b < scale; b++) put(x + (i * 6 + c) * scale + b, y + r * scale + a);
    }
  });
}

const COLORS = ["#2a1006", "#8a3300", "#e06000", "#ffb340"];

/** Puntjesscherm met helderheid 0 tot 3 per puntje. */
export class DotScreen {
  readonly px: Uint8Array;
  private heat: Uint8Array;
  private shown?: Uint8Array;
  private sheet?: HTMLCanvasElement;
  constructor(readonly w: number, readonly h: number) {
    this.px = new Uint8Array(w * h);
    this.heat = new Uint8Array(w * (h + 1));
  }
  clear() { this.px.fill(0); }
  dot(x: number, y: number, v: number) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[(y | 0) * this.w + (x | 0)] = v;
  }
  text(text: string, y: number, { x, scale = 1, v = 3 }: { x?: number; scale?: number; v?: number } = {}) {
    const at = x ?? Math.round((this.w - textWidth(text, scale)) / 2);
    eachDot(text, at, y, scale, (px, py) => this.dot(px, py, v));
  }
  /** Vuur onderin het scherm. */
  fire(power: number) {
    const { w, h, heat } = this;
    for (let x = 0; x < w; x++) heat[h * w + x] = Math.random() < power ? 30 : 6;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const from = heat[(y + 1) * w + ((x + ((Math.random() * 3) | 0) - 1 + w) % w)];
        const v = Math.max(0, from - ((Math.random() * 5) | 0));
        heat[y * w + x] = v;
        const level = v > 21 ? 2 : v > 9 ? 1 : 0;
        if (level > this.px[y * w + x]) this.px[y * w + x] = level;
      }
  }
  /** Tekent alleen de puntjes die anders zijn dan de vorige keer. `s` is de maat van een puntje in hele pixels; `fresh` begint opnieuw. */
  update(ctx: CanvasRenderingContext2D, s: number, fresh = false) {
    const ox = (ctx.canvas.width - s * this.w) >> 1, oy = (ctx.canvas.height - s * this.h) >> 1;
    if (fresh || !this.shown || !this.sheet) {
      this.shown = new Uint8Array(this.px.length).fill(255);
      const sheet = (this.sheet = document.createElement("canvas")), c = sheet.getContext("2d")!;
      sheet.width = s * 4; sheet.height = s;
      COLORS.forEach((color, v) => {
        c.fillStyle = "#0b0402"; c.fillRect(v * s, 0, s, s);
        c.fillStyle = color; c.beginPath();
        if (s < 3) c.rect(v * s, 0, s * 0.8, s * 0.8); else c.arc(v * s + s / 2, s / 2, s * 0.42, 0, 7);
        c.fill();
      });
      ctx.fillStyle = "#0b0402"; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }
    const { px, shown, sheet, w } = this;
    for (let i = 0; i < px.length; i++) {
      if (px[i] === shown[i]) continue;
      shown[i] = px[i];
      ctx.drawImage(sheet, px[i] * s, 0, s, s, ox + (i % w) * s, oy + ((i / w) | 0) * s, s, s);
    }
  }
  draw(ctx: CanvasRenderingContext2D, width: number, height: number) {
    const s = Math.min(width / this.w, height / this.h);
    const ox = (width - s * this.w) / 2, oy = (height - s * this.h) / 2;
    ctx.fillStyle = "#0b0402";
    ctx.fillRect(0, 0, width, height);
    for (let v = 0; v < 4; v++) {
      ctx.fillStyle = COLORS[v];
      ctx.beginPath();
      for (let i = 0; i < this.px.length; i++) {
        if (this.px[i] !== v) continue;
        const x = ox + (i % this.w) * s, y = oy + ((i / this.w) | 0) * s;
        if (s < 2.5) ctx.rect(x, y, s * 0.8, s * 0.8);
        else {
          ctx.moveTo(x + s * 0.92, y + s / 2);
          ctx.arc(x + s / 2, y + s / 2, s * 0.42, 0, 7);
        }
      }
      ctx.fill();
    }
  }
}
