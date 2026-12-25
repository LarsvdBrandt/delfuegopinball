// Achterglas voor een kast met een tweede scherm: .directb2s (XML met beelden erin), lampen en scores.
// Lampen, aangestuurd door het script: 1-6 vlammen, 11 ogen, 12 titel, 13 water, 41-44 speler, 51-55 bal, 60 tilt, 61 spel klaar.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { teken } from "./beeld.mjs";
import { achterglasSvg, GLAS } from "./beeld/decor.mjs";
import { tekst } from "./beeld/letters.mjs";

const B = GLAS.b, P = 170, H = GLAS.h + P; // P: scorestrook onder het glas
const VAK = [[30, 1], [470, 2], [1030, 3], [1470, 4]].map(([x, n]) => ({ x, n, b: 420, y: GLAS.h + 22, h: 92 }));
const zacht = (vormen, vaag) => `<svg width="${B}" height="${H}" viewBox="0 0 ${B} ${H}" xmlns="http://www.w3.org/2000/svg"><defs><filter id="v" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${vaag}"/></filter></defs><g fill="#fff" filter="url(#v)">${vormen}</g></svg>`;
const ei = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
const doek = (binnen) => `<svg viewBox="0 0 ${B} ${H}" xmlns="http://www.w3.org/2000/svg">${binnen}</svg>`;

const strook = () => {
  let s = `<rect y="${GLAS.h}" width="${B}" height="${P}" fill="#0b0504"/><rect y="${GLAS.h}" width="${B}" height="5" fill="#ff6a00"/><rect y="${GLAS.h + 5}" width="${B}" height="4" fill="#7d0d06"/>`;
  for (const v of VAK) s += `<rect x="${v.x - 12}" y="${v.y - 6}" width="${v.b + 24}" height="${v.h + 12}" rx="10" fill="#050202" stroke="#c4160a" stroke-width="4"/>`;
  return s;
};
const spelerTekst = (v, kleur) => tekst(`SPELER ${v.n}`, { x: v.x + v.b / 2, y: GLAS.h + 158, h: 24, kleur });
const balTekst = (n, kleur, rand) => `<circle cx="${908 + ((n - 1) % 5) * 26}" cy="${GLAS.h + 62}" r="11" fill="${kleur}" stroke="${rand}" stroke-width="3"/>`;
const klein = (t, y, kleur) => tekst(t, { x: 960, y: GLAS.h + y, h: 19, kleur });

export async function maakAchterglas({ repo, uit, naam }) {
  const logo = `data:image/png;base64,${(await sharp(readFileSync(join(repo, "public/brand/logo.webp"))).resize(900).png().toBuffer()).toString("base64")}`;
  const glas = await teken(achterglasSvg(logo), GLAS.b, GLAS.h).png().toBuffer();
  const vlak = (await sharp({ create: { width: B, height: H, channels: 3, background: "#0b0504" } }).composite([{ input: glas, left: 0, top: 0 }]).png().toBuffer());
  const donker = await sharp(vlak).modulate({ brightness: 0.5, saturation: 0.9 }).toBuffer(), fel = await sharp(vlak).modulate({ brightness: 1.06 }).toBuffer();
  // Vast licht: logo, helmen en maan blijven altijd goed zichtbaar
  const uitsnede = async (masker) => sharp(fel).ensureAlpha().composite([{ input: Buffer.from(masker), blend: "dest-in" }]).png().toBuffer();
  const vast = await uitsnede(zacht(ei(960, 175, 190, 175) + ei(200, 800, 180, 180) + ei(1720, 800, 180, 180) + ei(1640, 190, 100, 100) + `<rect x="760" y="850" width="400" height="80"/>`, 26));
  let paneel = strook(); for (const v of VAK) paneel += spelerTekst(v, "#6b4a34"); for (let i = 1; i <= 5; i++) paneel += balTekst(i, "#1a0c08", "#6b4a34"); paneel += tekst("BAL", { x: 960, y: GLAS.h + 38, h: 19, kleur: "#ffb81c" }) + klein("TILT", 112, "#3a1712") + klein("SPEL KLAAR", 148, "#3a1712");
  const basis = await sharp(donker).composite([{ input: vast }, { input: await teken(doek(paneel), B, H).png().toBuffer() }]).png({ palette: false, compressionLevel: 9 }).toBuffer();
  const basisJpg = await sharp(basis).jpeg({ quality: 90, chromaSubsampling: "4:4:4" }).toBuffer();

  const lampen = [];
  const lamp = async (id, vel, rand = 0) => { // knipt het lege deel eraf
    const { data, info } = await sharp(vel).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 2 }).png({ palette: true, quality: 90, effort: 7 }).toBuffer({ resolveWithObject: true });
    lampen.push({ id, x: -info.trimOffsetLeft, y: -info.trimOffsetTop, b: info.width, h: info.height, data, rand });
  };
  const vuur = [[420, 640, 170, 270], [640, 300, 140, 200], [760, 770, 200, 90], [1160, 770, 200, 90], [1280, 300, 140, 200], [1500, 640, 170, 270]];
  for (const [i, v] of vuur.entries()) await lamp(i + 1, await uitsnede(zacht(ei(...v), 34)));
  await lamp(11, await sharp(await uitsnede(zacht(ei(852, 448, 62, 40) + ei(1068, 448, 62, 40), 10))).modulate({ brightness: 1.25 }).toBuffer());
  await lamp(12, await uitsnede(zacht(`<rect x="230" y="950" width="1470" height="196" rx="30"/>`, 12)));
  await lamp(13, await uitsnede(zacht(`<path d="M350 810L470 640 610 540 700 480 790 440 850 470 830 610 700 600 560 690 420 820ZM1570 810L1450 640 1310 540 1220 480 1130 440 1070 470 1090 610 1220 600 1360 690 1500 820Z"/>`, 10)));
  const los = async (id, binnen) => lamp(id, await teken(doek(binnen), B, H).png().toBuffer());
  for (const v of VAK) await los(40 + v.n, spelerTekst(v, "#ffd257"));
  for (let i = 1; i <= 5; i++) await los(50 + i, balTekst(i, "#ffb81c", "#fff1d0"));
  await los(60, klein("TILT", 112, "#ff3a1a")); await los(61, klein("SPEL KLAAR", 148, "#ff8a20"));

  const b64 = (b) => b.toString("base64"), klein_ = await sharp(basis).resize(320).jpeg({ quality: 80 }).toBuffer();
  const id = (n) => `d3lf0e90-b105-4a7e-8e75-0000000000${n}`.replace("l", "1");
  const xml = `<?xml version="1.0" encoding="utf-8"?>
<DirectB2SData Version="1.26">
<Name Value="${naam}"/><TableType Value="3"/><DMDType Value="1"/><DMDDefaultLocation LocX="0" LocY="0"/><GrillHeight Value="0"/>
<ProjectGUID Value="${id("01")}"/><ProjectGUID2 Value="${id("02")}"/><AssemblyGUID Value="${id("03")}"/><VSName Value="DelFuegoBlus.vb"/>
<DualBackglass Value="0"/><Author Value="Del Fuego Pinball"/><Artwork Value="Del Fuego Pinball"/><GameName Value="DelFuegoBlus"/><AddEMDefaults Value="0"/><CommType Value="1"/><DestType Value="1"/><NumberOfPlayers Value="4"/><B2SDataCount Value="0"/><ReelType Value=""/><UseDream7LEDs Value="1"/><D7Glow Value="7"/><D7Thickness Value="10"/><D7Shear Value="6"/><ReelColor Value=""/><ReelRollingDirection Value="Up"/><ReelRollingInterval Value="100"/><ReelIntermediateImageCount Value="0"/>
<Animations/>
<Scores ReelCountOfIntermediates="0" ReelRollingDirection="Up" ReelRollingInterval="100">
${VAK.map((v) => `<Score Parent="Backglass" ID="${v.n}" B2SStartDigit="${(v.n - 1) * 9 + 1}" B2SScoreType="1" B2SPlayerNo="${v.n}" ReelType="Dream7LED7" ReelLitColor="255.138.24" ReelDarkColor="38.16.8" Glow="7" Thickness="11" Shear="6" Digits="9" Spacing="8" DisplayState="0" LocX="${v.x}" LocY="${v.y}" Width="${v.b}" Height="${v.h}"/>`).join("\n")}
</Scores>
<Illumination>
${lampen.map((l, i) => `<Bulb Parent="Backglass" ID="${i + 1}" Name="L${l.id}" B2SID="${l.id}" B2SIDType="0" B2SValue="0" RomID="0" RomIDType="0" RomInverted="0" InitialState="${l.id === 12 ? 1 : 0}" DualMode="0" Intensity="1" LightColor="255.255.255" DodgeColor="" IlluMode="0" ZOrder="${l.id === 11 ? 3 : 1}" Visible="1" LocX="${l.x}" LocY="${l.y}" Width="${l.b}" Height="${l.h}" IsImageSnippit="1" SnippitType="0" SnippitRotatingSteps="0" SnippitRotatingInterval="0" SnippitRotatingDirection="0" SnippitRotatingStopBehaviour="0" Image="${b64(l.data)}" OffImage="" Text="" TextAlignment="0" FontName="Microsoft Sans Serif" FontSize="8" FontStyle="0"/>`).join("\n")}
</Illumination>
<Sounds/>
<Images><ThumbnailImage Value="${b64(klein_)}"/><BackglassImage Value="${b64(basisJpg)}" FileName="achterglas.jpg"/></Images>
</DirectB2SData>
`.replace(/ OffImage=""/g, "");
  writeFileSync(join(uit, `${naam}.directb2s`), xml);
  await sharp(vlak).extract({ left: 0, top: 0, width: B, height: GLAS.h }).jpeg({ quality: 90 }).toFile(join(uit, "achterglas.jpg"));
  return `${lampen.length} lampen, ${(xml.length / 1e6).toFixed(1)} MB`;
}
