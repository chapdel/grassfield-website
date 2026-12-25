// The product's six alert sounds for the site: public/sounds/*.mp3, and their length and loudness, which draw each
// sound's relief (src/lib/sounds.ts). Needs ffmpeg.
//   node scripts/sounds.mjs <grassfield-dir>
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2];
if (!dir) {
  console.error("usage: node scripts/sounds.mjs <grassfield-dir>");
  process.exit(2);
}
const site = join(import.meta.dirname, "..");
const names = ["meadow", "dewdrop", "reed", "lantern", "ember", "thistle"];
const steps = 56;
const rate = 16000;
mkdirSync(join(site, "public/sounds"), { recursive: true });

const sounds = {};
for (const name of names) {
  const wav = join(dir, "branding/sounds/grassfield/stereo", `grassfield-alert-${name}.wav`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", wav, "-map_metadata", "-1", "-b:a", "96k", join(site, "public/sounds", `${name}.mp3`)]);
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", wav, "-ac", "1", "-ar", String(rate), "-f", "f32le", "-"], { maxBuffer: 1 << 26 });
  const x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
  const k = Math.floor(x.length / steps);
  const loud = Array.from({ length: steps }, (_, i) => Math.sqrt(x.subarray(i * k, (i + 1) * k).reduce((s, v) => s + v * v, 0) / k) ** 0.6);
  const smooth = loud.map((_, i) => { const w = loud.slice(Math.max(0, i - 1), i + 2); return w.reduce((a, b) => a + b, 0) / w.length; });
  const top = Math.max(...smooth);
  sounds[name] = { seconds: Math.round((x.length / rate) * 100) / 100, loudness: smooth.map((v) => Math.round((v / top) * 99)) };
}
writeFileSync(
  join(site, "src/lib/sounds.ts"),
  `// Written by scripts/sounds.mjs from the product's alert sounds. Do not edit by hand.
export const sounds = {
${names.map((n) => `  ${n}: { seconds: ${sounds[n].seconds}, loudness: [${sounds[n].loudness.join(", ")}] },`).join("\n")}
} as const;
`,
);
