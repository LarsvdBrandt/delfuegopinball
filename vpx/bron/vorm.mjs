// Kleine 3D-bouwdoos. Alle modellen van de kast worden hier uit eenvoudige vormen gemaakt.
// Assen zoals op de tafel: x rechts, y naar de speler, z omhoog. uv: (0,0) = linksboven van het plaatje.

export class Vorm {
  punten = []; driehoeken = [];

  punt(x, y, z, nx, ny, nz, u = 0, v = 0) {
    const l = Math.hypot(nx, ny, nz) || 1;
    return this.punten.push([x, y, z, nx / l, ny / l, nz / l, u, v]) - 1;
  }

  /** Vlak met vier hoeken, tegen de klok in gezien vanaf de voorkant. */
  vlak(a, b, c, d, uv = [[0, 1], [1, 1], [1, 0], [0, 0]]) {
    const u = b.map((q, i) => q - a[i]), w = d.map((q, i) => q - a[i]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const p = [a, b, c, d].map((q, i) => this.punt(...q, ...n, ...uv[i]));
    this.driehoeken.push([p[0], p[1], p[2]], [p[0], p[2], p[3]]);
    return this;
  }

  /** Blok. `uv` geeft per zijde een uitsnede [u0,v0,u1,v1]; alle = overal dezelfde. */
  blok(x0, y0, z0, x1, y1, z1, uv = {}) {
    const r = (k) => { const [a, b, c, d] = uv[k] ?? uv.alle ?? [0, 0, 1, 1]; return [[a, d], [c, d], [c, b], [a, b]]; };
    if (uv.voor !== null) this.vlak([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], r("voor"));
    if (uv.achter !== null) this.vlak([x1, y0, z0], [x0, y0, z0], [x0, y0, z1], [x1, y0, z1], r("achter"));
    if (uv.links !== null) this.vlak([x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], r("links"));
    if (uv.rechts !== null) this.vlak([x1, y1, z0], [x1, y0, z0], [x1, y0, z1], [x1, y1, z1], r("rechts"));
    if (uv.boven !== null) this.vlak([x0, y1, z1], [x1, y1, z1], [x1, y0, z1], [x0, y0, z1], r("boven"));
    if (uv.onder !== null && uv.onder !== undefined) this.vlak([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], r("onder"));
    return this;
  }

  /** Draaivorm uit een profiel van [straal, hoogte, scherp?], rond de z-as. */
  draai(profiel, n = 24, kartel = null) {
    for (let i = 0; i < profiel.length - 1; i++) {
      const [r0, z0] = profiel[i], [r1, z1] = profiel[i + 1];
      const nr = z1 - z0, nz = r0 - r1;
      const rij = [[r0, z0], [r1, z1]].map(([r, z]) =>
        Array.from({ length: n + 1 }, (_, k) => {
          const a = (k / n) * 2 * Math.PI, s = kartel ? kartel(a, i) : 1;
          return this.punt(r * s * Math.cos(a), r * s * Math.sin(a), z, nr * Math.cos(a), nr * Math.sin(a), nz,
            0.5 + (r / this.rmax(profiel)) * 0.5 * Math.cos(a), 0.5 + (r / this.rmax(profiel)) * 0.5 * Math.sin(a));
        }));
      for (let k = 0; k < n; k++) {
        this.driehoeken.push([rij[0][k], rij[1][k + 1], rij[0][k + 1]], [rij[0][k], rij[1][k], rij[1][k + 1]]);
      }
    }
    return this;
  }
  rmax(p) { return Math.max(...p.map((q) => q[0])); }

  /** Buis langs een pad van [x,y,z]. */
  buis(pad, straal, n = 8, uvLengte = 100) {
    const sub = (a, b) => a.map((v, i) => v - b[i]), norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
    const kruis = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    let lang = 0, vorige = null;
    pad.forEach((p, i) => {
      const t = norm(sub(pad[Math.min(i + 1, pad.length - 1)], pad[Math.max(i - 1, 0)]));
      const zij = norm(kruis(t, Math.abs(t[2]) > 0.95 ? [0, 1, 0] : [0, 0, 1])), op = kruis(zij, t);
      if (i) lang += Math.hypot(...sub(p, pad[i - 1]));
      const ring = Array.from({ length: n + 1 }, (_, k) => {
        const a = (k / n) * 2 * Math.PI, d = zij.map((v, j) => v * Math.cos(a) + op[j] * Math.sin(a));
        return this.punt(...p.map((v, j) => v + d[j] * straal), ...d, k / n, lang / uvLengte);
      });
      if (vorige) for (let k = 0; k < n; k++) this.driehoeken.push([vorige[k], ring[k + 1], ring[k]], [vorige[k], vorige[k + 1], ring[k + 1]]);
      vorige = ring;
    });
    return this;
  }

  /** Platte veelhoek (met de klok mee op het scherm of andersom) op hoogte z, met rand omlaag. */
  plaat(veelhoek, zOnder, zBoven, uvVan = (x, y) => [x / 952, y / 2162]) {
    const opp = veelhoek.reduce((s, [x, y], i) => { const [a, b] = veelhoek[(i + 1) % veelhoek.length]; return s + x * b - a * y; }, 0);
    const p = opp > 0 ? veelhoek : [...veelhoek].reverse();
    const id = p.map(([x, y]) => this.punt(x, y, zBoven, 0, 0, 1, ...uvVan(x, y)));
    for (const [a, b, c] of driehoeken(p)) this.driehoeken.push([id[a], id[c], id[b]]);
    if (zOnder !== null) p.forEach(([x, y], i) => {
      const [a, b] = p[(i + 1) % p.length];
      this.vlak([a, b, zOnder], [x, y, zOnder], [x, y, zBoven], [a, b, zBoven], [uvVan(a, b), uvVan(x, y), uvVan(x, y), uvVan(a, b)]);
    });
    return this;
  }

  verplaats(dx, dy, dz) { for (const p of this.punten) { p[0] += dx; p[1] += dy; p[2] += dz; } return this; }
  draaiZ(graden) {
    const a = (graden * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    for (const p of this.punten) for (const i of [0, 3]) { const [x, y] = [p[i], p[i + 1]]; p[i] = c * x - s * y; p[i + 1] = s * x + c * y; }
    return this;
  }
  draaiX(graden) {
    const a = (graden * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    for (const p of this.punten) for (const i of [1, 4]) { const [y, z] = [p[i], p[i + 1]]; p[i] = c * y - s * z; p[i + 1] = s * y + c * z; }
    return this;
  }
  voeg(v) {
    const n = this.punten.length;
    this.punten.push(...v.punten.map((p) => [...p]));
    this.driehoeken.push(...v.driehoeken.map((d) => d.map((i) => i + n)));
    return this;
  }

  /** OBJ zoals Visual Pinball het leest: z gespiegeld, daardoor ook de draairichting om. */
  obj(naam) {
    const f = (v) => String(+v.toFixed(5));
    return [
      `o ${naam}`,
      ...this.punten.map((p) => `v ${f(p[0])} ${f(p[1])} ${f(-p[2])}`),
      ...this.punten.map((p) => `vt ${f(p[6])} ${f(1 - p[7])}`),
      ...this.punten.map((p) => `vn ${f(p[3])} ${f(p[4])} ${f(-p[5])}`),
      ...this.driehoeken.map((d) => `f ${d.map((i) => `${i + 1}/${i + 1}/${i + 1}`).join(" ")}`),
    ].join("\n") + "\n";
  }
}

/** Oren knippen: driehoeken uit een veelhoek die op het scherm met de klok mee loopt. */
function driehoeken(p) {
  const rest = p.map((_, i) => i), uit = [];
  const kr = (a, b, c) => (p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) - (p[b][1] - p[a][1]) * (p[c][0] - p[a][0]);
  let rem = 0;
  while (rest.length > 3 && rem++ < 10000) {
    let geknipt = false;
    for (let i = 0; i < rest.length; i++) {
      const [a, b, c] = [rest.at(i - 1), rest[i], rest[(i + 1) % rest.length]];
      if (kr(a, b, c) <= 1e-9) continue;
      if (rest.some((q) => q !== a && q !== b && q !== c && kr(a, b, q) >= 0 && kr(b, c, q) >= 0 && kr(c, a, q) >= 0)) continue;
      uit.push([a, b, c]);
      rest.splice(i, 1);
      geknipt = true;
      break;
    }
    if (!geknipt) break;
  }
  if (rest.length === 3) uit.push(rest);
  return uit;
}
