// Maakt van het bronlogo (640px) alle scherpe varianten in public/brand en app/.
// Draaien: node scripts/logo.mjs
import sharp from "sharp";

const SCALE = 4;
const w0 = 640;
let W = w0;
let N = W * W;

function blur(a, r) {
  const t = new Float32Array(N), o = new Float32Array(N), k = 2 * r + 1;
  for (let y = 0; y < W; y++) {
    let s = 0;
    for (let x = -r; x <= r; x++) s += a[y * W + Math.min(W - 1, Math.max(0, x))];
    for (let x = 0; x < W; x++) {
      t[y * W + x] = s / k;
      s += a[y * W + Math.min(W - 1, x + r + 1)] - a[y * W + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < W; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += t[Math.min(W - 1, Math.max(0, y)) * W + x];
    for (let y = 0; y < W; y++) {
      o[y * W + x] = s / k;
      s += t[Math.min(W - 1, y + r + 1) * W + x] - t[Math.max(0, y - r) * W + x];
    }
  }
  return o;
}

// Warp-sharpen: trek kleur vanaf beide kanten naar de rand toe, zodat zachte overgangen hard worden.
function warp(img, depth, r, maxShift) {
  const lum = new Float32Array(N);
  for (let i = 0; i < N; i++) lum[i] = 0.35 * img[i * 3] + 0.45 * img[i * 3 + 1] + 0.2 * img[i * 3 + 2];
  const edge = new Float32Array(N);
  for (let y = 1; y < W - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const gx = lum[i + 1 - W] + 2 * lum[i + 1] + lum[i + 1 + W] - lum[i - 1 - W] - 2 * lum[i - 1] - lum[i - 1 + W];
      const gy = lum[i + W - 1] + 2 * lum[i + W] + lum[i + W + 1] - lum[i - W - 1] - 2 * lum[i - W] - lum[i - W + 1];
      edge[i] = Math.min(255, Math.hypot(gx, gy));
    }
  const m = blur(blur(edge, r), r);
  const out = new Float32Array(img.length);
  for (let y = 0; y < W; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const dx = m[y * W + Math.min(W - 1, x + 1)] - m[y * W + Math.max(0, x - 1)];
      const dy = m[Math.min(W - 1, y + 1) * W + x] - m[Math.max(0, y - 1) * W + x];
      const l = Math.hypot(dx, dy);
      const c = l > 0 ? Math.min(maxShift, l * depth) / l : 0;
      const sx = Math.min(W - 1.001, Math.max(0, x - dx * c));
      const sy = Math.min(W - 1.001, Math.max(0, y - dy * c));
      const x0 = sx | 0, y0 = sy | 0, fx = sx - x0, fy = sy - y0;
      const a = (y0 * W + x0) * 3, b = a + W * 3;
      for (let ch = 0; ch < 3; ch++)
        out[i * 3 + ch] =
          (img[a + ch] * (1 - fx) + img[a + 3 + ch] * fx) * (1 - fy) + (img[b + ch] * (1 - fx) + img[b + 3 + ch] * fx) * fy;
    }
  return out;
}

const raw = (buf) => sharp(buf, { raw: { width: W, height: W, channels: 3 } });
const bytes = (f) => Buffer.from(Uint8ClampedArray.from(f, Math.round).buffer);

// 1. In twee stappen van 2x vergroten; na elke stap de randen strakker trekken.
let img = Float32Array.from(await sharp("scripts/logo-bron.png").removeAlpha().raw().toBuffer());
for (const [soft, depth, r, max] of [[0.6, 0.02, 1, 0.8], [0.9, 0.03, 2, 1.4]]) {
  const grown = await raw(bytes(img)).resize(W * 2, W * 2, { kernel: "cubic" }).png().toBuffer();
  W *= 2; N = W * W;
  img = Float32Array.from(await sharp(grown).blur(soft).raw().toBuffer());
  img = warp(warp(img, depth, r, max), depth, r, max);
}
// 2. Lichte unsharp voor de fijne details in de kast.
img = Float32Array.from(await sharp(await raw(bytes(img)).median(5).sharpen({ sigma: 2.2, m1: 0.6, m2: 2.2 }).png().toBuffer()).raw().toBuffer());

// 3. Zwart echt zwart, kleuren iets voller.
const rgb = Buffer.alloc(N * 3);
for (let i = 0; i < N * 3; i++) rgb[i] = Math.max(0, Math.min(255, (img[i] - 10) * 1.055));

// 4. Achtergrond transparant. Alleen de echte buitenkant: smalle zwarte spleten en het zwart in de kast blijven dicht.
const alpha = Buffer.alloc(N, 255);
const max3 = (i) => Math.max(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]);
const corner = 40 * SCALE; // de bron heeft grijze afgeronde hoeken
for (let y = 0; y < W; y++)
  for (let x = 0; x < W; x++) {
    const cx = Math.min(x, W - 1 - x), cy = Math.min(y, W - 1 - y);
    if (cx < 6 * SCALE || cy < 6 * SCALE || cx + cy < corner) rgb.fill(0, (y * W + x) * 3, (y * W + x) * 3 + 3);
  }
const T = 70, GAP = 11;
const lit = new Float32Array(N);
for (let i = 0; i < N; i++) lit[i] = max3(i) >= T ? 1 : 0;
const near = blur(lit, GAP); // groter dan 0: er is kleur binnen GAP pixels
const outside = new Float32Array(N);
const stack = [0];
outside[0] = 1;
while (stack.length) {
  const i = stack.pop(), x = i % W, y = (i / W) | 0;
  for (const [ok, j] of [[x > 0, i - 1], [x < W - 1, i + 1], [y > 0, i - W], [y < W - 1, i + W]])
    if (ok && !outside[j] && near[j] < 1e-4) { outside[j] = 1; stack.push(j); }
}
const reach = blur(outside, GAP + 2);
for (let i = 0; i < N; i++) {
  if (reach[i] < 1e-4) continue;
  const v = max3(i);
  if (v < T) alpha[i] = v < 12 ? 0 : Math.round((v / T) * 255);
}
const rgba = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  const a = alpha[i] / 255;
  for (let c = 0; c < 3; c++) rgba[i * 4 + c] = a > 0 ? Math.min(255, rgb[i * 3 + c] / a) : 0;
  rgba[i * 4 + 3] = alpha[i];
}

const master = await sharp(rgba, { raw: { width: W, height: W, channels: 4 } }).png().toBuffer();
const trimmed = await sharp(master).trim({ threshold: 4 }).png().toBuffer();
const meta = await sharp(trimmed).metadata();
console.log("logo", meta.width, meta.height);

const on = (size, pad, bg) =>
  sharp(trimmed)
    .resize(size - pad * 2, size - pad * 2, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .flatten(bg ? { background: bg } : false);

await Promise.all([
  sharp(trimmed).png({ compressionLevel: 9, palette: true, quality: 95, colours: 256 }).toFile("public/brand/logo-origineel.png"),
  sharp(trimmed).resize({ width: 1400 }).webp({ quality: 90, alphaQuality: 95 }).toFile("public/brand/logo.webp"),
  sharp(trimmed).resize({ width: 320 }).webp({ quality: 92, alphaQuality: 95 }).toFile("public/brand/logo-klein.webp"),
  sharp(await on(1024, 40, "#050303").png().toBuffer()).toFile("public/brand/logo-zwart.png"),
]);

// App-iconen (op zwart, zodat het logo overal leesbaar blijft).
await Promise.all([
  sharp(await on(1024, 24, "#050303").png().toBuffer()).resize(512).png({ palette: true, quality: 92 }).toFile("app/icon.png"),
  sharp(await on(1024, 60, "#050303").png().toBuffer()).resize(180).png({ palette: true, quality: 95 }).toFile("app/apple-icon.png"),
]);
const og = await sharp(trimmed).resize({ height: 570 }).png().toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#050303" } })
  .composite([{ input: og, gravity: "centre" }])
  .jpeg({ quality: 88 })
  .toFile("app/opengraph-image.jpg");
