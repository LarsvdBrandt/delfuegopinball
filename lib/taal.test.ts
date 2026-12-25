import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { EN } from "./en";
import { BEHEER } from "./en/beheer";
import { PUBLIEK } from "./en/publiek";
import { SPEL } from "./en/spel";
import { TEXT } from "./errors";
import { FAULTS, FORMATS, STATUS } from "./format";
import { pad, taalVan, vertaler, zonderTaal } from "./taal";
import { STAGE } from "./view";
import { WOORDEN } from "./vraag";

// Leest de broncode en kijkt of elke Nederlandse tekst een vertaling heeft.
/* eslint-disable @typescript-eslint/no-explicit-any */
const need = createRequire(import.meta.url);
const { parse } = need("next/dist/compiled/babel/parser") as { parse: (code: string, o: object) => any };
const traverse = ((x: any) => x.default ?? x)(need("next/dist/compiled/babel/traverse")) as (ast: any, visit: object) => void;
const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : /\.tsx?$/.test(e.name) && !/\.test\.|\.d\.ts/.test(e.name) ? [`${dir}/${e.name}`] : []));
const files = [...walk("app"), ...walk("components"), ...walk("lib")].filter((f) => !f.startsWith("lib/en/") && f !== "components/Letters.tsx"); // Letters staat nergens meer op de site

type Found = { text: string; at: string };
const keys: Found[] = [], loose: string[] = [];
/** Vaste lijstjes waarvan de tekst via een variabele in t() komt. */
const LISTS = new Set(["LINKS", "TABS", "KIND", "HOW", "VOORBEELDEN"]);
const NAMES = /^(Del Fuego.*|Match Play.*|IFPA|OPDB|PinTips|Pinball Map|Instagram|Facebook|Privacy|Clubs|Live|Flip Frenzy|FLIP FRENZY|Google Maps|Vercel|Supabase|GitHub|Visual Pinball.*|strike|WPPR|NL|EN|DMD|QR|Esc|TILT|Score|Rating|Blus het vuur|Switch to English|Naar het Nederlands|https:.*)$/i;
const leaves = (n: any): (string | null)[] => !n ? [] : n.type === "StringLiteral" ? [n.value] : n.type === "TemplateLiteral" ? [null] : n.type === "ConditionalExpression" ? [...leaves(n.consequent), ...leaves(n.alternate)]
  : n.type === "LogicalExpression" ? [...leaves(n.left), ...leaves(n.right)] : n.type === "ArrayExpression" ? leaves(n.elements[0]) : [];
const word = (s: string) => /[A-Za-zÀ-ÿ]{3,}/.test(s) && !NAMES.test(s.trim());

for (const file of files) {
  const ast = parse(readFileSync(file, "utf8"), { sourceType: "module", plugins: ["typescript", "jsx"] });
  const at = (n: any) => `${file}:${n.loc.start.line}`, take = (n: any) => { for (const l of leaves(n)) if (l !== null) keys.push({ text: l, at: at(n) }); };
  const visible = !file.includes("privacy/page") && !file.includes("PasteList"); // eigen teksten per taal, en een voorbeeldlijst met kasten
  traverse(ast, {
    CallExpression({ node }: any) {
      const name = node.callee.name;
      if (name === "t" || (name === "w" && file === "lib/push.ts")) take(node.arguments[0]);
      if (["str", "int", "optionalInt"].includes(name) && file.startsWith("app/actions")) take(node.arguments[1]);
    },
    NewExpression({ node }: any) { if (node.callee.name === "UserError") take(node.arguments[0]); },
    ReturnStatement({ node }: any) { if (file.startsWith("app/actions")) take(node.argument); },
    VariableDeclarator({ node }: any) { if (LISTS.has(node.id.name) && !file.includes("components/game")) JSON.stringify(node.init, (_, v) => { if (v?.type === "StringLiteral" && /^[A-Z].*[a-z]/.test(v.value)) keys.push({ text: v.value, at: at(node) }); return v; }); },
    JSXText({ node }: any) { if (visible && word(node.value)) loose.push(`${at(node)} ${node.value.trim()}`); },
    JSXAttribute({ node }: any) {
      if (!["aria-label", "title", "placeholder", "confirm", "label", "alt"].includes(node.name.name) || !node.value || !visible) return;
      for (const l of leaves(node.value.type === "JSXExpressionContainer" ? node.value.expression : node.value)) if (l !== null && word(l)) loose.push(`${at(node)} ${node.name.name}=${l}`);
    },
    JSXExpressionContainer({ node, parent }: any) {
      if (parent.type !== "JSXAttribute" && visible) for (const l of leaves(node.expression)) if (l !== null && word(l)) loose.push(`${at(node)} {${l}}`);
    },
  });
}
const constants = [...Object.values(TEXT), ...Object.values(STATUS), ...Object.values(FAULTS), ...Object.values(STAGE), ...Object.values(FORMATS).flatMap((f) => [f.name, f.short, f.text]), ...WOORDEN.flatMap(([names, uitleg]) => [names[0], uitleg])];

describe("Engels", () => {
  it("heeft een vertaling voor elke tekst", () => {
    const missing = [...keys, ...constants.map((text) => ({ text, at: "vaste tekst" }))].filter((k) => k.text && !(k.text in EN));
    expect([...new Map(missing.map((k) => [k.text, `${JSON.stringify(k.text)}  ${k.at}`])).values()]).toEqual([]);
  });
  it("heeft geen losse tekst buiten t()", () => expect(loose).toEqual([]));
  it("vult in elke taal hetzelfde in", () => {
    const slots = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
    expect(Object.entries(EN).filter(([nl, en]) => slots(nl) !== slots(en))).toEqual([]);
  });
  it("vertaalt een tekst maar op een manier", () => {
    const all = [BEHEER, SPEL, PUBLIEK];
    expect(Object.keys(EN).filter((k) => new Set(all.flatMap((w) => (k in w ? [w[k]] : []))).size > 1)).toEqual([]);
  });
});

describe("adressen", () => {
  it("zet /en ervoor, maar niet dubbel en niet bij links naar buiten", () => {
    expect(pad("en", "/")).toBe("/en"); expect(pad("en", "/#locatie")).toBe("/en#locatie"); expect(pad("en", "/kasten?q=1")).toBe("/en/kasten?q=1"); expect(pad("en", "/en/kasten")).toBe("/en/kasten");
    expect(pad("en", "https://opdb.org")).toBe("https://opdb.org"); expect(pad("nl", "/kasten")).toBe("/kasten"); expect(pad("en", "/enquete")).toBe("/en/enquete");
  });
  it("herkent de taal", () => { expect(taalVan("/en/kasten")).toBe("en"); expect(taalVan("/engels")).toBe("nl"); expect(zonderTaal("/en")).toBe("/"); expect(zonderTaal("/en/kasten")).toBe("/kasten"); expect(zonderTaal("/engels")).toBe("/engels"); });
  it("vult namen in", () => { expect(vertaler({ "Ronde {n}": "Round {n}" })("Ronde {n}", { n: 2 })).toBe("Round 2"); expect(vertaler(null)("Ronde {n}", { n: 2 })).toBe("Ronde 2"); });
});
