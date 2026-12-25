// Brings the product's identity into the site from a Grassfield checkout: the app icons, the favicon, the palette (the
// custom properties between the "palette" marks of src/app/globals.css) and the wallpaper's phases (src/lib/product.ts).
//   node scripts/brand.mjs <grassfield-dir>           copy and rewrite
//   node scripts/brand.mjs <grassfield-dir> --check   change nothing, exit 1 if the site differs from the product
import { readFile, writeFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";

const [dir, flag] = process.argv.slice(2);
if (!dir || !existsSync(join(dir, "ui/tokens/tokens.json"))) {
  console.error("usage: node scripts/brand.mjs <grassfield-dir> [--check]  (the directory holding ui/tokens/tokens.json)");
  process.exit(2);
}
const check = flag === "--check";
const site = join(import.meta.dirname, "..");
const drift = [];

async function put(to, want) {
  const have = existsSync(to) ? await readFile(to, "utf8") : null;
  if (have === want) return;
  drift.push(to.slice(site.length + 1));
  if (!check) await writeFile(to, want);
}

const tokens = JSON.parse(await readFile(join(dir, "ui/tokens/tokens.json"), "utf8"));
const token = (path) => {
  const v = path.split(".").reduce((o, k) => o?.[k], tokens)?.value;
  if (v === undefined) throw new Error(`no token ${path}`);
  return v;
};

// Icons: every app the product ships.
const icons = join(dir, "branding/icons/apps");
for (const name of await readdir(icons)) await put(join(site, "public/icons/apps", name), await readFile(join(icons, name), "utf8"));
// The favicon: the small mark in the brand's green.
const logo = await readFile(join(dir, "branding/icons/symbolic/grassfield-logo.svg"), "utf8");
await put(join(site, "src/app/icon.svg"), logo.replace(/fill="#000(000)?"/g, `fill="${token("color.brand.green")}"`));

// The palette of docs/design-system.md section 2.1. One palette in both themes: the plateaus are the brand.
const palette = {
  green: "color.brand.green",
  light: "color.brand.light",
  ink: "color.brand.ink",
  forest: "color.brand.forest",
  surface: "color.brand.surface",
  terre: "color.brand.terre",
  gold: "color.brand.gold",
  lichen: "color.brand.lichen",
  lake: "color.brand.lake",
  window: "color.light.windowBackground",
  sidebar: "color.light.sidebarFill",
  group: "color.light.groupFill",
  text: "color.light.text",
  mist: "color.light.materialTint",
};
const cssPath = join(site, "src/app/globals.css");
const css = await readFile(cssPath, "utf8");
const block = /(\/\* palette \*\/)[\s\S]*?(\/\* end palette \*\/)/;
if (!block.test(css)) throw new Error("no palette marks in globals.css");
await put(cssPath, css.replace(block, (_, a, b) => `${a}\n${Object.entries(palette).map(([k, p]) => `  --${k}: ${token(p)};`).join("\n")}\n  ${b}`));

// The wallpaper's four phases, light set, and the mark's outline.
const phase = (name) => {
  const p = `artwork.grassfield${name}Light`;
  return { sky: token(`${p}Sky`), sun: token(`${p}Sun`), at: token(`${p}SunAt`), hills: token(`${p}Hills`) };
};
const phases = Object.fromEntries(["Dawn", "Day", "Evening", "Night"].map((n) => [n.toLowerCase(), phase(n)]));
const full = await readFile(join(dir, "branding/icons/symbolic/grassfield-logo-full.svg"), "utf8");
const mark = /<path[^>]*\sd="([^"]+)"/.exec(full)?.[1];
if (!mark) throw new Error("no path in grassfield-logo-full.svg");
await put(
  join(site, "src/lib/product.ts"),
  `// Written by scripts/brand.mjs from the product's tokens and branding. Do not edit by hand.
export type Phase = ${Object.keys(phases).map((k) => `"${k}"`).join(" | ")};

/** The Grassfield wallpaper through the day (tokens artwork.grassfield*Light*). */
export const phases: Record<Phase, { sky: string[]; sun: string; at: number[]; hills: string[] }> = ${JSON.stringify(phases, null, 2)};

/** The mark, "Deux reliefs" (branding/icons/symbolic/grassfield-logo-full.svg). */
export const markPath =
  "${mark}";
`,
);

if (drift.length === 0) console.log("the site matches the product");
else console.log(`${check ? "differs from the product" : "updated"}: ${drift.join(", ")}`);
if (check && drift.length > 0) process.exitCode = 1;
