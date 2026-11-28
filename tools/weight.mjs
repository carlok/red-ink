/**
 * Page weight budget: the gzip size of everything the game can load (index.html, lib/, assets/, audio/), counted from the files git tracks,
 * so a stray local file does not count. Fails above LIMIT. Run: npm run weight
 *
 * The limit is the total measured early in Sprint 31 (1,794,185 bytes gzip, 5.84 MB raw, 21 files) plus about 5 percent. Raising it is a decision:
 * say why in the commit and in TUNING_LOG.md. The biggest files are lib/babylon.js (707 KB gzip) and the fighter model, which ships twice
 * (the .glb and a base64 .js for file://, together 778 KB gzip; backlog item 79).
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const LIMIT = Number(process.env.WEIGHT_LIMIT) || 1_885_000;   /* WEIGHT_LIMIT only to show the check failing */

export function weigh(root = ROOT) {
  const files = execFileSync("git", ["ls-files", "index.html", "lib", "assets", "audio"], { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean);
  const rows = files.map((f) => { const b = readFileSync(join(root, f)); return { file: f, raw: b.length, gzip: gzipSync(b, { level: 9 }).length }; });
  rows.sort((a, b) => b.gzip - a.gzip);
  return { files: rows.length, raw: rows.reduce((n, r) => n + r.raw, 0), gzip: rows.reduce((n, r) => n + r.gzip, 0), rows };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const w = weigh(), kb = (n) => (n / 1024).toFixed(0).padStart(6) + " KB";
  for (const r of w.rows.slice(0, 6)) console.log(`${kb(r.gzip)} gzip  ${kb(r.raw)} raw  ${r.file}`);
  const pct = ((w.gzip / LIMIT) * 100).toFixed(1);
  console.log(`total ${w.files} files: ${w.gzip} bytes gzip (${(w.raw / 1e6).toFixed(2)} MB raw), limit ${LIMIT} (${pct}% used)`);
  if (w.gzip > LIMIT) { console.error(`page weight over budget by ${w.gzip - LIMIT} bytes gzip`); process.exit(1); }
}
