// Zoekt uit wanneer je moet slaan om elk schot van een echte kast te raken, en schrijft dat naar components/game/echt/<kast>/mik.json:
//   node vpx/web/mik.mjs <kast ...>          (een paar tellen per kast)
// Een schot zonder raam is niet te raken: verschuif het dan een beetje.
// Maakt ook een schets van boven met de baan van elk schot: vpx/.bouw/web/schets-<kast>.png.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { esbuild, KIST, REPO, sharp } from "./gereedschap.mjs";

const WERK = `${REPO}vpx/.bouw/web/`, echt = `${REPO}components/game/echt/`;
mkdirSync(WERK, { recursive: true });
for (const slug of process.argv.slice(2)) {
  const uit = `${WERK}mik-${slug}-${process.pid}.mjs`;
  await esbuild.build({ stdin: { contents: `export { kast } from "./${slug}/tafel"; export { maakTafel, regelsVan } from "./tafel"; export { Machine } from "../engine"; export { leg } from "../demo"; export { rngFrom } from "../simulate";`, resolveDir: echt, loader: "ts" }, bundle: true, format: "esm", outfile: uit, nodePaths: [`${KIST}web/node_modules`], alias: { "@": REPO.slice(0, -1) }, logLevel: "error" });
  const { kast, maakTafel, regelsVan, Machine, leg, rngFrom } = await import(pathToFileURL(uit).href).finally(() => rmSync(uit));
  const { table } = maakTafel(kast, true), schoten = new Set(Object.keys(table.layout.schoten)), DT = 1 / 250;
  /** Laat de bal van flipper `nr` rollen, sla op `at`, en kijk wat hij raakt. */
  const proef = (nr, at, start, stand, spoor) => {
    const g = new Machine(table, rngFrom(1));
    g.start(); g.launch(0.7); g.protect(9999);
    const { kit, staat } = regelsVan(g);
    kit.begin = false; g.gate("klep", false);
    leg(g, nr, start); stand?.(staat, kit); kit.geraakt = []; g.events.length = 0;
    const f = g.flippers[nr], raak = [];
    for (const x of g.flippers) x.on = false;
    let los = 0;
    for (let t = 0; t < 4; t += DT) {
      const b = g.balls[0];
      if (!los && b) { const ver = (b.x - f.x) * Math.cos(f.angle) * f.side + (b.y - f.y) * Math.sin(f.angle); if (ver >= at || t > 1.6) { f.on = true; los = t || DT; raak.ver = ver; } }
      if (los && t - los > 0.22) f.on = false;
      if (los && t - los > 2) break;
      g.update(DT);
      if (los && g.balls[0]) spoor?.push(`${g.balls[0].x.toFixed(1)},${(g.balls[0].y).toFixed(1)}`);
      for (const e of g.events.splice(0)) if (e.type === "hit" && los) {
        if (["lane", "spin", "ramp", "hole", "target", "bumper"].includes(e.what) && !/^(in|uit)-/.test(e.id)) { if (schoten.has(e.id) && !raak.some((r) => r.id === e.id)) raak.push({ id: e.id, t: t - los }); if (!["lane", "spin"].includes(e.what)) return raak; }
      }
      if (los && t - los > 0.5 && b?.y > 900) break;
    }
    return raak;
  };
  const uitslag = {};
  const zoek = (stand, alleen, starts = [0, 0.5, 0.7, 0.9]) => table.layout.flippers.forEach((f, nr) => {
    const lijst = [];
    // De bal rolt per tel van de klok bijna een hele stap: met een andere beginplek vallen ook de plekken ertussenin.
    for (let at = 8; at <= f.length + 2; at++) for (const start of starts) lijst.push([at, proef(nr, at, start, stand), start]);
    lijst.sort((a, b) => a[1].ver - b[1].ver);
    for (const id of alleen ? [alleen] : schoten) {
      if (!alleen && (kast.vrij?.[id] || uitslag[id]?.klaar)) continue;
      // Van alle ramen telt het rechtstreekse schot: dat is er het snelst.
      let reeks = [], ramen = [];
      for (const [at, r, start] of [...lijst, [999, []]]) { const x = r.find((q) => q.id === id); if (x) reeks.push([at, x.t, start, r.ver]); else { if (reeks.length) ramen.push(reeks); reeks = []; } }
      const [beste] = ramen.map((w) => { const q = w[w.length >> 1]; return { at: q[0], start: q[2], n: +(w.at(-1)[3] - w[0][3]).toFixed(1), t: q[1] }; }).sort((a, b) => a.t + (a.n < 0.1 ? 0.2 : 0) - 0.02 * a.n - (b.t + (b.n < 0.1 ? 0.2 : 0) - 0.02 * b.n));
      if (beste) (uitslag[id] ??= []).push([nr, beste.at, beste.n, beste.start, +beste.t.toFixed(2)]);
    }
  });
  zoek();
  for (const [id, stand] of Object.entries(kast.vrij ?? {})) zoek(stand, id);
  // Wat nog ontbreekt of alleen met een omweg lukt nog eens met kleinere stapjes
  const goed = (id) => uitslag[id]?.some((u) => u[4] < 0.75);
  if ([...schoten].some((id) => !goed(id) && !kast.vrij?.[id])) { for (const id of schoten) if (goed(id)) uitslag[id].klaar = true; else if (!kast.vrij?.[id]) delete uitslag[id]; zoek(undefined, undefined, [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]); }
  // Een flipper die er alleen met een omweg komt telt niet mee
  const klaar = Object.fromEntries([...schoten].filter((s) => uitslag[s]).map((s) => { const snel = Math.min(...uitslag[s].map((u) => u[4])); return [s, uitslag[s].filter((u) => u[4] <= snel * 1.5).map((u) => u.slice(0, u[3] ? 4 : 3))]; }));
  writeFileSync(`${echt}${slug}/mik.json`, `{\n${Object.entries(klaar).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n")}\n}\n`);
  console.log(slug, "\n  " + [...schoten].map((s) => `${s.padEnd(14)} ${uitslag[s] ? uitslag[s].map(([f, a, n, , t]) => `flipper ${f} op ${a}, raam ${n}, ${t} s${klaar[s].some((k) => k[0] === f) ? "" : " (omweg)"}`).join(" | ") : "NIET TE RAKEN"}`).join("\n  "));

  // ---------- Schets ----------
  const l = table.layout, KL = ["#ff5a36", "#2e9bff", "#25b25c", "#c060ff", "#e0a000", "#00a7a0"], g = new Machine(table);
  const lijn = (w) => `<line x1="${w.ax}" y1="${w.ay}" x2="${w.bx}" y2="${w.by}" stroke="${{ target: "#e0242a", rubber: "#222", sling: "#e08a00", gate: "#0a9d57" }[w.kind] ?? "#555"}" stroke-width="${w.r * 2}" stroke-linecap="round" opacity="${w.hidden ? 0.35 : 1}"/>`;
  let svg = `<rect width="600" height="1100" fill="#fbf8f2"/>`;
  for (let i = 0; i <= 600; i += 50) svg += `<line x1="${i}" y1="0" x2="${i}" y2="1100" stroke="#0001"/><text x="${i + 2}" y="10" font-size="9" fill="#999">${i}</text>`;
  for (let i = 0; i <= 1100; i += 50) svg += `<line x1="0" y1="${i}" x2="600" y2="${i}" stroke="#0001"/><text x="1" y="${i - 2}" font-size="9" fill="#999">${i}</text>`;
  for (const t of g.tracks) svg += `<polyline points="${Array.from(t.x, (x, i) => `${x.toFixed(1)},${t.y[i].toFixed(1)}`).join(" ")}" fill="none" stroke="#8ab6e8" stroke-width="${t.spec.half}" opacity=".35" stroke-linejoin="round"/>`;
  svg += g.walls.map(lijn).join("") + l.bumpers.map((b) => `<circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="#ffd9a0" stroke="#b60"/>`).join("") + l.holes.map((h) => `<circle cx="${h.x}" cy="${h.y}" r="${h.r}" fill="#111"/>`).join("");
  svg += l.sensors.map((s) => `<line x1="${s.ax}" y1="${s.ay}" x2="${s.bx}" y2="${s.by}" stroke="#0a9" stroke-dasharray="3 3"/>`).join("") + l.spinners.map((s) => `<line x1="${s.ax}" y1="${s.ay}" x2="${s.bx}" y2="${s.by}" stroke="#f0f" stroke-width="3"/>`).join("");
  svg += l.lamps.map((x) => `<circle cx="${x.x}" cy="${x.y}" r="${x.size}" fill="${x.color ?? "#ff6a00"}" opacity=".45"/><text x="${x.x}" y="${x.y + 3}" font-size="7" text-anchor="middle" fill="#222">${(x.label ?? x.id).replace(/[<&]/g, "")}</text>`).join("");
  svg += l.flippers.map((f) => `<line x1="${f.x}" y1="${f.y}" x2="${f.x + Math.cos(f.rest ?? 0.5) * f.length * f.side}" y2="${f.y + Math.sin(f.rest ?? 0.5) * f.length}" stroke="#e8a400" stroke-width="18" stroke-linecap="round"/>`).join("");
  let k = 0;
  for (const [id, lijst] of Object.entries(klaar)) {
    const [nr, at, , start = 0] = [...lijst].sort((a, b) => b[2] - a[2])[0], spoor = [], kleur = KL[k++ % KL.length];
    proef(nr, at, start, kast.vrij?.[id], spoor);
    const s = l.schoten[id];
    svg += `<polyline points="${spoor.join(" ")}" fill="none" stroke="${kleur}" stroke-width="1.6" opacity=".8"/><text x="${s.x}" y="${s.y - 8}" font-size="11" font-weight="700" text-anchor="middle" fill="${kleur}" stroke="#fff" stroke-width="2.5" paint-order="stroke">${id}</text>`;
  }
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="2200" viewBox="0 0 600 1100" font-family="sans-serif">${svg}</svg>`)).png().toFile(`${WERK}schets-${slug}.png`);
}
