import { existsSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";

// Slot list is read from the web manifest source so there is a single source of truth.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(path.join(root, "apps/web/src/lib/art.ts"), "utf8");
const slots = [...src.matchAll(/"([\w-]+)": \{ file: "([^"]+)", w: (\d+), h: (\d+), maxKb: (\d+)/g)].map((m) => ({ slot: m[1], file: m[2], w: +m[3], h: +m[4], maxKb: +m[5] }));
const sizeOf = createRequire(import.meta.url)("image-size").imageSize as (b: Buffer) => { width?: number; height?: number };

let present = 0, problems = 0;
for (const s of slots) {
  const p = path.join(root, "apps/web/public/art", s.file);
  if (!existsSync(p)) { console.log(`  missing  ${s.file}  (${s.w}x${s.h})`); continue; }
  present++;
  const kb = Math.round(statSync(p).size / 1024);
  const d = sizeOf(readFileSync(p));
  const issues: string[] = [];
  if (d.width !== s.w || d.height !== s.h) issues.push(`is ${d.width}x${d.height}, needs ${s.w}x${s.h}`);
  if (kb > s.maxKb) issues.push(`${kb} KB, max ${s.maxKb} KB`);
  if (issues.length) { problems++; console.log(`  PROBLEM  ${s.file}: ${issues.join("; ")}`); } else console.log(`  ok       ${s.file} (${kb} KB)`);
}
console.log(`\n${present}/${slots.length} present, ${problems} with problems`);
process.exit(problems ? 1 : 0);
