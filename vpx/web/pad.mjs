/** Legt punten op gelijke afstand op een lijn van [x, y, z], zodat een vloeiende lijn erdoorheen nergens doorschiet. */
export function gelijk(p, stap) {
  const lang = [0];
  for (let i = 1; i < p.length; i++) lang.push(lang[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const n = Math.max(2, Math.round(lang.at(-1) / stap)), uit = [];
  for (let k = 0, i = 0; k <= n; k++) {
    const s = (k / n) * lang.at(-1);
    while (i < p.length - 2 && lang[i + 1] < s) i++;
    const t = Math.min(1, (s - lang[i]) / (lang[i + 1] - lang[i] || 1));
    uit.push([0, 1, 2].map((j) => p[i][j] + (p[i + 1][j] - p[i][j]) * t));
  }
  return uit;
}
